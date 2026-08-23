# AI / ML Data Validation

ML models are only as reliable as their input data. Validation prevents silent failures — predictions that are confidently wrong because the input was never checked.

## Scope

Feature validation, training data quality, inference-time input checks, label validation, dataset balance, distribution drift.

## Grep Patterns

```bash
# Inference endpoints with no input validation
grep -rn "predict\|inference\|model\.forward\|model\.predict" --include="*.py" --include="*.ts" -l | head -20

# Missing null/NaN handling in feature processing
grep -rn "df\['\|features\[" --include="*.py" -A3 | grep -v "fillna\|dropna\|isna\|isnull\|nan_policy\|NaN" | head -20

# Training loops with no data quality checks
grep -rn "fit(\|train(" --include="*.py" -B10 | grep -v "validate\|check\|assert\|quality" | head -20
```

## Checks

### Feature range validation at inference time

A model trained on ages 18–80 receiving age=150 will produce a prediction, just a meaningless one. Validate that inference inputs fall within the training distribution's expected range.

```python
FEATURE_BOUNDS = {
    'age': (0, 120),
    'income': (0, 10_000_000),
    'credit_score': (300, 850),
}

def validate_features(features: dict) -> None:
    for feature, (lo, hi) in FEATURE_BOUNDS.items():
        value = features.get(feature)
        if value is None:
            raise ValidationError(f"Missing required feature: {feature}")
        if not (lo <= value <= hi):
            raise ValidationError(f"{feature}={value} outside expected range [{lo}, {hi}]")
```

### Missing value policies

Decide explicitly — don't let missing values silently become 0, `None`, or the column mean.

| Strategy | When appropriate |
|----------|-----------------|
| Reject (raise error) | Feature is required; imputation would distort prediction |
| Impute with training mean/median | Feature is often missing; imputation is consistent with training |
| Impute with sentinel value | Missing has semantic meaning (e.g., "not answered") |
| Flag + impute | Add `feature_is_missing` boolean, impute original |

Ensure the imputation strategy at inference matches what was used during training.

### Outlier detection

Hard bounds (range validation) catch impossible values. Soft bounds catch implausible ones that slip through.

```python
# Statistical outlier check: > 3 standard deviations from training mean
z_score = abs((value - training_mean) / training_std)
if z_score > 3:
    log.warning(f"Outlier detected: {feature}={value} (z={z_score:.2f})")
    # Decide: reject, clip, flag, or pass through with warning
```

For production inference, outlier detection should log and optionally flag — rarely hard-reject unless the model is known to be unreliable outside that range.

### Data type consistency

Categorical features must arrive in the exact encoding used during training. A feature encoded as integer labels (0, 1, 2) at training time that arrives as strings ('cat', 'dog', 'bird') at inference time will silently encode as the wrong label.

- Save the fitted encoder alongside the model
- Validate categorical values against the known vocabulary

```python
valid_categories = {'cat', 'dog', 'bird'}
if value not in valid_categories:
    raise ValidationError(f"Unknown category '{value}'. Expected one of: {valid_categories}")
```

### Label validation (training data)

Before training, validate labels:
- No null or NaN in label column
- Labels restricted to the expected class set (no novel categories from data drift)
- Regression labels within a plausible range (no corrupted values)
- Label format consistency (all int, all string — not mixed)

### Dataset balance checks

Class imbalance causes models to ignore minority classes. Before training:
- Log class distribution
- Warn if any class is < 5% of total or > 95% of total
- Flag if the validation split has different class proportions than the training split

### Distribution drift

Production data distribution drifts from training data over time. Add monitoring:
- Log mean/std/quantiles of key features at inference time
- Compare to training set statistics periodically
- Alert if drift exceeds a threshold (e.g., >2 standard deviations on rolling window)

This isn't a pre-training check — it's an ongoing validation.

### Temporal leakage

In time-series or time-ordered datasets:
- Features derived from future data must not be present at training time
- Validation split must be chronologically after training split
- Feature timestamps must predate the label timestamp

```python
# Check: no feature computed after the label's event time
assert features_df['computed_at'].max() < labels_df['event_at'].min(), \
    "Temporal leakage: features computed after label events"
```

## Anti-patterns

- Silently filling NaN with 0 for features where 0 is a meaningful value
- Using the same encoder fitted on validation data (data leakage)
- No validation at inference time — only validated at training data prep
- Trusting that the API client sends the correct feature names (validate explicitly)
- Evaluating on the full dataset before checking for label leakage

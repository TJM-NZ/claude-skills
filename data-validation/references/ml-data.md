# Pack: ML and Model Data

Load when the code trains, evaluates or serves a model, or builds datasets and embeddings. Models don't fail loudly on bad data: they return a confident wrong answer. Validation here protects training data quality, the serving path, and the link between them.

## Search patterns

```bash
# Training and inference entry points
grep -rnE "\.fit\(|\.train\(|trainer\.|Trainer\(|model\.(predict|forward|generate)|\.predict\(|\.transform\(|pipeline\(|inference|embed(ding)?s?\(" --include="*.py" --include="*.ts" --include="*.ipynb" . | grep -v node_modules | head -30
# Data loading and cleaning
grep -rnE "read_csv|read_parquet|read_sql|load_dataset|DataLoader|train_test_split|fillna|dropna|isna|astype\(|get_dummies|OneHotEncoder|LabelEncoder|StandardScaler" --include="*.py" --include="*.ipynb" . | head -30
# Validation tooling already present
grep -rniE "great.?expectations|pandera|pydantic|tfdv|deepchecks|evidently|whylogs|cleanlab|soda|dbt" requirements*.txt pyproject.toml package.json 2>/dev/null | head
# Persisted preprocessing artefacts
grep -rnE "joblib\.(dump|load)|pickle\.(dump|load)|torch\.(save|load)|save_pretrained|from_pretrained|mlflow|wandb|dvc" --include="*.py" . | head -15
# Randomness and splits
grep -rnE "random_state|seed\(|manual_seed|shuffle|stratif|GroupKFold|TimeSeriesSplit" --include="*.py" . | head -15
```

## Checks

### Serving-time input validation
The inference path is an entry point like any other (`boundaries.md`).
- Required features present, with the expected **type, shape and units**; unknown categories handled by a defined policy, not an accident.
- **Range checks** from the training data (hard physical or business limits reject; statistical outliers log and optionally flag). A model trained on ages 18-80 given 150 returns a number that means nothing.
- **Missing-value policy** is explicit and identical to training: reject, impute with a stored training statistic, or add a missing indicator. Not silent `0`, `None` or the batch mean.
- Feature names and order are validated, not assumed; reject unexpected or missing columns.
- Request size and batch size limits; timeouts (`resilience`).
- For text/LLM inputs: length limits, encoding, and prompt-injection handling (`security-audit/ai-apps.md`).

### Training-serving consistency (skew)
The same transformation code must run in training and serving.
- Fitted preprocessors (encoders, scalers, vocabularies, tokenisers) are **saved with the model** and loaded at serving; they are never refitted on serving data or on the test set.
- Feature logic is shared, not reimplemented separately in a notebook and a service (a classic source of silent skew).
- Model, preprocessor and feature-schema versions are recorded together; a deploy checks they match.
- A schema (names, types, ranges, allowed categories) derived from training data is versioned and used as the serving validator.
- Loading serialised artefacts (`pickle`, `joblib`, some `torch.load` modes) executes code; only load from trusted sources (`security-audit`).

### Training data quality
Before training, check and log:
- **Completeness:** null rates per column; unexpected nulls fail the pipeline.
- **Uniqueness:** duplicate rows and duplicate entities (which also cause leakage across splits).
- **Validity:** types, ranges, categories, units, encodings, timestamps in valid ranges.
- **Consistency:** the same concept encoded the same way across sources and time (a unit change halfway through history).
- **Volume:** row counts within an expected band relative to the previous run; sudden drops or spikes block the run.
- **Provenance:** source, extraction date, filters and version recorded so a dataset can be reproduced.
Tools (Great Expectations, Pandera, TFDV, Evidently, Deepchecks and others) can express these as declared checks run in the pipeline; use what the project has.

### Labels
- No null labels; labels within the expected class set or numeric range; consistent type and format.
- **Label noise and consistency:** the same input labelled differently; ambiguous guidelines; annotator disagreement measured where humans label.
- Labels derived from a process that depends on the model's own predictions (feedback loops) are flagged.
- Class balance logged per split; extreme imbalance noted, and the evaluation metric chosen to suit it (accuracy is misleading when 99% are one class).

### Leakage
Leakage makes evaluation look better than reality, and it is among the most expensive silent errors.
- **Target leakage:** a feature that encodes or is computed from the label or from information unavailable at prediction time.
- **Temporal leakage:** features computed with data after the prediction moment; random splits of time-ordered data; test period before the training period. Use time-based splits and point-in-time-correct features.
- **Group/entity leakage:** the same user, patient, document or device in both train and test; split by group.
- **Preprocessing leakage:** scalers, imputers, encoders, feature selection or target encoding fitted on the full dataset before splitting.
- **Duplicates and near-duplicates** across splits.
- **LLM/eval contamination:** evaluation items present in the training or fine-tuning data or in the prompt examples.
Check by reading the pipeline order (split first, then fit on train only) and by a sanity check: a suspiciously perfect metric, or one feature dominating importance, is a leakage signal.

### Splits and evaluation data
Splits are deterministic (fixed seed or stored IDs), stratified or grouped as the problem requires, and stored or reproducible; a held-out test set is not used for tuning; evaluation data reflects production conditions (distribution, time, noise), not just a clean sample.

### Drift and monitoring
Production data changes after deploy. Monitor in production:
- **Input drift:** per-feature distribution against the training reference (summary statistics, histograms, and a distance or test such as population stability index, Kolmogorov-Smirnov, or Jensen-Shannon divergence for numeric features; distance on category frequencies for categorical ones). Thresholds need tuning per feature and volume; there is no universal cut-off, and TFDV's own docs say distance thresholds are set iteratively with domain knowledge.
- **Missing and out-of-range rates** at serving time.
- **Prediction drift:** distribution of outputs and confidences.
- **Outcome quality:** actual performance where labels eventually arrive (delayed ground truth), by segment.
- A defined action: alert, fall back to a simpler rule or an earlier model, retrain, or route to human review (`observability` for alerting; `resilience/degradation.md` for the fallback).

### Retrieval and embeddings (LLM apps)
- Documents are cleaned and deduplicated before embedding; chunking and metadata are versioned; the **embedding model and dimension** used for indexing and querying match (a changed model needs a full re-index; mixed vectors break retrieval silently).
- Records deleted at the source are removed from the index; access control metadata is stored and filtered at query time (`security-audit/ai-apps.md`).
- Quality is checked with a small, fixed set of queries with known good results, rerun after any ingestion or model change.

### Privacy and fairness data checks (flag)
Personal or sensitive attributes in training data have a lawful basis and minimisation (consent, purpose, retention); features that proxy for protected characteristics are noted; performance is measured across relevant groups, not only overall. Flag for the owner; these are policy decisions, not code defects.

### Reproducibility
Dataset version, code version, seed, library versions and hyperparameters recorded for each trained model so results can be explained and rebuilt.

## Anti-patterns

- Fitting scalers, encoders or imputers on the whole dataset before the split
- Random split of time-ordered data; same entity in train and test
- Silently filling `NaN` with `0`, or different imputation in serving than in training
- Feature code duplicated between notebook and service
- No validation on the inference endpoint, only on training prep
- Refitting an encoder at inference time
- One accuracy number on an imbalanced dataset
- Drift monitoring with fixed universal thresholds and no owner
- Index built with one embedding model and queried with another

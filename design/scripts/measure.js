// Paste into the page via the browser tool's JS evaluation, once at 1440 wide and once at 390.
// Returns the numbers for the browser rows of the gate (references/gate.md). Judges nothing.
(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const rgba = (c) => (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number);
  const lum = ([r, g, b]) => 0.2126 * ((r /= 255) <= .03928 ? r / 12.92 : ((r + .055) / 1.055) ** 2.4) + 0.7152 * ((g /= 255) <= .03928 ? g / 12.92 : ((g + .055) / 1.055) ** 2.4) + 0.0722 * ((b /= 255) <= .03928 ? b / 12.92 : ((b + .055) / 1.055) ** 2.4);
  const bgOf = (e) => { for (; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') return null; const c = rgba(s.backgroundColor); if (c[3] === undefined || c[3] > 0.5) return c; } return [255, 255, 255]; };
  const sel = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : '');
  const words = (e) => (e.innerText || '').trim().split(/\s+/).filter(Boolean).length;

  const contrast = [];
  for (const e of document.querySelectorAll('p,li,h1,h2,h3,h4,a,button,label,span,td')) {
    if (!vis(e) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const bg = bgOf(e); if (!bg) continue; // image behind: measure by eye
    const f = rgba(getComputedStyle(e).color), a = f[3] ?? 1;
    const fg = [0, 1, 2].map((i) => f[i] * a + bg[i] * (1 - a));
    const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    contrast.push({ el: sel(e), ratio: +((hi + .05) / (lo + .05)).toFixed(2), px: parseFloat(getComputedStyle(e).fontSize) });
  }
  contrast.sort((a, b) => a.ratio - b.ratio);

  const targets = [...document.querySelectorAll('a[href],button,input,select,textarea,[role=button]')].filter(vis).map((e) => { const r = e.getBoundingClientRect(); return { el: sel(e), w: Math.round(r.width), h: Math.round(r.height) }; });
  const lines = [...document.querySelectorAll('h1,h2')].filter(vis).map((e) => ({ el: sel(e), tag: e.tagName, lines: Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight || parseFloat(getComputedStyle(e).fontSize) * 1.2)), words: words(e) }));
  const secs = [...document.querySelectorAll('section')].filter(vis).map((e) => { const s = getComputedStyle(e); return { el: sel(e), top: parseFloat(s.paddingTop), bottom: parseFloat(s.paddingBottom), words: words(e) }; });
  const wide = [...document.querySelectorAll('body *')].filter((e) => vis(e) && e.getBoundingClientRect().right > innerWidth + 1).slice(0, 5).map(sel);

  const imgs = [...document.querySelectorAll('img')].filter(vis);
  const bytes = Object.fromEntries(performance.getEntriesByType('resource').filter((r) => r.initiatorType === 'img').map((r) => [r.name, Math.round(r.transferSize / 1024)]));
  const srcs = imgs.map((i) => i.currentSrc || i.src);
  const first = imgs.map((i) => { const r = i.getBoundingClientRect(); return Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) * Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)); });
  const h1 = document.querySelector('h1');
  const pictures = {
    repeated: [...new Set(srcs.filter((s, i) => srcs.indexOf(s) !== i))].map((s) => s.slice(-60)),
    heavyKB: Object.entries(bytes).filter(([, kb]) => kb > 250).map(([u, kb]) => ({ u: u.slice(-40), kb })),
    soft: imgs.filter((i) => i.naturalWidth && i.naturalWidth < i.getBoundingClientRect().width * 2).map((i) => ({ el: sel(i), shown: Math.round(i.getBoundingClientRect().width), natural: i.naturalWidth })),
    noAlt: imgs.filter((i) => i.getAttribute('alt') === null).length,
    firstScreenPct: Math.round(100 * Math.max(0, ...first) / (innerWidth * innerHeight)),
  };
  const hero = h1 && { words: words(h1), px: parseFloat(getComputedStyle(h1).fontSize) };
  return JSON.stringify({
    width: innerWidth,
    overflow: { page: document.documentElement.scrollWidth > innerWidth + 1, elements: wide },
    contrast: { lowest: contrast.slice(0, 5), under16px: contrast.filter((c) => c.px < 16).length },
    targets: { under44: targets.filter((t) => t.h < 44 || t.w < 44).slice(0, 10), under32: targets.filter((t) => t.h < 32).length, total: targets.length },
    headings: lines,
    hero,
    pictures,
    sections: secs,
    pageWords: words(document.body),
  }, null, 1);
})();

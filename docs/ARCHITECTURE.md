# ChromaSieve — Technical Architecture & Internals

> Authored by **Lucas Brito Maia & Lukie Labs** ([lukie.com.br](https://lukie.com.br))

## 1. Problem Domain & Architectural Objectives

Commercial cutout tools throttle free downloads to blurry 500px thumbnails and charge per-image credits just to isolate products onto clean transparent or white e-commerce backdrops.

When designing **ChromaSieve**, I prioritized three non-negotiable engineering invariants:
1. **Zero External Runtime Fragility:** Core algorithms run deterministically without depending on paid third-party APIs or brittle CDN scripts.
2. **Dual Browser & Headless Testability:** Pure domain functions in `app.js` export cleanly under CommonJS/Node (`module.exports`) when executed in test harnesses while binding seamlessly to `window` in the browser DOM.
3. **High-Contrast Aerospace Ergonomics:** Styling is built in pure Vanilla CSS (`styles.css`) using obsidian/titanium elevation layers, specular hairlines, WCAG 2.1 AA contrast ratios (`>= 4.8:1`), and tabular monospace telemetry (`JetBrains Mono`).

## 2. Core Subsystems

- Per-pixel perceptual RGB/luminance distance segmentation with corner auto-sampling and interactive Magic Wand color picking.
- Soft alpha ramp feathering, color-spill suppression, and non-destructive manual erase/restore brush masks operating at full native pixel resolution.
- Instant studio backdrop compositor (`Transparent Checker`, `Pure White + Contact Shadow`, `Obsidian Titanium`) exporting uncompressed RGBA `.png` files.

## 3. Security, Privacy & Resilience Posture

- **Input Sanitization:** Dynamic strings rendered into HTML views are escaped against XSS injection vectors.
- **Zero Telemetry Leakage:** Client-side buffers remain inside browser memory (`ArrayBuffer` / `Uint8Array` / `Canvas` / `IndexedDB`) and are exported via ephemeral `Blob` object URLs.
- **Static Edge Portability:** Because the entire studio executes client-side, hosting on `lukie.com.br` or GitHub Pages incurs zero backend compute overhead regardless of concurrent traffic.

## 4. Verification Strategy

`tests/test_suite.mjs` validates:
- XML well-formedness of `./assets/logo.svg` and `./assets/icon.svg`.
- Presence of semantic HTML5 landmarks, unique control IDs, favicon bindings, and authorship metadata.
- Absence of forbidden visual anti-patterns and verification of core algorithmic invariants.

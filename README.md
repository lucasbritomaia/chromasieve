<p align="center">
  <img src="./assets/logo.svg" alt="ChromaSieve Logo — Created by Lucas Brito Maia & Lukie Labs" width="460" />
</p>

<h1 align="center">ChromaSieve</h1>

<p align="center">
  <strong>Local Chroma/Edge Alpha-Matting Background Extractor & Catalog Studio</strong><br/>
  Built by <strong>Lucas Brito Maia &amp; Lukie Labs</strong> •
  <a href="https://lukie.com.br">lukie.com.br</a> •
  <a href="https://github.com/lucasbritomaia">GitHub (@lucasbritomaia)</a> •
  <a href="https://www.linkedin.com/in/lucasbritomaia/">LinkedIn</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Lukie_Labs-Project_%23006-14d4f4?style=flat-square&labelColor=090d14" alt="Lukie Labs #006" />
  <img src="https://img.shields.io/badge/License-MIT-16d39a?style=flat-square&labelColor=090d14" alt="MIT License" />
  <img src="https://img.shields.io/badge/Tests-Passing-16d39a?style=flat-square&labelColor=090d14" alt="Tests Passing" />
</p>

---

## What ChromaSieve Is & Why I Built It

**ChromaSieve** is a local chroma/luminance alpha-matting background remover and e-commerce product backdrop compositor operating at full native pixel resolution.

Most online background removers hook you with a crisp preview and then force you to buy per-image credits if you want anything larger than a blurry 500-pixel thumbnail. For indie sellers, designers, and developers preparing catalog assets or UI graphics, paying $19–$29/month just to isolate clean studio backgrounds gets old fast.

I created ChromaSieve to run Euclidean RGB/luminance segmentation, edge feathering, spill suppression, and manual brush refinement directly against raw HTML5 Canvas `ImageData` arrays at 100% original resolution.

---

## Key Advantages of Using ChromaSieve

- **Full Native Resolution Exports (Zero Downscaling):** Never throttles your output to low-res preview dimensions — what you import is the exact pixel grid you export as uncompressed RGBA `.png`.
- **Multi-Centroid Chroma & Magic Wand Sampling:** Automatically samples corner background centroids and lets you click additional shadow/gradient regions with the Magic Wand for tricky lighting.
- **Soft Alpha Ramp, Sobel Edge Feathering & Spill Suppression:** Eliminates harsh stair-stepped halos and neutralizes background color bleed along object borders.
- **Non-Destructive Erase / Restore Brush + Split Slider:** Fine-tune intricate details manually and verify cutouts with an interactive before/after split comparator.
- **Instant E-Commerce Backdrop Presets:** Composite subjects onto transparent checkerboards, pure white studio cards with contact shadows, or dark obsidian backdrops — replacing **Remove.bg ($29/mo)** and **PhotoRoom Pro ($19/mo)**.

---

## Architecture & How It Works Under the Hood

**Core Stack:** `HTML5 Canvas ImageData` • `Euclidean Chroma Matting` • `Sobel Edge Feathering` • `Full-Res PNG Export` • `Vanilla CSS`

- Per-pixel perceptual RGB/luminance distance segmentation with corner auto-sampling and interactive Magic Wand color picking.
- Soft alpha ramp feathering, color-spill suppression, and non-destructive manual erase/restore brush masks operating at full native pixel resolution.
- Instant studio backdrop compositor (`Transparent Checker`, `Pure White + Contact Shadow`, `Obsidian Titanium`) exporting uncompressed RGBA `.png` files.

```mermaid
flowchart LR
    IMG["Full-Res Product PNG / JPEG"] --> MATTE["Euclidean RGB Distance + Magic Wand Centroids"]
    MATTE --> EDGE["Alpha Ramp + Sobel Feather + Spill Suppression"]
    EDGE --> BRUSH["Manual Mask Brush & Studio Backdrop -> RGBA .PNG"]
```

### Typical Workflow

1. Launch `index.html` and load one of the procedural demo studio objects or upload any product PNG/JPEG.
2. Click background regions with the Magic Wand or tune tolerance and edge-feather sliders.
3. Pick an e-commerce backdrop preset and export the full-resolution `.png`.

---

## Commercial SaaS vs. ChromaSieve

| Dimension | Paid Commercial SaaS (Remove.bg ($29/mo) & PhotoRoom Pro ($19/mo)) | ChromaSieve (Lukie Labs) |
| :--- | :--- | :--- |
| **Cost & Quotas** | Recurring monthly per-seat subscriptions & strict usage caps | **100% Free & Open-Source (MIT License)** |
| **Data Custody & Privacy** | Mandatory cloud uploads & third-party vendor data retention | **100% Local-First Client-Side Execution (`0` Server Uploads)** |
| **Onboarding Friction** | Forced account creation, trials, and paywall gates | **Instant Execution — Clone or Open & Run** |
| **Verification & Auditability** | Closed proprietary black box | **Readable Source Code + Automated `npm test` Suite** |

---

## Quickstart & Local Setup

### Option 1 — Instant Local Run
```bash
git clone https://github.com/lucasbritomaia/chromasieve.git
cd chromasieve
npm start
```
Then open `http://localhost:8006` (or open `index.html` directly in any modern Chromium, Firefox, or Safari browser).

---

## Automated Quality Gate (`npm test`)

Every repository I publish at **Lukie Labs** ships with automated structural, SVG asset, DOM accessibility, and core algorithmic unit tests executed via Node's native test runner and enforced on every push through GitHub Actions (`.github/workflows/ci.yml`):

```bash
node --check app.js
npm test
```

---

## Repository Structure

```text
chromasieve/
├── assets/
│   ├── logo.svg            # Bespoke ChromaSieve horizontal brand lockup
│   └── icon.svg            # Geometric emblem & browser favicon
├── docs/
│   ├── ARCHITECTURE.md     # Deep dive into internal algorithms & invariants
│   ├── USAGE_GUIDE.md      # Step-by-step workflow & troubleshooting guide
│   └── GITHUB_PUBLISHING.md# Release metadata & deployment checklist
├── tests/
│   └── test_suite.mjs      # Automated unit, DOM, SVG & guardrail tests
├── .github/workflows/
│   └── ci.yml              # GitHub Actions CI quality gate
├── index.html              # Semantic WCAG 2.1 AA studio interface
├── styles.css              # High-contrast aerospace-instrument design tokens
├── app.js                  # Core domain engine & UI controller
├── repo-manifest.json      # Structured project & portfolio metadata
├── package.json            # Scripts & package configuration
└── LICENSE                 # MIT License — Lucas Brito Maia & Lukie Labs
```

## Documentation

- [**Technical Architecture & Internals**](./docs/ARCHITECTURE.md)
- [**Installation & Complete Usage Guide**](./docs/USAGE_GUIDE.md)
- [**Publishing & Release Runbook**](./docs/GITHUB_PUBLISHING.md)

---

## About Me — Lucas Brito Maia

Hi! I'm **Lucas Brito Maia**, a **QA Automation Engineer (SDET) & Full-Stack Software Engineer** and the founder of [**Lukie Labs**](https://lukie.com.br).

I have **8+ years of hands-on experience** building, testing, and securing production web applications — including nearly **6 years working on-site and hybrid in California** at [**Sauce Labs**](https://saucelabs.com) (San Francisco), [**Checkr**](https://checkr.com) (San Francisco), and **San Diego State University (SDSU)**, before founding **Lukie Labs** in **Curitiba, Paraná, Brazil (`UTC-3`)**, where I build full-stack software, developer tooling, and automated quality/security pipelines in **Python, TypeScript, JavaScript, React/Next.js, FastAPI, PostgreSQL, and Playwright**.

Building polished web interfaces taught me how much crisp visual assets elevate user trust. ChromaSieve brings deterministic pixel-buffer image processing into a fast, zero-cost browser studio.

**Connect with me & explore the rest of the Lukie Labs Open-Source Suite (`#001`–`#020`):**
- **Portfolio & Software Lab:** [https://lukie.com.br](https://lukie.com.br)
- **GitHub:** [https://github.com/lucasbritomaia](https://github.com/lucasbritomaia)
- **LinkedIn:** [https://www.linkedin.com/in/lucasbritomaia/](https://www.linkedin.com/in/lucasbritomaia/)

Topics: `#background-remover` `#image-processing` `#alpha-matting` `#ecommerce-tools` `#canvas` `#lukie-labs`

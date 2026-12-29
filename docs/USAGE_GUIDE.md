# ChromaSieve — Installation & Usage Guide

> Created by **Lucas Brito Maia & Lukie Labs** ([lukie.com.br](https://lukie.com.br))

## Prerequisites

- Any modern evergreen browser (Chromium, Firefox, Safari) for the web studio.
- **Node.js 22+** to run the automated test suite (`npm test`).


## Step-by-Step Workflow

1. Launch `index.html` and load one of the procedural demo studio objects or upload any product PNG/JPEG.
2. Click background regions with the Magic Wand or tune tolerance and edge-feather sliders.
3. Pick an e-commerce backdrop preset and export the full-resolution `.png`.

## Keyboard & Accessibility Notes

- Every interactive button, selector, and form control is reachable via `Tab` / `Shift+Tab` with a high-visibility cyan `:focus-visible` ring.
- Status readouts use `JetBrains Mono` tabular numerals to prevent layout jitter during live updates.

## Troubleshooting

- **Clipboard / Media Permissions:** Browser APIs such as `navigator.clipboard` or `getDisplayMedia` require either `http://localhost` or `https://` (`lukie.com.br`). Running `npm start` serves the workspace over `localhost` automatically.
- **Running Tests Before Modifying Core Logic:** Always execute `npm test` after updating `app.js` or `styles.css` to ensure zero regressions.

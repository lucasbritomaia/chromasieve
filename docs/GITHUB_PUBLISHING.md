# GitHub & Lukie Labs Publishing Guide — ChromaSieve

> Personal release runbook by **Lucas Brito Maia & Lukie Labs** ([lukie.com.br](https://lukie.com.br))

## 1. Repository Metadata

- **Repository Name:** `chromasieve`
- **Portfolio Suite Index:** `#006`
- **Short GitHub Description:** `ChromaSieve: Local Chroma/Edge Alpha-Matting Background Extractor & Catalog Studio — free open-source replacement for Remove.bg ($29/mo) & PhotoRoom Pro ($19/mo). Built by Lucas Brito Maia & Lukie Labs.`
- **Website / Homepage Field:** `https://lukie.com.br/tools/chromasieve`
- **Recommended GitHub Topics:** `background-remover`, `image-processing`, `alpha-matting`, `ecommerce-tools`, `canvas`, `lukie-labs`
- **License:** MIT

## 2. Pre-Push Quality Gate

Run all syntax and unit checks from inside `006-chromasieve/`:

```bash
node --check app.js
npm test
```

## 3. Initialize & Push Standalone Repository to GitHub

```bash
git init -b main
git add .
git commit -m "feat: initial release of ChromaSieve v1.0.0 by Lucas Brito Maia & Lukie Labs"
gh repo create chromasieve --public \
  --description "ChromaSieve — Local Chroma/Edge Alpha-Matting Background Extractor & Catalog Studio. Created by Lucas Brito Maia & Lukie Labs." \
  --homepage "https://lukie.com.br/tools/chromasieve" \
  --source=. --remote=origin --push
git tag -a v1.0.0 -m "ChromaSieve v1.0.0"
git push origin v1.0.0
```

## 4. Deploying on Lukie Labs (`lukie.com.br`)

- **Static Route (`/tools/chromasieve/`):** Copy `index.html`, `styles.css`, `app.js`, and `assets/` under `/tools/chromasieve/` on `lukie.com.br`. Note that the top navigation link `← Lukie Labs Hub` automatically resolves to `../index.html`.


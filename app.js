/* ==========================================================================
   #006 ChromaSieve — Local Chroma/Edge Alpha-Matting & Catalog Studio
   Made by Lucas Brito Maia & Lukie Labs (https://lukie.com.br)
   ========================================================================== */

(() => {
  'use strict';

  const stageCanvas = document.getElementById('catalog-canvas');
  const stageCtx = stageCanvas.getContext('2d');

  // Offscreen buffers for source image, matted cutout, and high-res export
  const srcCanvas = document.createElement('canvas');
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });

  const matteCanvas = document.createElement('canvas');
  const matteCtx = matteCanvas.getContext('2d');

  const els = {
    readoutDims: document.getElementById('readout-dimensions'),
    readoutCentroids: document.getElementById('readout-centroids'),
    readoutLatency: document.getElementById('readout-latency'),
    fileInput: document.getElementById('file-upload-input'),
    btnUpload: document.getElementById('btn-upload-photo'),
    btnDemoWatch: document.getElementById('btn-demo-watch'),
    btnDemoSneaker: document.getElementById('btn-demo-sneaker'),
    btnDemoMug: document.getElementById('btn-demo-mug'),
    dropZone: document.getElementById('drop-zone'),
    stageToolHint: document.getElementById('stage-tool-hint'),
    stageExportSpec: document.getElementById('stage-export-spec'),
    inputSplit: document.getElementById('input-split-compare'),
    valSplit: document.getElementById('val-split-compare'),
    btnAutoResample: document.getElementById('btn-auto-resample'),
    btnDownloadPng: document.getElementById('btn-download-png'),
    btnClearWand: document.getElementById('btn-clear-wand'),
    swatchList: document.getElementById('centroid-swatch-list'),
    inputBrushSize: document.getElementById('input-brush-size'),
    valBrushSize: document.getElementById('val-brush-size'),
    btnResetBrush: document.getElementById('btn-reset-brush'),
    inputTolerance: document.getElementById('input-tolerance'),
    valTolerance: document.getElementById('val-tolerance'),
    inputRamp: document.getElementById('input-ramp-softness'),
    valRamp: document.getElementById('val-ramp-softness'),
    inputSobel: document.getElementById('input-sobel-feather'),
    valSobel: document.getElementById('val-sobel-feather'),
    inputSpill: document.getElementById('input-spill'),
    valSpill: document.getElementById('val-spill'),
    inputScale: document.getElementById('input-product-scale'),
    valScale: document.getElementById('val-product-scale')
  };

  const state = {
    sourceName: 'chrono-x-titanium-watch',
    srcW: 760,
    srcH: 760,
    srcPixels: null, // Uint8ClampedArray copy of original pixels
    touchMask: null, // Float32Array in [-1..+1]: -1 force erase, 0 algorithmic, +1 force restore

    centroids: [], // Array of { r, g, b, y, cb, cr, label }
    tool: 'wand', // 'wand' | 'erase' | 'restore'
    brushSize: 36,
    isPainting: false,
    cursorStageX: -1,
    cursorStageY: -1,

    tolerance: 46,
    rampSoftness: 22,
    sobelFeather: 2,
    spillStrength: 0.7,

    aspectRatio: '1:1', // '1:1' | '4:5' | 'orig'
    backdrop: 'checker', // 'checker' | 'white' | 'obsidian'
    productScale: 0.88,
    splitPercent: 0, // 0 = 100% cutout, 50 = 50/50 wipe, 100 = 100% original

    // Cached placement rect on stageCanvas for inverse coordinate mapping
    drawRect: { x: 0, y: 0, w: 760, h: 760 }
  };

  // =========================================================================
  // 1. COLOR SPACE HELPERS (RGB <-> YCbCr)
  // =========================================================================
  function rgbToYCbCr(r, g, b) {
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
    const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
    return { r, g, b, y, cb, cr };
  }

  function rgbToHex(r, g, b) {
    return (
      '#' +
      [r, g, b]
        .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    );
  }

  // =========================================================================
  // 2. PROCEDURAL STUDIO DEMO PRODUCT SHOTS (CRISP VECTOR->PIXEL RENDERING)
  // =========================================================================
  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function generateDemoShot(preset) {
    const W = 760;
    const H = 760;
    srcCanvas.width = W;
    srcCanvas.height = H;
    const c = srcCtx;

    if (preset === 'watch') {
      state.sourceName = 'chrono-x-titanium-watch';
      // Studio emerald-mint cyclorama background with subtle studio vignette
      const bg = c.createRadialGradient(W * 0.5, H * 0.45, 90, W * 0.5, H * 0.5, W * 0.72);
      bg.addColorStop(0, '#36d68f');
      bg.addColorStop(1, '#23b574');
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);

      // Fluoroelastomer dark slate watch straps
      const strapGrad = c.createLinearGradient(295, 0, 465, 0);
      strapGrad.addColorStop(0, '#161c26');
      strapGrad.addColorStop(0.5, '#273244');
      strapGrad.addColorStop(1, '#131820');
      c.fillStyle = strapGrad;
      roundRect(c, 304, 88, 152, 584, 28);
      c.fill();

      // Strap ribs
      c.strokeStyle = 'rgba(255,255,255,0.08)';
      c.lineWidth = 3;
      for (let y = 118; y <= 210; y += 18) {
        c.beginPath();
        c.moveTo(318, y);
        c.lineTo(442, y);
        c.stroke();
      }
      for (let y = 550; y <= 642; y += 18) {
        c.beginPath();
        c.moveTo(318, y);
        c.lineTo(442, y);
        c.stroke();
      }

      // Titanium Lugs & Crown
      c.fillStyle = '#aebbc9';
      roundRect(c, 524, 348, 24, 64, 7);
      c.fill();
      c.fillStyle = '#7e8d9e';
      roundRect(c, 520, 294, 16, 34, 5);
      c.fill();

      // Brushed Titanium Outer Bezel
      const bezelGrad = c.createLinearGradient(210, 210, 550, 550);
      bezelGrad.addColorStop(0, '#dfe7f0');
      bezelGrad.addColorStop(0.45, '#8c9bae');
      bezelGrad.addColorStop(0.8, '#c5d1de');
      bezelGrad.addColorStop(1, '#5d6b7b');
      c.beginPath();
      c.arc(380, 380, 158, 0, Math.PI * 2);
      c.fillStyle = bezelGrad;
      c.fill();

      // Dark Ceramic Tachymeter Ring
      c.beginPath();
      c.arc(380, 380, 142, 0, Math.PI * 2);
      c.fillStyle = '#0e141d';
      c.fill();

      // Sapphire Watch Dial
      const dialGrad = c.createRadialGradient(355, 345, 10, 380, 380, 132);
      dialGrad.addColorStop(0, '#182436');
      dialGrad.addColorStop(1, '#090e16');
      c.beginPath();
      c.arc(380, 380, 128, 0, Math.PI * 2);
      c.fillStyle = dialGrad;
      c.fill();

      // Hour indices
      for (let i = 0; i < 60; i++) {
        const ang = (i / 60) * Math.PI * 2 - Math.PI / 2;
        const isHour = i % 5 === 0;
        const r1 = isHour ? 104 : 114;
        const r2 = 121;
        c.beginPath();
        c.moveTo(380 + Math.cos(ang) * r1, 380 + Math.sin(ang) * r1);
        c.lineTo(380 + Math.cos(ang) * r2, 380 + Math.sin(ang) * r2);
        c.strokeStyle = isHour ? '#e8f1fa' : 'rgba(180,200,224,0.4)';
        c.lineWidth = isHour ? 4 : 1.5;
        c.stroke();
      }

      // Dial Typography
      c.fillStyle = '#18d4ed';
      c.font = '700 13px "Space Grotesk", sans-serif';
      c.textAlign = 'center';
      c.fillText('LUKIE CHRONO-X', 380, 332);
      c.fillStyle = '#9db1c8';
      c.font = '500 10px "JetBrains Mono", monospace';
      c.fillText('TITANIUM • 200M', 380, 438);

      // Chronograph Hands
      c.strokeStyle = '#f2f7fc';
      c.lineCap = 'round';
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(380, 380);
      c.lineTo(332, 326);
      c.stroke();

      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(380, 380);
      c.lineTo(454, 322);
      c.stroke();

      c.strokeStyle = '#f9a825';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(366, 398);
      c.lineTo(432, 456);
      c.stroke();

      c.beginPath();
      c.arc(380, 380, 7, 0, Math.PI * 2);
      c.fillStyle = '#f9a825';
      c.fill();
    } else if (preset === 'sneaker') {
      state.sourceName = 'aerostride-carbon-runner';
      // Warm coral/terracotta studio cyclorama
      const bg = c.createRadialGradient(W * 0.5, H * 0.45, 80, W * 0.5, H * 0.5, W * 0.72);
      bg.addColorStop(0, '#e96b4c');
      bg.addColorStop(1, '#cf4d30');
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);

      c.save();
      c.translate(30, 30);

      // Sculpted Carbon-Infused EVA Midsole
      c.beginPath();
      c.moveTo(105, 488);
      c.quadraticCurveTo(280, 500, 622, 476);
      c.quadraticCurveTo(652, 472, 646, 512);
      c.quadraticCurveTo(626, 554, 118, 552);
      c.quadraticCurveTo(84, 548, 105, 488);
      c.closePath();
      const soleGrad = c.createLinearGradient(95, 480, 645, 552);
      soleGrad.addColorStop(0, '#f4f7fb');
      soleGrad.addColorStop(1, '#cfd9e5');
      c.fillStyle = soleGrad;
      c.fill();

      // Outsole Rubber Tread
      c.fillStyle = '#141c27';
      roundRect(c, 106, 542, 526, 18, 8);
      c.fill();

      // Engineered Dark Slate Knit Upper
      c.beginPath();
      c.moveTo(118, 490);
      c.lineTo(146, 305);
      c.quadraticCurveTo(192, 345, 258, 336);
      c.lineTo(342, 245);
      c.quadraticCurveTo(378, 232, 396, 272);
      c.quadraticCurveTo(476, 366, 608, 412);
      c.quadraticCurveTo(646, 428, 626, 482);
      c.closePath();
      const upperGrad = c.createLinearGradient(130, 250, 610, 490);
      upperGrad.addColorStop(0, '#1e2938');
      upperGrad.addColorStop(0.55, '#121924');
      upperGrad.addColorStop(1, '#263549');
      c.fillStyle = upperGrad;
      c.fill();

      // Cryo-Cyan Aero Speed Vector Stripe
      c.beginPath();
      c.moveTo(188, 442);
      c.quadraticCurveTo(345, 438, 520, 395);
      c.lineTo(494, 432);
      c.quadraticCurveTo(335, 472, 174, 466);
      c.closePath();
      c.fillStyle = '#19d8f0';
      c.fill();

      // Laces
      c.strokeStyle = '#eef4fb';
      c.lineWidth = 6;
      c.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const lx = 368 + i * 28;
        const ly = 285 + i * 22;
        c.beginPath();
        c.moveTo(lx - 14, ly + 14);
        c.lineTo(lx + 18, ly - 8);
        c.stroke();
      }

      // Heel Counter Clip
      c.beginPath();
      c.moveTo(116, 488);
      c.lineTo(132, 398);
      c.lineTo(212, 438);
      c.lineTo(205, 490);
      c.closePath();
      c.fillStyle = '#f9a825';
      c.fill();

      c.restore();
    } else {
      state.sourceName = 'lukie-ceramic-dev-mug';
      // Crisp Azure Blue studio backdrop (tests interior handle cutout!)
      const bg = c.createRadialGradient(W * 0.5, H * 0.48, 80, W * 0.5, H * 0.5, W * 0.72);
      bg.addColorStop(0, '#36a8eb');
      bg.addColorStop(1, '#1f83c4');
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);

      // Ceramic C-Handle (Outer ring filled with ceramic, inner hole filled with background blue so matting cuts out the interior hole!)
      c.beginPath();
      c.ellipse(535, 415, 92, 118, 0, -Math.PI * 0.55, Math.PI * 0.55);
      c.lineWidth = 36;
      c.strokeStyle = '#171f2b';
      c.stroke();

      c.beginPath();
      c.ellipse(535, 415, 92, 118, 0, -Math.PI * 0.5, Math.PI * 0.5);
      c.lineWidth = 8;
      c.strokeStyle = '#324156';
      c.stroke();

      // Matte Obsidian Ceramic Mug Cylinder
      const mugGrad = c.createLinearGradient(185, 220, 525, 220);
      mugGrad.addColorStop(0, '#253142');
      mugGrad.addColorStop(0.28, '#161e2a');
      mugGrad.addColorStop(0.82, '#0e131b');
      mugGrad.addColorStop(1, '#1f2a3a');
      c.fillStyle = mugGrad;
      roundRect(c, 185, 215, 345, 395, 36);
      c.fill();

      // Top Rim & Coffee Interior Ellipse
      c.beginPath();
      c.ellipse(357, 222, 172, 34, 0, 0, Math.PI * 2);
      c.fillStyle = '#36465c';
      c.fill();

      c.beginPath();
      c.ellipse(357, 225, 156, 26, 0, 0, Math.PI * 2);
      c.fillStyle = '#3b2313';
      c.fill();

      // Mug Emblem Print
      c.strokeStyle = '#19d8f0';
      c.lineWidth = 3;
      roundRect(c, 255, 345, 204, 130, 12);
      c.stroke();

      c.fillStyle = '#eef4fb';
      c.font = '700 26px "JetBrains Mono", monospace';
      c.textAlign = 'center';
      c.fillText('> LUKIE_', 357, 405);
      c.fillStyle = '#20d997';
      c.font = '600 13px "JetBrains Mono", monospace';
      c.fillText('ZERO-CLOUD LABS', 357, 442);
    }

    ingestCurrentSourceCanvas();
  }

  // =========================================================================
  // 3. REAL PIXEL ALPHA-MATTING + SOBEL EDGE FEATHER + SPILL SUPPRESSION
  // =========================================================================
  function ingestCurrentSourceCanvas() {
    state.srcW = srcCanvas.width;
    state.srcH = srcCanvas.height;
    const imgData = srcCtx.getImageData(0, 0, state.srcW, state.srcH);
    state.srcPixels = new Uint8ClampedArray(imgData.data);
    state.touchMask = new Float32Array(state.srcW * state.srcH);

    matteCanvas.width = state.srcW;
    matteCanvas.height = state.srcH;

    els.readoutDims.textContent = `${state.srcW}×${state.srcH}`;
    sampleFourCorners();
    runAlphaMattingPipeline();
  }

  function samplePatchAverage(cx, cy, radius) {
    const w = state.srcW;
    const h = state.srcH;
    const data = state.srcPixels;
    let sr = 0;
    let sg = 0;
    let sb = 0;
    let count = 0;

    const x0 = Math.max(0, cx - radius);
    const x1 = Math.min(w - 1, cx + radius);
    const y0 = Math.max(0, cy - radius);
    const y1 = Math.min(h - 1, cy + radius);

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = (y * w + x) * 4;
        sr += data[idx];
        sg += data[idx + 1];
        sb += data[idx + 2];
        count++;
      }
    }
    if (!count) return rgbToYCbCr(0, 0, 0);
    return rgbToYCbCr(sr / count, sg / count, sb / count);
  }

  function sampleFourCorners() {
    const w = state.srcW;
    const h = state.srcH;
    const pad = Math.max(6, Math.min(16, Math.floor(Math.min(w, h) * 0.02)));
    const corners = [
      { x: pad, y: pad, label: 'TL Corner' },
      { x: w - 1 - pad, y: pad, label: 'TR Corner' },
      { x: pad, y: h - 1 - pad, label: 'BL Corner' },
      { x: w - 1 - pad, y: h - 1 - pad, label: 'BR Corner' }
    ];
    state.centroids = corners.map((pt) => ({
      ...samplePatchAverage(pt.x, pt.y, 5),
      label: pt.label
    }));
    renderCentroidSwatches();
  }

  function addMagicWandCentroid(sx, sy) {
    const sample = samplePatchAverage(Math.round(sx), Math.round(sy), 3);
    sample.label = `Wand (${Math.round(sx)},${Math.round(sy)})`;
    state.centroids.push(sample);
    if (state.centroids.length > 10) {
      state.centroids.splice(4, 1);
    }
    renderCentroidSwatches();
    runAlphaMattingPipeline();
  }

  function renderCentroidSwatches() {
    els.readoutCentroids.textContent = `${state.centroids.length} SAMPLES`;
    els.swatchList.innerHTML = '';
    state.centroids.forEach((c) => {
      const hex = rgbToHex(c.r, c.g, c.b);
      const pill = document.createElement('span');
      pill.className = 'sc-swatch-pill';
      const dot = document.createElement('span');
      dot.className = 'sc-swatch-dot';
      dot.style.backgroundColor = hex;
      const txt = document.createElement('span');
      txt.textContent = `${c.label} ${hex}`;
      pill.appendChild(dot);
      pill.appendChild(txt);
      els.swatchList.appendChild(pill);
    });
  }

  function runAlphaMattingPipeline() {
    if (!state.srcPixels) return;
    const t0 = performance.now();

    const w = state.srcW;
    const h = state.srcH;
    const total = w * h;
    const src = state.srcPixels;
    const outImg = matteCtx.createImageData(w, h);
    const dst = outImg.data;

    const centroids = state.centroids;
    const cLen = centroids.length;
    const tol = state.tolerance;
    const invRamp = 1 / Math.max(1, state.rampSoftness);
    const alphaBuf = new Float32Array(total);
    const nearestIdxBuf = new Uint8Array(total);

    // Step A: Multi-centroid perceptual Chroma/Luminance segmentation
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      const r = src[p];
      const g = src[p + 1];
      const b = src[p + 2];
      const srcA = src[p + 3];

      const y = 0.299 * r + 0.587 * g + 0.114 * b;
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

      let minDistSq = 1e12;
      let bestC = 0;

      for (let c = 0; c < cLen; c++) {
        const cen = centroids[c];
        const dCb = cb - cen.cb;
        const dCr = cr - cen.cr;
        const dY = y - cen.y;
        // Chroma weighted higher than luminance so shadows on studio sweeps still key cleanly!
        const distSq = 2.05 * (dCb * dCb + dCr * dCr) + 0.42 * (dY * dY);
        if (distSq < minDistSq) {
          minDistSq = distSq;
          bestC = c;
        }
      }

      const dist = Math.sqrt(minDistSq);
      let a = (dist - tol) * invRamp;
      if (a < 0) a = 0;
      else if (a > 1) a = 1;

      alphaBuf[i] = a * (srcA / 255);
      nearestIdxBuf[i] = bestC;
    }

    // Step B: Sobel 3x3 Edge Detection & Boundary-Localized Feather Smoothing
    if (state.sobelFeather > 0) {
      const edgeFlag = new Uint8Array(total);
      for (let y = 1; y < h - 1; y++) {
        const row = y * w;
        for (let x = 1; x < w - 1; x++) {
          const idx = row + x;
          const tl = alphaBuf[idx - w - 1];
          const tc = alphaBuf[idx - w];
          const tr = alphaBuf[idx - w + 1];
          const ml = alphaBuf[idx - 1];
          const mr = alphaBuf[idx + 1];
          const bl = alphaBuf[idx + w - 1];
          const bc = alphaBuf[idx + w];
          const br = alphaBuf[idx + w + 1];

          const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
          const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
          if (Math.abs(gx) + Math.abs(gy) > 0.12) {
            edgeFlag[idx] = 1;
            edgeFlag[idx - 1] = 1;
            edgeFlag[idx + 1] = 1;
            edgeFlag[idx - w] = 1;
            edgeFlag[idx + w] = 1;
          }
        }
      }

      const scratch = new Float32Array(alphaBuf);
      for (let pass = 0; pass < state.sobelFeather; pass++) {
        const readBuf = pass % 2 === 0 ? alphaBuf : scratch;
        const writeBuf = pass % 2 === 0 ? scratch : alphaBuf;
        writeBuf.set(readBuf);

        for (let y = 1; y < h - 1; y++) {
          const row = y * w;
          for (let x = 1; x < w - 1; x++) {
            const idx = row + x;
            if (!edgeFlag[idx]) continue;
            writeBuf[idx] =
              (readBuf[idx] * 4 +
                (readBuf[idx - 1] + readBuf[idx + 1] + readBuf[idx - w] + readBuf[idx + w]) * 2 +
                readBuf[idx - w - 1] +
                readBuf[idx - w + 1] +
                readBuf[idx + w - 1] +
                readBuf[idx + w + 1]) /
              16;
          }
        }
      }
      if (state.sobelFeather % 2 === 1) {
        alphaBuf.set(scratch);
      }
    }

    // Step C: Merge User Brush Touch-Up Mask + Apply Color Spill Suppression
    const spill = state.spillStrength;
    const touch = state.touchMask;

    for (let i = 0; i < total; i++) {
      let a = alphaBuf[i];
      const tVal = touch[i];
      if (tVal > 0) {
        a = a + (1 - a) * tVal;
      } else if (tVal < 0) {
        a = a * (1 + tVal);
      }

      const p = i * 4;
      let r = src[p];
      let g = src[p + 1];
      let b = src[p + 2];

      // Suppress background color spill on semi-transparent boundary pixels
      if (spill > 0 && a > 0.01 && a < 0.96 && cLen > 0) {
        const cen = centroids[nearestIdxBuf[i]];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const factor = (1 - a) * spill * 0.85;
        // Pull background-tinted channels smoothly toward clean neutral luminance
        if ((r - lum) * (cen.r - cen.y) > 0) r = r + (lum - r) * factor;
        if ((g - lum) * (cen.g - cen.y) > 0) g = g + (lum - g) * factor;
        if ((b - lum) * (cen.b - cen.y) > 0) b = b + (lum - b) * factor;
      }

      dst[p] = r;
      dst[p + 1] = g;
      dst[p + 2] = b;
      dst[p + 3] = Math.round(Math.max(0, Math.min(1, a)) * 255);
    }

    matteCtx.putImageData(outImg, 0, 0);

    const elapsed = Math.max(1, Math.round(performance.now() - t0));
    els.readoutLatency.textContent = `${elapsed} ms`;

    renderCatalogStage(stageCanvas, stageCtx, false);
  }

  // =========================================================================
  // 4. E-COMMERCE CATALOG COMPOSITOR & FULL-RES PNG EXPORTER
  // =========================================================================
  function getTargetDimensions(forExport) {
    if (state.aspectRatio === '1:1') {
      return forExport ? { w: 1080, h: 1080 } : { w: 860, h: 860 };
    }
    if (state.aspectRatio === '4:5') {
      return forExport ? { w: 1080, h: 1350 } : { w: 760, h: 950 };
    }
    if (forExport) {
      return { w: state.srcW, h: state.srcH };
    }
    const maxSide = 860;
    const scale = Math.min(1, maxSide / Math.max(state.srcW, state.srcH));
    return {
      w: Math.round(state.srcW * scale),
      h: Math.round(state.srcH * scale)
    };
  }

  function drawCheckerboard(c, w, h) {
    const tile = 22;
    c.fillStyle = '#141a23';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#1e2633';
    for (let y = 0; y < h; y += tile) {
      for (let x = (Math.floor(y / tile) % 2) * tile; x < w; x += tile * 2) {
        c.fillRect(x, y, tile, tile);
      }
    }
  }

  function renderCatalogStage(targetCanvas, c, forExport) {
    const dims = getTargetDimensions(forExport);
    if (targetCanvas.width !== dims.w || targetCanvas.height !== dims.h) {
      targetCanvas.width = dims.w;
      targetCanvas.height = dims.h;
    }

    const exportDims = getTargetDimensions(true);
    els.stageExportSpec.textContent = `OUTPUT: ${exportDims.w}×${exportDims.h} PNG`;

    const W = dims.w;
    const H = dims.h;
    c.clearRect(0, 0, W, H);

    // 1. Studio Backdrop
    if (state.backdrop === 'checker') {
      if (!forExport) {
        drawCheckerboard(c, W, H);
      }
    } else if (state.backdrop === 'white') {
      const wg = c.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.5, W * 0.78);
      wg.addColorStop(0, '#ffffff');
      wg.addColorStop(1, '#f2f5f9');
      c.fillStyle = wg;
      c.fillRect(0, 0, W, H);
    } else if (state.backdrop === 'obsidian') {
      const og = c.createRadialGradient(W * 0.5, H * 0.38, 20, W * 0.5, H * 0.5, W * 0.78);
      og.addColorStop(0, '#1f2a3a');
      og.addColorStop(0.6, '#101620');
      og.addColorStop(1, '#080b11');
      c.fillStyle = og;
      c.fillRect(0, 0, W, H);

      // Subtle studio podium horizon sheen
      const floorY = H * 0.82;
      const fg = c.createLinearGradient(0, floorY - 30, 0, H);
      fg.addColorStop(0, 'rgba(25, 216, 240, 0.06)');
      fg.addColorStop(1, 'rgba(5, 8, 13, 0.65)');
      c.fillStyle = fg;
      c.fillRect(0, floorY - 30, W, H - floorY + 30);
    }

    // Compute Subject Fit Rectangle
    const fitScale = Math.min(W / state.srcW, H / state.srcH) * state.productScale;
    const dw = state.srcW * fitScale;
    const dh = state.srcH * fitScale;
    const dx = (W - dw) / 2;
    const dy = (H - dh) / 2;

    if (!forExport) {
      state.drawRect = { x: dx, y: dy, w: dw, h: dh };
    }

    // 2. Grounded Contact Shadow + Ambient Elevation Shadow for Studio Backdrops
    if (state.backdrop === 'white' || state.backdrop === 'obsidian') {
      c.save();
      const shadowY = dy + dh * 0.89;
      const rg = c.createRadialGradient(W / 2, shadowY, dw * 0.04, W / 2, shadowY, dw * 0.42);
      if (state.backdrop === 'white') {
        rg.addColorStop(0, 'rgba(15, 23, 38, 0.24)');
        rg.addColorStop(0.6, 'rgba(15, 23, 38, 0.08)');
        rg.addColorStop(1, 'rgba(15, 23, 38, 0)');
      } else {
        rg.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
        rg.addColorStop(0.65, 'rgba(0, 0, 0, 0.25)');
        rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      c.fillStyle = rg;
      c.beginPath();
      c.ellipse(W / 2, shadowY, dw * 0.4, dh * 0.075, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();

      c.save();
      c.shadowColor = state.backdrop === 'white' ? 'rgba(15, 25, 40, 0.20)' : 'rgba(0, 0, 0, 0.62)';
      c.shadowBlur = Math.round(W * 0.035);
      c.shadowOffsetY = Math.round(H * 0.018);
      c.drawImage(matteCanvas, dx, dy, dw, dh);
      c.restore();
    } else {
      c.drawImage(matteCanvas, dx, dy, dw, dh);
    }

    // 3. Interactive Before / After Split Loupe (Preview Only)
    if (!forExport && state.splitPercent > 0) {
      const splitX = (state.splitPercent / 100) * W;
      c.save();
      c.beginPath();
      c.rect(0, 0, splitX, H);
      c.clip();
      c.fillStyle = '#0d121a';
      c.fillRect(0, 0, splitX, H);
      c.drawImage(srcCanvas, dx, dy, dw, dh);
      c.restore();

      c.beginPath();
      c.moveTo(splitX, 0);
      c.lineTo(splitX, H);
      c.strokeStyle = '#19d8f0';
      c.lineWidth = 2.5;
      c.stroke();
    }

    // 4. Touch-Up Brush Cursor Ring (Preview Only)
    if (!forExport && (state.tool === 'erase' || state.tool === 'restore') && state.cursorStageX >= 0) {
      const rStage = (state.brushSize / 2) * (dw / state.srcW);
      c.save();
      c.beginPath();
      c.arc(state.cursorStageX, state.cursorStageY, Math.max(4, rStage), 0, Math.PI * 2);
      c.strokeStyle = state.tool === 'erase' ? '#f44336' : '#20d997';
      c.lineWidth = 2;
      c.stroke();
      c.restore();
    }
  }

  function downloadFullResPng() {
    const expCanvas = document.createElement('canvas');
    const expCtx = expCanvas.getContext('2d');
    renderCatalogStage(expCanvas, expCtx, true);

    const suffix = state.backdrop === 'checker' ? 'transparent' : state.backdrop;
    const filename = `${state.sourceName}-${suffix}-${expCanvas.width}x${expCanvas.height}.png`;

    expCanvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, 'image/png');
  }

  // =========================================================================
  // 5. FILE UPLOAD, MAGIC WAND & TOUCH-UP BRUSH INTERACTION
  // =========================================================================
  function loadUploadedImageFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        // Cap working resolution at 1400px max side for snappy real-time Sobel matting
        const maxDim = 1400;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        srcCanvas.width = Math.max(64, Math.round(img.width * scale));
        srcCanvas.height = Math.max(64, Math.round(img.height * scale));
        srcCtx.clearRect(0, 0, srcCanvas.width, srcCanvas.height);
        srcCtx.drawImage(img, 0, 0, srcCanvas.width, srcCanvas.height);

        state.sourceName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-') || 'product-cutout';
        clearDemoButtonHighlight();
        ingestCurrentSourceCanvas();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function stageEventToSourceCoords(ev) {
    const rect = stageCanvas.getBoundingClientRect();
    const stageX = ((ev.clientX - rect.left) / rect.width) * stageCanvas.width;
    const stageY = ((ev.clientY - rect.top) / rect.height) * stageCanvas.height;

    const dr = state.drawRect;
    const sx = ((stageX - dr.x) / dr.w) * state.srcW;
    const sy = ((stageY - dr.y) / dr.h) * state.srcH;
    return { stageX, stageY, sx, sy };
  }

  function applyBrushStroke(sx, sy) {
    if (!state.touchMask) return;
    const radius = state.brushSize / 2;
    const rSq = radius * radius;
    const targetVal = state.tool === 'erase' ? -1 : 1;

    const x0 = Math.max(0, Math.floor(sx - radius));
    const x1 = Math.min(state.srcW - 1, Math.ceil(sx + radius));
    const y0 = Math.max(0, Math.floor(sy - radius));
    const y1 = Math.min(state.srcH - 1, Math.ceil(sy + radius));

    for (let y = y0; y <= y1; y++) {
      const dy = y - sy;
      const row = y * state.srcW;
      for (let x = x0; x <= x1; x++) {
        const dx = x - sx;
        const dSq = dx * dx + dy * dy;
        if (dSq <= rSq) {
          const falloff = 1 - Math.sqrt(dSq) / radius;
          const strength = Math.min(1, falloff * 1.45);
          const cur = state.touchMask[row + x];
          state.touchMask[row + x] = cur + (targetVal - cur) * strength;
        }
      }
    }
    runAlphaMattingPipeline();
  }

  stageCanvas.addEventListener('pointerdown', (ev) => {
    const pt = stageEventToSourceCoords(ev);
    if (pt.sx < 0 || pt.sy < 0 || pt.sx >= state.srcW || pt.sy >= state.srcH) return;

    if (state.tool === 'wand') {
      addMagicWandCentroid(pt.sx, pt.sy);
    } else {
      state.isPainting = true;
      stageCanvas.setPointerCapture(ev.pointerId);
      applyBrushStroke(pt.sx, pt.sy);
    }
  });

  stageCanvas.addEventListener('pointermove', (ev) => {
    const pt = stageEventToSourceCoords(ev);
    state.cursorStageX = pt.stageX;
    state.cursorStageY = pt.stageY;

    if (state.isPainting && (state.tool === 'erase' || state.tool === 'restore')) {
      applyBrushStroke(pt.sx, pt.sy);
    } else if (state.tool !== 'wand') {
      renderCatalogStage(stageCanvas, stageCtx, false);
    }
  });

  stageCanvas.addEventListener('pointerup', () => {
    state.isPainting = false;
  });

  stageCanvas.addEventListener('pointerleave', () => {
    state.isPainting = false;
    state.cursorStageX = -1;
    renderCatalogStage(stageCanvas, stageCtx, false);
  });

  // Drag & Drop Image Support
  els.dropZone.addEventListener('dragover', (ev) => {
    ev.preventDefault();
    els.dropZone.classList.add('drag-over');
  });
  els.dropZone.addEventListener('dragleave', () => {
    els.dropZone.classList.remove('drag-over');
  });
  els.dropZone.addEventListener('drop', (ev) => {
    ev.preventDefault();
    els.dropZone.classList.remove('drag-over');
    if (ev.dataTransfer.files && ev.dataTransfer.files[0]) {
      loadUploadedImageFile(ev.dataTransfer.files[0]);
    }
  });

  // UI Control Bindings
  els.btnUpload.addEventListener('click', () => els.fileInput.click());
  els.fileInput.addEventListener('change', () => {
    if (els.fileInput.files && els.fileInput.files[0]) {
      loadUploadedImageFile(els.fileInput.files[0]);
    }
  });

  function clearDemoButtonHighlight() {
    [els.btnDemoWatch, els.btnDemoSneaker, els.btnDemoMug].forEach((b) => b.classList.remove('sc-btn-selected'));
  }

  els.btnDemoWatch.addEventListener('click', () => {
    clearDemoButtonHighlight();
    els.btnDemoWatch.classList.add('sc-btn-selected');
    generateDemoShot('watch');
  });

  els.btnDemoSneaker.addEventListener('click', () => {
    clearDemoButtonHighlight();
    els.btnDemoSneaker.classList.add('sc-btn-selected');
    generateDemoShot('sneaker');
  });

  els.btnDemoMug.addEventListener('click', () => {
    clearDemoButtonHighlight();
    els.btnDemoMug.classList.add('sc-btn-selected');
    generateDemoShot('mug');
  });

  document.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tool = btn.dataset.tool;
      document.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('active', b === btn));
      if (state.tool === 'wand') {
        els.stageToolHint.textContent = 'MAGIC WAND ACTIVE • CLICK ANY BACKGROUND SHADE ON IMAGE TO SAMPLE';
      } else if (state.tool === 'erase') {
        els.stageToolHint.textContent = 'BRUSH ERASE ACTIVE • PAINT OVER RESIDUAL BACKGROUND PIXELS';
      } else {
        els.stageToolHint.textContent = 'BRUSH RESTORE ACTIVE • PAINT TO RECOVER FOREGROUND SUBJECT DETAILS';
      }
      renderCatalogStage(stageCanvas, stageCtx, false);
    });
  });

  document.querySelectorAll('[data-ratio]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.aspectRatio = btn.dataset.ratio;
      document.querySelectorAll('[data-ratio]').forEach((b) => b.classList.toggle('active', b === btn));
      renderCatalogStage(stageCanvas, stageCtx, false);
    });
  });

  document.querySelectorAll('[data-bd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.backdrop = btn.dataset.bd;
      document.querySelectorAll('[data-bd]').forEach((b) => b.classList.toggle('active', b === btn));
      renderCatalogStage(stageCanvas, stageCtx, false);
    });
  });

  els.inputBrushSize.addEventListener('input', () => {
    state.brushSize = parseInt(els.inputBrushSize.value, 10);
    els.valBrushSize.textContent = `${state.brushSize} px`;
  });

  els.btnResetBrush.addEventListener('click', () => {
    if (state.touchMask) state.touchMask.fill(0);
    runAlphaMattingPipeline();
  });

  els.inputTolerance.addEventListener('input', () => {
    state.tolerance = parseInt(els.inputTolerance.value, 10);
    els.valTolerance.textContent = String(state.tolerance);
    runAlphaMattingPipeline();
  });

  els.inputRamp.addEventListener('input', () => {
    state.rampSoftness = parseInt(els.inputRamp.value, 10);
    els.valRamp.textContent = String(state.rampSoftness);
    runAlphaMattingPipeline();
  });

  els.inputSobel.addEventListener('input', () => {
    state.sobelFeather = parseInt(els.inputSobel.value, 10);
    els.valSobel.textContent = `${state.sobelFeather} px`;
    runAlphaMattingPipeline();
  });

  els.inputSpill.addEventListener('input', () => {
    const pct = parseInt(els.inputSpill.value, 10);
    state.spillStrength = pct / 100;
    els.valSpill.textContent = `${pct}%`;
    runAlphaMattingPipeline();
  });

  els.inputScale.addEventListener('input', () => {
    const pct = parseInt(els.inputScale.value, 10);
    state.productScale = pct / 100;
    els.valScale.textContent = `${pct}%`;
    renderCatalogStage(stageCanvas, stageCtx, false);
  });

  els.inputSplit.addEventListener('input', () => {
    state.splitPercent = parseInt(els.inputSplit.value, 10);
    els.valSplit.textContent =
      state.splitPercent === 0 ? '100% Cutout' : `${state.splitPercent}% Original`;
    renderCatalogStage(stageCanvas, stageCtx, false);
  });

  els.btnAutoResample.addEventListener('click', () => {
    sampleFourCorners();
    runAlphaMattingPipeline();
  });

  els.btnClearWand.addEventListener('click', () => {
    sampleFourCorners();
    runAlphaMattingPipeline();
  });

  els.btnDownloadPng.addEventListener('click', downloadFullResPng);

  // Boot with procedural Chrono-X Titanium Smartwatch shot ready!
  generateDemoShot('watch');
})();

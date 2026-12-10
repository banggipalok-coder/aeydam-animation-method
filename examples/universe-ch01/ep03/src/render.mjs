import {
  createRaster, cameraBasis, renderWorld, compositeActor, project,
  clamp, ease, depthFocus, postprocessFrame,
} from './world/raster.mjs';
import { sceneAt, actorSvg } from './scene.mjs';
import { drawHud } from './hud.mjs';
import { cinematicAtmosphere } from './atmosphere.mjs';

const names = ['neighborhood']; // EP03: Arunika street/halte/shop
export async function loadAssets(url) {
  const get = async p => {
    const r = await fetch(url(p));
    if (!r.ok) throw Error(`Asset ${p}: HTTP ${r.status}`);
    return r;
  };
  const meshes = {};
  await Promise.all(names.map(async n => meshes[n] = new Float32Array(await (await get(`meshes/${n}.bin`)).arrayBuffer())));
  const cues = await get('meshes/subtitle-cues.json').then(r => r.json());
  // EP02 city has no baked shadow atlas (numba unavailable); contact AO +
  // actor shading carry grounding. Honest limit noted in QC.
  return { meshes, shadow: null, cues: cues.cues };
}

function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// Held poses / inserts repeat the identical SVG across frames; decoding is
// deterministic, so reuse the last decoded texture for an identical SVG
// string instead of re-rasterising 1400x1620 every frame.
let lastTexture = { svg: null, tex: null };
async function texture(actor, cache, platform) {
  if (!actor) return null;
  const svg = actorSvg(actor)
    .replace(/viewBox="0 0 410 810"/g, 'viewBox="-138 0 700 810"')
    .replace(/width="410" height="810"/, 'width="700" height="810"');
  if (svg === lastTexture.svg) return lastTexture.tex;
  const ctx = cache.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, cache.width, cache.height);
  if (platform) {
    const img = await platform.decodeSVG(svg);
    ctx.drawImage(img, 0, 0, cache.width, cache.height);
  } else {
    const img = new Image();
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    try {
      img.src = url;
      await img.decode();
      ctx.drawImage(img, 0, 0, cache.width, cache.height);
    } finally { URL.revokeObjectURL(url); }
  }
  const tex = ctx.getImageData(0, 0, cache.width, Math.round(cache.height * 790 / 810));
  lastTexture = { svg, tex };
  return tex;
}

const FONT = 'Inter, "Inter var", system-ui, sans-serif';
function text(ctx, s, x, y, size = 30, col = '#fff', weight = 600, align = 'center') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col;
  ctx.fillText(s, x, y);
}
function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function worldVisible(g, c, p) {
  const [x, y, z] = project(c, p);
  if (z <= 0.13 || x < 0 || y < 0 || x >= g.w || y >= g.h) return null;
  const d = g.depth[(y | 0) * g.w + (x | 0)];
  return d > (1 / z) * 1.04 + 0.0015 ? null : [x, y, z];
}

// Reciprocal camera depth of a planar quad at a screen point (affine in
// screen space), or null outside the quad.  Corners are [sx, sy, z] in
// TL, TR, BR, BL order.
function quadRecipDepth(corners, x, y) {
  const tri = (p, q, r) => {
    const den = (q[1] - r[1]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[1] - r[1]);
    if (Math.abs(den) < 1e-9) return null;
    const l1 = ((q[1] - r[1]) * (x - r[0]) + (r[0] - q[0]) * (y - r[1])) / den;
    const l2 = ((r[1] - p[1]) * (x - r[0]) + (p[0] - r[0]) * (y - r[1])) / den;
    const l3 = 1 - l1 - l2;
    if (l1 < -0.02 || l2 < -0.02 || l3 < -0.02) return null;
    return l1 / p[2] + l2 / q[2] + l3 / r[2];
  };
  const [a, b, d, e] = corners;
  const first = tri(a, b, d);
  return first !== null ? first : tri(a, d, e);
}

// Area of a screen-space polygon (shoelace), and the same polygon clipped
// to the viewport (Sutherland-Hodgman).  Used to measure what fraction of
// the TV quad is actually in frame, instead of trusting its bounding box.
function polygonArea(points) {
  let a = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i], [x2, y2] = points[(i + 1) % points.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a / 2);
}
function clipToViewport(points, w, h) {
  const edges = [
    [p => p[0] >= 0, (a, b) => [0, a[1] + (0 - a[0]) / (b[0] - a[0]) * (b[1] - a[1])]],
    [p => p[0] <= w, (a, b) => [w, a[1] + (w - a[0]) / (b[0] - a[0]) * (b[1] - a[1])]],
    [p => p[1] >= 0, (a, b) => [a[0] + (0 - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), 0]],
    [p => p[1] <= h, (a, b) => [a[0] + (h - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), h]],
  ];
  let poly = points;
  for (const [inside, intersect] of edges) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const cur = poly[i], prev = poly[(i + poly.length - 1) % poly.length];
      if (inside(cur)) {
        if (!inside(prev)) out.push(intersect(prev, cur));
        out.push(cur);
      } else if (inside(prev)) out.push(intersect(prev, cur));
    }
    poly = out;
    if (!poly.length) break;
  }
  return poly;
}

// TV picture (morning news + ticker + scanlines + glass reflection) drawn
// on the projected screen quad in EVERY living-room shot, not only the TV
// insert — QC frame 630 is a dialogue shot and the set was blank cyan.
// The canvas layer sits after the raster, so visibility is masked against
// the depth buffer in small cells (run-length merged): wherever the actor
// or furniture is nearer than the screen plane, no TV content is painted
// over them.  The raster also shades a procedural news picture into the
// emissive face itself, so masked edge cells never show blank cyan.
//
// QC full-frame defect (food insert, frame 800): the set has mostly left
// the top of frame — only the bottom strip of the quad is in frame
// (~15% of its area) — but the lower-third headline/ticker are laid out
// from the full projected bounding box, so that strip carries full-size
// readable text straight through the HUD header/pill.  The text was
// inside the quad and depth-masked, yet read as a leak over the HUD.
// Fix: measure the fraction of the quad that is both in frame and
// depth-visible; when the lower-third band enters the HUD zone while
// most of the screen is out of frame or occluded, fade the readable
// text (headline/rule/ticker) out.  The picture, scanlines and
// reflection stay clipped to quad + depth mask as before, and shots
// where the band sits below the HUD (630/1000, side-cropped dialogue
// shots) keep full-strength text with no threshold pop.
function drawTvScreen(ctx, g, c, sec, w, h) {
  const corners = [[-0.33, 1.64, -2.727], [1.23, 1.64, -2.727], [1.23, 0.80, -2.727], [-0.33, 0.80, -2.727]]
    .map(p => project(c, p));
  // Any corner at/behind the near plane: the projected quad flips and
  // cannot be trusted, so no overlay at all.
  if (!corners.every(p => p[2] > 0.13)) return false;
  const x = Math.min(...corners.map(p => p[0])), y = Math.min(...corners.map(p => p[1]));
  const ww = Math.max(...corners.map(p => p[0])) - x, hh = Math.max(...corners.map(p => p[1])) - y;
  if (ww < 24 || hh < 14 || x + ww < 0 || y + hh < 0 || x > w || y > h) return false;
  const quadArea = polygonArea(corners);
  const inFrameArea = polygonArea(clipToViewport(corners, w, h));
  if (quadArea <= 0 || inFrameArea <= 0) return false;
  const cell = Math.max(3, Math.round(w / 270));
  const runs = [];
  let runsArea = 0;
  // Depth-mask cells only where the quad can be seen: viewport ∩ bbox,
  // keeping the original cell grid alignment.
  const gx = x + Math.max(0, Math.ceil((0 - x) / cell)) * cell;
  const gy = y + Math.max(0, Math.ceil((0 - y) / cell)) * cell;
  const xEnd = Math.min(x + ww, w), yEnd = Math.min(y + hh, h);
  for (let cy = gy; cy < yEnd; cy += cell) {
    let runStart = null;
    for (let cx = gx; cx <= xEnd; cx += cell) {
      const mx = cx + cell / 2, my = cy + cell / 2;
      let vis = false;
      if (cx < xEnd && mx >= 0 && my >= 0 && mx < g.w && my < g.h) {
        const expected = quadRecipDepth(corners, mx, my);
        if (expected !== null) {
          const d = g.depth[(my | 0) * g.w + (mx | 0)];
          vis = d > expected * 0.965 && d < expected * 1.035 + 0.0012;
        }
      }
      if (vis && runStart === null) runStart = cx;
      if (!vis && runStart !== null) {
        runs.push([runStart, cy, cx - runStart, cell]);
        runsArea += (cx - runStart) * cell;
        runStart = null;
      }
    }
    if (runStart !== null) {
      runs.push([runStart, cy, xEnd - runStart, cell]);
      runsArea += (xEnd - runStart) * cell;
    }
  }
  if (!runs.length) return false;
  // Fraction of the whole screen actually shown (in frame + not occluded).
  const shown = clamp(Math.min(inFrameArea, runsArea) / quadArea);
  // HUD header/pill zone (hud.mjs compact header: scrim to y=168/1920).
  // Only when the lower-third band reaches into it AND most of the screen
  // is gone does the readable text fade: full at shown>=0.46 (headline
  // still clear below the pill), gone at shown<=0.26 — before the rising
  // headline can sit behind the pill (frame 800 is ~0.15).
  const bandTop = y + hh * 0.72;
  const textAlpha = bandTop < h * 168 / 1920 && y + hh > 0
    ? ease((shown - 0.26) / 0.20)
    : 1;
  const [a, b, d, e] = corners;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  for (const p of [b, d, e]) ctx.lineTo(p[0], p[1]);
  ctx.closePath(); ctx.clip();
  ctx.beginPath();
  for (const [rx, ry, rw, rh] of runs) ctx.rect(rx, ry, rw, rh);
  ctx.clip();
  const gg = ctx.createLinearGradient(x, y, x + ww, y + hh);
  gg.addColorStop(0, '#335f70'); gg.addColorStop(0.6, '#5d8b96'); gg.addColorStop(1, '#7fa8ad');
  ctx.fillStyle = gg; ctx.fillRect(x, y, ww, hh);
  // Studio backdrop shapes with soft vertical falloff.
  const panel = ctx.createLinearGradient(x, y + hh * 0.08, x, y + hh * 0.66);
  panel.addColorStop(0, 'rgba(196,222,222,.85)');
  panel.addColorStop(1, 'rgba(150,188,192,.55)');
  ctx.fillStyle = panel;
  ctx.fillRect(x + ww * 0.08, y + hh * 0.10, ww * 0.32, hh * 0.52);
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = `rgba(101,139,149,${0.75 - k * 0.14})`;
    ctx.fillRect(x + ww * (0.47 + k * 0.13), y + hh * (0.25 - k * 0.04), ww * 0.09, hh * 0.38);
  }
  // Presenter silhouette block.
  ctx.fillStyle = 'rgba(38,58,72,.88)';
  ctx.beginPath(); ctx.arc(x + ww * 0.24, y + hh * 0.34, ww * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + ww * 0.24, y + hh * 0.56, ww * 0.095, Math.PI, 2 * Math.PI); ctx.fill();
  ctx.fillStyle = '#2c4656';
  ctx.fillRect(x, y + hh * 0.72, ww, hh * 0.28);
  // Readable lower-third text only while the screen is substantially
  // shown or its band is clear of the HUD (see textAlpha above); the
  // band itself remains, matching the raster picture underneath.
  if (textAlpha > 0.01) {
    ctx.globalAlpha = textAlpha;
    ctx.font = `700 ${Math.max(7, ww * 0.062)}px ${FONT}`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f4e9cb';
    ctx.fillText('ARUNIKA · BERITA PAGI', x + ww * 0.04, y + hh * 0.815);
    ctx.fillStyle = '#e0b863';
    ctx.fillRect(x + ww * 0.04, y + hh * 0.885, ww * 0.92, Math.max(1, hh * 0.012));
    ctx.font = `500 ${Math.max(6, ww * 0.042)}px ${FONT}`;
    ctx.fillStyle = 'rgba(244,233,203,.92)';
    const ticker = 'JALAN KOMPLEKS SEPI · WARGA BELUM TERLIHAT · CUACA CERAH PAGI INI · ';
    const tw = ctx.measureText(ticker).width;
    const off = (sec * ww * 0.16) % tw;
    ctx.fillText(ticker + ticker, x + ww * 0.04 - off, y + hh * 0.945);
    // Live bug + broadcast clock (direction v3.4): the set is not just
    // on, it is broadcasting *now* to nobody.  Same textAlpha gate as
    // the headline, and only when the quad is wide enough to read.
    if (ww > 260) {
      const bugW = ww * 0.20, bugH = Math.max(14, hh * 0.075);
      const bugX = x + ww - bugW - ww * 0.035, bugY = y + hh * 0.045;
      ctx.fillStyle = 'rgba(178,44,36,.92)';
      ctx.beginPath(); ctx.roundRect(bugX, bugY, bugW, bugH, bugH * 0.28); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${0.55 + 0.45 * Math.max(0, Math.sin(sec * 3.2))})`;
      ctx.beginPath(); ctx.arc(bugX + bugH * 0.52, bugY + bugH / 2, bugH * 0.17, 0, Math.PI * 2); ctx.fill();
      ctx.font = `700 ${bugH * 0.52}px ${FONT}`;
      ctx.fillStyle = '#fff5e4';
      ctx.fillText('LANGSUNG', bugX + bugH * 0.85, bugY + bugH / 2 + 1);
      ctx.font = `600 ${Math.max(7, ww * 0.040)}px ${FONT}`;
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(244,233,203,.92)';
      ctx.fillText('06.43', x + ww * 0.96, y + hh * 0.815);
      ctx.textAlign = 'left';
    }
    ctx.globalAlpha = 1;
  }
  // Scanlines + glass reflection + screen vignette.
  ctx.fillStyle = 'rgba(10,24,32,.10)';
  for (let ly = y; ly < y + hh; ly += Math.max(3, hh / 90)) ctx.fillRect(x, ly, ww, 1);
  const refl = ctx.createLinearGradient(x, y, x + ww * 0.75, y + hh);
  refl.addColorStop(0, 'rgba(255,255,255,.15)');
  refl.addColorStop(0.5, 'rgba(255,255,255,.03)');
  refl.addColorStop(0.75, 'rgba(255,255,255,0)');
  ctx.fillStyle = refl; ctx.fillRect(x, y, ww, hh);
  const vig = ctx.createRadialGradient(x + ww / 2, y + hh / 2, hh * 0.32, x + ww / 2, y + hh / 2, ww * 0.72);
  vig.addColorStop(0, 'rgba(8,20,28,0)');
  vig.addColorStop(1, 'rgba(8,20,28,.26)');
  ctx.fillStyle = vig; ctx.fillRect(x, y, ww, hh);
  ctx.restore();
  return true;
}

// ---- EP03 inserts: message / sender check / typing / own-number call ----
function wrapText(ctx, str, x, y, maxW, lh, size, col, weight=600, align='left') {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = col;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  const words = str.split(' '); let line = '', yy = y;
  for (const wd of words) {
    const test = line ? line + ' ' + wd : wd;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = wd; yy += lh; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}
function drawPhoneEP03(ctx, sec, mode, w, h) {
  ctx.save(); ctx.scale(w / 1080, h / 1920);
  const bg = ctx.createLinearGradient(0, 260, 0, 1750);
  bg.addColorStop(0, 'rgba(10,22,30,.12)'); bg.addColorStop(1, 'rgba(10,22,30,.55)');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1920);
  const dy = 6 * Math.sin(sec * 1.7);
  ctx.translate(540, 945 + dy); ctx.rotate(-0.045 + 0.012 * Math.sin(sec));
  // Hand behind phone (two thumbs when typing).
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 22;
  const hand = ctx.createLinearGradient(100, 140, 320, 430);
  hand.addColorStop(0, '#f0b78c'); hand.addColorStop(1, '#c2825f');
  ctx.fillStyle = hand; ctx.beginPath();
  ctx.moveTo(130, 360); ctx.bezierCurveTo(185, 265, 220, 175, 265, 182);
  ctx.bezierCurveTo(308, 190, 306, 232, 296, 325); ctx.lineTo(255, 565); ctx.lineTo(128, 582);
  ctx.bezierCurveTo(86, 505, 90, 445, 130, 360); ctx.fill();
  if (mode === 'typing') { ctx.beginPath();
    ctx.moveTo(-130, 360); ctx.bezierCurveTo(-185, 265, -220, 175, -265, 182);
    ctx.bezierCurveTo(-308, 190, -306, 232, -296, 325); ctx.lineTo(-255, 565); ctx.lineTo(-128, 582);
    ctx.bezierCurveTo(-86, 505, -90, 445, -130, 360); ctx.fill(); }
  ctx.shadowBlur = 0;
  // Bezel + screen (520x1040).
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 30;
  rr(ctx, -260, -520, 520, 1040, 62, '#141f28'); ctx.shadowBlur = 0;
  const bezel = ctx.createLinearGradient(-260, -520, 260, 520);
  bezel.addColorStop(0, '#5d6d72'); bezel.addColorStop(0.5, '#2b3942'); bezel.addColorStop(1, '#46555e');
  rr(ctx, -251, -511, 502, 1022, 56, bezel);
  const screen = ctx.createLinearGradient(0, -495, 0, 495);
  screen.addColorStop(0, '#2a4a58'); screen.addColorStop(0.55, '#1d3542'); screen.addColorStop(1, '#132631');
  rr(ctx, -236, -496, 472, 992, 50, screen);
  ctx.save(); ctx.beginPath(); ctx.roundRect(-236, -496, 472, 992, 50); ctx.clip();
  const refl = ctx.createLinearGradient(-300, -520, 200, 280);
  refl.addColorStop(0, 'rgba(255,255,255,.14)'); refl.addColorStop(0.45, 'rgba(255,255,255,.04)');
  refl.addColorStop(0.7, 'rgba(255,255,255,0)'); ctx.fillStyle = refl; ctx.fillRect(-236, -496, 472, 992);
  ctx.restore();
  rr(ctx, -55, -482, 110, 26, 13, '#101d26');
  const clock = sec < 10.8 ? '06.49' : '06.50';
  text(ctx, clock, -168, -442, 28, '#e5f0ef', 600);
  ctx.fillStyle = 'rgba(229,240,239,.85)';
  for (let i = 0; i < 4; i++) ctx.fillRect(138 + i * 12, -434 - i * 4, 7, 7 + i * 4);
  ctx.strokeStyle = 'rgba(229,240,239,.7)'; ctx.lineWidth = 2; ctx.strokeRect(196, -450, 38, 18);
  ctx.fillRect(199, -447, 25, 12);
  const MSG = 'Adam, kalau kamu masih bisa membaca pesan ini, jangan percaya siapa pun yang kamu temui.';
  if (mode === 'message' || mode === 'typing') {
    // Chat header.
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(-236, -410, 472, 92);
    const av = ctx.createRadialGradient(-178, -372, 6, -168, -364, 42);
    av.addColorStop(0, '#9db8ba'); av.addColorStop(1, '#6d8a90');
    ctx.fillStyle = av; ctx.beginPath(); ctx.arc(-168, -364, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2ece7'; ctx.beginPath(); ctx.arc(-168, -374, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-168, -346, 20, Math.PI, 2 * Math.PI); ctx.fill();
    text(ctx, 'Adam (Saya)', -118, -382, 34, '#ffffff', 800, 'left');
    text(ctx, '+62 812-••••-••47', -118, -344, 25, '#b9cfca', 600, 'left');
    text(ctx, 'Hari ini', 0, -282, 23, 'rgba(185,207,202,.85)', 600);
    // Incoming bubble: full Bible message, readable.
    const pulse = 0.5 + 0.5 * Math.sin(sec * 3.4);
    ctx.shadowColor = `rgba(242,201,76,${0.25 + 0.3 * pulse})`; ctx.shadowBlur = mode === 'message' ? 18 : 6;
    rr(ctx, -208, -252, 392, mode === 'message' ? 288 : 196, 26, '#f4eedd'); ctx.shadowBlur = 0;
    wrapText(ctx, MSG, -182, mode === 'message' ? -196 : -214, 342, 42, 33, '#22303a', 650);
    text(ctx, '06.49', 164, mode === 'message' ? 14 : -84, 22, '#7a6a4a', 600, 'right');
  }
  if (mode === 'message') {
    text(ctx, 'Pesan baru · nomor sendiri', 0, 96, 26, '#f0d9a0', 700);
    // Reply field hint.
    rr(ctx, -208, 146, 352, 62, 31, 'rgba(255,255,255,.12)');
    text(ctx, 'Balas pesan…', -182, 178, 27, 'rgba(220,232,228,.75)', 500, 'left');
    ctx.fillStyle = '#38616e'; ctx.beginPath(); ctx.arc(192, 177, 31, 0, Math.PI * 2); ctx.fill();
    text(ctx, '➤', 192, 178, 28, '#fff', 700);
  }
  if (mode === 'check') {
    text(ctx, 'Info kontak', 0, -356, 30, '#cfe0dc', 600);
    const av = ctx.createRadialGradient(-26, -292, 8, 0, -262, 84);
    av.addColorStop(0, '#9db8ba'); av.addColorStop(1, '#6d8a90');
    ctx.fillStyle = av; ctx.beginPath(); ctx.arc(0, -262, 76, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2ece7'; ctx.beginPath(); ctx.arc(0, -282, 27, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -222, 42, Math.PI, 2 * Math.PI); ctx.fill();
    text(ctx, 'Adam (Saya)', 0, -146, 46, '#ffffff', 800);
    const hl = ease((sec - 8.7) / 0.5);
    rr(ctx, -196, -108, 392, 64, 16, `rgba(242,201,76,${0.16 + 0.3 * hl})`);
    text(ctx, '+62 812-••••-••47', 0, -76, 36, '#ffe9b0', 800);
    const rows = [['Nomor Anda', '+62 812-••••-••47'], ['Pengirim', 'Nomor yang sama'], ['Status', 'Tidak dikenal']];
    rows.forEach((r, i) => {
      const a = ease((sec - 9.1 - i * 0.45) / 0.4);
      ctx.globalAlpha = a;
      text(ctx, r[0], -196, 6 + i * 74, 25, '#9fc0ba', 600, 'left');
      text(ctx, r[1], -196, 40 + i * 74, 30, i === 1 ? '#f0b49a' : '#eef4f0', 750, 'left');
      ctx.globalAlpha = 1;
    });
    // Tap ripple on number.
    if (sec > 8.55 && sec < 9.5) { const fp = (sec - 8.55) / 0.95;
      ctx.strokeStyle = `rgba(255,233,176,${0.7 * (1 - fp)})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(120, -76, 14 + 46 * ease(fp), 0, Math.PI * 2); ctx.stroke(); }
    text(ctx, '⚠ Nomor pengirim = nomor Anda', 0, 268, 28, '#f0b49a', 750);
  }
  if (mode === 'typing') {
    const FULL = 'Lo siapa? Kenapa nomornya sama kayak nomor gue?';
    const sent = sec >= 19.3;
    const nChars = sent ? FULL.length : Math.max(0, Math.floor((sec - 15.45) / 3.55 * FULL.length));
    const typed = FULL.slice(0, nChars);
    if (sent) {
      rr(ctx, -60, -18, 268, 168, 26, '#2e6b5e');
      wrapText(ctx, FULL, -36, 22, 222, 38, 30, '#eafff5', 600);
      text(ctx, 'Terkirim 06.50 ✓', 188, 176, 23, '#9fd8c8', 600, 'right');
    } else {
      rr(ctx, -208, -18, 352, 62, 31, 'rgba(255,255,255,.14)');
      const shown = typed.length > 26 ? '…' + typed.slice(-25) : typed;
      text(ctx, shown || 'Balas pesan…', -182, 14, 26, typed ? '#ffffff' : 'rgba(220,232,228,.75)', 550, 'left');
      if (Math.floor(sec * 2) % 2 === 0) { ctx.fillStyle = '#f2c94c';
        ctx.font = `550 26px ${FONT}`; const tw = ctx.measureText(shown).width;
        ctx.fillRect(-180 + tw + 3, -2, 3, 32); }
      ctx.fillStyle = nChars > 4 ? '#2e9b7e' : '#38616e';
      ctx.beginPath(); ctx.arc(192, 13, 31, 0, Math.PI * 2); ctx.fill();
      text(ctx, '➤', 192, 14, 28, '#fff', 700);
    }
    // Keyboard with key flashes synced to typed chars.
    const kbY = sent ? 300 : 96, rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    ctx.fillStyle = 'rgba(16,29,38,.72)'; ctx.fillRect(-236, kbY - 14, 472, 330);
    const lastCh = typed.slice(-1).toLowerCase();
    rows.forEach((row, r) => {
      const kw = 42, gap = 5, total = row.length * (kw + gap) - gap;
      [...row].forEach((ch, i) => {
        const x = -total / 2 + i * (kw + gap), y = kbY + r * 74;
        const active = !sent && ch === lastCh && (sec * 30) % 9 < 5;
        rr(ctx, x, y, kw, 60, 10, active ? '#f2c94c' : 'rgba(255,255,255,.16)');
        text(ctx, ch, x + kw / 2, y + 31, 26, active ? '#22303a' : '#e5f0ef', 650);
      });
    });
    rr(ctx, -120, kbY + 222, 240, 56, 12, 'rgba(255,255,255,.16)');
    text(ctx, 'spasi', 0, kbY + 251, 24, '#b9cfca', 600);
    // Two thumbs tapping alternately over keyboard.
    if (!sent) for (const side of [-1, 1]) {
      const tap = Math.max(0, Math.sin(sec * 11 + (side > 0 ? 0 : Math.PI)));
      const tx = side * (120 + 40 * Math.sin(sec * 2.3 + side)), ty = kbY + 190 - tap * 26;
      const tg = ctx.createLinearGradient(tx - 30, ty - 60, tx + 30, ty + 60);
      tg.addColorStop(0, '#eeb086'); tg.addColorStop(1, '#c98a63'); ctx.fillStyle = tg;
      ctx.beginPath(); ctx.ellipse(tx, ty, 34, 58, side * 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,235,220,.55)';
      ctx.beginPath(); ctx.ellipse(tx - side * 8, ty - 38, 11, 15, side * 0.35, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (mode === 'owncall') {
    text(ctx, 'Panggilan keluar', 0, -356, 30, '#cfe0dc', 600);
    const av = ctx.createRadialGradient(-26, -292, 8, 0, -262, 84);
    av.addColorStop(0, '#9db8ba'); av.addColorStop(1, '#6d8a90');
    ctx.fillStyle = av; ctx.beginPath(); ctx.arc(0, -262, 76, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2ece7'; ctx.beginPath(); ctx.arc(0, -282, 27, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -222, 42, Math.PI, 2 * Math.PI); ctx.fill();
    text(ctx, 'Adam (Saya)', 0, -146, 46, '#ffffff', 800);
    text(ctx, '+62 812-••••-••47', 0, -98, 29, '#b9cfca', 600);
    const failAt = 26.9;
    text(ctx, sec < failAt ? 'Memanggil…' : 'Tidak ada jawaban', 0, -30, 32,
         sec < failAt ? '#b9cfca' : '#f0b49a', 650);
    if (sec < failAt) {
      const el = Math.max(0, sec - 23.6);
      text(ctx, `00:${String(Math.floor(el)).padStart(2, '0')}`, 0, 18, 27, 'rgba(185,207,202,.9)', 600);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = `rgba(202,228,219,${0.22 + 0.55 * Math.max(0, Math.sin(sec * 5 - i * 1.5))})`;
        ctx.beginPath(); ctx.arc(-24 + i * 24, 62, 5, 0, Math.PI * 2); ctx.fill();
      }
    } else text(ctx, 'Nomor sendiri tidak menjawab', 0, 22, 26, 'rgba(240,180,154,.9)', 600);
    for (const [cxBtn, glyph] of [[-140, 'M'], [140, 'S']]) {
      ctx.fillStyle = 'rgba(255,255,255,.13)';
      ctx.beginPath(); ctx.arc(cxBtn, 250, 40, 0, Math.PI * 2); ctx.fill();
      text(ctx, glyph, cxBtn, 251, 26, 'rgba(235,244,242,.9)', 700);
    }
    if (sec >= failAt && sec < failAt + 0.95) { const fp = (sec - failAt) / 0.95;
      ctx.strokeStyle = `rgba(224,110,100,${0.5 * (1 - fp)})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 250, 50 + 60 * ease(fp), 0, Math.PI * 2); ctx.stroke(); }
    ctx.shadowColor = 'rgba(199,80,78,.5)'; ctx.shadowBlur = 18;
    ctx.fillStyle = '#c7504e'; ctx.beginPath(); ctx.arc(0, 250, 49, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; text(ctx, '×', 0, 250, 58, '#fff', 600);
  }
  rr(ctx, -70, 462, 140, 7, 3.5, 'rgba(200,220,220,.75)');
  // Thumb over bezel edge (not typing: thumbs are on keyboard).
  if (mode !== 'typing') {
    const thumb = ctx.createLinearGradient(190, 170, 260, 300);
    thumb.addColorStop(0, '#eeb086'); thumb.addColorStop(1, '#c98a63'); ctx.fillStyle = thumb;
    ctx.beginPath(); ctx.moveTo(244, 205);
    ctx.bezierCurveTo(226, 166, 203, 168, 191, 193);
    ctx.bezierCurveTo(172, 220, 188, 278, 214, 292);
    ctx.bezierCurveTo(240, 305, 262, 260, 244, 205); ctx.fill();
    ctx.fillStyle = 'rgba(255,235,220,.55)';
    ctx.beginPath(); ctx.ellipse(217, 196, 11, 15, -0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
// ---- EP03 shop TV: looping broadcast, frozen 03.17 (passive snapshot) ----
function drawShopTv(ctx, g, c, sec, w, h) {
  const corners = [[-7.315, 1.90, 14.39], [-7.315, 1.90, 15.81], [-7.315, 1.04, 15.81], [-7.315, 1.04, 14.39]]
    .map(p => project(c, p));
  if (!corners.every(p => p[2] > 0.13)) return false;
  const x = Math.min(...corners.map(p => p[0])), y = Math.min(...corners.map(p => p[1]));
  const ww = Math.max(...corners.map(p => p[0])) - x, hh = Math.max(...corners.map(p => p[1])) - y;
  if (ww < 30 || hh < 18 || x + ww < 0 || y + hh < 0 || x > w || y > h) return false;
  const cell = Math.max(3, Math.round(w / 270)), runs = [];
  const gx = x + Math.max(0, Math.ceil((0 - x) / cell)) * cell;
  const gy = y + Math.max(0, Math.ceil((0 - y) / cell)) * cell;
  const xEnd = Math.min(x + ww, w), yEnd = Math.min(y + hh, h);
  for (let cy = gy; cy < yEnd; cy += cell) {
    let runStart = null;
    for (let cx = gx; cx <= xEnd; cx += cell) {
      const mx = cx + cell / 2, my = cy + cell / 2; let vis = false;
      if (cx < xEnd && mx >= 0 && my >= 0 && mx < g.w && my < g.h) {
        const expected = quadRecipDepth(corners, mx, my);
        if (expected !== null) {
          const d = g.depth[(my | 0) * g.w + (mx | 0)];
          // Allow storefront glass just in front of screen; actor (much nearer) blocks.
          vis = d > expected * 0.94 && d < expected * 1.30 + 0.0012;
        }
      }
      if (vis && runStart === null) runStart = cx;
      if (!vis && runStart !== null) { runs.push([runStart, cy, cx - runStart, cell]); runStart = null; }
    }
    if (runStart !== null) runs.push([runStart, cy, xEnd - runStart, cell]);
  }
  if (!runs.length) return false;
  const phase = ((sec - 45.8) % 4.2 + 4.2) % 4.2;      // 4.2s broadcast loop
  const [a, b, d, e] = corners;
  ctx.save();
  ctx.beginPath(); ctx.moveTo(a[0], a[1]);
  for (const p of [b, d, e]) ctx.lineTo(p[0], p[1]);
  ctx.closePath(); ctx.clip();
  ctx.beginPath(); for (const [rx, ry, rw, rh] of runs) ctx.rect(rx, ry, rw, rh); ctx.clip();
  const gg = ctx.createLinearGradient(x, y, x + ww, y + hh);
  gg.addColorStop(0, '#335f70'); gg.addColorStop(0.6, '#5d8b96'); gg.addColorStop(1, '#7fa8ad');
  ctx.fillStyle = gg; ctx.fillRect(x, y, ww, hh);
  const panel = ctx.createLinearGradient(x, y + hh * 0.08, x, y + hh * 0.66);
  panel.addColorStop(0, 'rgba(196,222,222,.85)'); panel.addColorStop(1, 'rgba(150,188,192,.55)');
  ctx.fillStyle = panel; ctx.fillRect(x + ww * 0.08, y + hh * 0.10, ww * 0.32, hh * 0.52);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = `rgba(101,139,149,${0.75 - k * 0.14})`;
    ctx.fillRect(x + ww * (0.47 + k * 0.13), y + hh * (0.25 - k * 0.04), ww * 0.09, hh * 0.38); }
  // Presenter: gesture is a pure function of loop phase -> visibly repeats.
  const nod = Math.sin(phase / 4.2 * Math.PI * 4) * hh * 0.012;
  ctx.fillStyle = 'rgba(38,58,72,.88)';
  ctx.beginPath(); ctx.arc(x + ww * 0.24, y + hh * 0.34 + nod, ww * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + ww * 0.24, y + hh * 0.56, ww * 0.095, Math.PI, 2 * Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(38,58,72,.85)'; ctx.lineWidth = Math.max(2, ww * 0.016); ctx.lineCap = 'round';
  const armA = -0.5 + 0.45 * Math.sin(phase / 4.2 * Math.PI * 2);
  ctx.beginPath(); ctx.moveTo(x + ww * 0.29, y + hh * 0.50);
  ctx.lineTo(x + ww * (0.29 + 0.10 * Math.cos(armA)), y + hh * (0.50 + 0.16 * Math.sin(armA))); ctx.stroke();
  ctx.fillStyle = '#2c4656'; ctx.fillRect(x, y + hh * 0.72, ww, hh * 0.28);
  if (ww > 200) {
    ctx.font = `700 ${Math.max(8, ww * 0.058)}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f4e9cb'; ctx.fillText('PAGI ARUNIKA', x + ww * 0.04, y + hh * 0.80);
    ctx.fillStyle = '#e0b863'; ctx.fillRect(x + ww * 0.04, y + hh * 0.865, ww * 0.92, Math.max(1, hh * 0.012));
    ctx.font = `600 ${Math.max(7, ww * 0.042)}px ${FONT}`; ctx.fillStyle = 'rgba(244,233,203,.95)';
    const ticker = 'LALU LINTAS LANCAR PAGI INI · CUACA CERAH · ';
    const tw = ctx.measureText(ticker).width;
    const off = (phase * ww * 0.16) % tw;   // ticker resets with loop
    ctx.fillText(ticker + ticker, x + ww * 0.04 - off, y + hh * 0.925);
    // Loop progress bar: fills then snaps back at reset.
    ctx.fillStyle = 'rgba(244,233,203,.35)'; ctx.fillRect(x, y + hh * 0.972, ww, Math.max(2, hh * 0.02));
    ctx.fillStyle = '#e0b863'; ctx.fillRect(x, y + hh * 0.972, ww * phase / 4.2, Math.max(2, hh * 0.02));
    if (ww > 300) {
      const bugW = ww * 0.20, bugH = Math.max(15, hh * 0.08);
      const bugX = x + ww - bugW - ww * 0.035, bugY = y + hh * 0.045;
      ctx.fillStyle = 'rgba(178,44,36,.92)';
      ctx.beginPath(); ctx.roundRect(bugX, bugY, bugW, bugH, bugH * 0.28); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${0.55 + 0.45 * Math.max(0, Math.sin(phase * 3.2))})`;
      ctx.beginPath(); ctx.arc(bugX + bugH * 0.52, bugY + bugH / 2, bugH * 0.17, 0, Math.PI * 2); ctx.fill();
      ctx.font = `700 ${bugH * 0.52}px ${FONT}`; ctx.fillStyle = '#fff5e4';
      ctx.fillText('LANGSUNG', bugX + bugH * 0.85, bugY + bugH / 2 + 1);
      // Frozen broadcast clock: passive snapshot 03.17 (canon).
      ctx.font = `800 ${Math.max(9, ww * 0.055)}px ${FONT}`; ctx.textAlign = 'right';
      ctx.fillStyle = '#ffe9b0'; ctx.fillText('03.17', x + ww * 0.96, y + hh * 0.80);
      ctx.textAlign = 'left';
    }
  }
  // Clean loop-reset flash (broadcast cut, not glitch).
  if (phase < 0.09) { ctx.fillStyle = `rgba(240,248,248,${0.55 * (1 - phase / 0.09)})`; ctx.fillRect(x, y, ww, hh); }
  ctx.fillStyle = 'rgba(10,24,32,.10)';
  for (let ly = y; ly < y + hh; ly += Math.max(3, hh / 90)) ctx.fillRect(x, ly, ww, 1);
  const refl = ctx.createLinearGradient(x, y, x + ww * 0.75, y + hh);
  refl.addColorStop(0, 'rgba(255,255,255,.15)'); refl.addColorStop(0.5, 'rgba(255,255,255,.03)');
  refl.addColorStop(0.75, 'rgba(255,255,255,0)'); ctx.fillStyle = refl; ctx.fillRect(x, y, ww, hh);
  ctx.restore(); return true;
}
// ---- EP03 distant silhouette (face never visible) ----
function drawSilhouette(ctx, g, c, sec, w, h) {
  const approach = ease((sec - 64.2) / 5.8);
  const wx = 1.2, wz = 33 - approach * 0.9;
  const feet = project(c, [wx, 0, wz]), head = project(c, [wx, 1.78, wz]);
  if (feet[2] <= 0.13 || head[2] <= 0.13) return;
  const H = feet[1] - head[1]; if (H < 24) return;
  const cx = feet[0] + Math.sin(sec * 0.9) * H * 0.006;
  const vis = worldVisible(g, c, [wx, 1.0, wz]); if (!vis) return;
  ctx.save();
  // Contact shadow + haze.
  ctx.fillStyle = 'rgba(20,32,40,.35)';
  ctx.beginPath(); ctx.ellipse(cx, feet[1], H * 0.20, H * 0.035, 0, 0, Math.PI * 2); ctx.fill();
  const dark = 'rgba(24,36,46,.92)', rim = 'rgba(247,225,180,.75)';
  const hy = head[1], fy = feet[1];
  // Legs (one step forward, held).
  ctx.strokeStyle = dark; ctx.lineCap = 'round'; ctx.lineWidth = H * 0.098;
  ctx.beginPath(); ctx.moveTo(cx - H * 0.045, fy - H * 0.46); ctx.lineTo(cx - H * 0.085, fy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + H * 0.045, fy - H * 0.46); ctx.lineTo(cx + H * 0.11, fy - H * 0.02); ctx.stroke();
  // Torso (hoodie-like, generic; identity withheld).
  ctx.fillStyle = dark; ctx.beginPath();
  ctx.moveTo(cx - H * 0.13, fy - H * 0.44);
  ctx.quadraticCurveTo(cx - H * 0.155, fy - H * 0.72, cx - H * 0.10, fy - H * 0.80);
  ctx.lineTo(cx + H * 0.10, fy - H * 0.80);
  ctx.quadraticCurveTo(cx + H * 0.155, fy - H * 0.72, cx + H * 0.13, fy - H * 0.44);
  ctx.closePath(); ctx.fill();
  // Arms.
  ctx.lineWidth = H * 0.06;
  ctx.beginPath(); ctx.moveTo(cx - H * 0.115, fy - H * 0.76); ctx.lineTo(cx - H * 0.17, fy - H * 0.48); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + H * 0.115, fy - H * 0.76); ctx.lineTo(cx + H * 0.165, fy - H * 0.50); ctx.stroke();
  // Head: solid dark, hair mass, NO face features.
  ctx.beginPath(); ctx.arc(cx, hy + H * 0.075, H * 0.078, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, hy + H * 0.045, H * 0.082, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  // Morning rim light on one edge.
  ctx.strokeStyle = rim; ctx.lineWidth = Math.max(1.2, H * 0.012);
  ctx.beginPath(); ctx.arc(cx, hy + H * 0.075, H * 0.078, -0.9, 0.7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + H * 0.13, fy - H * 0.46);
  ctx.quadraticCurveTo(cx + H * 0.155, fy - H * 0.72, cx + H * 0.10, fy - H * 0.80); ctx.stroke();
  ctx.restore();
}

function sceneFX(ctx, g, c, scene, w, h) {
  const { s, f } = scene, sec = f / 30;
  ctx.save();
  // Ambient room dust (the brighter shaft motes live in atmosphere.mjs).
  if (s.env === 'bedroom' || s.env === 'living') {
    for (let i = 0; i < 30; i++) {
      const x = -1.9 + (i * 17 % 53) / 23 + Math.sin(sec * 0.5 + i) * 0.09;
      const z = -1.8 + (i * 11 % 49) / 24;
      const y = 0.38 + (i * 19 % 61) / 28 + Math.sin(i + sec * 0.4) * 0.06;
      const p = worldVisible(g, c, [x, y, z]);
      if (!p) continue;
      const rad = clamp(c.focal * 0.0024 / p[2], 0.35, 2.6);
      ctx.fillStyle = `rgba(255,240,198,${0.05 + 0.09 * (Math.sin(i + sec * 0.8) + 1) / 2})`;
      ctx.beginPath(); ctx.arc(p[0], p[1], rad, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Food steam: layered, soft, segmented wisps that thin as they rise.
  if (s.insert === 'food-disabled') {
    const base = worldVisible(g, c, [1.96, 0.98, -0.62]);
    if (base) {
      // Warm pool on the plates (direction v3.4): "still warm" must read
      // before the dialogue says it.  Depth-gated at the plate point.
      const pool = ctx.createRadialGradient(base[0], base[1], 0, base[0], base[1], w * 0.16);
      pool.addColorStop(0, 'rgba(255,196,110,.13)');
      pool.addColorStop(1, 'rgba(255,196,110,0)');
      ctx.fillStyle = pool;
      ctx.fillRect(base[0] - w * 0.16, base[1] - w * 0.16, w * 0.32, w * 0.32);
      ctx.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        const phase = (sec * 0.55 + k * 0.27) % 1;
        const sway = Math.sin(sec * 1.6 + k * 2.1) * w * 0.012;
        const x0 = base[0] + (k - 1.5) * w * 0.020;
        const rise = h * (0.045 + 0.05 * phase);
        for (let seg = 0; seg < 5; seg++) {
          const t0 = seg / 5, t1 = (seg + 1) / 5;
          const yA = base[1] - rise * t0, yB = base[1] - rise * t1;
          const xA = x0 + Math.sin(t0 * 4.2 + sec * 1.8 + k) * w * 0.014 * t0 + sway * t0;
          const xB = x0 + Math.sin(t1 * 4.2 + sec * 1.8 + k) * w * 0.014 * t1 + sway * t1;
          ctx.strokeStyle = `rgba(255,250,236,${0.20 * (1 - t0) * (1 - phase * 0.55)})`;
          ctx.lineWidth = Math.max(1, w / 300) * (1 + t0 * 2.2);
          ctx.beginPath(); ctx.moveTo(xA, yA); ctx.lineTo(xB, yB); ctx.stroke();
        }
      }
    }
  }
  // Localised halo around live displays (TV in any living shot / alarm),
  // not a frame-wide wash; centre depth check keeps it off the actor.
  const emit = null;
  if (emit) {
    const p = worldVisible(g, c, emit);
    if (p) {
      const radius = w * 0.19;
      const gr = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], radius);
      gr.addColorStop(0, 'rgba(150,219,229,.09)');
      gr.addColorStop(1, 'rgba(150,219,229,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(p[0] - radius, p[1] - radius, radius * 2, radius * 2);
    }
  }
  ctx.restore();


  // EP02: traffic lights cycling for nobody (upgrade vs EP01 static city).
  if (s.env === 'neighborhood') {
    const phase = sec % 14;
    const ns = phase < 6 ? 2 : phase < 7.5 ? 1 : 0;       // 0 red 1 yellow 2 green
    const ew = phase < 7.5 ? 0 : phase < 13 ? 2 : 1;
    const lights = [
      { h: [-5.9, -0.8, 1], axis: 'ns' }, { h: [5.9, 6.8, -1], axis: 'ns' },
      { h: [-4.5, 9.2, 1], axis: 'ew' }, { h: [4.5, -3.2, -1], axis: 'ew' },
    ];
    // housing centres: arm ends from geometry builder
    const housings = [
      { p: [-5.9, -0.8], face: [0, 1], axis: 'ns' }, { p: [5.9, 6.8], face: [0, -1], axis: 'ns' },
      { p: [-4.5, 9.2], face: [1, 0], axis: 'ew' }, { p: [4.5, -3.2], face: [-1, 0], axis: 'ew' },
    ];
    const cols = ['#ff5a4a', '#ffc44d', '#4ade80'];
    for (const L of housings) {
      const on = L.axis === 'ns' ? ns : ew;
      [3.58, 3.32, 3.06].forEach((yy, i) => {
        const lampIdx = 2 - i; // top red, mid yellow, bottom green
        const pt = [L.p[0] + L.face[0] * 0.23, yy, L.p[1] + L.face[1] * 0.23];
        const pr = worldVisible(g, c, pt);
        if (!pr) return;
        const r = clamp(c.focal * 0.105 / pr[2], 1.2, w * 0.035);
        if (lampIdx === on) {
          const gr = ctx.createRadialGradient(pr[0], pr[1], 0, pr[0], pr[1], r * 3.2);
          gr.addColorStop(0, cols[lampIdx] + 'cc'); gr.addColorStop(0.35, cols[lampIdx] + '55');
          gr.addColorStop(1, cols[lampIdx] + '00');
          ctx.fillStyle = gr; ctx.fillRect(pr[0] - r * 3.2, pr[1] - r * 3.2, r * 6.4, r * 6.4);
          ctx.fillStyle = cols[lampIdx];
        } else ctx.fillStyle = 'rgba(40,48,54,.85)';
        ctx.beginPath(); ctx.arc(pr[0], pr[1], r, 0, Math.PI * 2); ctx.fill();
      });
    }
    // Passive city clock hands frozen at 03.17 (canon; phone uses session time).
    const clockC = worldVisible(g, c, [8.32, 9.5, -6.5]);
    if (clockC) {
      const R = clamp(c.focal * 0.8 / clockC[2], 2, w * 0.09);
      if (R > 9) {
        const hand = (ang, len, wd) => {
          const tip = project(c, [8.30, 9.5 + Math.cos(ang) * len, -6.5 + Math.sin(ang) * len]);
          ctx.strokeStyle = '#22303a'; ctx.lineWidth = Math.max(1.4, R * wd); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(clockC[0], clockC[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
        };
        hand((3.283 / 12) * Math.PI * 2, 0.42, 0.09);   // hour ~03
        hand((17 / 60) * Math.PI * 2, 0.62, 0.06);      // minute 17
        ctx.fillStyle = '#22303a'; ctx.beginPath();
        ctx.arc(clockC[0], clockC[1], Math.max(1.6, R * 0.07), 0, Math.PI * 2); ctx.fill();
      }
    }
    // Shop / halte / street sign lettering on geometry sign bands.
    const signs = [
      { p: [-6.82, 3.36, 16], t: 'TOKO ARUNIKA' }, { p: [-6.82, 3.36, -11.5], t: 'WARUNG PAGI' },
      { p: [6.82, 3.36, 17.5], t: 'APOTEK SEHAT' }, { p: [6.82, 3.36, -10], t: 'KOPI KOTA' },
      { p: [-5.82, 2.59, 14.5], t: 'HALTE ARUNIKA' },
    ];
    for (const sg of signs) {
      const pr = worldVisible(g, c, sg.p);
      if (!pr || pr[1] < 195) continue; // keep sign lettering out of HUD zone
      const fs = clamp(c.focal * 0.34 / pr[2], 0, 44);
      if (fs < 13) continue;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 3;
      text(ctx, sg.t, pr[0], pr[1], fs, '#f7f1e3', 800); ctx.restore();
    }
  }

  // EP03 phone inserts + shop TV loop + silhouette.
  if (['message','check','typing','owncall'].includes(s.insert)) drawPhoneEP03(ctx, sec, s.insert, w, h);
  if (s.id === '12' || s.id === '13') drawShopTv(ctx, g, c, sec, w, h);
  if (s.id === '16') drawSilhouette(ctx, g, c, sec, w, h);
  // Halte route board + frozen clock 03.17 + BUKA sign lettering.
  if (s.env === 'neighborhood') {
    const route = worldVisible(g, c, [-7.48, 1.45, 14.5]);
    if (route) { const fs = clamp(c.focal * 0.20 / route[2], 0, 40);
      if (fs > 13) { ctx.save(); ctx.shadowColor='rgba(0,0,0,.3)'; ctx.shadowBlur=3;
        text(ctx, 'RUTE 03 · ARUNIKA', route[0], route[1] - fs * 0.9, fs, '#22303a', 800);
        text(ctx, '03.17 · 03.17 · 03.17', route[0], route[1] + fs * 0.55, fs * 0.72, '#5c6a70', 700);
        ctx.restore(); } }
    const hclock = worldVisible(g, c, [-5.94, 2.05, 12.2]);
    if (hclock) { const R = clamp(c.focal * 0.30 / hclock[2], 2, w * 0.07);
      if (R > 10) { const hand = (ang, len, wd) => {
          ctx.strokeStyle = '#22303a'; ctx.lineWidth = Math.max(1.4, R * wd); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(hclock[0], hclock[1]);
          ctx.lineTo(hclock[0] + Math.sin(ang) * R * len, hclock[1] - Math.cos(ang) * R * len); ctx.stroke(); };
        hand((3.283 / 12) * Math.PI * 2, 0.52, 0.10);
        hand((17 / 60) * Math.PI * 2, 0.78, 0.07);
        ctx.fillStyle = '#22303a'; ctx.beginPath();
        ctx.arc(hclock[0], hclock[1], Math.max(1.6, R * 0.08), 0, Math.PI * 2); ctx.fill(); } }
    const buka = worldVisible(g, c, [-6.94, 2.09, 17.9]);
    if (buka) { const fs = clamp(c.focal * 0.22 / buka[2], 0, 42);
      if (fs > 13) text(ctx, 'BUKA', buka[0], buka[1], fs, '#f7f1e3', 800); }
  }

  // Cabin idle glow (hook) (66-75s, v3.4).  Camera/geometry are
  // locked; curiosity is built from light + focus + typography timing:
  // 66-70 establish the empty seat (warm pool), 70-71.3 the line,
  // 71.3-72.4 silence while the authored rack moves seat->wheel and the
  // cluster telltales breathe at idle, then HUD typography (hud.mjs)
  // lands low, clear of seat/wheel/cluster.  All cues are depth-gated
  // at their world points so nothing paints over foreground trim.
  if (s.env === 'car') { // hook cabin
    const seat = worldVisible(g, c, [0.44, 0.65, 0.20]);
    const wheel = worldVisible(g, c, [0.44, 0.92, -0.50]);
    const cluster = worldVisible(g, c, [0.44, 0.84, -0.72]);
    const rack = ease((sec - 0.9) / 1.4);
    const poolAt = (p, alpha, radius) => {
      if (!p || alpha <= 0.004) return;
      const gr = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], radius);
      gr.addColorStop(0, `rgba(255,214,150,${alpha})`);
      gr.addColorStop(1, 'rgba(255,214,150,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(p[0] - radius, p[1] - radius, radius * 2, radius * 2);
    };
    // Light emphasis follows the rack: seat first, wheel/cluster after.
    poolAt(seat, 0.075 * (1 - rack * 0.65), w * 0.20);
    poolAt(wheel, 0.030 + 0.055 * rack, w * 0.17);
    if (cluster) {
      // Engine-idle visual cue: cluster backlight breathing (slow swell
      // + faint fast shimmer) and three telltale dots.  Subtle by
      // design — QC must confirm the dots sit on the housing in the
      // actual frame (tools/qc frame plan: cabin/ending beats); if they
      // float, remove the dots and keep the breathing glow only.
      const idle = 0.05 + 0.028 * Math.sin(sec * Math.PI * 2 * 2.4)
        + 0.008 * Math.sin(sec * Math.PI * 2 * 11);
      const gr = ctx.createRadialGradient(cluster[0], cluster[1], 0, cluster[0], cluster[1], w * 0.085);
      gr.addColorStop(0, `rgba(140,230,210,${Math.max(0.02, idle)})`);
      gr.addColorStop(1, 'rgba(140,230,210,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(cluster[0] - w * 0.085, cluster[1] - w * 0.085, w * 0.17, w * 0.17);
      const dots = ['rgba(110,230,150,.75)', 'rgba(245,196,80,.75)', 'rgba(235,110,95,.70)'];
      dots.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cluster[0] + (i - 1) * w * 0.026, cluster[1] + w * 0.014, Math.max(1.6, w * 0.0042), 0, Math.PI * 2);
        ctx.fill();
      });
    }
    // After the line ends (71.3s): edges close in slowly.  Centre —
    // seat, wheel, cluster — stays lit; only the frame periphery
    // darkens, so the evidence is never covered by the ending card.
    const close = 0;
    if (close > 0.01) {
      const vg2 = ctx.createRadialGradient(w * 0.5, h * 0.42, h * 0.20, w * 0.5, h * 0.46, h * 0.62);
      vg2.addColorStop(0, 'rgba(8,16,26,0)');
      vg2.addColorStop(1, `rgba(8,16,26,${0.20 * close})`);
      ctx.fillStyle = vg2;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Very gentle vignette under typography (atmosphere adds its own).
  ctx.save();
  const vg = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.24, w * 0.5, h * 0.5, h * 0.64);
  vg.addColorStop(0, 'rgba(14,25,32,0)');
  vg.addColorStop(1, 'rgba(14,25,32,.085)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// Direction v3.4 — authored rack focus.  sceneAt() already resolves the
// shot's focus spec (from/to points + rack window in scene.mjs: alarm
// 11.6-12.7 bed->clock, food 24.7-26.2, wake window->Adam, wide
// 51.5-53.5 Adam->car, run 61.8-63.1 Adam->car, driver 64.6-65.8
// Adam->driver window, cabin 67.2-69.2 passenger->driver seat, ending
// 70.4-72.0 seat->steering wheel).  v3.3 ignored that and held one
// static plane per shot, so the evidence the camera was pushing toward
// was not the thing that sharpened.  We now follow the authored point
// and timing, but scale the authored amount (0.65-0.90) down to the
// blur levels v3.3 was QC'd at, with per-environment caps, so the rack
// reads as direction, not as a new (unverified) depth-of-field look.
// Geometry and camera are untouched.
export const FOCUS_CAPS = Object.freeze({
  actor: 0.60, wide: 0.40, insert: 0.55, car: 0.58, phone: 0.55, scale: 0.78,
});
export function focusFor(scene, c) {
  const { s } = scene;
  // Phone insert: the handset is a sharp overlay drawn later; blur the
  // room behind it a little harder so the screen owns the frame.
  if (['message','check','typing','owncall'].includes(s.insert)) return { focus: 1.15, amount: 0.42, point: scene.focusPoint };
  const cap = s.env === 'car' ? FOCUS_CAPS.car
    : s.actor === 'wide' ? FOCUS_CAPS.wide
    : s.insert ? FOCUS_CAPS.insert
    : FOCUS_CAPS.actor;
  const amount = clamp((scene.focusAmount ?? 0.7) * FOCUS_CAPS.scale, 0, cap);
  // Shots authored as focus:{actor:true,to,rack} (wide/run/driver):
  // sceneAt's focusAt prioritises the actor chest, so its rack to the
  // car/driver window never happens.  Direction lives in the renderer,
  // so blend chest->authored target over the authored rack window here
  // (scene.mjs untouched).  Other shots use scene.focusPoint as-is.
  const spec = s.focus;
  if (spec?.to && spec?.rack && scene.actor) {
    const sec = scene.f / 30;
    const r = ease((sec - spec.rack[0]) / (spec.rack[1] - spec.rack[0]));
    const chest = [scene.actor.point[0], scene.actor.point[1] + 1.05, scene.actor.point[2]];
    const point = chest.map((v, i) => v + (spec.to[i] - v) * r);
    return { focus: project(c, point)[2], amount, point };
  }
  // scene.focusDepth is the authored point's camera depth; fall back to
  // projecting the point if an older scene shape ever lacks it.
  const focus = scene.focusDepth > 0.13 ? scene.focusDepth : project(c, scene.focusPoint)[2];
  return { focus, amount, point: scene.focusPoint };
}

// Camera motion vector (px/frame) from the previous frame of the same shot,
// measured at the focus point.  Frame-pure: derived from scene data only.
function motionFor(scene, c, w, h, focusPoint) {
  if (scene.f <= 0 || !focusPoint) return [0, 0];
  const prev = sceneAt(scene.f - 1);
  if (prev.s.id !== scene.s.id) return [0, 0];
  const pc = cameraBasis(prev.eye, prev.target, w, h, prev.fov);
  const a = project(c, focusPoint), b = project(pc, focusPoint);
  if (a[2] <= 0.13 || b[2] <= 0.13) return [0, 0];
  // 180-degree shutter: blur spans half the per-frame displacement.
  return [(a[0] - b[0]) * 0.5, (a[1] - b[1]) * 0.5];
}

export function createRenderer(canvas, assets, platform = null) {
  const w = canvas.width, h = canvas.height;
  const ctx = canvas.getContext('2d', { alpha: false });
  const g = createRaster(w, h);
  const textureCanvas = platform ? platform.canvas(1400, 1620) : makeCanvas(1400, 1620);
  const Data = platform?.ImageData || ImageData;
  // One ImageData view over the raster buffer, reused every frame
  // (putImageData reads current contents; no per-frame allocation).
  const imageData = new Data(new Uint8ClampedArray(g.pixels.buffer), w, h);
  let ticket = 0;
  return {
    async draw(f) {
      const id = ++ticket;
      const scene = sceneAt(f);
      const c = cameraBasis(scene.eye, scene.target, w, h, scene.fov);
      const tex = await texture(scene.actor, textureCanvas, platform);
      if (id !== ticket) return null;
      const shadow = null;
      renderWorld(g, assets.meshes[scene.s.env], c, scene.s.env, shadow, scene.actor);
      compositeActor(g, c, scene.actor, tex, scene.s.env, shadow);
      const { focus, amount, point: focusPoint } = focusFor(scene, c);
      if (amount > 0 && focus > 0.13) depthFocus(g, focus, amount);
      const motion = motionFor(scene, c, w, h, focusPoint);
      // Per-environment post (QC r3): cabin bloom kept low so the dial
      // face/seat highlights never blow out; street keeps a touch more
      // halation for headlights/lit windows; AA up everywhere.
      const post = scene.s.env === 'car'
        ? { bloom: 0.34, chromatic: 0.55, aa: 0.85, focus, motion }
        : scene.s.env === 'neighborhood'
          ? { bloom: 0.48, chromatic: 0.85, aa: 0.85, focus, motion }
          : { bloom: 0.42, chromatic: 0.7, aa: 0.85, focus, motion };
      postprocessFrame(g, post);
      ctx.putImageData(imageData, 0, 0);
      sceneFX(ctx, g, c, scene, w, h);
      cinematicAtmosphere(ctx, g, c, scene, w, h);
      const layout = drawHud(ctx, scene, assets.cues, w, h);
      return { shot: scene.s.id, frame: f, layout };
    },
  };
}

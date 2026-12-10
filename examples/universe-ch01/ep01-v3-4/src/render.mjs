import {
  createRaster, cameraBasis, renderWorld, compositeActor, project,
  clamp, ease, depthFocus, postprocessFrame,
} from './world/raster.mjs';
import { sceneAt, actorSvg } from './scene.mjs';
import { drawHud } from './hud.mjs';
import { cinematicAtmosphere } from './atmosphere.mjs';

const names = ['neighborhood', 'bedroom', 'living', 'car'];
export async function loadAssets(url) {
  const get = async p => {
    const r = await fetch(url(p));
    if (!r.ok) throw Error(`Asset ${p}: HTTP ${r.status}`);
    return r;
  };
  const meshes = {};
  await Promise.all(names.map(async n => meshes[n] = new Float32Array(await (await get(`meshes/${n}.bin`)).arrayBuffer())));
  const [data, meta, cues] = await Promise.all([
    get('meshes/neighborhood-shadow.bin').then(r => r.arrayBuffer()),
    get('meshes/shadow.json').then(r => r.json()),
    get('meshes/subtitle-cues.json').then(r => r.json()),
  ]);
  return { meshes, shadow: { data: new Float32Array(data), meta }, cues: cues.cues };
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
  if (s.insert === 'food') {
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
  const emit = s.env === 'living' ? [0.45, 1.22, -2.72] : s.insert === 'alarm' ? [-0.18, 0.815, -1.34] : null;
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

  // Phone insert: handheld close-up, timed call failure, screen light on hand.
  if (s.insert === 'phone') {
    ctx.save();
    ctx.scale(w / 1080, h / 1920);
    const bg = ctx.createLinearGradient(0, 260, 0, 1750);
    bg.addColorStop(0, 'rgba(10,22,30,.10)');
    bg.addColorStop(1, 'rgba(10,22,30,.52)');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1920);
    const dy = 7 * Math.sin(sec * 1.7);
    ctx.translate(540, 960 + dy);
    ctx.rotate(-0.05 + 0.015 * Math.sin(sec));
    // Hand behind the phone, shaded and catching screen glow.
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 22;
    const hand = ctx.createLinearGradient(100, 140, 310, 410);
    hand.addColorStop(0, '#f0b78c'); hand.addColorStop(1, '#c2825f');
    ctx.fillStyle = hand;
    ctx.beginPath();
    ctx.moveTo(120, 340);
    ctx.bezierCurveTo(172, 252, 205, 166, 248, 172);
    ctx.bezierCurveTo(288, 180, 287, 218, 278, 305);
    ctx.lineTo(240, 535); ctx.lineTo(119, 552);
    ctx.bezierCurveTo(80, 483, 83, 425, 120, 340);
    ctx.fill();
    ctx.shadowBlur = 0;
    const glowHand = ctx.createRadialGradient(190, 210, 10, 190, 210, 260);
    glowHand.addColorStop(0, 'rgba(170,225,225,.20)');
    glowHand.addColorStop(1, 'rgba(170,225,225,0)');
    ctx.fillStyle = glowHand;
    ctx.fillRect(-60, -60, 520, 640);
    // Bezel + screen.
    ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 30;
    rr(ctx, -225, -446, 450, 892, 55, '#141f28');
    ctx.shadowBlur = 0;
    const bezel = ctx.createLinearGradient(-225, -446, 225, 446);
    bezel.addColorStop(0, '#5d6d72'); bezel.addColorStop(0.5, '#2b3942'); bezel.addColorStop(1, '#46555e');
    rr(ctx, -217, -438, 434, 876, 50, bezel);
    const screen = ctx.createLinearGradient(0, -418, 0, 420);
    screen.addColorStop(0, '#2a4a58'); screen.addColorStop(0.55, '#1d3542'); screen.addColorStop(1, '#132631');
    rr(ctx, -203, -424, 406, 848, 44, screen);
    // Diagonal glass reflection.
    ctx.save();
    ctx.beginPath(); ctx.roundRect(-203, -424, 406, 848, 44); ctx.clip();
    const refl = ctx.createLinearGradient(-260, -460, 180, 240);
    refl.addColorStop(0, 'rgba(255,255,255,.16)');
    refl.addColorStop(0.45, 'rgba(255,255,255,.045)');
    refl.addColorStop(0.7, 'rgba(255,255,255,0)');
    ctx.fillStyle = refl;
    ctx.fillRect(-203, -424, 406, 848);
    ctx.restore();
    rr(ctx, -48, -412, 96, 23, 12, '#101d26');
    text(ctx, '06.44', -146, -380, 25, '#e5f0ef', 600);
    // Signal / battery glyphs.
    ctx.fillStyle = 'rgba(229,240,239,.85)';
    for (let i = 0; i < 4; i++) ctx.fillRect(118 + i * 11, -372 - i * 4, 6, 6 + i * 4);
    ctx.strokeStyle = 'rgba(229,240,239,.7)'; ctx.lineWidth = 2;
    ctx.strokeRect(172, -386, 34, 16);
    ctx.fillRect(175, -383, 22, 10);
    text(ctx, 'Panggilan keluar', 0, -288, 30, '#cfe0dc', 600);
    const avatar = ctx.createRadialGradient(-24, -158, 8, 0, -130, 78);
    avatar.addColorStop(0, '#9db8ba'); avatar.addColorStop(1, '#6d8a90');
    ctx.fillStyle = avatar;
    ctx.beginPath(); ctx.arc(0, -130, 70, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2ece7';
    ctx.beginPath(); ctx.arc(0, -148, 25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -94, 39, Math.PI, 2 * Math.PI); ctx.fill();
    // Second attempt (direction v3.4): crossfade the contact instead of
    // a hard swap, with a brief screen dip so it reads as redialling.
    const swap = ease((sec - 37.15) / 0.35);
    if (swap > 0 && swap < 1) {
      ctx.fillStyle = `rgba(6,14,20,${0.22 * Math.sin(Math.PI * swap)})`;
      ctx.fillRect(-203, -424, 406, 848);
    }
    ctx.globalAlpha = 1 - swap;
    text(ctx, 'Rumah', 0, -14, 46, '#ffffff', 750);
    ctx.globalAlpha = swap;
    text(ctx, 'Raka', 0, -14, 46, '#ffffff', 750);
    ctx.globalAlpha = 1;
    text(ctx, sec < 38.35 ? 'Memanggil…' : 'Tidak ada jawaban', 0, 44, 29,
         sec < 38.35 ? '#b9cfca' : '#f0b49a', 600);
    if (sec < 38.35) {
      // Elapsed timer: waiting must be measurable, not just implied.
      const elapsed = Math.max(0, sec - 35.5 - (sec >= 37.15 ? 1.65 : 0));
      const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
      const ss = String(Math.floor(elapsed % 60)).padStart(2, '0');
      text(ctx, `${mm}:${ss}`, 0, 86, 24, 'rgba(185,207,202,.85)', 600);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = `rgba(202,228,219,${0.22 + 0.55 * Math.max(0, Math.sin(sec * 5 - i * 1.5))})`;
        ctx.beginPath(); ctx.arc(-22 + i * 22, 122, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Call controls: mute / end / speaker.
    for (const [cxBtn, glyph] of [[-128, 'M'], [128, 'S']]) {
      ctx.fillStyle = 'rgba(255,255,255,.13)';
      ctx.beginPath(); ctx.arc(cxBtn, 282, 37, 0, Math.PI * 2); ctx.fill();
      text(ctx, glyph, cxBtn, 283, 24, 'rgba(235,244,242,.9)', 700);
    }
    // Failure beat: one soft red pulse from the end-call button at
    // 38.35s, then stillness — no looping alarm UI.
    if (sec >= 38.35 && sec < 39.3) {
      const fp = (sec - 38.35) / 0.95;
      ctx.strokeStyle = `rgba(224,110,100,${0.5 * (1 - fp)})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 282, 45 + 55 * ease(fp), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.shadowColor = 'rgba(199,80,78,.5)'; ctx.shadowBlur = 18;
    ctx.fillStyle = '#c7504e';
    ctx.beginPath(); ctx.arc(0, 282, 45, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    text(ctx, '×', 0, 282, 54, '#fff', 600);
    rr(ctx, -65, 396, 130, 6, 3, 'rgba(200,220,220,.75)');
    // Thumb over the bezel edge.
    const thumb = ctx.createLinearGradient(170, 150, 235, 270);
    thumb.addColorStop(0, '#eeb086'); thumb.addColorStop(1, '#c98a63');
    ctx.fillStyle = thumb;
    ctx.beginPath();
    ctx.moveTo(220, 180);
    ctx.bezierCurveTo(204, 145, 184, 147, 173, 169);
    ctx.bezierCurveTo(156, 193, 170, 244, 193, 257);
    ctx.bezierCurveTo(216, 268, 237, 228, 220, 180);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,235,220,.55)';
    ctx.beginPath(); ctx.ellipse(196, 172, 10, 14, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // TV picture in every living-room shot (depth-masked, see drawTvScreen).
  if (s.env === 'living') drawTvScreen(ctx, g, c, sec, w, h);

  // Alarm clock readout with a soft pulse.
  if (s.insert === 'alarm') {
    const p = worldVisible(g, c, [-0.18, 0.816, -1.34]);
    if (p) {
      ctx.save();
      const pulse = 0.5 + 0.3 * Math.sin(sec * 5);
      // Backing pill + blinking separator (direction v3.4): the readout
      // stays legible over the bright screen and visibly *alive* — a
      // clock still counting in an empty house.
      const fs = Math.max(10, w * 0.037);
      rr(ctx, p[0] - fs * 1.55, p[1] - fs * 0.72, fs * 3.1, fs * 1.44, fs * 0.36,
         'rgba(255,244,200,.30)');
      ctx.shadowColor = `rgba(245,206,86,${0.36 * pulse})`;
      ctx.shadowBlur = w * 0.012;
      text(ctx, Math.floor(sec * 2) % 2 ? '06 42' : '06.42', p[0], p[1], fs, '#16323c', 800);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = `rgba(245,206,86,${0.36 * pulse})`;
      ctx.lineWidth = Math.max(1, w / 260);
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        ctx.ellipse(p[0], p[1], w * (0.034 + k * 0.017), w * (0.017 + k * 0.0085), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Cliffhanger cabin direction (66-75s, v3.4).  Camera/geometry are
  // locked; curiosity is built from light + focus + typography timing:
  // 66-70 establish the empty seat (warm pool), 70-71.3 the line,
  // 71.3-72.4 silence while the authored rack moves seat->wheel and the
  // cluster telltales breathe at idle, then HUD typography (hud.mjs)
  // lands low, clear of seat/wheel/cluster.  All cues are depth-gated
  // at their world points so nothing paints over foreground trim.
  if (s.env === 'car') {
    const seat = worldVisible(g, c, [0.44, 0.65, 0.20]);
    const wheel = worldVisible(g, c, [0.44, 0.92, -0.50]);
    const cluster = worldVisible(g, c, [0.44, 0.84, -0.72]);
    const rack = ease((sec - 70.4) / 1.6); // matches authored rack window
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
    const close = ease((sec - 71.3) / 2.4);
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
  if (s.insert === 'phone') return { focus: 1.15, amount: 0.42, point: scene.focusPoint };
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
      const shadow = scene.s.env === 'neighborhood' ? assets.shadow : null;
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

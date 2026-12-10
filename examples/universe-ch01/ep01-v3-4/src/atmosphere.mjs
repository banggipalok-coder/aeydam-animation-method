// Frame-pure cinematic atmosphere.  Everything is anchored in world space and
// depth-tested against the raster buffer, so leaves, mist, dust and light
// halos sit inside the scene instead of floating over it.  Morning palette
// throughout: warm low sun, cool shadows, no night/rain treatment.
import { project, clamp } from './world/raster.mjs';

// Relative depth bias: a particle is occluded only by geometry meaningfully
// nearer than itself, at any distance.
function visible(g, c, p, bias = 0.035) {
  const a = project(c, p), [x, y, z] = a;
  if (z <= 0.13 || x < 0 || y < 0 || x >= g.w || y >= g.h) return null;
  const d = g.depth[(y | 0) * g.w + (x | 0)];
  return d > (1 / z) * (1 + bias) + 0.0015 ? null : a;
}
function halo(ctx, x, y, r, rgba) {
  if (r < 1) return;
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  const [cr, cg, cb, ca] = rgba;
  grad.addColorStop(0, `rgba(${cr},${cg},${cb},${ca})`);
  grad.addColorStop(0.32, `rgba(${cr},${cg},${cb},${ca * 0.42})`);
  grad.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const fade = z => Math.exp(-z * 0.028); // aerial fade for particles

export function cinematicAtmosphere(ctx, g, c, scene, w, h) {
  const { f, s } = scene, t = f / 30;
  ctx.save();
  if (s.env === 'neighborhood') {
    // Low ground mist: elongated, very faint banks drifting along the street.
    // Each bank must be visible at three sample points or it is skipped, so
    // mist never paints over a nearer house, tree or the actor.
    for (let k = 0; k < 12; k++) {
      const bx = -4 + (k * 29 % 97) / 4.6 + Math.sin(t * 0.11 + k * 1.7) * 1.1;
      const bz = 7.2 + (k * 17 % 61) / 4.4;
      const by = 0.16 + (k * 13 % 23) / 46;
      const mid = visible(g, c, [bx, by, bz], 0.05);
      if (!mid || !visible(g, c, [bx - 1.5, by, bz], 0.05) || !visible(g, c, [bx + 1.5, by, bz], 0.05)) continue;
      const rw = clamp(c.focal * 1.9 / mid[2], 18, w * 0.42);
      const rh = rw * 0.16;
      const alpha = 0.030 * fade(mid[2]) * (0.7 + 0.3 * Math.sin(t * 0.23 + k));
      const grad = ctx.createRadialGradient(mid[0], mid[1], 0, mid[0], mid[1], rw);
      grad.addColorStop(0, `rgba(226,234,232,${alpha})`);
      grad.addColorStop(1, 'rgba(226,234,232,0)');
      ctx.save();
      ctx.translate(mid[0], mid[1]);
      ctx.scale(1, rh / rw);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(0, 0, rw, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Drifting leaves and backlit pollen motes in the same XYZ space.
    for (let k = 0; k < 20; k++) {
      const x = -6 + (k * 37 % 113) / 8 + Math.sin(t * 0.55 + k) * 0.7;
      const z = 6.4 + (k * 23 % 67) / 11;
      const y = 0.14 + (k * 17 % 29) / 24 + 0.16 * Math.sin(t * 1.05 + k);
      const p = visible(g, c, [x, y, z]);
      if (!p) continue;
      const r = clamp(c.focal * 0.016 / p[2], 0.7, w * 0.009);
      ctx.save();
      ctx.translate(p[0], p[1]);
      ctx.rotate(t * 0.9 + k * 1.7);
      ctx.globalAlpha = 0.52 * fade(p[2]);
      ctx.fillStyle = k % 3 ? 'rgb(158,132,78)' : 'rgb(122,146,92)';
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.32, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (let k = 0; k < 26; k++) {
      const x = -5 + (k * 41 % 101) / 7.5 + Math.sin(t * 0.4 + k * 2.1) * 0.5;
      const z = 5.8 + (k * 19 % 59) / 9.5;
      const y = 0.35 + (k * 23 % 41) / 22 + 0.10 * Math.sin(t * 0.8 + k);
      const p = visible(g, c, [x, y, z]);
      if (!p) continue;
      const r = clamp(c.focal * 0.0045 / p[2], 0.4, w * 0.004);
      ctx.fillStyle = `rgba(255,238,196,${0.20 * fade(p[2]) * (0.6 + 0.4 * Math.sin(t * 1.3 + k * 2.7))})`;
      ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill();
    }
    // Headlight halos: tight warm core plus a wider, fainter spill.
    for (let k = 0; k < 2; k++) {
      const p = visible(g, c, [13.46, 0.65, 8.65 + (k ? -0.59 : 0.59)], 0.06);
      if (!p) continue;
      halo(ctx, p[0], p[1], clamp(c.focal * 0.34 / p[2], 4, w * 0.10), [255, 214, 148, 0.13]);
      halo(ctx, p[0], p[1], clamp(c.focal * 0.13 / p[2], 2, w * 0.045), [255, 228, 176, 0.30]);
    }
    // Aerial mist banks between building layers (QC r3: background wash
    // had no depth planes).  Far, wide, very faint cool banks at street
    // level down the road; three-point visibility keeps them off nearer
    // houses/trees/actor.
    for (let k = 0; k < 7; k++) {
      const bx = 16 + k * 9 + Math.sin(t * 0.07 + k * 2.1) * 2.0;
      const bz = 9.5 + (k % 3) * 2.2;
      const by = 0.9 + (k % 4) * 0.55;
      const mid = visible(g, c, [bx, by, bz], 0.08);
      if (!mid || !visible(g, c, [bx - 3.5, by, bz], 0.08) || !visible(g, c, [bx + 3.5, by, bz], 0.08)) continue;
      const rw = clamp(c.focal * 4.2 / mid[2], 24, w * 0.55);
      const alpha = 0.045 * fade(mid[2] * 0.55);
      const grad = ctx.createRadialGradient(mid[0], mid[1], 0, mid[0], mid[1], rw);
      grad.addColorStop(0, `rgba(214,228,236,${alpha})`);
      grad.addColorStop(1, 'rgba(214,228,236,0)');
      ctx.save();
      ctx.translate(mid[0], mid[1]);
      ctx.scale(1, 0.20);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(0, 0, rw, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Warm haze anchored to the projected sun direction (kept restrained;
    // the sky shader already carries the main sun glow).
    const sun = [c.eye[0] - 57, c.eye[1] + 72, c.eye[2] + 49];
    const p = project(c, sun);
    if (p[2] > 0 && p[0] > -w * 0.4 && p[0] < w * 1.4 && p[1] > -h * 0.4 && p[1] < h * 0.65) {
      halo(ctx, p[0], p[1], w * 0.42, [255, 216, 154, 0.13]);
    }
  } else if (s.env === 'bedroom' || s.env === 'living') {
    const wx = s.env === 'bedroom' ? -0.9 : -2.55;
    const wz = s.env === 'bedroom' ? -2.35 : -3.06;
    // Dust motes concentrated inside the transmitted sunlight shaft.
    for (let k = 0; k < 44; k++) {
      const travel = 0.3 + (k * 31 % 67) / 25;
      const x = wx + 0.43 * travel + ((k * 17 % 31) / 31 - 0.5) * 1.25 + 0.07 * Math.sin(t * 0.7 + k);
      const y = 2.2 - 0.50 * travel + ((k * 23 % 31) / 31 - 0.5) * 0.72 + 0.04 * Math.sin(t * 0.55 + k * 1.9);
      const z = wz + travel;
      const p = visible(g, c, [x, y, z]);
      if (!p) continue;
      const r = clamp(c.focal * 0.0052 / p[2], 0.45, w * 0.006);
      const twinkle = 0.62 + 0.38 * Math.sin(t * 1.15 + k * 2.3);
      halo(ctx, p[0], p[1], r * 2.4, [255, 226, 160, 0.16 * twinkle]);
      ctx.fillStyle = `rgba(255,242,204,${0.46 * twinkle})`;
      ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.42, 0, Math.PI * 2); ctx.fill();
    }
    const win = visible(g, c, [wx, 1.87, wz + 0.07], 0.08);
    if (win) halo(ctx, win[0], win[1], w * 0.30, [255, 222, 158, 0.085]);
    if (s.env === 'living') {
      // TV is on in every living-room shot now; halo follows the set, with
      // the centre depth check keeping it off the actor.  Restrained so
      // the screen picture, not its glow, carries the shot.
      const tv = visible(g, c, [0.45, 1.22, -2.72], 0.07);
      if (tv) halo(ctx, tv[0], tv[1], w * 0.17, [140, 220, 232, 0.085 + 0.018 * Math.sin(t * 2.1)]);
    }
  } else if (s.env === 'car') {
    // QC r3 cabin: daylight must visibly pour in and merge with the raster
    // light patches — soft volumetric shafts from the windshield and the
    // open side window (depth-checked at both ends so they never paint
    // over the roof/seat silhouettes), dust motes drifting inside them,
    // and only a whisper of instrument glow (the dial face itself is
    // procedural in the raster; a big halo blew it out in r2).
    const shaft = (a, b, widthScale, alpha) => {
      const pa = visible(g, c, a, 0.10), pb = visible(g, c, b, 0.10);
      if (!pa || !pb) return;
      const dx = pb[0] - pa[0], dy = pb[1] - pa[1];
      const len = Math.hypot(dx, dy);
      if (len < 12) return;
      const nx = -dy / len, ny = dx / len;
      const wa = clamp(c.focal * widthScale / pa[2], 6, w * 0.30);
      const wb = wa * 1.7;
      const grad = ctx.createLinearGradient(pa[0], pa[1], pb[0], pb[1]);
      grad.addColorStop(0, `rgba(255,226,172,${alpha})`);
      grad.addColorStop(0.55, `rgba(255,220,164,${alpha * 0.45})`);
      grad.addColorStop(1, 'rgba(255,220,164,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(pa[0] + nx * wa, pa[1] + ny * wa);
      ctx.lineTo(pb[0] + nx * wb, pb[1] + ny * wb);
      ctx.lineTo(pb[0] - nx * wb, pb[1] - ny * wb);
      ctx.lineTo(pa[0] - nx * wa, pa[1] - ny * wa);
      ctx.closePath(); ctx.fill();
    };
    // Windshield shaft onto dash/console, side shaft onto seat/steering.
    shaft([-0.25, 1.38, -1.02], [0.05, 0.55, -0.05], 0.30, 0.13);
    shaft([0.35, 1.42, -1.02], [0.55, 0.62, -0.10], 0.22, 0.10);
    shaft([0.94, 1.34, 0.25], [0.30, 0.58, 0.42], 0.26, 0.11);
    // Dust motes inside the cabin light.
    for (let k = 0; k < 30; k++) {
      const travel = (k * 29 % 61) / 61;
      const x = -0.55 + (k * 17 % 43) / 30 + travel * 0.45 + 0.03 * Math.sin(t * 0.6 + k);
      const y = 1.36 - travel * 0.72 + ((k * 13 % 29) / 29 - 0.5) * 0.30;
      const z = -0.95 + travel * 1.15;
      const p = visible(g, c, [x, y, z], 0.06);
      if (!p) continue;
      const r = clamp(c.focal * 0.0038 / p[2], 0.4, w * 0.005);
      const twinkle = 0.55 + 0.45 * Math.sin(t * 1.2 + k * 2.4);
      halo(ctx, p[0], p[1], r * 2.6, [255, 230, 170, 0.13 * twinkle]);
      ctx.fillStyle = `rgba(255,244,210,${0.40 * twinkle})`;
      ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.45, 0, Math.PI * 2); ctx.fill();
    }
    const dash = visible(g, c, [0.44, 0.84, -0.72], 0.07);
    if (dash) halo(ctx, dash[0], dash[1], w * 0.075, [130, 224, 212, 0.055]);
    const radio = visible(g, c, [0, 0.64, -0.64], 0.07);
    if (radio) halo(ctx, radio[0], radio[1], w * 0.055, [140, 220, 200, 0.045]);
    // Warm daylight spill from the windshield side, shaped, not a wash.
    const grad = ctx.createLinearGradient(0, 0, w * 0.55, h * 0.5);
    grad.addColorStop(0, 'rgba(255,224,170,.075)');
    grad.addColorStop(1, 'rgba(255,224,170,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h * 0.55);
  }
  // Gentle vignette below the HUD; deepens only at the cliffhanger.
  const end = s.env === 'car' ? clamp((t - 66) / 7) : 0;
  const v = ctx.createRadialGradient(w * 0.50, h * 0.47, h * 0.21, w * 0.50, h * 0.50, h * 0.64);
  v.addColorStop(0, 'rgba(16,28,40,0)');
  v.addColorStop(1, `rgba(14,26,38,${0.115 + end * 0.13})`);
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

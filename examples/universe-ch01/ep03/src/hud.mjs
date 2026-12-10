// AEYDAM HUD v3.4 (direction pass; v3.3 layout otherwise preserved, logical canvas 1080x1920).
//
// The large title is a hook only: it holds for the opening beat, then shrinks
// and fades into a compact centred metadata pill that stays out of the frame's
// way.  Subtitles sit low in the safe area (centre y=1588, panel bottom well
// above platform UI), use stable token slots so words never reflow while
// speaking, a 35%-alpha panel, and emphasis reserved for the active keyword
// (other active words get a quiet underline).  Inter is the local font; the
// stack falls back to system sans and never depends on Lato.
import { clamp, ease } from './world/raster.mjs';

export const HUD_STYLE = Object.freeze({ centerX: 540, centerY: 1588, fontSize: 50, panelAlpha: 0.35 });
// Cliffhanger typography staging (v3.4), shared with QC frame plan:
// line ends 71.3 -> silence + rack seat->wheel -> evidence caption ->
// BERSAMBUNG low in frame.  Evidence (seat/wheel/cluster, anchored
// ~y=595) is never under the card; gradient starts at y=1220.
export const ENDING_TIMING = Object.freeze({
  headerFadeStart: 64.0, captionIn: 66.9, cardIn: 67.9, gradientTop: 1220,
});

const C = {
  cream: '#f7f1e3', ink: '#16222f', accent: '#c24a2e', gold: '#f2c94c',
  muted: 'rgba(247,241,227,.78)', pill: 'rgba(13,24,36,.42)', pillEdge: 'rgba(247,241,227,.16)',
};
const FONT = 'Inter, "Inter var", system-ui, -apple-system, "Segoe UI", sans-serif';
const KEYWORDS = new Set([
  'tidak', 'nggak', 'kosong', 'hilang', 'sunyi', 'sendiri', 'siapa', 'kenapa',
  'kok', 'jangan', 'harus', 'berhenti', 'dengar', 'lihat', 'orang', 'rumah',
  'kota', 'pagi', 'raka', 'adam', 'permisi', 'halo', 'semua', 'tapi', 'belum',
  'sudah', 'mana', 'apa', 'tolong', 'cepat', 'diam', 'mati', 'hidup',
]);

function font(ctx, size, weight) { ctx.font = `${weight} ${size}px ${FONT}`; }
function rounded(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); }
}
function text(ctx, txt, x, y, size, weight, color, align = 'center', spacing = 0) {
  font(ctx, size, weight);
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if ('letterSpacing' in ctx) ctx.letterSpacing = spacing ? `${spacing}px` : '0px';
  ctx.fillText(txt, x, y);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}
const isKeyword = word => {
  const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
  return KEYWORDS.has(clean) || /\d/.test(clean) || /^[A-Z]/.test(word);
};

export function subtitleLayout(ctx, cue, t) {
  if (!cue) return null;
  const all = cue.word_timings;
  let idx = all.findIndex(w => t >= w.start_seconds && t < w.end_seconds);
  if (idx < 0) idx = t < all[0].start_seconds ? 0 : all.length - 1;
  // Stable phrase chunks: punctuation or at most five words, never a wall of text.
  const parts = [];
  let part = [];
  for (let i = 0; i < all.length; i++) {
    part.push({ ...all[i], global: i, keyword: isKeyword(all[i].word) });
    if (part.length >= 5 || /[.!?…]$/.test(all[i].word) || i === all.length - 1) { parts.push(part); part = []; }
  }
  const tokens = parts.find(p => p.some(w => w.global === idx)) || parts[0];
  // Token slots are measured at the widest weight so emphasis never reflows.
  let size = HUD_STYLE.fontSize, rows = [], widths = [];
  for (; size >= 43; size -= 1) {
    rows = []; let row = [], width = 0;
    for (const token of tokens) {
      font(ctx, size, 500); const a = ctx.measureText(token.word).width;
      font(ctx, size, 800); const b = ctx.measureText(token.word).width;
      const w = Math.max(a, b) + 6;
      if (row.length && width + w + 12 > 760) { rows.push(row); row = []; width = 0; }
      row.push({ ...token, w });
      width += w + (row.length > 1 ? 12 : 0);
    }
    if (row.length) rows.push(row);
    widths = rows.map(r => r.reduce((sum, w) => sum + w.w, 0) + 12 * (r.length - 1));
    if (rows.length <= 2) break;
  }
  const lineHeight = size + 15;
  const panelHeight = lineHeight * rows.length + 30;
  const panelWidth = Math.min(864, Math.max(...widths) + 56);
  return {
    size, rows, widths, idx,
    center: [HUD_STYLE.centerX, HUD_STYLE.centerY],
    panel: { x: HUD_STYLE.centerX - panelWidth / 2, y: HUD_STYLE.centerY - panelHeight / 2, w: panelWidth, h: panelHeight },
    start: tokens[0].start_seconds, end: tokens[tokens.length - 1].end_seconds,
  };
}

function drawMetadataPill(ctx, scene, t, y, alpha) {
  const s = scene.s;
  const location = s.location, time = `HARI 01 · ${s.time}`;
  font(ctx, 25, 700); const lw = ctx.measureText(location).width;
  font(ctx, 24, 700); const tw = ctx.measureText(time).width;
  const pad = 26, gap = 20, dot = 16;
  const total = pad * 2 + lw + gap + 1 + gap + dot + tw;
  const x = 540 - total / 2;
  const cut = ease((t - s.a) / 0.28);
  ctx.save();
  ctx.globalAlpha = alpha * (0.35 + 0.65 * cut);
  ctx.translate(0, 7 * (1 - cut));
  const pillGrad = ctx.createLinearGradient(0, y - 27, 0, y + 27);
  pillGrad.addColorStop(0, 'rgba(24,40,58,.50)');
  pillGrad.addColorStop(0.5, 'rgba(13,24,36,.42)');
  pillGrad.addColorStop(1, 'rgba(9,18,28,.48)');
  rounded(ctx, x, y - 27, total, 54, 27, pillGrad, C.pillEdge);
  ctx.fillStyle = 'rgba(247,241,227,.14)';
  ctx.fillRect(x + 27, y - 26, total - 54, 1);
  let cx = x + pad;
  text(ctx, location, cx, y + 1, 25, 700, C.cream, 'left', 1.2);
  cx += lw + gap;
  ctx.fillStyle = 'rgba(247,241,227,.28)';
  ctx.fillRect(cx, y - 13, 1.5, 26);
  cx += 1 + gap;
  ctx.save();
  ctx.shadowColor = C.gold; ctx.shadowBlur = 9 + 5 * Math.sin(t * 3) ** 2;
  ctx.fillStyle = C.gold;
  ctx.beginPath(); ctx.arc(cx + 5, y, 5.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  text(ctx, time, cx + dot, y + 1, 24, 700, C.cream, 'left', 0.6);
  ctx.restore();
}

export function drawHud(ctx, scene, cues, w, h) {
  const { f, s } = scene, t = f / 30;
  ctx.save();
  ctx.scale(w / 1080, h / 1920);

  // EP03: message hook owns 0-3.2s; title 3.2-5.6s shrinking, compact after.
  const introIn = ease((t - 3.2) / 0.42);
  const shrink = ease((t - 5.6) / 0.85);
  const endingFade = 1 - ease((t - ENDING_TIMING.headerFadeStart) / 0.55);
  const introAlpha = introIn * (1 - shrink) * endingFade;
  const compactAlpha = shrink * endingFade;

  if (introAlpha > 0.01) {
    // Translucent top scrim only while the title is large; never a cream slab.
    const scrimH = 452 - 190 * shrink;
    const grad = ctx.createLinearGradient(0, 0, 0, scrimH);
    grad.addColorStop(0, `rgba(10,20,32,${0.52 * introAlpha})`);
    grad.addColorStop(0.55, `rgba(10,20,32,${0.30 * introAlpha})`);
    grad.addColorStop(1, 'rgba(10,20,32,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, scrimH);
    ctx.save();
    ctx.globalAlpha = introAlpha;
    const scale = 1 - 0.34 * shrink;
    ctx.translate(540, 64 - 26 * shrink);
    ctx.scale(scale, scale);
    ctx.translate(-540, -64);
    text(ctx, 'AEYDAM UNIVERSE · FIKSI / CH.01 · EP.03', 540, 66, 25, 700, 'rgba(247,241,227,.86)', 'center', 3.2);
    ctx.shadowColor = 'rgba(4,10,18,.42)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
    text(ctx, 'PESAN DARI', 540, 138, 80, 900, C.cream, 'center', 0.5);
    text(ctx, 'DIRIKU SENDIRI', 540, 218, 62, 900, '#e8b04b', 'center', 0.5);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.fillStyle = C.accent;
    ctx.fillRect(540 - 54, 268, 108, 4);
    ctx.restore();
    drawMetadataPill(ctx, scene, t, 330 - 62 * shrink, introAlpha);
  }

  if (compactAlpha > 0.01) {
    const grad = ctx.createLinearGradient(0, 0, 0, 168);
    grad.addColorStop(0, `rgba(10,20,32,${0.34 * compactAlpha})`);
    grad.addColorStop(1, 'rgba(10,20,32,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 168);
    ctx.save();
    ctx.globalAlpha = compactAlpha;
    text(ctx, 'AEYDAM UNIVERSE · CH.01 · EP.03', 540, 50, 22, 700, 'rgba(247,241,227,.82)', 'center', 3.4);
    ctx.restore();
    drawMetadataPill(ctx, scene, t, 102, compactAlpha);
  }

  // Subtitles.
  const cue = cues.find(c => t >= c.start_seconds && t < c.end_seconds);
  const lay = subtitleLayout(ctx, cue, t);
  // Last cue ends 71.3s; the 72.05 guard keeps the panel out of the
  // cliffhanger card zone entirely (no subtitle/card overlap).
  if (lay && t < 67.6) {
    const { rows, size, widths, idx, panel } = lay;
    const lineHeight = size + 15;
    const alpha = Math.min(ease((t - lay.start) / 0.12), ease((lay.end - t) / 0.12), endingFade);
    ctx.save();
    ctx.globalAlpha = clamp(alpha);
    ctx.shadowColor = 'rgba(4,10,18,.30)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
    const panelGrad = ctx.createLinearGradient(0, panel.y, 0, panel.y + panel.h);
    panelGrad.addColorStop(0, 'rgba(20,34,50,.42)');
    panelGrad.addColorStop(0.45, 'rgba(13,22,33,.35)');
    panelGrad.addColorStop(1, 'rgba(9,17,27,.38)');
    rounded(ctx, panel.x, panel.y, panel.w, panel.h, 24, panelGrad, 'rgba(247,241,227,.15)');
    const distant = (cue.speaker || '').includes('jauh');
    ctx.fillStyle = distant ? 'rgba(125,211,252,.55)' : 'rgba(242,201,76,.20)';
    ctx.fillRect(panel.x + 24, panel.y + 1, panel.w - 48, 1);
    if (distant) text(ctx, '— SUARA JAUH —', 540, panel.y - 26, 24, 700, 'rgba(186,230,253,.95)', 'center', 3);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    rows.forEach((row, j) => {
      let left = 540 - widths[j] / 2;
      const y = panel.y + 15 + j * lineHeight + lineHeight / 2;
      for (const tok of row) {
        const x = left + tok.w / 2;
        const active = tok.global === idx;
        const spoken = tok.global < idx;
        if (active && tok.keyword) {
          const p = ease((t - tok.start_seconds) / 0.09);
          ctx.save();
          ctx.shadowColor = 'rgba(242,201,76,.45)'; ctx.shadowBlur = 10;
          rounded(ctx, x - tok.w / 2 - 4, y - size * 0.60, tok.w + 8, size * 1.20, 12,
                  `rgba(242,201,76,${0.86 + 0.10 * p})`);
          ctx.shadowBlur = 0;
          ctx.translate(x, y);
          const pop = 1 + 0.035 * Math.sin(Math.PI * p);
          ctx.scale(pop, pop);
          text(ctx, tok.word, 0, 1, size, 800, C.ink);
          ctx.restore();
        } else if (active) {
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,.75)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
          text(ctx, tok.word, x, y, size, 800, '#ffffff');
          ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
          const p = ease((t - tok.start_seconds) / 0.10);
          ctx.fillStyle = `rgba(242,201,76,${0.85 * p})`;
          const uw = (tok.w - 8) * p;
          ctx.fillRect(x - uw / 2, y + size * 0.52, uw, 3.5);
          ctx.restore();
        } else {
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,.78)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
          text(ctx, tok.word, x, y, size, 500, spoken ? 'rgba(255,255,255,.80)' : 'rgba(255,255,255,.97)');
          ctx.restore();
        }
        left += tok.w + 12;
      }
    });
    ctx.restore();
  }

  // Cliffhanger card (v3.4 staging).  v3.3 dropped a near-opaque slab
  // from y=1040 at 72.1s, right after the line — the reveal had no
  // silence to land in and the lower half of the cabin died.  Now:
  // 71.3 line ends, header already fading, rack + idle cluster carry
  // 71.3-71.9 in silence; a small evidence caption names what the eye
  // is looking at; BERSAMBUNG rises low at 72.9 over a gradient that
  // starts at y=1220 (bottom ~36%), so seat/wheel/cluster stay visible
  // and lit above the type until the final frame.
  if (t >= ENDING_TIMING.captionIn) {
    const capA = ease((t - ENDING_TIMING.captionIn) / 0.5)
      * (1 - 0.35 * ease((t - ENDING_TIMING.cardIn) / 0.6));
    const cardA = ease((t - ENDING_TIMING.cardIn) / 0.55);
    ctx.save();
    if (cardA > 0.01) {
      const g = ctx.createLinearGradient(0, ENDING_TIMING.gradientTop, 0, 1920);
      g.addColorStop(0, 'rgba(7,16,27,0)');
      g.addColorStop(0.5, `rgba(7,16,27,${0.62 * cardA})`);
      g.addColorStop(1, `rgba(7,16,27,${0.92 * cardA})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, ENDING_TIMING.gradientTop, 1080, 1920 - ENDING_TIMING.gradientTop);
    }
    // Evidence caption: quiet, letterspaced, above the card.
    ctx.globalAlpha = capA;
    ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 2;
    text(ctx, 'SUARA DARI KEJAUHAN', 372, 1452 - 10 * cardA, 30, 700, '#e6c77b', 'center', 5.2);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    if (cardA > 0.01) {
      ctx.globalAlpha = cardA;
      const rise = 26 * (1 - cardA);
      text(ctx, 'AEYDAM UNIVERSE · CHAPTER 01', 540, 1506 + rise, 25, 700,
           'rgba(230,199,123,.92)', 'center', 3.6);
      ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
      // Letterspacing settles as it lands (5.5 -> 1): a held breath,
      // not a pop.  Size unchanged from v3.3.
      text(ctx, 'BERSAMBUNG...', 540, 1592 + rise, 84, 900, '#fff5e4', 'center',
           1 + 4.5 * (1 - cardA));
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.fillStyle = '#e6c77b';
      const ruleW = 210 * ease((t - ENDING_TIMING.cardIn - 0.25) / 0.7);
      ctx.fillRect(540 - ruleW / 2, 1662 + rise, ruleW, 3);
    }
    ctx.restore();
  }

  ctx.restore();
  return lay;
}

// The film's one recurring shape: a radial burst. It is the character's flower ornament and
// the client's spark icon at once, so it is drawn here, in code, and reused everywhere:
// app icon, avatar, thinking animation, completion ring, click burst, the shape points gather into.
// (It is our own drawing of a sunburst, taken from the ornament in the supplied character art.)
import { clamp } from '../engine/util.js';

const TAU = Math.PI * 2;
const TWO_PI = Math.PI * 2;
/** Petal lengths: slightly uneven, like something cut by hand. */
const LEN = [1, 0.8, 0.94, 0.74, 0.98, 0.82, 0.9, 0.76, 1, 0.8, 0.95, 0.78];
export const RAYS = 12;

/**
 * Sunburst / spark.
 *   lit    0..1  share of the rays that are "on" (the rest are drawn as dim ghosts) — progress, attempts.
 *                Rays light clockwise from 12 o'clock; the one in progress grows from the hub to its tip
 *   grow   0..1  rays extend from the centre (ignition)
 *   pulse  (i) => length multiplier, for the thinking animation
 *   fat    petal half-width as a share of r
 */
export function spark(ctx, cx, cy, r, { rays = RAYS, rot = 0, color = 'me', off = 'mute', alpha = 1, lit = 1, grow = 1, fat = 0.105, inner = 0.17, pulse = null, core = 0.1, offAlpha = 0.35 } = {}) {
  if (alpha <= 0.003 || r <= 0) return;
  const g = ctx.g, nLit = lit * rays;
  for (const pass of [0, 1]) {                       // 0 = ghosts, 1 = lit petals (drawn on top, one path each pass)
    g.beginPath();
    let any = false;
    for (let i = 0; i < rays; i++) {
      const on = clamp(nLit - i);                    // 0..1, the petal currently lighting up is partial
      const k = pass ? on : 1 - on;
      if (k <= 0.001) continue;
      const a = rot + (i / rays) * TAU - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      // the petal that is lighting up grows out of the hub over its ghost, so a slowly animated `lit` never pops
      const len = r * LEN[i % 12] * grow * (pulse ? pulse(i) : 1) * (pass ? on : 1);
      const r0 = r * inner, w = r * fat;
      if (len <= r0) continue;
      const mx = (r0 + (len - r0) * 0.56), nx = -s * w, ny = c * w;
      g.moveTo(cx + c * r0, cy + s * r0);
      g.quadraticCurveTo(cx + c * mx + nx, cy + s * mx + ny, cx + c * len, cy + s * len);
      g.quadraticCurveTo(cx + c * mx - nx, cy + s * mx - ny, cx + c * r0, cy + s * r0);
      any = true;
    }
    if (!any) continue;
    g.fillStyle = ctx.col(pass ? color : off, alpha * (pass ? 1 : offAlpha));
    g.fill();
  }
  if (core > 0) ctx.circle(cx, cy, r * core * grow, { fill: true, color: lit > 0 ? color : off, alpha: alpha * (lit > 0 ? 1 : offAlpha) });
}

/**
 * The AI composing a message. Replica: this is a MOON PHASE cycle (Kimi's own thinking indicator,
 * Moonshot = 月之暗面), not the original film's asterisk — the asterisk reads as Claude's spinner.
 * `stuck` 0..1 slows the cycle down to a stall (a thought that will not finish).
 */
export function thinking(ctx, cx, cy, r, t, { color = 'me', alpha = 1, speed = 1, stuck = 0 } = {}) {
  const q = 12 - 9 * clamp(stuck), tt = stuck > 0 ? Math.floor(t * q) / q : t;
  thinkingMoon(ctx, cx, cy, r, tt, { color, off: 'mute', alpha, period: 1.6, speed });
}

/** The old asterisk spinner, kept for reference (unused in the film since the moon replacement). */
export function thinkingSpark(ctx, cx, cy, r, t, { color = 'me', alpha = 1, speed = 1, stuck = 0 } = {}) {
  const q = 12 - 9 * clamp(stuck), tt = stuck > 0 ? Math.floor(t * q) / q : t;
  spark(ctx, cx, cy, r, { color, alpha, rot: tt * 0.5 * speed, pulse: (i) => 0.66 + 0.34 * Math.sin(tt * 7 * speed - i * 0.62) });
}

/**
 * Moon phase, filled flat: k = 0 new, 0.25 first quarter (right half lit), 0.5 full, 0.75 last
 * quarter (left half lit), 1 new again. `off` draws the unlit disc under it, so the whole sphere
 * reads as one object (that is what makes a moon spinner read as a moon and not as a slice of pie).
 * Kimi's own thinking indicator is a moon phase cycle (Moonshot = 月之暗面), not Claude's asterisk.
 */
export function moon(ctx, cx, cy, r, k, { color = 'me', off = null, alpha = 1, offAlpha = 0.34, rot = 0, craters = null } = {}) {
  if (alpha <= 0.003 || r <= 0) return;
  if (off) ctx.circle(cx, cy, r, { fill: true, color: off, alpha: alpha * offAlpha });
  const phi = (k % 1) * TAU, c = Math.cos(phi), waning = Math.sin(phi) < 0, N = 48, cr = Math.cos(rot), sr = Math.sin(rot);
  const pts = [];
  for (let i = 0; i <= N; i++) {                      // down the left edge …
    const y = -r + (2 * r * i) / N, s = Math.sqrt(Math.max(0, r * r - y * y)), t = c * s;
    const x = waning ? -s : t;
    pts.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
  }
  for (let i = N; i >= 0; i--) {                      // … and back up the right edge
    const y = -r + (2 * r * i) / N, s = Math.sqrt(Math.max(0, r * r - y * y)), t = c * s;
    const x = waning ? -t : s;
    pts.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
  }
  ctx.poly(pts, { close: true, fill: true, color, alpha });
  if (craters) {                                      // three maria, so a full phase still reads as a moon and not a disc
    for (const [u, v, q] of [[-0.28, -0.22, 0.2], [0.22, 0.18, 0.13], [0.05, -0.46, 0.09]]) {
      ctx.circle(cx + (u * cr - v * sr) * r, cy + (u * sr + v * cr) * r, q * r, { fill: true, color: craters, alpha: alpha * 0.5 });
    }
  }
}

/**
 * Idle moon: not a spinner. The phase drifts slowly (one cycle every `period` s), with a breath of
 * scale on top, so a mark that just sits on screen still reads as alive. `from` / `span` limit which
 * part of the cycle it walks (e.g. 0.06 .. 0.36 for "barely started").
 */
export function idleMoon(ctx, cx, cy, r, t, { color = 'me', off = null, alpha = 1, period = 9, from = 0, span = 1, breathe = 0.018 } = {}) {
  const k = (from + (span * t) / period) % 1;
  moon(ctx, cx, cy, r * (1 + breathe * Math.sin(t * 1.7)), k, { color, off, alpha });
}
/** The moon spinner: the phase turns once every `period` seconds. */
export function thinkingMoon(ctx, cx, cy, r, t, { color = 'me', off = 'mute', alpha = 1, period = 1.8, speed = 1 } = {}) {
  // the phase swings between half and full and back: it is visibly alive, but a 20 px mark never
  // shrinks to nothing (a new-phase moon at that size just looks like a flicker)
  moon(ctx, cx, cy, r, 0.5 + 0.2 * Math.sin((TWO_PI * t * speed) / period), { color, off, alpha });
}

/** Tips of the petals, for match cuts (points that gather into the burst, rays that become lines). */export function sparkTips(cx, cy, r, rot = 0, rays = RAYS) {
  return Array.from({ length: rays }, (_, i) => { const a = rot + (i / rays) * TAU - Math.PI / 2; return [cx + Math.cos(a) * r * LEN[i % 12], cy + Math.sin(a) * r * LEN[i % 12]]; });
}

/** Tips on the MOON's rim, same convention as sparkTips (starts at 12 o'clock, clockwise): the point
 *  field of verse 1 is cut from these when the film's mark is the moon and not the burst. */
export function moonTips(cx, cy, r, rot = 0, n = RAYS) {
  return Array.from({ length: n }, (_, i) => { const a = rot + (i / n) * TAU - Math.PI / 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
}
/** Closed outline of the burst with n points (same convention as shapes.js: starts at 12 o'clock, clockwise). */
export function sparkOutline(cx, cy, r, { rot = 0, n = 180, rays = RAYS, inner = 0.34 } = {}) {
  const out = [];
  for (let k = 0; k < n; k++) {
    const u = (k / n) * rays, i = Math.floor(u), f = u - i;                 // within petal i: tip at f = 0, valley at f = 0.5
    // (the last petal runs back into petal 0, so the outline closes for any number of rays)
    const rr = r * (inner + (LEN[i % 12] * (1 - f) + LEN[((i + 1) % rays) % 12] * f - inner) * Math.pow(Math.abs(Math.cos(f * Math.PI)), 1.6));
    const a = rot + (k / n) * TAU - Math.PI / 2;
    out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return out;
}

/** How a hit is drawn across the whole film: 'petals' = the original asterisk petals, 'moon' = the
 *  mark itself flashes open, 'ring' = a plain expanding hairline. One line to switch (see REPLICA.md §7). */
export const BURST_STYLE = 'petals';

/** A click, a hit, a notification. k = 0..1 age of the burst. */
export function burst(ctx, cx, cy, r, k, { color = 'text', rays = RAYS, alpha = 1, rot = 0 } = {}) {
  if (k <= 0 || k >= 1) return;
  const e = 1 - Math.pow(1 - k, 3);
  if (BURST_STYLE === 'moon') {                     // the mark flashes open, with a hairline leaving it
    const a = alpha * (1 - k);
    moon(ctx, cx, cy, r * (0.5 + 0.5 * e), 0.2, { color, off: null, alpha: a });
    ctx.circle(cx, cy, r * (0.55 + 1.1 * e), { color, alpha: a * 0.6, width: Math.max(1.5, r * 0.045 * (1 - k)) });
    return;
  }
  if (BURST_STYLE === 'ring') {                     // a plain expanding hairline, no mark at all
    ctx.circle(cx, cy, r * (0.35 + 1.25 * e), { color, alpha: alpha * (1 - k), width: Math.max(1.5, r * 0.09 * (1 - k)) });
    return;
  }
  for (let i = 0; i < rays; i++) {
    const a = rot + (i / rays) * TAU, c = Math.cos(a), s = Math.sin(a), r0 = r * (0.35 + 0.65 * e), r1 = r0 + r * 0.42 * (1 - k) * LEN[i % 12];
    ctx.line(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, { color, alpha: alpha * (1 - k), width: Math.max(1.5, r * 0.07 * (1 - k)) });
  }
}

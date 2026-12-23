/** What a small finger can hit: shared by the generator (never make a smaller region) and check-playable. */
import { PAGE_W } from '../../src/coloring/types';

/** Smallest supported phone: a page is ~320 pt wide; the app zooms up to 5× (ZoomCanvas MAX_ZOOM). */
export const PT_PER_UNIT = 320 / PAGE_W;
export const MAX_ZOOM = 5;
/** Every region: a circle of 24 pt (WCAG 2.2 minimum target) fits inside it at full zoom. */
export const MIN_D = 24 / (PT_PER_UNIT * MAX_ZOOM);

/** Distance (cells) from each cell to the nearest cell of another value or the raster edge (3-4 chamfer). */
export function clearance(v: ArrayLike<number>, w: number, h: number): Float32Array {
  const d = new Float32Array(w * h);
  const at = (x: number, y: number, from: number) => (x < 0 || y < 0 || x >= w || y >= h || v[y * w + x] !== from ? 0 : d[y * w + x]);
  for (const dir of [1, -1]) {
    for (let n = 0; n < w * h; n++) {
      const i = dir > 0 ? n : w * h - 1 - n;
      const x = i % w;
      const y = (i - x) / w;
      const me = v[i];
      let best = Math.min(at(x - dir, y, me) + 1, at(x, y - dir, me) + 1, at(x - dir, y - dir, me) + 1.414, at(x + dir, y - dir, me) + 1.414);
      if (dir < 0) best = Math.min(best, d[i]);
      d[i] = best;
    }
  }
  return d;
}

/**
 * Diameter (page units) of the widest circle inside each value 1..n of a grid with `perUnit` cells per unit.
 * Measured on a 2× copy: on the grid itself an even width reads a whole cell too narrow.
 */
export function diameters(v: ArrayLike<number>, w: number, h: number, n: number, perUnit = 1): number[] {
  const big = Uint16Array.from({ length: w * h * 4 }, (_, i) => v[Math.floor(i / (w * 4)) * w + Math.floor((i % (w * 2)) / 2)]);
  const d = clearance(big, w * 2, h * 2);
  const out = new Array<number>(n).fill(0);
  for (let i = 0; i < big.length; i++) if (big[i] >= 1 && big[i] <= n) out[big[i] - 1] = Math.max(out[big[i] - 1], (2 * d[i] - 1) / (2 * perUnit));
  return out;
}

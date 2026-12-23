/**
 * Can every colouring page really be coloured? (npm run check-playable, part of npm run check)
 *
 * Uses the app's own hit lookup (src/coloring/hit.ts → what a finger picks) and a raster render of the page in the
 * app's painting order (render.ts → what the child sees). Thumbnails are PageView = the same shapes, so one render
 * covers both. `--self-test` breaks pages on purpose and fails unless every breakage is reported.
 *
 * Thresholds are about fingers, not about making the current pages pass. Smallest supported phone: a page is
 * ~320 pt wide = 1.07 pt per page unit; the app zooms up to MAX_ZOOM = 5.
 */
import { hitGrid, regionAt } from '../../src/coloring/hit';
import { PAGES } from '../../src/coloring/pages';
import { PAGE_H, PAGE_W, PAPER, type Page } from '../../src/coloring/types';
import { clearance, diameters, MAX_ZOOM, MIN_D, PT_PER_UNIT } from './finger';
import { buildPage } from './compose';
import { Library } from './library';
import { pageBody, renderRaw } from './render';
import { SCENES } from './scenes';

/** "Easy" region: a 44 pt circle fits without zooming. Every page needs the background and at least one more. */
const EASY_D = 44 / PT_PER_UNIT;

const S = 2; // raster cells per page unit
const W = PAGE_W * S;
const H = PAGE_H * S;

/** Id of every pixel of the page as drawn: r+1 = region r is visible there, 0 = a line or a fixed detail. */
function visibleIds(page: Page): Uint16Array {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE_W} ${PAGE_H}" width="${W}" height="${H}">` +
    pageBody(page.shapes, (r) => `rgb(${r + 1},200,0)`) +
    `</svg>`;
  const { px } = renderRaw(svg);
  const ids = new Uint16Array(W * H);
  for (let i = 0; i < ids.length; i++) if (px[i * 4 + 1] === 200 && px[i * 4 + 2] === 0 && px[i * 4 + 3] === 255) ids[i] = px[i * 4];
  return ids;
}

/** What flood fill sees on the blank page: true = white paper, false = a line or a fixed detail. */
function paper(page: Page): Uint8Array {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE_W} ${PAGE_H}" width="${W}" height="${H}">` +
    `<rect width="${PAGE_W}" height="${PAGE_H}" fill="${PAPER}"/>${pageBody(page.shapes, () => PAPER)}</svg>`;
  const { px } = renderRaw(svg);
  return Uint8Array.from({ length: W * H }, (_, i) => (px[i * 4] > 240 && px[i * 4 + 1] > 240 && px[i * 4 + 2] > 240 ? 1 : 0));
}

/** 4-connected components of equal non-zero values. */
function components(v: ArrayLike<number>, w: number, h: number): number[][] {
  const seen = new Uint8Array(w * h);
  const out: number[][] = [];
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || !v[start]) continue;
    const cells = [start];
    seen[start] = 1;
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k];
      const x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j >= 0 && j < w * h && !seen[j] && v[j] === v[i]) {
          seen[j] = 1;
          cells.push(j);
        }
      }
    }
    out.push(cells);
  }
  return out;
}

export function checkPlayable(page: Page): string[] {
  const problems: string[] = [];
  let grid: Uint8Array;
  let gw: number;
  let gh: number;
  try {
    ({ grid, w: gw, h: gh } = hitGrid(page));
  } catch (e) {
    return [`does not load: ${(e as Error).message}`];
  }
  if (page.regions < 2) problems.push('nothing to colour besides the background');

  const lines = paper(page).reduce((n, p) => n + (p ? 0 : 1), 0) / (W * H);
  if (lines < 0.01) problems.push('renders (almost) empty');
  if (lines > 0.5) problems.push(`renders mostly dark (${(lines * 100).toFixed(0)} % lines)`);

  // ── can a finger pick every region? (app's hit map) ──
  const gridD = clearance(grid, gw, gh);
  const best = new Array<number>(page.regions).fill(-1);
  for (let i = 0; i < grid.length; i++) {
    const r = grid[i] - 1;
    if (r >= 0 && r < page.regions && (best[r] < 0 || gridD[i] > gridD[best[r]])) best[r] = i;
  }
  const unit = PAGE_W / gw;
  const wide = diameters(grid, gw, gh, page.regions, gw / PAGE_W);
  const diameter = (r: number) => wide[r];
  const where = (i: number, w: number, scale: number) => `near (${Math.round((i % w) / scale)}, ${Math.round(Math.floor(i / w) / scale)})`;

  // ── does the pick show up on screen? (raster) ──
  const ids = visibleIds(page);
  const visible: number[][][] = Array.from({ length: page.regions }, () => []);
  for (const c of components(ids, W, H)) visible[ids[c[0]] - 1]?.push(c);
  const idD = clearance(ids, W, H);
  const fits = (c: number[]) => c.some((i) => (2 * idD[i] - 1) / S >= MIN_D);

  // a tap well inside what looks like region A must pick region A (a unit and a half away from any border)
  const wrong = new Map<number, number[]>();
  for (let i = 0; i < ids.length; i++) {
    if (!ids[i] || idD[i] < 1.5 * S) continue;
    if (regionAt(page, ((i % W) + 0.5) / S, (Math.floor(i / W) + 0.5) / S) === ids[i] - 1) continue;
    const cells = wrong.get(ids[i]);
    if (cells) cells.push(i);
    else wrong.set(ids[i], [i]);
  }
  for (const [id, cells] of wrong) if (cells.length > 4) problems.push(`region ${id - 1}: tap and picture disagree ${where(cells[0], W, S)}`);

  for (let r = 0; r < page.regions; r++) {
    if (best[r] < 0) {
      problems.push(`region ${r}: cannot be tapped at all`);
      continue;
    }
    const x = ((best[r] % gw) + 0.5) * unit;
    const y = (Math.floor(best[r] / gw) + 0.5) * unit;
    if (regionAt(page, x, y) !== r) problems.push(`region ${r}: the app picks another region there`);
    if (!visible[r].length) {
      problems.push(`region ${r}: completely covered, colouring it shows nothing ${where(best[r], gw, gw / PAGE_W)}`);
      continue;
    }
    if (diameter(r) < MIN_D)
      problems.push(`region ${r}: too small for a finger even at ${MAX_ZOOM}× (${diameter(r).toFixed(1)} < ${MIN_D.toFixed(1)} units) ${where(best[r], gw, gw / PAGE_W)}`);
    const big = visible[r].filter(fits);
    if (big.length > 1) problems.push(`region ${r}: one tap colours ${big.length} separate places ${big.map((c) => where(c[0], W, S)).join(', ')}`);
  }

  // ── flood fill: one outlined white area must be one region (no open outline, no border without a line) ──
  for (const area of components(paper(page), W, H)) {
    const count = new Map<number, number[]>();
    for (const i of area) {
      if (!ids[i]) continue;
      const cells = count.get(ids[i]);
      if (cells) cells.push(i);
      else count.set(ids[i], [i]);
    }
    const real = [...count].filter(([, cells]) => cells.length >= 4 * MIN_D * MIN_D * S * S && fits(cells));
    if (real.length > 1)
      problems.push(`open outline: regions ${real.map(([id]) => id - 1).join(' + ')} share one outlined area ${where(real[1][1][0], W, S)}`);
  }

  const easy = Array.from({ length: page.regions }, (_, r) => r).filter((r) => diameter(r) >= EASY_D).length;
  if (easy < 2) problems.push(`only ${easy} region(s) big enough to colour without zooming`);
  return problems;
}

// ───────────────────────────── runner ─────────────────────────────
function selfTest(): boolean {
  const base = PAGES.find((p) => p.id === 'l1-apple')!;
  const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}L${x + w} ${y} ${x + w} ${y + h} ${x} ${y + h}Z`;
  const cases: [string, Page, RegExp][] = [
    ['covered by a white shape', { ...base, shapes: [...base.shapes, { d: rect(0, 0, 300, 400), fill: '#FFFFFF' }] }, /completely covered/],
    ['no lines at all', { ...base, shapes: base.shapes.map((s) => ({ ...s, sw: 0 })) }, /open outline|renders \(almost\) empty/],
    ['region without a hit area', { ...base, regions: base.regions + 1, shapes: [...base.shapes, { d: rect(10, 10, 40, 40), r: base.regions, sw: 4 }] }, /cannot be tapped/],
    ['hit map of another page', { ...base, id: 'other', hit: PAGES.find((p) => p.id === 'l1-pear')!.hit }, /disagree|cannot be tapped|another region/],
    ['one outline removed', { ...base, shapes: base.shapes.map((s, i) => (i === 1 ? { ...s, sw: 0 } : s)) }, /open outline/],
    ['broken hit map', { ...base, id: 'broken', hit: { ...base.hit, rle: base.hit.rle.slice(0, 12) } }, /does not load/],
  ];
  let ok = true;
  for (const [name, page, expected] of cases) {
    const found = checkPlayable({ ...page, id: `selftest-${name}` });
    const caught = found.some((f) => expected.test(f));
    ok &&= caught;
    console.log(`  ${caught ? 'caught' : 'MISSED'}: ${name}${caught ? '' : ` → ${found.join('; ') || 'no problems'}`}`);
  }
  return ok;
}

/** Against the sources: pictures inside the page, and the shipped file (page + thumbnail) is what they build. */
async function checkSources(): Promise<Map<string, string[]>> {
  const lib = new Library(false);
  await lib.load();
  const out = new Map<string, string[]>();
  const built = new Set<string>();
  for (const [level, specs] of Object.entries(SCENES))
    for (const spec of specs) {
      const { page, offPage } = await buildPage(lib, Number(level) as Page['level'], spec);
      built.add(page.id);
      const problems = offPage.map((slug) => `picture "${slug}" sticks out of the page`);
      if (JSON.stringify(PAGES.find((p) => p.id === page.id)) !== JSON.stringify(page)) problems.push('generated page is stale: run npm run build-pages');
      out.set(page.id, problems);
    }
  for (const p of PAGES) if (!built.has(p.id)) out.set(p.id, ['not in scenes.ts']);
  return out;
}

async function main() {
  if (process.argv.includes('--self-test')) {
    if (!selfTest()) process.exit(1);
    return;
  }
  const source = await checkSources();
  const ids = [...new Set([...PAGES.map((p) => p.id), ...source.keys()])];
  const broken = ids
    .map((id) => {
      const page = PAGES.find((p) => p.id === id);
      return [id, [...(page ? checkPlayable(page) : ['missing from the generated files']), ...(source.get(id) ?? [])]] as const;
    })
    .filter(([, f]) => f.length);
  if (broken.length) {
    console.error(`check-playable: ${broken.length} of ${ids.length} pages broken`);
    for (const [id, f] of broken) console.error(`  ${id}\n    ${f.join('\n    ')}`);
    process.exit(1);
  }
  console.log(`check-playable: ${ids.length} pages OK`);
}

if (require.main === module) main().catch((e) => {
  console.error(e);
  process.exit(1);
});

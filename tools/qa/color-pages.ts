/**
 * QA robot: colours every region of every page of a level on a running device or simulator, through the Argent CLI.
 *
 *   npx tsx tools/qa/color-pages.ts --udid <id> [--level 5] [--only l5-farm,l5-zoo] [--out <dir>] [--keep-data]
 *
 * For each page it opens `kolorowanki://page/<id>`, finds the paper on a screenshot, picks for every region the
 * palette colour closest to its original Pastelki colour, taps the swatch and then the widest spot of the region,
 * and passes when the app itself shows the "All done!" card (it appears only when every region is coloured).
 * A region the tap did not colour is retried once; what is still white after that is reported as a failure.
 * Output: one screenshot per page, `sheet.png` with all of them, `report.json`. Exit code 1 if any page fails.
 *
 * The app must be installed (a Release build: no Metro, no dev menu). App data is cleared first unless --keep-data.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { Resvg } from '@resvg/resvg-js';

import { hitGrid } from '../../src/coloring/hit';
import { PAGES } from '../../src/coloring/pages';
import { LANGS, PAGE_H, PAGE_W, type Page } from '../../src/coloring/types';
import { clearance } from '../pages/finger';

const BUNDLE = 'com.tobob.kolorowanki';
const TAP_GAP_MS = 320; // longer than ZoomCanvas' double-tap window (260 ms), so two taps never pair up

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? undefined : (process.argv[i + 1] ?? '');
};
const udid = arg('udid') ?? process.env.ARGENT_UDID;
if (!udid) throw new Error('--udid <device id> is required');
const level = Number(arg('level') ?? 5);
const only = arg('only')?.split(',');
const out = path.resolve(arg('out') ?? `quality/color-pages-l${level}`);
fs.mkdirSync(out, { recursive: true });

function argent(tool: string, args: Record<string, unknown>, timeout = 180_000): any {
  const stdout = execFileSync('argent', ['run', tool, '--json', '--args', '-'], {
    input: JSON.stringify({ udid, ...args }),
    encoding: 'utf8',
    timeout,
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  return JSON.parse(stdout);
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Shot = { data: Uint8Array; w: number; h: number };
const href = (file: string) => `data:image/png;base64,${fs.readFileSync(file).toString('base64')}`;
const pngSize = (file: string) => {
  const head = fs.readFileSync(file).subarray(16, 24); // IHDR
  return { w: head.readUInt32BE(0), h: head.readUInt32BE(4) };
};
const draw = (w: number, h: number, body: string) =>
  new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`, { font: { loadSystemFonts: false } }).render();
/** Full-size screenshot, decoded to RGBA. */
function shot(file: string): Shot {
  argent('screenshot', { scale: 1, out: file, includeImageInContext: false });
  const { w, h } = pngSize(file);
  return { data: draw(w, h, `<image href="${href(file)}" width="${w}" height="${h}"/>`).pixels, w, h };
}
const isWhite = (s: Shot, x: number, y: number) => {
  const i = (Math.round(y) * s.w + Math.round(x)) * 4;
  const d = s.data;
  return d[i] > 250 && d[i + 1] > 250 && d[i + 2] > 250;
};

/** The paper card on a screenshot of an uncoloured page: the widest block of rows that are mostly pure white. */
function findPaper(s: Shot): { x: number; y: number; w: number; h: number } {
  const rows: { y: number; x0: number; x1: number }[] = [];
  for (let y = 0; y < s.h; y++) {
    let n = 0;
    let x0 = -1;
    let x1 = -1;
    for (let x = 0; x < s.w; x++) {
      if (!isWhite(s, x, y)) continue;
      n++;
      if (x0 < 0) x0 = x;
      x1 = x;
    }
    if (n > s.w * 0.5) rows.push({ y, x0, x1 });
  }
  // longest run of such rows (holes of a few rows are lines of the drawing)
  let best: typeof rows = [];
  let run: typeof rows = [];
  for (const r of rows) {
    if (run.length && r.y - run[run.length - 1].y > s.h * 0.02) run = [];
    run.push(r);
    if (run.length > best.length) best = run.slice();
  }
  if (best.length < s.h * 0.2) throw new Error('paper not found on the screenshot (is the page already coloured?)');
  const x0 = Math.min(...best.map((r) => r.x0));
  const x1 = Math.max(...best.map((r) => r.x1));
  const y0 = best[0].y;
  // the height follows from the width: the white rows can run on below the paper (the first-run hint is a white pill)
  const rect = { x: x0, y: y0, w: x1 - x0 + 1, h: Math.round(((x1 - x0 + 1) * PAGE_H) / PAGE_W) };
  const y1 = best[best.length - 1].y;
  if (y1 - y0 + 1 < rect.h - 2) throw new Error(`paper is cut off: ${rect.w} wide but only ${y1 - y0 + 1} rows high`);
  return rect;
}

/** Widest spot of every region, in page units. */
function tapPoints(page: Page): { x: number; y: number }[] {
  const { w, h, grid } = hitGrid(page);
  const d = clearance(grid, w, h);
  const best = new Array<number>(page.regions).fill(-1);
  const at = new Array<number>(page.regions).fill(-1);
  for (let i = 0; i < grid.length; i++) {
    const r = grid[i] - 1;
    if (r >= 0 && r < page.regions && d[i] > best[r]) {
      best[r] = d[i];
      at[r] = i;
    }
  }
  return at.map((i, r) => {
    if (i < 0) throw new Error(`${page.id}: region ${r} has no cell in the hit map`);
    return { x: (((i % w) + 0.5) / w) * PAGE_W, y: ((Math.floor(i / w) + 0.5) / h) * PAGE_H };
  });
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function nearest(palette: string[], hex: string): number {
  const c = rgb(hex);
  let best = 0;
  let bd = Infinity;
  palette.forEach((p, i) => {
    const q = rgb(p);
    const dist = (c[0] - q[0]) ** 2 + (c[1] - q[1]) ** 2 + (c[2] - q[2]) ** 2;
    if (dist < bd) {
      bd = dist;
      best = i;
    }
  });
  return best;
}

/** `AXButton "Kolor 3" ... @(0.41,0.93)` lines of `describe`. */
function labelled(tree: string): Map<string, { x: number; y: number }> {
  const m = new Map<string, { x: number; y: number }>();
  for (const line of tree.split('\n')) {
    const hit = /^\s*\S+ "([^"]*)".*@\(([\d.]+),([\d.]+)\)/.exec(line);
    if (hit && !m.has(hit[1])) m.set(hit[1], { x: Number(hit[2]), y: Number(hit[3]) });
  }
  return m;
}

async function strings(): Promise<{ color: (n: number) => string; done: string; keep: string }[]> {
  const all = [];
  for (const lang of LANGS) {
    const s = (await import(`../../src/i18n/locales/${lang}.ts`)).default.strings as Record<string, string>;
    all.push({ color: (n: number) => s['coloring.color'].replace('{n}', String(n)), done: s['coloring.done'], keep: s['coloring.keepGoing'] });
  }
  return all;
}

type Result = { id: string; regions: number; ok: boolean; retried: number[]; missed: number[]; error?: string; ms: number };

async function colour(page: Page, texts: Awaited<ReturnType<typeof strings>>): Promise<Result> {
  const t0 = Date.now();
  const res: Result = { id: page.id, regions: page.regions, ok: false, retried: [], missed: [], ms: 0 };
  try {
    argent('restart-app', { bundleId: BUNDLE, url: `kolorowanki://page/${page.id}` });
    let tree = '';
    let text: (typeof texts)[number] | undefined;
    for (let i = 0; i < 20 && !text; i++) {
      await sleep(500);
      tree = argent('describe', {}).description as string;
      text = texts.find((s) => tree.includes(`"${s.color(1)}"`));
    }
    if (!text) throw new Error('the colouring screen did not open (no palette in the tree)');
    await sleep(700); // screen transition
    const labels = labelled(tree);
    const swatch = page.palette.map((_, i) => {
      const p = labels.get(text.color(i + 1));
      if (!p) throw new Error(`swatch ${i + 1} is not in the tree`);
      return p;
    });

    const before = shot(path.join(out, `${page.id}-before.png`));
    const paper = findPaper(before);
    const pts = tapPoints(page);
    const px = (p: { x: number; y: number }) => ({ x: paper.x + (p.x / PAGE_W) * paper.w, y: paper.y + (p.y / PAGE_H) * paper.h });
    const tap = (p: { x: number; y: number }) => ({ tool: 'gesture-tap', args: { x: p.x, y: p.y }, delayMs: TAP_GAP_MS });
    const tapRegion = (r: number) => {
      const q = px(pts[r]);
      return tap({ x: q.x / before.w, y: q.y / before.h });
    };
    const groups = page.palette.map(() => [] as number[]);
    for (let r = 0; r < page.regions; r++) groups[nearest(page.palette, page.original[r] ?? page.palette[r % 7])].push(r);
    const stepsFor = (regions: (r: number) => boolean) =>
      groups.flatMap((g, c) => {
        const rs = g.filter(regions);
        return rs.length ? [tap(swatch[c]), ...rs.map(tapRegion)] : [];
      });
    const run = (steps: unknown[]) => {
      const r = argent('run-sequence', { steps, settle: false }, 600_000);
      if (r.completed !== r.total) throw new Error(`taps stopped at ${r.completed}/${r.total}`);
    };
    // an unmet wait exits 1 with { success: false, cause: 'unmet' } on stdout
    const isDone = (timeoutMs: number) => {
      try {
        return argent('await-ui-element', { condition: 'exists', selector: { text: text.done }, timeoutMs }).success === true;
      } catch (e) {
        const stdout = String((e as { stdout?: string }).stdout ?? '');
        if (stdout.includes('"unmet"')) return false;
        throw e;
      }
    };

    // the last tap is held back, so "done" is seen to appear exactly when the last region is coloured
    const all = stepsFor(() => true);
    run(all.slice(0, -1));
    if (isDone(1200)) throw new Error('"All done!" showed before the last region was coloured');
    run(all.slice(-1));
    let done = isDone(4000);
    if (!done) {
      const s = shot(path.join(out, `${page.id}-partial.png`));
      res.retried = pts.map((_, r) => r).filter((r) => isWhite(s, px(pts[r]).x, px(pts[r]).y));
      if (res.retried.length) run(stepsFor((r) => res.retried.includes(r)));
      done = isDone(4000);
    }
    if (done) {
      // the card is taller than the tray and shrinks the picture: "Keep colouring" brings the first layout back
      await sleep(800); // the card slides in
      const keep = labelled(argent('describe', {}).description as string).get(text.keep);
      if (!keep) throw new Error('"Keep colouring" is not on the done card');
      argent('gesture-tap', keep);
      await sleep(1200); // the tree lags behind the screen for a moment
      if ((argent('describe', {}).description as string).includes(`"${text.done}"`)) throw new Error('the done card did not close');
    }
    await sleep(600); // last fade, layout back
    const after = shot(path.join(out, `${page.id}.png`));
    res.missed = pts.map((_, r) => r).filter((r) => isWhite(after, px(pts[r]).x, px(pts[r]).y));
    res.ok = done && res.missed.length === 0;
    if (!done) res.error = '"All done!" card did not appear';
    else if (res.missed.length) res.error = 'still white at the tap point';
  } catch (e) {
    res.error = (e as Error).message.split('\n')[0];
  }
  res.ms = Date.now() - t0;
  return res;
}

/** All "after" screenshots side by side, quarter size. */
function sheet(ids: string[]) {
  const files = ids.map((id) => path.join(out, `${id}.png`)).filter((f) => fs.existsSync(f));
  if (!files.length) return;
  const size = pngSize(files[0]);
  const cw = Math.round(size.w / 4);
  const ch = Math.round(size.h / 4);
  const cols = Math.min(5, files.length);
  const rows = Math.ceil(files.length / cols);
  const body = files.map((f, n) => `<image href="${href(f)}" x="${(n % cols) * cw}" y="${Math.floor(n / cols) * ch}" width="${cw}" height="${ch}"/>`).join('');
  fs.writeFileSync(path.join(out, 'sheet.png'), draw(cols * cw, rows * ch, `<rect width="100%" height="100%" fill="#fff"/>${body}`).asPng());
}

async function main() {
  const pages = PAGES.filter((p) => p.level === level && (!only || only.includes(p.id)));
  if (!pages.length) throw new Error('no pages match');
  const texts = await strings();
  if (arg('keep-data') === undefined) argent('clear-app-data', { bundleId: BUNDLE });
  const results: Result[] = [];
  for (const page of pages) {
    const r = await colour(page, texts);
    results.push(r);
    const extra = [r.retried.length ? `retried ${r.retried.join(',')}` : '', r.error ?? ''].filter(Boolean).join('; ');
    console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.id.padEnd(16)} ${String(r.regions).padStart(3)} regions ${(r.ms / 1000).toFixed(0).padStart(4)} s${extra ? `  ${extra}` : ''}`);
  }
  sheet(pages.map((p) => p.id));
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify({ udid, level, date: new Date().toISOString(), results }, null, 2));
  const failed = results.filter((r) => !r.ok);
  console.log(`${results.length - failed.length}/${results.length} pages coloured completely. Screenshots: ${out}`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});

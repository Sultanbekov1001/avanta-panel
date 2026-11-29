// Chop varaqlari: yorliq tasmalari 1:1, kesish belgilari, 100 mm tekshiruv chizg'ichi.
// Ekrandagi ko'rinish (Result) va PDF (pdf.ts) shu joylashuvdan chiziladi.
import { getDevice, widthOf, shortName } from '../data';
import { tr } from '../i18n';
import type { Lang, Paper, Project } from '../types';
import { cellOf, stripOpts } from './cells';
import { INK, layoutStrip, shift, type Prim } from './label';

export const PAPERS: Record<Paper, { w: number; h: number }> = {
  a4l: { w: 297, h: 210 },
  a4p: { w: 210, h: 297 },
  a3l: { w: 420, h: 297 },
};

const M = 10;        // varaq cheti, mm (printerlar odatda 3–5 mm chop qilmaydi)
const CROP = 5;      // tasma atrofida kesish belgilari uchun joy
const HEAD = 15;     // sarlavha balandligi
const FOOT = 17;     // chizg'ich zonasi
const TITLE = 4.2;   // qator nomi tasma ustida
const GAP = 6;
const GREY = '#6b7280';
const WARN = '#b42318';

export interface Sheet { w: number; h: number; prims: Prim[] }
export interface SheetsResult { sheets: Sheet[]; splits: { row: number; parts: number }[]; unverified: string[]; empty: boolean }

function cropMarks(x0: number, y0: number, x1: number, y1: number): Prim[] {
  const o = 1, l = 3, sw = 0.15, k = '#000000';
  const L = (a: number, b: number, c: number, d: number): Prim => ({ t: 'line', x1: a, y1: b, x2: c, y2: d, stroke: k, sw });
  return [
    L(x0 - o - l, y0, x0 - o, y0), L(x0, y0 - o - l, x0, y0 - o),
    L(x1 + o, y0, x1 + o + l, y0), L(x1, y0 - o - l, x1, y0 - o),
    L(x0 - o - l, y1, x0 - o, y1), L(x0, y1 + o, x0, y1 + o + l),
    L(x1 + o, y1, x1 + o + l, y1), L(x1, y1 + o, x1, y1 + o + l),
  ];
}

function ruler(x0: number, y: number, lang: Lang): Prim[] {
  const out: Prim[] = [];
  out.push({ t: 'text', x: x0, y: y - 4.2, s: tr(lang, 'pdf.ruler'), size: 2.6, font: 'label', anchor: 'start', fill: INK });
  out.push({ t: 'text', x: x0 + 104, y: y + 1.2, s: tr(lang, 'pdf.rulerNote'), size: 2.2, font: 'labelM', anchor: 'start', fill: GREY });
  out.push({ t: 'line', x1: x0, y1: y, x2: x0 + 100, y2: y, stroke: INK, sw: 0.2 });
  for (let i = 0; i <= 100; i++) {
    const h = i % 10 === 0 ? 2.6 : i % 5 === 0 ? 1.7 : 1;
    out.push({ t: 'line', x1: x0 + i, y1: y, x2: x0 + i, y2: y + h, stroke: INK, sw: i % 10 === 0 ? 0.18 : 0.1 });
    if (i % 10 === 0) out.push({ t: 'text', x: x0 + i, y: y + 4.9, s: String(i), size: 1.8, font: 'mono', anchor: 'middle', fill: INK });
  }
  return out;
}

export function buildSheets(p: Project, paper: Paper, lang: Lang, date: string): SheetsResult {
  const { w, h } = PAPERS[paper];
  const maxW = w - 2 * M - 2 * CROP;
  const H = p.labelHeight;
  const o = stripOpts(p);
  const splits: SheetsResult['splits'] = [];

  // 1) Qatorlarni varaq eniga bo'lish
  type Chunk = { row: number; part: number; parts: number; prims: Prim[]; W: number };
  const chunks: Chunk[] = [];
  p.rows.forEach((row, ri) => {
    const cells = row.items.map(it => cellOf(it, p));
    if (!cells.length) return;
    const groups: typeof cells[] = [[]];
    let acc = 0;
    for (const c of cells) {
      if (acc + c.w > maxW + 1e-6 && groups[groups.length - 1].length) { groups.push([]); acc = 0; }
      groups[groups.length - 1].push(c);
      acc += c.w;
    }
    if (groups.length > 1) splits.push({ row: ri + 1, parts: groups.length });
    groups.forEach((g, gi) => {
      const L = layoutStrip(g, o);
      chunks.push({ row: ri + 1, part: gi + 1, parts: groups.length, prims: L.prims, W: L.W });
    });
  });

  // 2) Varaqlarga joylash
  const top = M + HEAD, bottom = h - M - FOOT;
  const per = TITLE + H + GAP;
  const pages: Chunk[][] = [[]];
  let y = top;
  for (const c of chunks) {
    if (y + TITLE + H > bottom + 1e-6 && pages[pages.length - 1].length) { pages.push([]); y = top; }
    pages[pages.length - 1].push(c);
    y += per;
  }

  const unverified = [...new Set(p.rows.flatMap(r => r.items).map(it => getDevice(it.deviceId)).filter(d => d && !widthOf(d).verified).map(d => shortName(d!)))];

  const sheets: Sheet[] = pages.map((pg, pi) => {
    const prims: Prim[] = [];
    // Sarlavha
    prims.push({ t: 'text', x: M, y: M + 4.6, s: p.name || tr(lang, 'untitled'), size: 4.4, font: 'label', anchor: 'start', fill: INK });
    const info = [tr(lang, 'pdf.scale'), tr(lang, 'pdf.labelH', { h: String(H).replace('.', ',') }), date, tr(lang, 'pdf.sheet', { i: pi + 1, n: pages.length })].join('  ·  ');
    prims.push({ t: 'text', x: w - M, y: M + 4.6, s: info, size: 2.5, font: 'labelM', anchor: 'end', fill: GREY });
    if (unverified.length) {
      prims.push({ t: 'text', x: M, y: M + 10, s: tr(lang, 'pdf.unverified', { list: unverified.join(', ') }), size: 2.4, font: 'labelM', anchor: 'start', fill: WARN });
    }
    prims.push({ t: 'line', x1: M, y1: M + 12.2, x2: w - M, y2: M + 12.2, stroke: '#d0d4d9', sw: 0.15 });
    // Tasmalar
    let yy = top;
    for (const c of pg) {
      const x0 = M + CROP, y0 = yy + TITLE;
      const title = tr(lang, 'pdf.row', { r: c.row }) + (c.parts > 1 ? '  ·  ' + tr(lang, 'pdf.part', { k: c.part, n: c.parts }) : '') + `  ·  ${String(Math.round(c.W * 10) / 10).replace('.', ',')} mm`;
      prims.push({ t: 'text', x: x0 + 2.5, y: yy + 2.3, s: title, size: 2.3, font: 'labelM', anchor: 'start', fill: GREY });
      prims.push(...shift(c.prims, x0, y0));
      prims.push(...cropMarks(x0, y0, x0 + c.W, y0 + H));
      yy += per;
    }
    // Chizg'ich
    prims.push(...ruler(M + CROP, h - M - 7, lang));
    return { w, h, prims };
  });

  return { sheets, splits, unverified, empty: !chunks.length };
}

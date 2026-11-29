// Yorliq tasmasi dvigateli. Hammasi millimetrda. Natija — chizish primitivlari:
// ekran (svg.tsx) va PDF (pdf.ts) aynan shu primitivlardan chizadi, shuning uchun ko'rinish bir xil.
import { measure, type FontKey } from './fonts';
import { PAL } from './icons';

export const INK = '#16191d';
export const CUT = '#b3b9c0';

export type Prim =
  | { t: 'rect'; x: number; y: number; w: number; h: number; fill?: string; stroke?: string; sw?: number; r?: number }
  | { t: 'text'; x: number; y: number; s: string; size: number; font: FontKey; anchor: 'start' | 'middle' | 'end'; fill: string }
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; stroke: string; sw: number; dash?: number[] }
  | { t: 'poly'; pts: [number, number][]; stroke: string; sw: number }
  | { t: 'icon'; name: string; x: number; y: number; size: number; color: string };

export interface Cell {
  key: string;
  w: number;          // mm — qurilma eni
  code: string;       // QF1
  nom: string;        // C16 ('' — ko'rsatilmaydi)
  text: string;
  room: string;
  icon: string | null;
  color: number;      // PAL indeksi
  stab: boolean;      // stabilizatordan
}

export interface StripOpts { H: number; showNominal: boolean; showIcon: boolean }

export interface CellOut { key: string; x: number; w: number; overflow: boolean; size: number }
export interface StripLayout { prims: Prim[]; W: number; H: number; cells: CellOut[] }

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const r3 = (n: number) => Math.round(n * 1000) / 1000;

export const MIN_TEXT = 1.9; // mm — bundan kichik matn chopda o'qilmaydi
const LH = 1.08;

export const bandH = (H: number) => clamp(H * 0.22, 3.6, 5.2);
export const roomH = (H: number) => clamp(H * 0.17, 3, 3.8);

function wrapWords(words: string[], maxW: number, s: number, hard: boolean): string[] | null {
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (measure('label', w, s) > maxW) {
      if (!hard) return null;
      if (cur) { lines.push(cur); cur = ''; }
      let part = '';
      for (const ch of w) {
        if (part && measure('label', part + ch, s) > maxW) { lines.push(part); part = ch; } else part += ch;
      }
      cur = part;
      continue;
    }
    const cand = cur ? cur + ' ' + w : w;
    if (measure('label', cand, s) <= maxW) cur = cand;
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Matnni katakka sig'diradi: kattadan kichikka, 3 qatorgacha. Sig'masa — overflow. */
export function fitText(str: string, maxW: number, maxH: number, maxS: number): { lines: string[]; size: number; overflow: boolean } {
  const words = str.trim().split(/\s+/).filter(Boolean);
  if (!words.length || maxW <= 0 || maxH <= 0) return { lines: [], size: MIN_TEXT, overflow: !!words.length };
  for (let s = maxS; s >= MIN_TEXT - 1e-9; s = Math.round((s - 0.1) * 10) / 10) {
    const maxLines = Math.min(3, Math.max(1, Math.floor((maxH + s * 0.08) / (s * LH))));
    const lines = wrapWords(words, maxW, s, false);
    if (lines && lines.length <= maxLines) return { lines, size: s, overflow: false };
  }
  const maxLines = Math.min(3, Math.max(1, Math.floor((maxH + MIN_TEXT * 0.08) / (MIN_TEXT * LH))));
  const all = wrapWords(words, maxW, MIN_TEXT, true) ?? [];
  return { lines: all.slice(0, maxLines), size: MIN_TEXT, overflow: true };
}

function cellPrims(c: Cell, x: number, H: number, o: StripOpts, out: Prim[]): { overflow: boolean; size: number } {
  const w = c.w;
  out.push({ t: 'rect', x, y: 0, w, h: H, fill: '#ffffff' });
  const col = PAL[c.color] ?? PAL[0];
  const band = bandH(H);
  out.push({ t: 'rect', x, y: 0, w, h: band, fill: col.h });
  const fs = Math.min(2.5, band * 0.56), pad = 0.7, base = band / 2 + fs * 0.36;
  const nom = o.showNominal ? c.nom : '';
  out.push({ t: 'text', x: x + pad, y: base, s: c.code, size: fs, font: 'mono', anchor: 'start', fill: col.i });
  let used = measure('mono', c.code, fs);
  if (c.stab) {
    const mx = x + pad + used + 0.6, mwid = measure('mono', 'S', fs * 0.86) + 0.9, mh = fs * 1.02;
    out.push({ t: 'rect', x: mx, y: band / 2 - mh / 2, w: mwid, h: mh, fill: col.i, r: 0.4 });
    out.push({ t: 'text', x: mx + mwid / 2, y: band / 2 + fs * 0.86 * 0.36, s: 'S', size: fs * 0.86, font: 'mono', anchor: 'middle', fill: col.h });
    used += 0.6 + mwid;
  }
  if (nom && used + measure('mono', nom, fs) + 1 <= w - 2 * pad) {
    out.push({ t: 'text', x: x + w - pad, y: base, s: nom, size: fs, font: 'mono', anchor: 'end', fill: col.i });
  }
  const top = band + 0.6;
  const bottom = c.room ? H - roomH(H) - 0.2 : H - 0.7;
  let y = top;
  if (o.showIcon && c.icon && bottom - top >= 8) {
    const sz = Math.min(6.4, (bottom - top) * 0.46, w - 3);
    out.push({ t: 'icon', name: c.icon, x: x + w / 2 - sz / 2, y: y + 0.3, size: sz, color: INK });
    y += sz + 0.8;
  }
  if (!c.text.trim()) return { overflow: false, size: 0 };
  const f = fitText(c.text, w - 1.4, bottom - y, clamp(H * 0.17, 2.6, 4.2));
  const lh = f.size * LH, blk = f.lines.length * lh;
  const y0 = y + Math.max(0, (bottom - y - blk) / 2) + f.size * 0.84;
  f.lines.forEach((ln, i) => {
    out.push({ t: 'text', x: x + w / 2, y: y0 + i * lh, s: ln, size: f.size, font: 'label', anchor: 'middle', fill: INK });
  });
  return { overflow: f.overflow, size: f.size };
}

function bracketPrims(gx: number, gw: number, H: number, text: string, out: Prim[]): void {
  const rh = roomH(H);
  let fs = Math.min(2.3, rh * 0.64);
  const y = H - rh / 2, maxTw = gw - 2.4;
  let tw = measure('labelM', text, fs);
  while (tw > maxTw && fs > 1.5) { fs = Math.round((fs - 0.1) * 10) / 10; tw = measure('labelM', text, fs); }
  const cx = gx + gw / 2;
  out.push({ t: 'text', x: cx, y: y + fs * 0.36, s: text, size: fs, font: 'labelM', anchor: 'middle', fill: INK });
  const a = gx + 1, b = cx - tw / 2 - 0.8, c = cx + tw / 2 + 0.8, d = gx + gw - 1;
  if (b - a > 1.2) {
    out.push({ t: 'poly', pts: [[a, y - 1.1], [a, y], [b, y]], stroke: INK, sw: 0.22 });
    out.push({ t: 'poly', pts: [[c, y], [d, y], [d, y - 1.1]], stroke: INK, sw: 0.22 });
  }
}

/** Bir qator yorliq tasmasi. Kesish chiziqlari kataklar orasida, tashqi chegara — kesish konturi. */
export function layoutStrip(cells: Cell[], o: StripOpts): StripLayout {
  const H = o.H;
  const prims: Prim[] = [];
  const outs: CellOut[] = [];
  let x = 0;
  for (const c of cells) {
    const r = cellPrims(c, x, H, o, prims);
    outs.push({ key: c.key, x, w: c.w, overflow: r.overflow, size: r.size });
    x += c.w;
  }
  const W = x;
  if (!W) return { prims, W: 0, H, cells: outs };
  for (let i = 0; i < cells.length;) {
    const rt = cells[i].room;
    let j = i;
    while (rt && j + 1 < cells.length && cells[j + 1].room === rt) j++;
    if (rt) bracketPrims(outs[i].x, outs[j].x + cells[j].w - outs[i].x, H, rt, prims);
    i = j + 1;
  }
  const rh = roomH(H);
  cells.forEach((c, i) => {
    if (!i) return;
    const same = !!c.room && c.room === cells[i - 1].room;
    prims.push({ t: 'line', x1: outs[i].x, y1: 0, x2: outs[i].x, y2: same ? H - rh : H, stroke: CUT, sw: 0.2 });
  });
  prims.push({ t: 'rect', x: 0, y: 0, w: W, h: H, stroke: INK, sw: 0.25 });
  return { prims, W, H, cells: outs };
}

/** Primitivlarni siljitish (varaqqa joylash uchun). */
export function shift(prims: Prim[], dx: number, dy: number): Prim[] {
  return prims.map(p => {
    switch (p.t) {
      case 'rect': return { ...p, x: r3(p.x + dx), y: r3(p.y + dy) };
      case 'text': return { ...p, x: r3(p.x + dx), y: r3(p.y + dy) };
      case 'icon': return { ...p, x: r3(p.x + dx), y: r3(p.y + dy) };
      case 'line': return { ...p, x1: r3(p.x1 + dx), y1: r3(p.y1 + dy), x2: r3(p.x2 + dx), y2: r3(p.y2 + dy) };
      case 'poly': return { ...p, pts: p.pts.map(([a, b]) => [r3(a + dx), r3(b + dy)] as [number, number]) };
    }
  });
}

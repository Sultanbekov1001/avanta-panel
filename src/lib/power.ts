// Quvvat kalkulyatori: jami kVt va I = P/U arifmetikasi. Tavsiya emas (CLAUDE.md, 2- va 5-bo'lim).
import raw from '../../data/appliances.json';
import { getDevice, getVariant } from '../data';
import type { Appliance, Lang, Project } from '../types';
import { LOAD_KEYS } from './icons';
import { protectiveIn } from './pue';

export interface ApplianceDef {
  key: string; name: Record<Lang, string>; icon: string; load: string;
  kw: number | null; source: string;               // taxminiy quvvat (1 birlik) va manbasi
  range: [number, number] | null; rangeSource: string;
  unit: 'piece' | 'lamp' | 'm2';                    // soni shu birlikda
  hint: Record<Lang, string>; approved: boolean;
}
export const APPLIANCES = (raw as unknown as { items: ApplianceDef[] }).items;
const BY_KEY = new Map(APPLIANCES.map(a => [a.key, a]));
export const applianceDef = (key: string) => BY_KEY.get(key);

/** Hisob kuchlanishi, V (bir faza). cos φ = 1 deb olinadi — interfeysda yoziladi. */
export const VOLT = 220;
export const ampsOf = (kw: number) => (kw * 1000) / VOLT;

/** Qatorning bitta qurilma quvvati: foydalanuvchi kiritgani yoki ro'yxatdagi taxminiy. */
export const unitKw = (a: Appliance): number | null => a.kw ?? applianceDef(a.key)?.kw ?? null;
export const rowKw = (a: Appliance): number | null => { const u = unitKw(a); return u == null ? null : u * a.qty; };

export interface LineLoad { kw: number; amps: number; count: number; inA: number | null }
export interface PowerSummary {
  total: number; amps: number; missing: number; count: number;
  lines: Map<string, LineLoad>;
  stab: { kw: number; va: number | null } | null;
}

export function powerSummary(p: Project): PowerSummary {
  const list = p.appliances ?? [];
  let total = 0, missing = 0;
  const lines = new Map<string, LineLoad>();
  const items = new Map(p.rows.flatMap(r => r.items).map(it => [it.id, it]));
  let stabKw = 0;
  for (const a of list) {
    const kw = rowKw(a);
    if (kw == null) { missing++; continue; }
    total += kw;
    const it = a.itemId ? items.get(a.itemId) : undefined;
    if (it) {
      const l = lines.get(it.id) ?? { kw: 0, amps: 0, count: 0, inA: protectiveIn(it) };
      l.kw += kw; l.count += a.qty; l.amps = ampsOf(l.kw);
      lines.set(it.id, l);
      if (p.type === 'stab' && it.feed === 'stab') stabKw += kw;
    }
  }
  let stab: PowerSummary['stab'] = null;
  if (p.type === 'stab') {
    const d = p.stabilizer ? getDevice(p.stabilizer.deviceId) : undefined;
    const v = d && p.stabilizer ? getVariant(d, p.stabilizer.variantId) : undefined;
    stab = { kw: stabKw, va: v ? d?.stabilizer?.power ?? null : null };
  }
  // Soni: dona — sonicha; lampa / m² — bitta texnika deb
  const count = list.reduce((s, a) => s + ((applianceDef(a.key)?.unit ?? 'piece') === 'piece' ? a.qty : 1), 0);
  return { total, amps: ampsOf(total), missing, count, lines, stab };
}

export const fmtKw = (n: number) => (Math.round(n * (n < 0.1 ? 1000 : 100)) / (n < 0.1 ? 1000 : 100)).toString().replace('.', ',');
export const fmtA = (n: number) => (Math.round(n * 10) / 10).toString().replace('.', ',');

/* ---------- Shchitni hisobga moslash: liniya turi + xona bo'yicha guruhlash (CLAUDE.md, 2-bo'lim) ---------- */
export interface LinePlan { key: string; load: string; room: string; name: string; kw: number; amps: number; missing: number; appIds: string[] }

export function planLines(p: Project): LinePlan[] {
  const m = new Map<string, LinePlan>();
  for (const a of p.appliances ?? []) {
    const def = applianceDef(a.key);
    const load = def?.load ?? '';
    const key = load ? `${load}|${a.room}` : `x|${a.id}`;
    const g = m.get(key) ?? { key, load, room: a.room, name: load ? '' : a.name, kw: 0, amps: 0, missing: 0, appIds: [] };
    const kw = rowKw(a);
    if (kw == null) g.missing++; else g.kw += kw;
    g.amps = ampsOf(g.kw);
    g.appIds.push(a.id);
    m.set(key, g);
  }
  const order = (l: string) => { const i = LOAD_KEYS.indexOf(l); return i < 0 ? 99 : i; };
  return [...m.values()].sort((x, y) => order(x.load) - order(y.load) || x.room.localeCompare(y.room));
}

/** Namuna liniya qurilmasi (shablondagi bilan bir xil). Qurilma va nominalni elektrik tanlaydi. */
export const FIT_DEVICE = 'cnc-ycb7-63n-1p';

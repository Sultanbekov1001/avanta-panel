// Quvvat kalkulyatori: jami kVt va I = P/U arifmetikasi; avtomat tavsiyasi yo'q (CLAUDE.md, 2- va 5-bo'lim).
// Stabilizator tanlash — faqat Upower pasporti qoidalari bo'yicha (CLAUDE.md, 2-bo'lim, 2026-11-30).
import raw from '../../data/appliances.json';
import { getDevice, getVariant, STABILIZERS } from '../data';
import type { Appliance, Device, Item, Lang, Project } from '../types';
import { LOAD_KEYS } from './icons';
import { protectiveIn } from './pue';

export interface ApplianceDef {
  key: string; name: Record<Lang, string>; icon: string; load: string;
  kw: number | null; source: string;               // taxminiy quvvat (1 birlik) va manbasi
  range: [number, number] | null; rangeSource: string;
  unit: 'piece' | 'lamp' | 'm2';                    // soni shu birlikda
  hint: Record<Lang, string>; approved: boolean;
  motor: boolean;                                   // dvigatel asosiy iste'molchi (stabilizator hisobida × 3)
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

/* ---------- Stabilizator tanlash: faqat Upower pasporti (SVC, TSD) qoidalari ---------- */
/** Pasport: dvigatel asosiy iste'molchi bo'lsa va ishga tushish toki noma'lum bo'lsa — quvvati «минимум на 3». */
export const MOTOR_K = 3;
/** Foydalanuvchi tanlaydigan eng past kirish kuchlanishi, V. 100 — «110 V dan past». */
export const MIN_V = [160, 150, 140, 130, 120, 110, 100] as const;

export const isMotor = (a: Appliance): boolean => a.motor ?? applianceDef(a.key)?.motor ?? false;

/** Texnika stabilizator hisobiga kiradimi: foydalanuvchi belgisi; bo'lmasa stabilizatorli shchitda
 *  to'g'ridan-to'g'ri (stabilizatorsiz) liniyaga bog'langan texnika kirmaydi, qolgani kiradi. */
export function inStab(p: Project, a: Appliance, items: Map<string, Item>): boolean {
  if (a.stab != null) return a.stab;
  if (p.type !== 'stab' || !a.itemId) return true;
  return items.get(a.itemId)?.feed !== 'direct';
}

/** Pasport grafigi (Рис. 1): kirish kuchlanishida ruxsat etilgan quvvat ulushi (0..1), nuqtalar orasida to'g'ri chiziq. */
export function derateAt(points: [number, number][], u: number): number | null {
  if (!points.length || u < points[0][0]) return null;
  for (let i = 1; i < points.length; i++) {
    const [u0, k0] = points[i - 1], [u1, k1] = points[i];
    if (u <= u1) return (k0 + ((k1 - k0) * (u - u0)) / (u1 - u0)) / 100;
  }
  return points[points.length - 1][1] / 100;
}

/** Pasportdagi kirish oralig'i: "110–250 V" → [110, 250]. */
export function inputRange(d: Device): [number, number] | null {
  const m = /(\d+)\s*[–-]\s*(\d+)/.exec(d.stabilizer?.input ?? '');
  return m ? [+m[1], +m[2]] : null;
}

/** Tavsiyaga faqat pasporti bor (tekshirilgan) modellar kiradi. */
export const PASSPORT_STABS = STABILIZERS.filter(d => d.stabilizer?.verified && d.stabilizer.power && d.stabilizer.derate)
  .sort((a, b) => (a.stabilizer!.power ?? 0) - (b.stabilizer!.power ?? 0));
export const stabFamily = (d: Device) => d.series.split('-')[0];
export const STAB_FAMILIES = [...new Set(PASSPORT_STABS.map(stabFamily))];
/** Pasporti hali yo'q seriyalar — tavsiyaga kirmaydi, ro'yxatda «tekshirilmagan». */
export const NO_PASSPORT_FAMILIES = [...new Set(STABILIZERS.filter(d => !d.stabilizer?.verified).map(stabFamily))];

export interface StabRow { a: Appliance; kw: number | null; motor: boolean; on: boolean }
export interface StabPick { d: Device; va: number; avail: number; load: number }   // avail — shu kuchlanishda beradigan VA
export interface StabFamilyPick { fam: string; wall: boolean; fit: StabPick | null; next: StabPick | null }
export interface StabCalc {
  rows: StabRow[]; missing: number;
  base: number; motorKw: number; need: number;          // kVt: dvigatelsiz, dvigatelli (× 1), hisob quvvati
  minV: number | null; k: number | null; needVa: number | null; outOfRange: boolean;
  families: StabFamilyPick[];
}

/** Kuchlanishda kerakli VA va har seriyadan eng kichik mos model + bir pog'ona katta. cos φ = 1 (1 kVt = 1000 VA). */
export function stabPicks(needKw: number, u: number): { k: number | null; needVa: number | null; outOfRange: boolean; families: StabFamilyPick[] } {
  const any = PASSPORT_STABS[0];
  const k = any ? derateAt(any.stabilizer!.derate!, Math.min(u, 160)) : null;
  const outOfRange = PASSPORT_STABS.every(d => { const r = inputRange(d); return !r || u < r[0]; });
  if (k == null || outOfRange) return { k, needVa: null, outOfRange, families: [] };
  const needVa = (needKw * 1000) / k;
  const families = STAB_FAMILIES.map(fam => {
    const list = PASSPORT_STABS.filter(d => stabFamily(d) === fam).map(d => {
      const va = d.stabilizer!.power!;
      const avail = va * (derateAt(d.stabilizer!.derate!, Math.min(u, 160)) ?? 0);
      return { d, va, avail, load: avail ? (needKw * 1000) / avail : Infinity };
    });
    const i = list.findIndex(x => x.avail >= needKw * 1000 && needKw > 0);
    return { fam, wall: list[0]?.d.stabilizer?.wall ?? false, fit: i >= 0 ? list[i] : null, next: i >= 0 ? list[i + 1] ?? null : null };
  });
  return { k, needVa, outOfRange, families };
}

export function stabCalc(p: Project): StabCalc {
  const items = new Map(p.rows.flatMap(r => r.items).map(it => [it.id, it]));
  const rows: StabRow[] = (p.appliances ?? []).map(a => ({ a, kw: rowKw(a), motor: isMotor(a), on: inStab(p, a, items) }));
  let base = 0, motorKw = 0, missing = 0;
  for (const r of rows) {
    if (!r.on) continue;
    if (r.kw == null) { missing++; continue; }
    if (r.motor) motorKw += r.kw; else base += r.kw;
  }
  const need = base + motorKw * MOTOR_K;
  const minV = p.minV ?? null;
  const pk = minV != null ? stabPicks(need, minV) : { k: null, needVa: null, outOfRange: false, families: [] };
  return { rows, missing, base, motorKw, need, minV, ...pk };
}

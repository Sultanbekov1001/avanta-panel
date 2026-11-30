// «ПУЭ ma'lumotnomasi» (CLAUDE.md, 2- va 5-bo'lim): normativ jadval qiymati manbasi bilan.
// Bu tavsiya emas — kompaniya texnik elektriklari tasdiqlaguncha faqat ma'lumot va solishtirish.
import raw from '../../data/rules/pue-current.json';
import { getDevice, getVariant } from '../data';
import type { Cable, Item, Kind } from '../types';

export interface PueTable { table: string; title: string; mat: 'cu' | 'al'; kind: 'wire' | 'cable'; cols: string[]; rows: { mm2: number; I: Record<string, number | null> }[] }
interface PueData {
  status: string;
  source: { doc: string; order: string; url: string; checked: string; conditions: string };
  rule: { text: string; source: string };
  notes: Record<string, string>;
  tables: PueTable[];
}
export const PUE = raw as unknown as PueData;

export const tableFor = (c: Pick<Cable, 'kind' | 'mat'>): PueTable | undefined =>
  PUE.tables.find(t => t.kind === c.kind && t.mat === c.mat);

/** O'ta tok himoyasi bor qurilma turlari (avtomat, difavtomat) — faqat ular uchun In ≤ Iz solishtiriladi. */
const PROTECTS: Kind[] = ['mcb', 'rcbo'];

export interface PueResult { table: PueTable; iz: number | null; inA: number | null; ok: boolean | null; protects: boolean }

/** Kabel to'liq tanlangan bo'lsa — jadval qiymati va tanlangan nominal bilan solishtirish. */
export function pueCheck(it: Item): PueResult | null {
  const c = it.cable;
  if (!c || !c.mm2 || !c.lay) return null;
  const table = tableFor(c);
  if (!table) return null;
  const row = table.rows.find(r => r.mm2 === c.mm2);
  const iz = row?.I[c.lay] ?? null;
  const d = getDevice(it.deviceId);
  const protects = !!d && PROTECTS.includes(d.kind);
  const v = getVariant(d, it.variantId);
  const inA = protects && v?.amps ? parseFloat(v.amps) : null;
  const ok = iz != null && inA != null ? inA <= iz : null;
  return { table, iz, inA, ok, protects };
}

/** Qurilmaning o'ta tok himoyasi nominali, A (avtomat/difavtomat, nominal tanlangan bo'lsa). */
export function protectiveIn(it: Item): number | null {
  const d = getDevice(it.deviceId);
  if (!d || !PROTECTS.includes(d.kind)) return null;
  const v = getVariant(d, it.variantId);
  return v?.amps ? parseFloat(v.amps) : null;
}

export const fmtMm2 = (n: number) => String(n).replace('.', ',');

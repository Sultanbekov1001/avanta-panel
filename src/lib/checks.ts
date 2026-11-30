// Loyiha tekshiruvi: faqat aniq faktlar (joy, belgilar, to'liqlik, manba). Elektr qoidalari bu yerda yo'q —
// ular texnik elektriklar jadvalidan keladi (CLAUDE.md, 5-bo'lim).
import { getDevice, getVariant, shortName, sourceKey, widthOf } from '../data';
import type { Params } from '../i18n';
import { rowCap, rowUsed } from '../state/store';
import type { Project } from '../types';
import { rowStrip } from './cells';
import { fmtMm2, pueCheck } from './pue';
import { fmtA, fmtKw, powerSummary } from './power';

export interface Issue { level: 'err' | 'warn' | 'info'; key: string; params?: Params; ids?: string[]; tparams?: string[] }

const short = (c: string[]) => (c.length > 6 ? c.slice(0, 6).join(', ') + ` … (${c.length})` : c.join(', '));
const mm = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');

export function runChecks(p: Project): Issue[] {
  const out: Issue[] = [];
  const cap = rowCap(p);
  p.rows.forEach((r, ri) => {
    const u = rowUsed(p, ri);
    if (u > cap + 0.01) out.push({ level: 'err', key: 'chk.over', params: { r: ri + 1, u: mm(u), c: mm(cap) }, ids: r.items.map(i => i.id) });
  });

  const codes = new Map<string, string[]>();
  for (const r of p.rows) for (const it of r.items) {
    const c = it.code.trim();
    if (c) codes.set(c, [...(codes.get(c) ?? []), it.id]);
  }
  for (const [c, ids] of codes) if (ids.length > 1) out.push({ level: 'err', key: 'chk.dup', params: { id: c }, ids });

  if (p.type === 'stab' && !p.stabilizer) out.push({ level: 'warn', key: 'chk.noStab' });

  // Bir xil turdagi ogohlantirishlar bitta qatorga yig'iladi: "QF1, QF2, QF3: …"
  const group = new Map<string, { codes: string[]; ids: string[] }>();
  const add = (key: string, code: string, id: string) => {
    const e = group.get(key) ?? { codes: [], ids: [] };
    e.codes.push(code || '—');
    e.ids.push(id);
    group.set(key, e);
  };
  const unv = new Map<string, { codes: string[]; ids: string[]; src: string }>();
  p.rows.forEach((r, ri) => {
    const strip = rowStrip(p, ri);
    r.items.forEach((it, ii) => {
      const d = getDevice(it.deviceId);
      if (!d) return;
      if (d.variants.length && !getVariant(d, it.variantId)) add('chk.noNom', it.code, it.id);
      if (!it.text.trim() && !it.load) add('chk.noText', it.code, it.id);
      if (strip.cells[ii]?.overflow) add('chk.fit', it.code, it.id);
      const pr = pueCheck(it);
      if (pr && pr.ok === false && it.cable) {
        out.push({ level: 'warn', key: 'chk.pue', ids: [it.id],
          params: { id: it.code || '—', in: pr.inA ?? '', i: String(pr.iz).replace('.', ','), c: `${fmtMm2(it.cable.mm2)} mm² ${it.cable.mat === 'cu' ? 'Cu' : 'Al'}, ПУЭ ${pr.table.table}` } });
      }
      if (!widthOf(d).verified) {
        const k = shortName(d);
        const e = unv.get(k) ?? { codes: [], ids: [], src: sourceKey(d.width.source) };
        e.codes.push(it.code || '—');
        e.ids.push(it.id);
        unv.set(k, e);
      }
    });
  });
  for (const key of ['chk.fit', 'chk.noText', 'chk.noNom']) {
    const e = group.get(key);
    if (e) out.push({ level: 'warn', key, params: { id: short(e.codes) }, ids: e.ids });
  }
  for (const [k, e] of unv) out.push({ level: 'warn', key: 'chk.unv', params: { id: `${short(e.codes)} (${k})`, s: e.src }, tparams: ['s'], ids: e.ids });

  const ps = powerSummary(p);
  for (const [id, l] of ps.lines) {
    if (l.inA != null && l.amps > l.inA) {
      const it = p.rows.flatMap(r => r.items).find(i => i.id === id);
      out.push({ level: 'warn', key: 'chk.load', params: { id: it?.code || '—', ib: fmtA(l.amps), in: l.inA }, ids: [id] });
    }
  }
  if (ps.stab && ps.stab.va != null && ps.stab.kw * 1000 > ps.stab.va) {
    out.push({ level: 'warn', key: 'chk.stabLoad', params: { kw: fmtKw(ps.stab.kw), va: ps.stab.va } });
  }

  out.push({ level: 'info', key: 'chk.rules' });
  return out;
}

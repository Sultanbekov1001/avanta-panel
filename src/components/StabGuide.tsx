// Stabilizator tanlash — bilim beruvchi hisob. Faqat Upower pasportidagi qoidalar (CLAUDE.md, 2-bo'lim, 2026-11-30):
// yuklama ≤ stabilizator quvvati; dvigatelli texnika × 3; past kirish kuchlanishida quvvat kamayadi (pasport grafigi).
// Faqat pasporti bor modellar (SVC, TSD) tavsiya qilinadi. Har qadam asosi bilan ko'rsatiladi.
import { useMemo } from 'react';
import { asset, variantLink } from '../data';
import {
  applianceDef, derateAt, fmtKw, inputRange, MIN_V, MOTOR_K, NO_PASSPORT_FAMILIES, PASSPORT_STABS,
  STAB_FAMILIES, stabCalc, stabFamily, stabPicks, type StabPick,
} from '../lib/power';
import { LoadIcon } from '../lib/svg';
import { useApp } from '../state/store';
import { useT } from '../state/useT';
import type { Device } from '../types';
import { SiteLink } from './SiteLink';
import { Icon, Tag } from './ui';

/** VA: 10 ga yuqoriga yaxlitlab, minglik bo'shliq bilan. */
const fmtVa = (n: number) => String(Math.ceil(n / 10) * 10).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const pct = (k: number) => Math.round(k * 100);
const vLabel = (v: number, t: (k: string, p?: Record<string, string | number>) => string) =>
  v >= 160 ? t('sg.vAbove', { v }) : v < 110 ? t('sg.vBelow', { v: 110 }) : t('sg.v', { v });

/** Pasport grafigi: kirish kuchlanishi → stabilizator beradigan quvvat, %. Foydalanuvchi nuqtasi belgilanadi. */
function DerateGraph({ u }: { u: number | null }) {
  const t = useT();
  const pts = PASSPORT_STABS[0]?.stabilizer?.derate;
  if (!pts) return null;
  const W = 300, H = 132, L = 34, R = 10, T = 12, B = 26;
  const x = (v: number) => L + ((v - 80) / (265 - 80)) * (W - L - R);
  const y = (k: number) => T + ((100 - k) / 70) * (H - T - B);
  const k = u != null && u >= 80 ? (derateAt(pts, Math.min(u, 160)) ?? 0) * 100 : null;
  const line = pts.map(([v, p]) => `${x(v)},${y(p)}`).join(' ');
  return (
    <figure className="sg-graph">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('sg.graph')}>
        {[30, 65, 100].map(p => <g key={p}><line x1={L} x2={W - R} y1={y(p)} y2={y(p)} className="gl" /><text x={L - 5} y={y(p) + 3.5} className="ty">{p}%</text></g>)}
        {[80, 120, 160, 200, 240].map(v => <text key={v} x={x(v)} y={H - 9} className="tx">{v}</text>)}
        <polygon points={`${x(80)},${y(30)} ${line} ${x(265)},${y(30)}`} className="ar" />
        <polyline points={line} className="ln" />
        {k != null && u != null && (
          <g>
            <line x1={x(Math.min(u, 160))} x2={x(Math.min(u, 160))} y1={y(30)} y2={y(k)} className="mk" />
            <circle cx={x(Math.min(u, 160))} cy={y(k)} r={5} className="dt" />
            <text x={x(Math.min(u, 160)) - 8} y={y(k) - 7} className="tv" textAnchor="end">{Math.round(k)}%</text>
          </g>
        )}
      </svg>
      <figcaption>{t('sg.graph')}</figcaption>
    </figure>
  );
}

function ModelCard({ pick, u, tag }: { pick: StabPick; u: number; tag: 'fit' | 'next' }) {
  const t = useT();
  const { project: p, chooseStabilizer, showToast } = useApp();
  const d: Device = pick.d;
  const st = d.stabilizer!;
  const v = d.variants.find(x => variantLink(x.id)) ?? d.variants[0];
  const on = p.stabilizer?.deviceId === d.id;
  // Rasm: modelning o'zi, bo'lmasa shu seriyadagi rasmli model («seriya rasmi» deb yoziladi)
  const own = asset(d.image.card);
  const img = own ?? asset(PASSPORT_STABS.find(x => stabFamily(x) === stabFamily(d) && x.image.card)?.image.card);
  const choose = () => {
    const conv = chooseStabilizer(d.id, v.id);
    showToast(conv ? 'toast.stabConverted' : 'toast.stabChosen', { x: v.label }, true);
  };
  return (
    <div className={'sg-card' + (tag === 'fit' ? ' fit' : '') + (on ? ' on' : '')}>
      <div className="sg-im">
        {img ? <img src={img} alt="" /> : <div className="noimg">{t('cat.noImage')}</div>}
        {img && !own && <span>{t('sg.seriesImg')}</span>}
      </div>
      <div className="sg-cb">
        <div className="sg-ct"><Tag kind={tag === 'fit' ? 'dk' : ''}>{t('sg.' + tag)}</Tag><b>{v.label}</b></div>
        <div className="sg-cm">{t('sg.avail', { v: vLabel(u, t), va: fmtVa(pick.avail), p: pct(pick.load) })}</div>
        <div className="sg-cs">
          {[t('stab.' + st.type), t('sg.out', { o: st.output }), st.wall ? t('sg.wall') : '', st.bypass ? t('sg.bypass') : ''].filter(Boolean).join(' · ')}
        </div>
        {tag === 'next' && <div className="sg-cs">{t('sg.nextWhy')}</div>}
        <div className="sg-ca">
          <SiteLink d={d} variantId={v.id} />
          <button className={'btn sm ' + (on ? 'lt' : 'blk')} onClick={choose} disabled={on}>
            {on ? <><Icon n="check" s={15} w={2.4} />{t('sg.chosen')}</> : t('sg.choose')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function StabGuide() {
  const t = useT();
  const { project: p, lang, commit, updateAppliance } = useApp();
  const c = useMemo(() => stabCalc(p), [p]);
  // Har kuchlanish uchun hisob (bilim: kuchlanish past — kattaroq stabilizator)
  const table = useMemo(() => MIN_V.map(v => ({ v, ...stabPicks(c.need, v) })), [c.need]);
  if (!c.rows.length) return null;
  const setV = (v: number | null) => commit(np => { np.minV = v; }, 'minV');
  const range = PASSPORT_STABS.map(inputRange).find(Boolean);
  const motorNames = c.rows.filter(r => r.on && r.motor && r.kw != null).map(r => (r.a.key === 'other' ? r.a.name : applianceDef(r.a.key)?.name[lang] ?? r.a.key));

  return (
    <section className="sg" id="stab-guide">
      <div className="sg-head">
        <div className="kick">{t('sg.kick')}</div>
        <h3>{t('sg.title')}</h3>
        <div className="sg-lead">{t('sg.lead')}</div>
      </div>

      <div className="sg-grid">
        <div className="sg-col">
          <div className="sg-step">
            <div className="sg-sh"><b>1</b>{t('sg.s1')}</div>
            <ul className="sg-apps">
              {c.rows.map(({ a, kw, motor, on }) => {
                const def = applianceDef(a.key);
                const name = a.key === 'other' ? a.name || t('calc.otherPh') : def?.name[lang] ?? a.key;
                return (
                  <li key={a.id} className={on ? '' : 'off'}>
                    <label>
                      <input type="checkbox" checked={on} onChange={e => updateAppliance(a.id, { stab: e.target.checked })} />
                      <LoadIcon name={def?.icon ?? 'reserve'} size={18} />
                      <span className="n">{name}{a.qty > 1 && (def?.unit ?? 'piece') === 'piece' ? ` × ${a.qty}` : ''}</span>
                    </label>
                    <button type="button" className={'sg-mot' + (motor ? ' on' : '')} title={t('sg.motorTitle')}
                      onClick={() => updateAppliance(a.id, { motor: !motor })}>{motor ? t('sg.motor', { k: MOTOR_K }) : '×1'}</button>
                    <span className="mono k">{kw != null ? fmtKw(kw) : '—'}</span>
                  </li>
                );
              })}
            </ul>
            <div className="fnote">{t('sg.s1Note', { k: MOTOR_K })}</div>
            {c.missing > 0 && <div className="hint warn">{t('sg.missing', { n: c.missing })}</div>}
          </div>

          <div className="sg-step">
            <div className="sg-sh"><b>2</b>{t('sg.s2')}</div>
            <div className="sg-vs" role="radiogroup" aria-label={t('sg.s2')}>
              {MIN_V.map(v => (
                <button key={v} type="button" role="radio" aria-checked={c.minV === v} className={c.minV === v ? 'on' : ''} onClick={() => setV(v)}>{vLabel(v, t)}</button>
              ))}
              <button type="button" role="radio" aria-checked={c.minV == null} className={c.minV == null ? 'on' : ''} onClick={() => setV(null)}>{t('sg.vUnknown')}</button>
            </div>
            <div className="fnote">{t('sg.vHint')}</div>
            <DerateGraph u={c.minV} />
          </div>
        </div>

        <div className="sg-col">
          <div className="sg-step">
            <div className="sg-sh"><b>3</b>{t('sg.s3')}</div>
            <ol className="sg-calc">
              <li>
                <div className="r"><span>{t('sg.base')}</span><b className="mono">{fmtKw(c.base)} {t('calc.kwUnit')}</b></div>
                <div className="why">{t('sg.basisSum')}</div>
              </li>
              <li>
                <div className="r"><span>{t('sg.motorRow', { kw: fmtKw(c.motorKw), k: MOTOR_K })}</span><b className="mono">{fmtKw(c.motorKw * MOTOR_K)} {t('calc.kwUnit')}</b></div>
                {motorNames.length > 0 && <div className="why">{motorNames.join(', ')}</div>}
                <div className="why">{t('sg.basisMotor')}</div>
              </li>
              <li>
                <div className="r"><span>{t('sg.need')}</span><b className="mono">{t('sg.needVa', { kw: fmtKw(c.need), va: fmtVa(c.need * 1000) })}</b></div>
                <div className="why">{t('sg.basisVa')}</div>
              </li>
              <li>
                <div className="r">
                  <span>{c.minV == null ? t('sg.derateAsk') : c.outOfRange ? t('sg.derateOut') : c.minV >= 160 ? t('sg.derateFull') : t('sg.derate', { v: c.minV, p: pct(c.k ?? 0) })}</span>
                  {c.k != null && !c.outOfRange && <b className="mono">× {pct(c.k)}%</b>}
                </div>
                <div className="why">{t('sg.basisDerate')}</div>
              </li>
              <li className="tot">
                <div className="r"><span>{t('sg.req')}</span><b className="mono">{c.needVa != null ? '≥ ' + fmtVa(c.needVa) + ' ' + t('sg.va') : '—'}</b></div>
              </li>
            </ol>
          </div>

          <div className="sg-step">
            <div className="sg-sh"><b>4</b>{t('sg.s4')}</div>
            {c.need <= 0 ? <div className="fnote">{t('sg.empty')}</div>
              : c.minV == null ? <div className="fnote">{t('sg.pickV')}</div>
              : c.outOfRange ? <div className="hint warn">{t('sg.outOfRange', { r: range ? t('sg.v', { v: `${range[0]}–${range[1]}` }) : '' })}</div>
              : (
                <div className="sg-cards">
                  {c.families.map(f => f.fit ? (
                    <div key={f.fam} className="sg-fam">
                      <ModelCard pick={f.fit} u={c.minV!} tag="fit" />
                      {f.next && <ModelCard pick={f.next} u={c.minV!} tag="next" />}
                    </div>
                  ) : <div key={f.fam} className="hint warn">{t('sg.none', { f: f.fam })}</div>)}
                </div>
              )}
            {NO_PASSPORT_FAMILIES.length > 0 && <div className="fnote">{t('sg.noPassport', { f: NO_PASSPORT_FAMILIES.join(', ') })}</div>}
          </div>
        </div>
      </div>

      {c.need > 0 && (
        <div className="sg-step">
          <div className="sg-sh">{t('sg.table')}</div>
          <div className="sg-tw">
            <table className="lg sg-tab">
              <thead><tr><th>{t('sg.colV')}</th><th>{t('sg.colK')}</th><th>{t('sg.colNeed')}</th>{STAB_FAMILIES.map(f => <th key={f}>{f}, {t('sg.va')}</th>)}</tr></thead>
              <tbody>
                {table.map(r => (
                  <tr key={r.v} className={c.minV === r.v ? 'on' : ''} onClick={() => setV(r.v)}>
                    <td>{(r.v >= 160 ? '≥ ' : r.v < 110 ? '< ' : '') + t('sg.v', { v: r.v < 110 ? 110 : r.v })}</td>
                    <td className="mono">{r.k != null && !r.outOfRange ? pct(r.k) + '%' : '—'}</td>
                    <td className="mono">{r.needVa != null ? fmtVa(r.needVa) : '—'}</td>
                    {STAB_FAMILIES.map(f => {
                      const x = r.families.find(y => y.fam === f);
                      return <td key={f} className="mono">{r.outOfRange ? t('sg.notFit') : x?.fit ? fmtVa(x.fit.va) : t('sg.notEnough')}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="fnote">{t('sg.tableNote')}</div>
        </div>
      )}

      <div className="hint warn"><Icon n="info" s={16} /> {t('sg.disclaimer')}</div>
    </section>
  );
}

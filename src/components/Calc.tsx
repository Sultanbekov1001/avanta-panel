// Quvvat kalkulyatori. Uy egasi ham, elektrik ham ishlatadi. Quvvatlar taxminiy — foydalanuvchi
// o'z texnikasi yorlig'idagi qiymatni kiritadi. Natija — arifmetika; avtomat tavsiyasi yo'q, stabilizator tanlash —
// faqat Upower pasporti qoidalari bo'yicha (StabGuide, CLAUDE.md, 2-bo'lim).
import { useMemo, useState } from 'react';
import { getDevice, getVariant } from '../data';
import { loadText, roomText } from '../i18n';
import { ROOM_KEYS } from '../lib/icons';
import { APPLIANCES, applianceDef, fmtA, fmtKw, planLines, powerSummary, rowKw, unitKw, VOLT } from '../lib/power';
import { LoadIcon } from '../lib/svg';
import { useApp } from '../state/store';
import { useT } from '../state/useT';
import type { Appliance } from '../types';
import { StabGuide } from './StabGuide';
import { Icon, Tag } from './ui';

const unitSuffix = (u: string, t: (k: string) => string) => (u === 'piece' ? '' : ' / ' + t('unit.' + u));

function Row({ a }: { a: Appliance }) {
  const t = useT();
  const { project: p, lang, updateAppliance, removeAppliance } = useApp();
  const def = applianceDef(a.key);
  const u = unitKw(a);
  const total = rowKw(a);
  const items = p.rows.flatMap(r => r.items);
  const name = a.key === 'other' ? a.name : def?.name[lang] ?? a.key;
  return (
    <div className={'crow' + (u == null ? ' need' : '')}>
      <span className="cicon"><LoadIcon name={def?.icon ?? 'reserve'} size={22} /></span>
      <div className="cname">
        {a.key === 'other'
          ? <input className="inp sm" value={a.name} placeholder={t('calc.otherPh')} onChange={e => updateAppliance(a.id, { name: e.target.value }, 'name')} />
          : <b>{name}</b>}
        <span className="cmeta">
          {a.kw == null && def?.kw != null && <Tag kind="warn" title={def.source}>{t('calc.approx')}</Tag>}
          {a.kw != null && <Tag kind="ok">{t('calc.yours')}</Tag>}
          {u == null && <Tag kind="red">{t('calc.enter')}</Tag>}
        </span>
        {def && (def.kw != null || def.range || def.hint[lang]) && (
          <span className="chint">
            {def.kw != null && <span title={def.source}>{t('calc.typical', { v: fmtKw(def.kw) })}{unitSuffix(def.unit, t)}{def.range ? ` (${fmtKw(def.range[0])}–${fmtKw(def.range[1])})` : ''}. </span>}
            {def.kw == null && def.range && <span title={def.rangeSource}>{t('calc.typicalRange', { a: fmtKw(def.range[0]), b: fmtKw(def.range[1]) })}{unitSuffix(def.unit, t)}. </span>}
            {t('calc.mayDiffer')} {def.hint[lang]}
            {def.range && (
              <span className="cquick">
                {def.range.map(v => <button key={v} type="button" onClick={() => updateAppliance(a.id, { kw: v })}>{fmtKw(v)} {t('calc.kwUnit')}</button>)}
              </span>
            )}
          </span>
        )}
      </div>
      <div className="cqty step">
        <button type="button" onClick={() => a.qty > 1 ? updateAppliance(a.id, { qty: a.qty - 1 }) : removeAppliance(a.id)} aria-label="-"><Icon n="minus" s={14} /></button>
        <input type="number" value={a.qty} min={1} onChange={e => { const v = parseInt(e.target.value, 10); if (v > 0) updateAppliance(a.id, { qty: v }, 'qty'); }} />
        <button type="button" onClick={() => updateAppliance(a.id, { qty: a.qty + 1 })} aria-label="+"><Icon n="plus" s={14} /></button>
        {def && def.unit !== 'piece' && <span className="unit">{t('unit.' + def.unit)}</span>}
      </div>
      <label className="ckw">
        <input
          className="inp sm mono" type="number" step="0.05" min="0"
          value={a.kw ?? ''} placeholder={def?.kw != null ? fmtKw(def.kw) : t('calc.kwPh')}
          onChange={e => { const v = parseFloat(e.target.value.replace(',', '.')); updateAppliance(a.id, { kw: Number.isFinite(v) && v >= 0 ? v : null }, 'kw'); }}
        />
        <span>{t('calc.kwUnit')}</span>
      </label>
      <select className="inp sm" value={a.room} onChange={e => updateAppliance(a.id, { room: e.target.value })} aria-label={t('ins.room')}>
        <option value="">{t('calc.room')}</option>
        {ROOM_KEYS.map(k => <option key={k} value={'@' + k}>{roomText(lang, '@' + k)}</option>)}
      </select>
      <select className="inp sm" value={a.itemId && items.some(i => i.id === a.itemId) ? a.itemId : ''} onChange={e => updateAppliance(a.id, { itemId: e.target.value || null })} aria-label={t('calc.line')}>
        <option value="">{t('calc.line')}</option>
        {items.map(it => {
          const v = getVariant(getDevice(it.deviceId), it.variantId);
          const label = [it.code, it.text || loadText(lang, it.load), roomText(lang, it.room), v?.label].filter(Boolean).join(' · ');
          return <option key={it.id} value={it.id}>{label}</option>;
        })}
      </select>
      <span className="ctot mono">{total != null ? fmtKw(total) : '—'}</span>
      <button className="ibtn sm" onClick={() => removeAppliance(a.id)} aria-label={t('ins.del')}><Icon n="trash" s={15} /></button>
    </div>
  );
}

function FitPanel() {
  const t = useT();
  const { project: p, lang, fitPanelToCalc, setUi, showToast } = useApp();
  const [ask, setAsk] = useState(false);
  const plan = useMemo(() => planLines(p), [p]);
  if (!plan.length) return null;
  const apply = () => {
    const n = fitPanelToCalc();
    setAsk(false);
    setUi({ mode: 'build' });
    showToast('toast.fitted', { n }, true);
  };
  return (
    <div className="csum fit">
      <div className="fl">{t('calc.fitTitle')}</div>
      <ol className="plan">
        {plan.map(g => (
          <li key={g.key}>
            <span>{(g.load ? loadText(lang, g.load) : g.name || t('calc.otherPh'))}{g.room ? ' · ' + roomText(lang, g.room) : ''}</span>
            <span className="mono">{fmtKw(g.kw)} {t('calc.kwUnit')} · {fmtA(g.amps)} A{g.missing ? ' *' : ''}</span>
          </li>
        ))}
      </ol>
      <div className="fnote">{t('calc.fitText')}</div>
      {!ask ? (
        <button className="btn blk wide" onClick={() => setAsk(true)}><Icon n="wand" s={18} />{t('calc.fitBtn', { n: plan.length })}</button>
      ) : (
        <div className="confirm">
          <div className="hint warn">{t('calc.fitConfirm')}</div>
          <div className="two">
            <button className="btn red" onClick={apply}>{t('calc.fitYes')}</button>
            <button className="btn lt" onClick={() => setAsk(false)}>{t('calc.fitNo')}</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Calc() {
  const t = useT();
  const { project: p, lang, addAppliance, setUi } = useApp();
  const [q, setQ] = useState('');
  const list = p.appliances ?? [];
  const sum = useMemo(() => powerSummary(p), [p]);
  const items = new Map(p.rows.flatMap(r => r.items).map(it => [it.id, it]));
  const lib = APPLIANCES.filter(a => !q.trim() || (a.name.uz + ' ' + a.name.ru).toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="result calc">
      <section className="rmain">
        <div className="chead">
          <div>
            <div className="kick">{t('calc.kick')}</div>
            <h2>{t('calc.title')}</h2>
          </div>
        </div>
        <div className="hint warn"><Icon n="info" s={16} /> {t('calc.disclaimer')}</div>

        <div className="sect"><span>{t('calc.lib')}</span>
          <label className="search sm"><Icon n="search" s={16} /><input value={q} placeholder={t('calc.search')} onChange={e => setQ(e.target.value)} /></label>
        </div>
        <div className="clib">
          {lib.map(a => (
            <button key={a.key} className="capp" onClick={() => addAppliance(a.key)} title={a.source || undefined}>
              <LoadIcon name={a.icon} size={24} />
              <span className="n">{a.name[lang]}</span>
              <span className="k">{a.kw != null ? '≈ ' + fmtKw(a.kw) + ' ' + t('calc.kwUnit') + unitSuffix(a.unit, t) : a.range ? t('calc.typicalRange', { a: fmtKw(a.range[0]), b: fmtKw(a.range[1]) }) : t('calc.label')}</span>
            </button>
          ))}
        </div>

        <div className="sect"><span>{t('calc.mine')}</span><span className="cnt">{t('calc.count', { n: sum.count })}</span></div>
        {list.length ? (
          <div className="clist">
            <div className="crow head">
              <span /><span>{t('calc.colName')}</span><span>{t('calc.colQty')}</span><span>{t('calc.colKw')}</span>
              <span>{t('calc.room')}</span><span>{t('calc.line')}</span><span>{t('calc.colTotal')}</span><span />
            </div>
            {list.map(a => <Row key={a.id} a={a} />)}
          </div>
        ) : <div className="empty">{t('calc.empty')}</div>}

        <StabGuide />
      </section>

      <aside className="rside">
        <div className="csum">
          <div className="fl">{t('calc.total')}</div>
          <div className="big mono">{fmtKw(sum.total)} <small>{t('calc.kwUnit')}</small></div>
          <div className="amps">{t('calc.amps', { a: fmtA(sum.amps), v: VOLT })}</div>
          {sum.missing > 0 && <div className="hint warn">{t('calc.missing', { n: sum.missing })}</div>}
          <div className="fnote">{t('calc.allAtOnce')}</div>
        </div>

        {list.length > 0 && (
          <button type="button" className="csum sgj" onClick={() => document.getElementById('stab-guide')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
            <span><span className="fl">{t('sg.jump')}</span><span className="fnote">{t('sg.jumpNote')}</span></span>
            <Icon n="arrow" s={18} />
          </button>
        )}

        <FitPanel />

        {sum.stab && (
          <div className="csum">
            <div className="fl">{t('calc.stabTitle')}</div>
            {sum.stab.va == null ? <div className="fnote">{t('chk.noStab')}</div> : (
              <>
                <div className="cbar"><i style={{ width: Math.min(100, (sum.stab.kw * 1000 / sum.stab.va) * 100) + '%' }} className={sum.stab.kw * 1000 > sum.stab.va ? 'over' : ''} /></div>
                <div className={'amps' + (sum.stab.kw * 1000 > sum.stab.va ? ' bad' : '')}>{t('calc.stabLoad', { kw: fmtKw(sum.stab.kw), va: sum.stab.va })}</div>
                <div className="fnote">{t('calc.stabNote')}</div>
              </>
            )}
          </div>
        )}

        <div className="sect"><span>{t('calc.lines')}</span></div>
        {sum.lines.size ? (
          <table className="lg">
            <thead><tr><th>{t('lg.id')}</th><th>{t('calc.colKw')}</th><th>Ib</th><th>In</th></tr></thead>
            <tbody>
              {[...sum.lines].map(([id, l]) => {
                const it = items.get(id);
                const bad = l.inA != null && l.amps > l.inA;
                return (
                  <tr key={id} onClick={() => setUi({ mode: 'build', sel: id })} className={bad ? 'bad' : ''}>
                    <td className="mono">{it?.code}</td>
                    <td className="mono">{fmtKw(l.kw)}</td>
                    <td className="mono">{fmtA(l.amps)} A</td>
                    <td className="mono">{l.inA != null ? l.inA + ' A' : '—'}{bad ? ' ⚠' : ''}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : <div className="fnote">{t('calc.linesEmpty')}</div>}
        <div className="fnote">{t('calc.ruleNote')}</div>
      </aside>
    </div>
  );
}

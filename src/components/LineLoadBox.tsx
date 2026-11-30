// Inspektorda: shu liniyaga kalkulyatorda bog'langan texnika va uning toki (Ib) nominal (In) bilan.
import { applianceDef, fmtA, fmtKw, powerSummary, rowKw } from '../lib/power';
import { useApp } from '../state/store';
import { useT } from '../state/useT';
import type { Item } from '../types';
import { Icon } from './ui';

export function LineLoadBox({ it }: { it: Item }) {
  const t = useT();
  const { project: p, lang, setUi } = useApp();
  const linked = (p.appliances ?? []).filter(a => a.itemId === it.id);
  if (!linked.length) return null;
  const l = powerSummary(p).lines.get(it.id);
  const bad = !!l && l.inA != null && l.amps > l.inA;
  return (
    <section className="sec">
      <div className="fl">{t('calc.lineLoad')}</div>
      <div className={'pueres ' + (bad ? 'bad' : l?.inA != null ? 'ok' : '')}>
        <div className="pueiz">{l ? t('calc.lineIb', { kw: fmtKw(l.kw), a: fmtA(l.amps) }) : '—'}</div>
        {l?.inA != null && <div className="puecmp"><Icon n={bad ? 'warn' : 'check'} s={15} w={2.2} />Ib {fmtA(l.amps)} A {bad ? '>' : '≤'} In {l.inA} A</div>}
        <div className="puesrc">
          {linked.map(a => {
            const def = applianceDef(a.key);
            const kw = rowKw(a);
            return <div key={a.id}>{a.qty} × {a.key === 'other' ? a.name : def?.name[lang]} — {kw != null ? fmtKw(kw) + ' ' + t('calc.kwUnit') : t('calc.enter')}</div>;
          })}
          {t('calc.ruleNote')}
        </div>
      </div>
      <button className="btn lt wide" onClick={() => setUi({ mode: 'calc' })}><Icon n="arrow" s={16} />{t('calc.goCalc')}</button>
    </section>
  );
}

import { useMemo } from 'react';
import { runChecks } from '../lib/checks';
import { useApp } from '../state/store';
import { useT } from '../state/useT';
import { Icon } from './ui';

const ICON = { err: 'warn', warn: 'warn', info: 'info' } as const;

export function useChecks() {
  const project = useApp(s => s.project);
  return useMemo(() => runChecks(project), [project]);
}

export function Checks({ compact }: { compact?: boolean }) {
  const t = useT();
  const issues = useChecks();
  const setUi = useApp(s => s.setUi);
  const n = { err: 0, warn: 0, info: 0 };
  issues.forEach(i => { n[i.level]++; });
  return (
    <div className="checks">
      <div className="fl">{t('chk.title')}</div>
      <div className="ccount">
        {n.err > 0 && <span className="cc err">{t('chk.err', { n: n.err })}</span>}
        {n.warn > 0 && <span className="cc warn">{t('chk.warn', { n: n.warn })}</span>}
        {!n.err && !n.warn && <span className="cc ok"><Icon n="check" s={14} w={2.4} /> {t('chk.ok')}</span>}
      </div>
      <ul>
        {issues.slice(0, compact ? 6 : 40).map((i, k) => (
          <li key={k} className={i.level} onClick={() => i.ids?.length && setUi({ sel: i.ids[0], insert: null })} role={i.ids?.length ? 'button' : undefined}>
            <Icon n={ICON[i.level]} s={15} />
            <span>{t(i.key, i.tparams ? { ...i.params, ...Object.fromEntries(i.tparams.map(k => [k, t(String(i.params?.[k] ?? ''))])) } : i.params)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Yuqori panel, pastki panel, markirovka asboblari, xabar.
import avantaLogo from '../assets/brand/avanta.svg';
import { fmtMm, itemWidth } from '../data';
import { rowCap, useApp } from '../state/store';
import { useT } from '../state/useT';
import type { Mode } from '../types';
import { Checks, useChecks } from './Checks';
import { Icon } from './ui';

const MODES: Mode[] = ['calc', 'build', 'label', 'result'];

export function TopBar() {
  const t = useT();
  const { mode, setUi, project, storageOk, undo, redo, past, future, lang } = useApp();
  const mi = MODES.indexOf(mode);
  return (
    <header className="tb">
      <img className="logo" src={avantaLogo} alt="Avanta" />
      <span className="sep" />
      <span className="pname">{t('app')}</span>
      <span className="proj">
        <span className={'dot' + (storageOk ? '' : ' off')} />
        <span className="pn">{project.name || t('untitled')}</span>
        <span className="muted">· {storageOk ? t('saved') : t('notSaved')}</span>
      </span>
      <nav className="modes">
        {MODES.map((m, i) => (
          <button key={m} className={m === mode ? 'on' : i < mi ? 'done' : ''} onClick={() => setUi({ mode: m, insert: null })}>
            <b>{i < mi ? <Icon n="check" s={13} w={3} /> : i + 1}</b>{t('mode.' + m)}
          </button>
        ))}
      </nav>
      <button className="ibtn" onClick={undo} disabled={!past.length} title={t('undo')}><Icon n="undo" /></button>
      <button className="ibtn" onClick={redo} disabled={!future.length} title={t('redo')}><Icon n="redo" /></button>
      <div className="langs">
        {(['uz', 'ru'] as const).map(l => <button key={l} className={lang === l ? 'on' : ''} onClick={() => setUi({ lang: l })}>{l.toUpperCase()}</button>)}
      </div>
      <button className="btn wh" onClick={() => setUi({ start: true, startClosable: true })}><Icon n="plus" s={17} />{t('newProject')}</button>
      <button className="btn red" onClick={() => setUi({ mode: 'result', insert: null })}>{t('toResult')}<span className="ar"><Icon n="arrow" s={18} w={2.2} /></span></button>
    </header>
  );
}

export function BottomBar() {
  const t = useT();
  const { project: p, mode, setUi } = useApp();
  const issues = useChecks();
  const err = issues.filter(i => i.level === 'err').length, warn = issues.filter(i => i.level === 'warn').length;
  const cap = rowCap(p);
  const n = p.rows.reduce((a, r) => a + r.items.length, 0);
  const next: Mode | null = mode === 'calc' ? 'build' : mode === 'build' ? 'label' : mode === 'label' ? 'result' : null;
  return (
    <footer className="bb">
      {p.rows.map((r, ri) => {
        const u = r.items.reduce((a, it) => a + itemWidth(it), 0);
        const over = u > cap + 0.01;
        return (
          <div className={'meter' + (over ? ' over' : '')} key={r.id}>
            <span>{t('canvas.row', { n: ri + 1 })}</span>
            <span className="bar"><i style={{ width: Math.min(100, (u / cap) * 100) + '%' }} /></span>
            <span className="mono">{t('canvas.used', { u: fmtMm(u), c: fmtMm(cap) })}</span>
          </div>
        );
      })}
      <span className={'status ' + (err ? 'err' : warn ? 'warn' : 'ok')}><i />{err ? t('chk.err', { n: err }) : warn ? t('chk.warn', { n: warn }) : t('chk.ok')}</span>
      {p.type === 'stab' && <span className="legend-s"><b>S</b>{t('feed.legend').replace(/^S\s*—\s*/, '')}</span>}
      <span className="muted">{t('bb.devices', { n })}</span>
      <span className="total">
        <small>{t('bb.priceNote')}</small>
      </span>
      {next ? (
        <button className="btn blk" onClick={() => setUi({ mode: next, insert: null })}>{t('bb.next.' + mode)}<span className="ar"><Icon n="arrow" s={18} w={2.2} /></span></button>
      ) : (
        <button className="btn lt" onClick={() => setUi({ mode: 'build' })}><Icon n="left" s={16} />{t('bb.back')}</button>
      )}
    </footer>
  );
}

export function LabelTools() {
  const t = useT();
  const { autoLabel, renumber } = useApp();
  return (
    <aside className="panel-l">
      <div className="sect"><span>{t('label.title')}</span></div>
      <button className="btn blk wide" onClick={autoLabel}><Icon n="wand" s={18} />{t('label.auto')}</button>
      <div className="fnote">{t('label.autoNote')}</div>
      <button className="btn lt wide" onClick={renumber}><Icon n="hash" s={18} />{t('label.renumber')}</button>
      <div className="fnote">{t('label.renumberNote')}</div>
      <div className="hint">{t('label.hint')}</div>
      <Checks />
    </aside>
  );
}

export function ToastView() {
  const t = useT();
  const { toast, undo, setUi } = useApp();
  if (!toast) return null;
  return (
    <div className="toast" key={toast.id}>
      <span>{t(toast.key, toast.params)}</span>
      {toast.undo && <button onClick={() => { undo(); setUi({ toast: null }); }}>{t('toast.undo')}</button>}
    </div>
  );
}

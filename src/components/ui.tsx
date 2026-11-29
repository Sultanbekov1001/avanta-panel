import type { ReactNode } from 'react';
import { UI_ICONS } from '../lib/icons';

export function Icon({ n, s = 18, w = 1.9 }: { n: string; s?: number; w?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: UI_ICONS[n] ?? '' }} />
  );
}

export function Field({ label, children, note }: { label: string; children: ReactNode; note?: ReactNode }) {
  return (
    <div className="fld">
      <div className="fl">{label}</div>
      {children}
      {note && <div className="fnote">{note}</div>}
    </div>
  );
}

export function Tag({ kind = '', children, title }: { kind?: '' | 'warn' | 'ok' | 'red' | 'dk'; children: ReactNode; title?: string }) {
  return <span className={'tag ' + kind} title={title}>{children}</span>;
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="tgl">
      <span>{label}</span>
      <button type="button" role="switch" aria-checked={on} className={'sw' + (on ? ' on' : '')} onClick={() => onChange(!on)}><i /></button>
    </label>
  );
}

export function Stepper({ value, min, max, step = 1, onChange, suffix }: { value: number; min: number; max: number; step?: number; onChange: (v: number) => void; suffix?: string }) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v * 10) / 10)));
  return (
    <div className="step">
      <button type="button" onClick={() => set(value - step)} disabled={value <= min}><Icon n="minus" s={16} /></button>
      <input
        type="number" value={value} min={min} max={max} step={step}
        onChange={e => { const v = parseFloat(e.target.value.replace(',', '.')); if (!Number.isNaN(v)) set(v); }}
      />
      {suffix && <span className="suf">{suffix}</span>}
      <button type="button" onClick={() => set(value + step)} disabled={value >= max}><Icon n="plus" s={16} /></button>
    </div>
  );
}

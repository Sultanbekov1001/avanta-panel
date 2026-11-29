// «ПУЭ ma'lumotnomasi»: elektrik liniya kabelini kiritadi, asbob ПУЭ jadvali qiymatini manbasi bilan ko'rsatadi.
// Tavsiya emas: kompaniya texnik elektriklari tasdiqlaguncha faqat ma'lumot (CLAUDE.md, 2- va 5-bo'lim).
import { getVariant, getDevice } from '../data';
import { fmtMm2, PUE, pueCheck, tableFor } from '../lib/pue';
import { useApp } from '../state/store';
import { useT } from '../state/useT';
import type { Cable, Item } from '../types';
import { Field, Icon } from './ui';

export function CablePue({ it }: { it: Item }) {
  const t = useT();
  const updateItem = useApp(s => s.updateItem);
  const c = it.cable;
  const set = (patch: Partial<Cable>) => {
    const base: Cable = c ?? { kind: 'cable', mat: 'cu', mm2: 0, lay: '' };
    const next = { ...base, ...patch };
    const tb = tableFor(next);
    // jadvalda yo'q kesim yoki ustun tanlangan bo'lsa — tozalanadi
    if (tb && !tb.rows.some(r => r.mm2 === next.mm2)) next.mm2 = 0;
    if (tb && !tb.cols.includes(next.lay)) next.lay = '';
    updateItem(it.id, { cable: next });
  };

  if (!c) {
    return (
      <section className="sec">
        <div className="fl">{t('pue.title')}</div>
        <button className="btn lt wide" onClick={() => set({})}><Icon n="plus" s={16} />{t('pue.add')}</button>
        <div className="fnote">{t('pue.status')}</div>
      </section>
    );
  }

  const tb = tableFor(c);
  const res = pueCheck(it);
  const d = getDevice(it.deviceId);
  const v = getVariant(d, it.variantId);

  return (
    <section className="sec pue">
      <div className="pueh">
        <div className="fl">{t('pue.title')}</div>
        <button className="ibtn sm" onClick={() => updateItem(it.id, { cable: undefined })} title={t('pue.clear')} aria-label={t('pue.clear')}><Icon n="x" s={14} /></button>
      </div>
      <div className="hint warn">{t('pue.status')}</div>
      <div className="two">
        <Field label={t('pue.kind')}>
          <div className="seg">
            <button className={c.kind === 'cable' ? 'on' : ''} onClick={() => set({ kind: 'cable' })}>{t('pue.kind.cable')}</button>
            <button className={c.kind === 'wire' ? 'on' : ''} onClick={() => set({ kind: 'wire' })}>{t('pue.kind.wire')}</button>
          </div>
        </Field>
        <Field label={t('pue.mat')}>
          <div className="seg">
            <button className={c.mat === 'cu' ? 'on' : ''} onClick={() => set({ mat: 'cu' })}>{t('pue.mat.cu')}</button>
            <button className={c.mat === 'al' ? 'on' : ''} onClick={() => set({ mat: 'al' })}>{t('pue.mat.al')}</button>
          </div>
        </Field>
      </div>
      {tb && (
        <>
          <Field label={t('pue.section')}>
            <div className="chips sm">
              {tb.rows.map(r => (
                <button key={r.mm2} className={'chip' + (c.mm2 === r.mm2 ? ' sel' : '')} onClick={() => set({ mm2: r.mm2 })}>{fmtMm2(r.mm2)}</button>
              ))}
            </div>
          </Field>
          <Field label={t('pue.lay')}>
            <div className="chips sm">
              {tb.cols.map(k => (
                <button key={k} className={'chip' + (c.lay === k ? ' sel' : '')} onClick={() => set({ lay: k })}>{t('lay.' + k)}</button>
              ))}
            </div>
          </Field>
        </>
      )}
      {res && (
        <div className={'pueres ' + (res.ok === false ? 'bad' : res.ok ? 'ok' : '')}>
          <div className="pueiz">
            {res.iz != null ? t('pue.iz', { i: String(res.iz).replace('.', ',') }) : t('pue.none')}
          </div>
          {res.protects && res.inA != null && res.iz != null && (
            <div className="puecmp">
              <Icon n={res.ok ? 'check' : 'warn'} s={15} w={2.2} />
              {res.ok
                ? t('pue.ok', { v: v?.label ?? '', in: res.inA, i: String(res.iz).replace('.', ',') })
                : t('pue.over', { v: v?.label ?? '', in: res.inA, i: String(res.iz).replace('.', ',') })}
            </div>
          )}
          {res.protects && res.inA == null && <div className="puecmp muted">{t('pue.noNom')}</div>}
          {!res.protects && <div className="puecmp muted">{t('pue.noProt')}</div>}
          <div className="puesrc">
            {t('pue.src', { t: res.table.table })} · <span title={res.table.title}>{res.table.title}</span>
            <br />{PUE.source.order} · <a className="lnk" href={PUE.source.url} target="_blank" rel="noreferrer">lex.uz <Icon n="ext" s={11} /></a>
            <br />{t('pue.cond')}
            {res.protects && <><br />{t('pue.rule')}</>}
            {c.kind === 'cable' && c.mat === 'al' && <><br />{t('pue.note137')}</>}
          </div>
        </div>
      )}
    </section>
  );
}

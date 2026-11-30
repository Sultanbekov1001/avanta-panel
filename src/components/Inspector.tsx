import { useEffect, useRef } from 'react';
import { asset, fmtMm, getDevice, getVariant, shortName, sourceKey, stabSpec, widthOf } from '../data';
import { loadText, roomText } from '../i18n';
import { cellOf, stripOpts } from '../lib/cells';
import { ICON_KEYS, LOAD_KEYS, LOADS, PAL, ROOM_KEYS } from '../lib/icons';
import { layoutStrip } from '../lib/label';
import { LoadIcon, Prims } from '../lib/svg';
import { find, useApp } from '../state/store';
import { useT } from '../state/useT';
import type { Item, Project } from '../types';
import { CablePue } from './CablePue';
import { LineLoadBox } from './LineLoadBox';
import { Checks } from './Checks';
import { SiteLink } from './SiteLink';
import { Field, Icon, Stepper, Tag, Toggle } from './ui';

function LabelPreview({ it, p }: { it: Item; p: Project }) {
  const t = useT();
  const L = layoutStrip([cellOf(it, p)], stripOpts(p));
  const scale = Math.min(6, 296 / (L.W + 2));
  return (
    <div className="lprev">
      <svg viewBox={`-1 -1 ${L.W + 2} ${p.labelHeight + 2}`} width={(L.W + 2) * scale} height={(p.labelHeight + 2) * scale}>
        <Prims prims={L.prims} />
      </svg>
      <div className="fnote">
        {t('ins.previewSize', { w: fmtMm(L.W), h: fmtMm(p.labelHeight) })}
        {L.cells[0]?.overflow ? <> · <b className="bad">{t('label.overflow')}</b></> : L.cells[0]?.size ? <> · {t('label.fit')}</> : null}
      </div>
    </div>
  );
}

function ItemPanel({ it }: { it: Item }) {
  const t = useT();
  const { project: p, mode, lang, updateItem, setVariant, removeItem, duplicate, shiftItem } = useApp();
  const d = getDevice(it.deviceId);
  if (!d) return null;
  const w = widthOf(d);
  const v = getVariant(d, it.variantId);
  const img = asset(d.image.card);
  const ll = p.labelLang;
  const set = (patch: Partial<Item>, tag?: string) => updateItem(it.id, patch, tag);

  const device = (
    <section className="sec">
      <div className="dhead">
        {img ? <img src={img} alt="" /> : <div className="noimg">{t('cat.noImage')}</div>}
        <div>
          <div className="dname">{d.name[lang]}</div>
          <div className="dmeta">
            {t('ins.width', { mm: fmtMm(w.mm) })}{' '}
            <Tag kind={w.verified ? 'ok' : 'warn'} title={t(sourceKey(d.width.source))}>{w.verified ? t('ins.verified') : t('ins.unverified')}</Tag>
          </div>
          <SiteLink d={d} variantId={it.variantId} s={13} />
        </div>
      </div>
      {!w.verified && <div className="hint warn">{t('ins.source', { s: t(sourceKey(d.width.source)) })}</div>}
    </section>
  );

  const nominal = d.variants.length > 0 && (
    <section className="sec">
      <Field label={t('ins.nominal')} note={t('ins.nominalNote')}>
        <div className="chips">
          {d.variants.map(x => (
            <button key={x.id} className={'chip' + (x.id === it.variantId ? ' sel' : '')} title={x.nameRu} onClick={() => setVariant(it.id, x.id)}>{x.label}</button>
          ))}
        </div>
        {!v && <div className="hint warn">{t('ins.nominalNone')}</div>}
      </Field>
    </section>
  );

  const label = (
    <section className="sec">
      <Field label={t('ins.preview')}><LabelPreview it={it} p={p} /></Field>
      <div className="two">
        <Field label={t('ins.code')}>
          <input className="inp mono" value={it.code} maxLength={8} onChange={e => set({ code: e.target.value.toUpperCase().replace(/\s/g, '') }, 'code')} />
        </Field>
      </div>
      {p.type === 'stab' && (
        <Field label={t('feed')} note={t('ins.feedNote')}>
          <div className="seg">
            <button className={it.feed === 'stab' ? 'on' : ''} onClick={() => set({ feed: 'stab' })}><b className="smark">S</b>{t('feed.stab')}</button>
            <button className={it.feed !== 'stab' ? 'on' : ''} onClick={() => set({ feed: 'direct' })}>{t('feed.direct')}</button>
          </div>
        </Field>
      )}
      <Field label={t('ins.load')}>
        <div className="loads">
          {LOAD_KEYS.map(k => (
            <button key={k} className={'ld' + (it.load === k ? ' sel' : '')} onClick={() => set({ load: it.load === k ? '' : k })} title={loadText(ll, k)}>
              <LoadIcon name={LOADS[k].icon} size={18} />
              <span>{loadText(lang, k)}</span>
            </button>
          ))}
        </div>
      </Field>
      <Field label={t('ins.text')}>
        <input className="inp" value={it.text} placeholder={loadText(ll, it.load) || t('ins.textPh')} onChange={e => set({ text: e.target.value }, 'text')} />
      </Field>
      <Field label={t('ins.room')}>
        <input className="inp" value={roomText(ll, it.room)} placeholder={t('ins.roomPh')} onChange={e => set({ room: e.target.value }, 'room')} />
        <div className="chips sm">
          {ROOM_KEYS.map(k => (
            <button key={k} className={'chip' + (it.room === '@' + k ? ' sel' : '')} onClick={() => set({ room: it.room === '@' + k ? '' : '@' + k })}>{roomText(lang, '@' + k)}</button>
          ))}
        </div>
      </Field>
      <Field label={t('ins.icon')}>
        <div className="icons">
          <button className={'ib txt' + (it.icon === null ? ' sel' : '')} onClick={() => set({ icon: null })}>{t('ins.iconAuto')}</button>
          <button className={'ib' + (it.icon === '' ? ' sel' : '')} onClick={() => set({ icon: '' })} title="—"><Icon n="x" s={14} /></button>
          {ICON_KEYS.map(k => (
            <button key={k} className={'ib' + (it.icon === k ? ' sel' : '')} onClick={() => set({ icon: k })} title={k}><LoadIcon name={k} size={18} /></button>
          ))}
        </div>
      </Field>
      <Field label={t('ins.color')}>
        <div className="sw8">
          <button className={'swc txt' + (it.color === null ? ' sel' : '')} onClick={() => set({ color: null })}>{t('ins.iconAuto')}</button>
          {PAL.map((c, i) => (
            <button key={i} className={'swc' + (it.color === i ? ' sel' : '')} style={{ background: c.h }} onClick={() => set({ color: i })} aria-label={c.h} />
          ))}
        </div>
      </Field>
    </section>
  );

  return (
    <>
      <div className="ihead">
        <span className="code mono">{it.code || '—'}</span>
        <span className="iname">{shortName(d)}{v ? ' · ' + v.label : ''}</span>
        <button className="ibtn sm" onClick={() => useApp.getState().setUi({ sel: null })} aria-label="x"><Icon n="x" s={16} /></button>
      </div>
      {mode === 'label' ? <>{label}{device}</> : <>{device}{nominal}<LineLoadBox it={it} /><CablePue it={it} />{label}</>}
      <div className="acts">
        <button className="btn lt" onClick={() => shiftItem(it.id, -1)}><Icon n="left" s={16} />{t('ins.left')}</button>
        <button className="btn lt" onClick={() => shiftItem(it.id, 1)}>{t('ins.right')}<Icon n="right" s={16} /></button>
        <button className="btn lt" onClick={() => duplicate(it.id)}><Icon n="copy" s={16} />{t('ins.dup')}</button>
        <button className="btn lt danger" onClick={() => removeItem(it.id)}><Icon n="trash" s={16} />{t('ins.del')}</button>
      </div>
    </>
  );
}

function ProjectPanel() {
  const t = useT();
  const { project: p, commit, addRow, removeLastRow, insert, mode, setUi } = useApp();
  const sd = p.stabilizer ? getDevice(p.stabilizer.deviceId) : undefined;
  const sv = sd && p.stabilizer ? getVariant(sd, p.stabilizer.variantId) : undefined;
  const canRemove = p.rows.length > 1 && !p.rows[p.rows.length - 1].items.length;
  return (
    <>
      <div className="ihead"><span className="iname big">{t('proj.title')}</span></div>
      {insert && <div className="hint">{t('ins.rowEmpty', { n: insert.row + 1 })}</div>}
      {mode === 'label' && <div className="hint">{t('label.selectFirst')}</div>}
      <section className="sec">
        <Field label={t('proj.name')}>
          <input className="inp" value={p.name} placeholder={t('untitled')} onChange={e => commit(np => { np.name = e.target.value; }, 'name')} />
        </Field>
        {p.type === 'stab' && (
          <Field label={t('stab.title')} note={sd?.stabilizer?.verified ? t('stab.sourcePassport') + ' ' + t('stab.derate') : t('stab.source')}>
            <div className="stabsel">
              {sd && asset(sd.image.card) ? <img src={asset(sd.image.card)} alt="" /> : <div className="noimg sm">{sd ? t('cat.noImage') : ''}</div>}
              <div>
                <div className="dname">{sv ? sv.label + (sv.form === 'floor' ? ' · ' + t('stab.floor') : '') : t('stab.none')}</div>
                {sd && <div className="dmeta">{stabSpec(sd)}{sd.stabilizer?.current ? ' · ' + t('stab.current', { a: String(sd.stabilizer.current).replace('.', ',') }) : ''}</div>}
                {sd && <div className="dmeta"><Tag kind={sd.stabilizer?.verified ? 'ok' : 'warn'}>{sd.stabilizer?.verified ? t('stab.passport') : t('stab.priceName')}</Tag></div>}
              </div>
              <button className="btn lt" onClick={() => setUi({ brand: 'Upower', cat: 'stab', q: '', mode: 'build' })}>{sd ? t('stab.change') : t('stab.choose')}</button>
            </div>
            {sd?.stabilizer?.bypass && <div className="hint">{t('stab.bypassBuiltIn')}</div>}
          </Field>
        )}
      </section>
      <section className="sec">
        <div className="two">
          <Field label={t('proj.rows')}>
            <div className="step">
              <button type="button" onClick={removeLastRow} disabled={!canRemove}><Icon n="minus" s={16} /></button>
              <input type="number" value={p.rows.length} readOnly />
              <button type="button" onClick={addRow} disabled={p.rows.length >= 8}><Icon n="plus" s={16} /></button>
            </div>
          </Field>
          <Field label={t('proj.modules')}>
            <Stepper value={p.modulesPerRow} min={4} max={36} onChange={v => commit(np => { np.modulesPerRow = Math.round(v); }, 'mods')} />
          </Field>
        </div>
        <div className="fnote">{t('proj.modulesNote')}</div>
        <Field label={t('proj.labelH')} note={t('proj.labelHNote')}>
          <Stepper value={p.labelHeight} min={10} max={40} step={0.5} suffix="mm" onChange={v => commit(np => { np.labelHeight = v; }, 'lh')} />
        </Field>
        <Toggle on={p.showNominal} onChange={v => commit(np => { np.showNominal = v; })} label={t('proj.showNominal')} />
        <Toggle on={p.showIcon} onChange={v => commit(np => { np.showIcon = v; })} label={t('proj.showIcon')} />
        <Field label={t('proj.labelLang')}>
          <div className="seg">
            <button className={p.labelLang === 'uz' ? 'on' : ''} onClick={() => commit(np => { np.labelLang = 'uz'; })}>O‘zbekcha</button>
            <button className={p.labelLang === 'ru' ? 'on' : ''} onClick={() => commit(np => { np.labelLang = 'ru'; })}>Русский</button>
          </div>
        </Field>
      </section>
      <section className="sec"><Checks /></section>
    </>
  );
}

export function Inspector() {
  const project = useApp(s => s.project);
  const sel = useApp(s => s.sel);
  const mode = useApp(s => s.mode);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { ref.current?.scrollTo({ top: 0 }); }, [sel, mode]);
  const f = find(project, sel);
  return <aside className="panel-r" ref={ref}>{f ? <ItemPanel key={f.item.id} it={f.item} /> : <ProjectPanel />}</aside>;
}

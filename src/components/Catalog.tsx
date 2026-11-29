import { useMemo } from 'react';
import cncLogo from '../assets/brand/logo-cnc.png';
import digitopLogo from '../assets/brand/logo-digitop.png';
import upowerLogo from '../assets/brand/logo-upower.png';
import { asset, CATEGORIES, DIN_DEVICES, fmtMm, shortName, sourceKey, STABILIZERS, stabSpec, widthOf } from '../data';
import { startDrag } from '../state/drag';
import { useApp } from '../state/store';
import { useT } from '../state/useT';
import type { Category, Device } from '../types';
import { siteState } from './SiteLink';
import { Icon, Tag } from './ui';

const LOGOS: Record<string, string> = { 'CNC Electric': cncLogo, DigiTOP: digitopLogo, Upower: upowerLogo };

function range(d: Device): string {
  const ls = d.variants.map(v => v.label);
  if (ls.length <= 1) return ls[0] ?? '';
  return `${ls[0]} … ${ls[ls.length - 1]}`;
}

function DeviceCard({ d }: { d: Device }) {
  const t = useT();
  const add = useApp(s => s.addDevice);
  const w = widthOf(d);
  const img = asset(d.image.card);
  return (
    <div className="pc" onPointerDown={e => { e.preventDefault(); startDrag({ kind: 'new', deviceId: d.id }, e, () => add(d.id)); }} role="button" tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter') add(d.id); }} title={d.name[useApp.getState().lang]}>
      {img ? <img src={img} alt="" draggable={false} /> : <div className="noimg">{t('cat.noImage')}</div>}
      <div className="pct">
        <div className="t">{shortName(d)}</div>
        <div className="m">{range(d)} · {d.variants.length > 1 ? t('cat.variants', { n: d.variants.length }) + ' · ' : ''}{t('cat.width', { mm: fmtMm(w.mm) })}</div>
        <div className="p">
          {!w.verified && <Tag kind="warn" title={t(sourceKey(d.width.source))}>{t('cat.unverified')}</Tag>}
          <small>{t('site.' + siteState(d))}</small>
        </div>
      </div>
      <span className="grip"><Icon n="grip" s={18} /></span>
    </div>
  );
}

function StabCard({ d, vi }: { d: Device; vi: number }) {
  const t = useT();
  const project = useApp(s => s.project);
  const commit = useApp(s => s.commit);
  const v = d.variants[vi];
  const on = project.stabilizer?.deviceId === d.id && project.stabilizer.variantId === v.id;
  const img = asset(d.image.card);
  return (
    <div className={'pc' + (on ? ' on' : '')} role="button" tabIndex={0}
      onClick={() => commit(p => { p.stabilizer = { deviceId: d.id, variantId: v.id }; })}>
      {img ? <img src={img} alt="" draggable={false} /> : <div className="noimg">{t('cat.noImage')}</div>}
      <div className="pct">
        <div className="t">{v.label}{v.form === 'floor' ? ' · ' + t('stab.floor') : ''}</div>
        <div className="m">{t('stab.' + (d.stabilizer?.type || 'all'))} · {stabSpec(d)}</div>
        <div className="p">
          <Tag kind={d.stabilizer?.verified ? 'ok' : 'warn'}>{d.stabilizer?.verified ? t('stab.passport') : t('stab.priceName')}</Tag>
          <small>{t('site.' + siteState(d, v.id))}</small>
        </div>
      </div>
      {on && <span className="okmark"><Icon n="check" s={18} w={2.4} /></span>}
    </div>
  );
}

export function Catalog() {
  const t = useT();
  const { q, brand, cat, project, setUi } = useApp();
  const stab = project.type === 'stab';
  const brands = ['CNC Electric', 'DigiTOP', 'Upower'];
  const curBrand = brands.includes(brand) ? brand : 'CNC Electric';
  const query = q.trim().toLowerCase();

  // Brend bo'limlari: faqat shu brendda bor turlar. Upower'da stabilizatorli shchit uchun «Stabilizator» bo'limi ham.
  const cats = useMemo(() => {
    const din = CATEGORIES.map(c => ({ key: c.key as Category, n: DIN_DEVICES.filter(d => d.brand === curBrand && c.kinds.includes(d.kind)).length })).filter(c => c.n);
    return curBrand === 'Upower' && stab ? [{ key: 'stab' as Category, n: STABILIZERS.length }, ...din] : din;
  }, [curBrand, stab]);
  const activeCat = cats.find(c => c.key === cat) ? cat : cats[0]?.key;

  const list = useMemo(() => {
    if (query) {
      return DIN_DEVICES.filter(d => [d.brand, d.series, d.poles, d.name.uz, d.name.ru, ...d.variants.map(v => v.nameRu ?? '')].join(' ').toLowerCase().includes(query));
    }
    const kinds = CATEGORIES.find(c => c.key === activeCat)?.kinds ?? [];
    return DIN_DEVICES.filter(d => d.brand === curBrand && kinds.includes(d.kind));
  }, [query, curBrand, activeCat]);

  const stabList = activeCat === 'stab' && !query;

  return (
    <aside className="panel-l">
      <label className="search">
        <Icon n="search" s={18} />
        <input value={q} placeholder={t('cat.search')} onChange={e => setUi({ q: e.target.value })} />
        {q && <button className="clr" onClick={() => setUi({ q: '' })} aria-label="x"><Icon n="x" s={14} /></button>}
      </label>
      {!query && (
        <>
          <div className="brands">
            {brands.map(b => (
              <button key={b} className={'brand' + (b === curBrand ? ' on' : '')} onClick={() => setUi({ brand: b })} title={b}>
                <img src={LOGOS[b]} alt={b} />
              </button>
            ))}
          </div>
          <div className="cats">
            {cats.map(c => (
              <button key={c.key} className={'chip' + (c.key === activeCat ? ' on' : '')} onClick={() => setUi({ cat: c.key })}>{t('cat.' + c.key)}</button>
            ))}
          </div>
        </>
      )}
      <div className="sect">
        <span>{query ? '“' + q.trim() + '”' : stabList ? `Upower · ${t('stab.title')}` : `${curBrand} · ${t('cat.' + (activeCat ?? 'mcb'))}`}</span>
        <span className="cnt">{stabList ? STABILIZERS.reduce((a, d) => a + d.variants.length, 0) : list.length}</span>
      </div>
      <div className="pl">
        {stabList
          ? STABILIZERS.flatMap(d => d.variants.map((_, vi) => <StabCard key={d.id + vi} d={d} vi={vi} />))
          : list.map(d => <DeviceCard key={d.id} d={d} />)}
        {!stabList && !list.length && <div className="empty">{t('cat.empty')}</div>}
      </div>
      <div className="hint">{stabList ? t('stab.listNote') : t('cat.hint')}</div>
    </aside>
  );
}

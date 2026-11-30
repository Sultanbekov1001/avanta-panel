import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { asset, getDevice, getVariant, SITE, shortName, variantLink } from '../data';
import { loadText, roomText } from '../i18n';
import { makePdf, downloadPdf } from '../lib/pdf';
import { buildSheets } from '../lib/sheets';
import { fmtMm2 } from '../lib/pue';
import { fmtA, fmtKw, powerSummary } from '../lib/power';
import { Prims } from '../lib/svg';
import { useApp } from '../state/store';
import { useT } from '../state/useT';
import type { Paper } from '../types';
import { SiteLink } from './SiteLink';
import { Icon } from './ui';

/** Bitta faylli ko'rib chiqish nusxasi (artifact): u yerda brauzer yuklab olishni bloklaydi. */
const PREVIEW = import.meta.env.MODE === 'single';

/** Ko'rib chiqish nusxasida brauzer yuklab olishni bloklaydi; fayl claude.ai «downloads» imkoniyati orqali beriladi. */
type DownloadsNs = { save(r: { filename: string; data: Blob }): Promise<{ status: string }> };
const claudeUse = (name: string): Promise<unknown> | null => {
  const c = (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude;
  return c?.use ? c.use(name) : null;
};

const today = () => {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
};
const fileName = (s: string) => (s.trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'shchit') + '-yorliqlar.pdf';

export function Result() {
  const t = useT();
  const { project: p, paper, setUi, lang, showToast } = useApp();
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [bw, setBw] = useState(900);

  const res = useMemo(() => buildSheets(p, paper, p.labelLang, today()), [p, paper]);
  const sheet = res.sheets[Math.min(page, res.sheets.length - 1)];

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBw(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const list = useMemo(() => {
    const m = new Map<string, { deviceId: string; variantId: string; n: number; codes: string[] }>();
    for (const r of p.rows) for (const it of r.items) {
      const k = it.deviceId + '|' + it.variantId;
      const e = m.get(k) ?? { deviceId: it.deviceId, variantId: it.variantId, n: 0, codes: [] };
      e.n++;
      e.codes.push(it.code);
      m.set(k, e);
    }
    return [...m.values()];
  }, [p]);

  const legend = p.rows.flatMap(r => r.items);

  // undefined — tekshirilmoqda, null — bu ko'rinishda saqlab bo'lmaydi
  const [dl, setDl] = useState<DownloadsNs | null | undefined>(PREVIEW ? undefined : null);
  useEffect(() => {
    if (!PREVIEW) return;
    const pr = claudeUse('downloads');
    if (!pr) { setDl(null); return; }
    let on = true;
    pr.then(ns => { if (on) setDl((ns as DownloadsNs | null) ?? null); }).catch(() => { if (on) setDl(null); });
    return () => { on = false; };
  }, []);

  const download = async () => {
    setBusy(true);
    try {
      const bytes = await makePdf(res.sheets, p.name || t('untitled'));
      if (PREVIEW) {
        if (!dl) return;
        try {
          await dl.save({ filename: fileName(p.name), data: new Blob([bytes], { type: 'application/pdf' }) });
          showToast('toast.pdf');
        } catch (e) {
          const code = (e as { code?: string })?.code ?? '';
          if (code === 'declined') return;
          if (code === 'host_unavailable' || code === 'unavailable' || code === 'not_granted') { setDl(null); showToast('res.dlHost'); return; }
          showToast('toast.pdfError', { e: code || String(e) });
        }
        return;
      }
      downloadPdf(bytes, fileName(p.name));
      showToast('toast.pdf');
    } catch (e) {
      showToast('toast.pdfError', { e: e instanceof Error ? e.message : String(e) });
    } finally { setBusy(false); }
  };

  const scale = sheet ? Math.min((bw - 48) / sheet.w, 760 / sheet.h) : 1;

  return (
    <div className="result">
      <section className="rmain">
        <div className="rbar">
          <div className="fl">{t('res.paper')}</div>
          <div className="seg">
            {(['a4l', 'a4p', 'a3l'] as Paper[]).map(k => <button key={k} className={paper === k ? 'on' : ''} onClick={() => { setUi({ paper: k }); setPage(0); }}>{t('res.' + k)}</button>)}
          </div>
          {res.sheets.length > 1 && (
            <div className="seg">
              {res.sheets.map((_, i) => <button key={i} className={page === i ? 'on' : ''} onClick={() => setPage(i)}>{t('res.page', { i: i + 1 })}</button>)}
            </div>
          )}
          <span className="grow" />
          {PREVIEW && dl === null ? <div className="hint warn">{t('res.previewOnly')}</div> : (
            <button className="btn red lg" onClick={download} disabled={busy || res.empty || dl === undefined && PREVIEW}>
              <Icon n="pdf" s={20} />{busy ? t('res.making') : t('res.download')}<span className="ar"><Icon n="arrow" s={20} w={2.2} /></span>
            </button>
          )}
        </div>
        <div className="notes">
          <div className="hint"><Icon n="ruler" s={16} /> {t('res.print')}</div>
          {res.splits.map(s => <div className="hint" key={s.row}>{t('res.split', { r: s.row, k: s.parts })}</div>)}
          {res.unverified.length > 0 && <div className="hint warn">{t('res.unverified', { list: res.unverified.join(', ') })}</div>}
          <div className="hint warn">{t('res.notReady')}</div>
        </div>
        <div className="sheetwrap" ref={box}>
          {res.empty ? <div className="empty big">{t('res.empty')}</div> : sheet && (
            <svg className="sheet" viewBox={`0 0 ${sheet.w} ${sheet.h}`} width={sheet.w * scale} height={sheet.h * scale}>
              <rect x={0} y={0} width={sheet.w} height={sheet.h} fill="#fff" />
              <Prims prims={sheet.prims} />
            </svg>
          )}
        </div>
        <div className="fnote center">{t('res.download.note')} · {t('res.sheets', { n: res.sheets.length })}</div>
      </section>
      <aside className="rside">
        <div className="sect"><span>{t('res.list')}</span><span className="cnt">{t('res.devices', { n: legend.length })}</span></div>
        <div className="dlist">
          {list.map(e => {
            const d = getDevice(e.deviceId);
            if (!d) return null;
            const v = getVariant(d, e.variantId);
            const img = asset(d.image.card);
            return (
              <div className="drow" key={e.deviceId + e.variantId}>
                {img ? <img src={img} alt="" /> : <div className="noimg sm">{t('cat.noImage')}</div>}
                <div className="dtx">
                  <b>{shortName(d)} · {v?.label ?? <span className="bad">{t('res.nominalNone')}</span>}</b>
                  <small>{d.name[lang]} · {e.codes.join(', ')}</small>
                  <SiteLink d={d} variantId={e.variantId} exact={!!e.variantId && !!variantLink(e.variantId)} />
                </div>
                <span className="qty">{t('res.qty', { n: e.n })}</span>
              </div>
            );
          })}
        </div>
        <div className="hint">{t('res.priceNote')} <a className="lnk" href={SITE + '/catalog'} target="_blank" rel="noreferrer">{t('res.toSite')} <Icon n="ext" s={12} /></a></div>

        {(p.appliances?.length ?? 0) > 0 && (() => {
          const ps = powerSummary(p);
          return (
            <>
              <div className="sect"><span>{t('res.power')}</span></div>
              <div className="hint">{t('res.powerTotal', { kw: fmtKw(ps.total), a: fmtA(ps.amps), n: ps.count })}{ps.missing ? ' · ' + t('calc.missing', { n: ps.missing }) : ''}</div>
            </>
          );
        })()}
        <div className="sect"><span>{t('res.legend')}</span></div>
        <table className="lg">
          <thead><tr><th>{t('lg.id')}</th><th>{t('lg.text')}</th><th>{t('lg.room')}</th><th>{t('lg.nominal')}</th><th>{t('lg.cable')}</th></tr></thead>
          <tbody>
            {legend.map(it => {
              const d = getDevice(it.deviceId);
              const v = getVariant(d, it.variantId);
              return (
                <tr key={it.id} onClick={() => setUi({ mode: 'label', sel: it.id })}>
                  <td className="mono">{it.code}{p.type === 'stab' && it.feed === 'stab' ? ' ·S' : ''}</td>
                  <td>{it.text || loadText(p.labelLang, it.load) || '—'}</td>
                  <td>{roomText(p.labelLang, it.room) || '—'}</td>
                  <td className="mono">{v?.label ?? '—'}</td>
                  <td className="mono">{it.cable?.mm2 ? `${fmtMm2(it.cable.mm2)} ${it.cable.mat === 'cu' ? 'Cu' : 'Al'}` : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="fnote">{t('res.legendNote')}</div>
      </aside>
    </div>
  );
}

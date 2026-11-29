import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { asset, getDevice, getVariant, itemWidth, MODULE_MM, shortName, stabSpec, widthOf } from '../data';
import { rowStrip } from '../lib/cells';
import { Prims } from '../lib/svg';
import { setHitTest, startDrag, useDrag, type Target } from '../state/drag';
import { rowCap, useApp } from '../state/store';
import { useT } from '../state/useT';
import type { Device, Item, Project } from '../types';
import { Icon } from './ui';

// Shchit qutisi geometriyasi, mm (ko'rinish uchun; chop o'lchamiga ta'sir qilmaydi)
const FR = 12, SM = 9, TOP = 10, CH = 56, GAPL = 3, ROWB = 13;
const STAB_W = 118, STAB_GAP = 26;

export interface RowGeo { y0: number; cy: number; x0: number }

export function panelGeo(p: Project) {
  const cap = rowCap(p);
  const RP = p.labelHeight + GAPL + CH + ROWB;
  const IW = cap + SM * 2;
  const W = IW + FR * 2;
  const H = FR * 2 + TOP + Math.max(1, p.rows.length) * RP - 4;
  const rows: RowGeo[] = p.rows.map((_, ri) => {
    const y0 = FR + TOP + ri * RP;
    return { y0, cy: y0 + p.labelHeight + GAPL, x0: FR + SM };
  });
  return { cap, RP, IW, W, H, rows };
}

function Screw({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="url(#gScrew)" stroke="#8d949b" strokeWidth={0.25} />
      <path d={`M${cx - r * 0.55} ${cy}h${r * 1.1}M${cx} ${cy - r * 0.55}v${r * 1.1}`} stroke="#6f767e" strokeWidth={0.5} strokeLinecap="round" />
    </g>
  );
}

const KIND_TAG: Record<string, string> = { rccb: 'RCD', bypass: 'BYPASS', changeover: '1-0-2', timer: 'KT', monitor: 'KA', contactor: 'KM', impulse: 'IMP', switch: 'QS', voltage: 'U', phase: 'PH', mcb: 'QF', rcbo: 'QFD' };

/** Rasmi yo'q (yoki old ko'rinish emas) qurilma — umumiy vektor ko'rinish. Bezak, real shakl emas. */
function GenericFront({ d, w, h, v }: { d: Device; w: number; h: number; v: string }) {
  const n = Math.max(1, Math.round(w / MODULE_MM));
  const unknown = !d.width.mm;
  const lever = Math.min(w * 0.42, 8);
  return (
    <g>
      <rect x={0.4} y={0} width={w - 0.8} height={h} rx={1.6} fill="url(#gGrayBody)" stroke={unknown ? '#b42318' : '#c9ccd0'} strokeWidth={unknown ? 0.5 : 0.3} strokeDasharray={unknown ? '1.6 1' : undefined} />
      {Array.from({ length: n }, (_, k) => {
        const cx = (k + 0.5) * (w / n);
        return (
          <g key={k}>
            <Screw cx={cx} cy={4.2} r={2.1} />
            <Screw cx={cx} cy={h - 4.2} r={2.1} />
          </g>
        );
      })}
      {d.kind === 'contactor' || d.kind === 'impulse' || d.kind === 'timer' || d.kind === 'monitor' ? (
        <rect x={w / 2 - Math.min(w * 0.3, 7)} y={h / 2 - 5} width={Math.min(w * 0.6, 14)} height={7} rx={1} fill="#2b2f35" />
      ) : (
        <>
          <rect x={w / 2 - lever / 2} y={h / 2 - 9} width={lever} height={14} rx={1.4} fill="#2b2f35" />
          <rect x={w / 2 - lever / 2 + 0.8} y={h / 2 - 8.2} width={lever - 1.6} height={5.6} rx={1} fill="#4a5059" />
        </>
      )}
      {d.kind === 'rccb' && <circle cx={w - 4} cy={h / 2 + 9} r={1.7} fill="#f5c518" stroke="#8a6d00" strokeWidth={0.2} />}
      <text x={w / 2} y={h / 2 + 11} textAnchor="middle" fontFamily="APMono" fontSize={2.4} fill="#4a5059">{KIND_TAG[d.kind] ?? ''}</text>
      <text x={w / 2} y={h / 2 + 14.2} textAnchor="middle" fontFamily="APLabelM" fontSize={w < 20 ? 1.9 : 2.3} fill="#6b7280">{w < 20 ? d.series.split('-')[0] : d.series}</text>
      {v && <text x={w / 2} y={h / 2 - 11} textAnchor="middle" fontFamily="APMono" fontSize={2.2} fill="#2b2f35">{v}</text>}
      {unknown && <text x={w / 2} y={h / 2 + 18} textAnchor="middle" fontFamily="APMono" fontSize={3} fill="#b42318">?</text>}
    </g>
  );
}

function DeviceFront({ it }: { it: Item }) {
  const d = getDevice(it.deviceId);
  if (!d) return null;
  const w = itemWidth(it);
  const src = d.image.isFront ? asset(d.image.front) : undefined;
  const v = getVariant(d, it.variantId)?.label ?? '';
  if (src && d.image.ratio) {
    const h = w * d.image.ratio;
    return (
      <g transform={`translate(0 ${CH / 2 - h / 2})`} filter="url(#fDev)">
        <image href={src} x={0} y={0} width={w} height={h} preserveAspectRatio="none" />
      </g>
    );
  }
  const h = CH - 6;
  return (
    <g transform={`translate(0 ${CH / 2 - h / 2})`} filter="url(#fDev)">
      <GenericFront d={d} w={w} h={h} v={v} />
    </g>
  );
}

function StabBox({ p, x, y, onClick }: { p: Project; x: number; y: number; onClick: () => void }) {
  const t = useT();
  const d = p.stabilizer ? getDevice(p.stabilizer.deviceId) : undefined;
  const v = d && p.stabilizer ? getVariant(d, p.stabilizer.variantId) : undefined;
  const img = d ? asset(d.image.card) : undefined;
  const h = 150;
  return (
    <g transform={`translate(${x} ${y})`} onClick={onClick} style={{ cursor: 'pointer' }} className="stabbox">
      <rect x={0} y={0} width={STAB_W} height={h} rx={8} fill="#fff" stroke={d ? '#e1e3e6' : '#F70001'} strokeWidth={d ? 0.6 : 0.8} strokeDasharray={d ? undefined : '3 2'} filter="url(#fSoft)" />
      <text x={8} y={11} fontFamily="Geist, sans-serif" fontWeight={600} fontSize={4} fill="#F70001" letterSpacing={0.3}>{t('stab.title').toUpperCase()}</text>
      {d ? (
        <>
          {img ? <image href={img} x={14} y={18} width={STAB_W - 28} height={86} preserveAspectRatio="xMidYMid meet" /> : (
            <g>
              <rect x={30} y={24} width={STAB_W - 60} height={74} rx={6} fill="#f1f2f4" stroke="#d6d9dd" strokeWidth={0.4} />
              <text x={STAB_W / 2} y={64} textAnchor="middle" fontFamily="Geist, sans-serif" fontSize={4} fill="#9aa1a9">{t('cat.noImage')}</text>
            </g>
          )}
          <text x={8} y={116} fontFamily="Geist, sans-serif" fontWeight={700} fontSize={6} fill="#0B0B0B">{d.series}</text>
          <text x={8} y={124} fontFamily="Geist, sans-serif" fontSize={3.6} fill="#6b7280">{stabSpec(d)}</text>
          <text x={8} y={131} fontFamily="Geist, sans-serif" fontSize={3.2} fill={d.stabilizer?.verified ? '#13723A' : '#8A5A00'}>{d.stabilizer?.verified ? t('stab.passport') : t('stab.priceName')}{v?.form === 'floor' ? ' · ' + t('stab.floor') : ''}</text>
          <text x={8} y={142} fontFamily="Geist, sans-serif" fontSize={3.3} fill="#8a8f96">{t('stab.external')}</text>
        </>
      ) : (
        <text x={STAB_W / 2} y={h / 2} textAnchor="middle" fontFamily="Geist, sans-serif" fontWeight={600} fontSize={5} fill="#F70001">{t('stab.choose')}</text>
      )}
    </g>
  );
}

export function Canvas() {
  const t = useT();
  const project = useApp(s => s.project);
  const mode = useApp(s => s.mode);
  const sel = useApp(s => s.sel);
  const insert = useApp(s => s.insert);
  const zoomUi = useApp(s => s.zoom);
  const setUi = useApp(s => s.setUi);
  const drag = useDrag();
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [box, setBox] = useState({ w: 800, h: 600 });

  const g = useMemo(() => panelGeo(project), [project]);
  const strips = useMemo(() => project.rows.map((_, ri) => rowStrip(project, ri)), [project]);
  const stab = project.type === 'stab';
  const vx = stab ? -(STAB_W + STAB_GAP) : 0;
  const VW = g.W - vx + 40, VH = g.H + 16; // o'ngda qator o'lchami uchun joy
  const fit = Math.max(0.6, Math.min((box.w - 64) / VW, (box.h - 64) / VH));
  const zoom = zoomUi ?? fit;

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Sudrash nishonini aniqlash
  useEffect(() => {
    setHitTest((cx, cy) => {
      const el = svg.current;
      const m = el?.getScreenCTM();
      if (!el || !m) return null;
      const pt = new DOMPoint(cx, cy).matrixTransform(m.inverse());
      const p = useApp.getState().project;
      const gg = panelGeo(p);
      for (let ri = 0; ri < gg.rows.length; ri++) {
        const r = gg.rows[ri];
        if (pt.y < r.y0 - 6 || pt.y > r.cy + CH + 8 || pt.x < r.x0 - 20 || pt.x > r.x0 + gg.cap + 40) continue;
        const x = pt.x - r.x0;
        let acc = 0, index = p.rows[ri].items.length;
        for (let i = 0; i < p.rows[ri].items.length; i++) {
          const w = itemWidth(p.rows[ri].items[i]);
          if (x < acc + w / 2) { index = i; break; }
          acc += w;
        }
        return { row: ri, index } as Target;
      }
      return null;
    });
    return () => setHitTest(null);
  }, []);

  const xOf = (ri: number, index: number) => project.rows[ri].items.slice(0, index).reduce((a, it) => a + itemWidth(it), 0);

  const onBg = () => setUi({ sel: null, insert: null });

  return (
    <div className="canvas" ref={wrap} onPointerDown={e => { if (e.target === e.currentTarget) onBg(); }}>
      <div className="ctools">
        <button className="tool" title={t('canvas.zoomOut')} onClick={() => setUi({ zoom: Math.max(0.6, zoom / 1.2) })}><Icon n="minus" s={16} /></button>
        <span className="tool mono">{Math.round((zoom / fit) * 100)}%</span>
        <button className="tool" title={t('canvas.zoomIn')} onClick={() => setUi({ zoom: Math.min(12, zoom * 1.2) })}><Icon n="plus" s={16} /></button>
        <button className="tool" title={t('canvas.fit')} onClick={() => setUi({ zoom: null })}><Icon n="fit" s={16} /> {t('canvas.fit')}</button>
      </div>
      <div className="cscroll" onPointerDown={e => { if (e.target === e.currentTarget) onBg(); }}>
        <svg
          ref={svg}
          className={'panel' + (drag.active ? ' dragging' : '')}
          viewBox={`${vx - 8} -8 ${VW} ${VH}`}
          width={VW * zoom}
          height={VH * zoom}
          onPointerDown={e => { if (e.target === e.currentTarget) onBg(); }}
        >
          <Defs />
          {stab && (
            <>
              <StabBox p={project} x={vx} y={FR + TOP} onClick={() => setUi({ sel: null, insert: null })} />
              <path d={`M${vx + STAB_W} ${FR + TOP + 40}H${-2}`} stroke="#F70001" strokeWidth={1.1} strokeDasharray="3 2" fill="none" />
              <rect x={vx + STAB_W + 6} y={FR + TOP + 34} width={10} height={7.5} rx={1.5} fill="#F70001" />
              <text x={vx + STAB_W + 11} y={FR + TOP + 39.6} textAnchor="middle" fontFamily="APMono" fontSize={4.6} fill="#fff">S</text>
            </>
          )}
          {/* Quti */}
          <rect x={3} y={6} width={g.W - 6} height={g.H - 2} rx={10} fill="#000" opacity={0.2} filter="url(#fBlur)" />
          <rect x={0} y={0} width={g.W} height={g.H} rx={9} fill="url(#gFrame)" stroke="#cfd2d6" strokeWidth={0.5} />
          <rect x={FR - 3.5} y={FR - 3.5} width={g.IW + 7} height={g.H - 2 * FR + 7} rx={6} fill="url(#gCover)" stroke="#dfe1e4" strokeWidth={0.5} />
          {[[FR / 2, FR / 2], [g.W - FR / 2, FR / 2], [FR / 2, g.H - FR / 2], [g.W - FR / 2, g.H - FR / 2]].map(([cx, cy], i) => <Screw key={i} cx={cx} cy={cy} r={2.1} />)}

          {project.rows.map((row, ri) => {
            const r = g.rows[ri];
            const cw = g.cap + 4;
            const used = row.items.reduce((a, it) => a + itemWidth(it), 0);
            const nFree = Math.max(0, Math.floor((g.cap - used) / MODULE_MM + 1e-6));
            const over = used > g.cap + 0.01;
            let x = r.x0;
            const isIns = insert?.row === ri && !drag.active;
            return (
              <g key={row.id}>
                <clipPath id={`cl-${ri}`}><rect x={r.x0 - 2} y={r.cy} width={cw} height={CH} rx={2.2} /></clipPath>
                <rect x={r.x0 - 2} y={r.cy} width={cw} height={CH} rx={2.2} fill="#262a30" onPointerDown={() => setUi({ insert: { row: ri, index: row.items.length }, sel: null })} className="cut" />
                <rect x={r.x0 - 2} y={r.cy + CH / 2 - 6.5} width={cw} height={13} fill="url(#gRail)" pointerEvents="none" />
                <g pointerEvents="none">
                  {Array.from({ length: Math.ceil(g.cap / 9) }, (_, k) => (
                    <rect key={k} x={r.x0 + k * 9 + 2.5} y={r.cy + CH / 2 - 1.4} width={4.2} height={2.8} rx={1.2} fill="#8d959e" />
                  ))}
                </g>
                <g clipPath={`url(#cl-${ri})`}>
                  {row.items.map(it => {
                    const w = itemWidth(it);
                    const gx = x;
                    x += w;
                    const d = getDevice(it.deviceId);
                    const ghost = drag.active && drag.payload?.kind === 'move' && drag.payload.id === it.id;
                    return (
                      <g key={it.id} transform={`translate(${gx} ${r.cy})`} opacity={ghost ? 0.35 : 1} className="dev"
                        onPointerDown={e => { e.stopPropagation(); startDrag({ kind: 'move', id: it.id }, e, () => setUi({ sel: it.id, insert: null })); }}>
                        <rect x={0} y={0} width={w} height={CH} fill="transparent" />
                        <DeviceFront it={it} />
                        {stab && <rect x={0.6} y={CH - 2.4} width={w - 1.2} height={1.6} rx={0.8} fill={it.feed === 'stab' ? '#F70001' : '#9aa3ad'} />}
                        {d && !widthOf(d).verified && mode === 'build' && (
                          <g transform={`translate(${w - 4.6} 2.2)`}><circle cx={2} cy={2} r={2.2} fill="#F5A524" /><text x={2} y={3.1} textAnchor="middle" fontFamily="APMono" fontSize={3} fill="#1b1b1b">!</text></g>
                        )}
                      </g>
                    );
                  })}
                  {Array.from({ length: nFree }, (_, k) => {
                    const fx = r.x0 + used + k * MODULE_MM;
                    return (
                      <g key={'f' + k} pointerEvents="none">
                        <rect x={fx + 1} y={r.cy + 4} width={MODULE_MM - 2} height={CH - 8} rx={1.6} fill="none" stroke="#fff" strokeOpacity={isIns ? 0.6 : 0.28} strokeWidth={0.45} strokeDasharray="1.6 1.2" />
                        {k === 0 && <path d={`M${fx + 6} ${r.cy + CH / 2}h6M${fx + 9} ${r.cy + CH / 2 - 3}v6`} stroke="#fff" strokeOpacity={0.6} strokeWidth={0.7} strokeLinecap="round" />}
                      </g>
                    );
                  })}
                </g>
                {mode === 'label' && <rect x={r.x0 - 2} y={r.cy} width={cw} height={CH} rx={2.2} fill="#f2f2f2" opacity={0.55} pointerEvents="none" />}
                <rect x={r.x0 - 2} y={r.cy} width={cw} height={4} fill="url(#gLipT)" pointerEvents="none" />
                <rect x={r.x0 - 2} y={r.cy + CH - 3} width={cw} height={3} fill="url(#gLipB)" pointerEvents="none" />
                <rect x={r.x0 - 2} y={r.cy} width={cw} height={CH} rx={2.2} fill="none" stroke={over ? '#F70001' : isIns ? '#F70001' : '#c9ccd0'} strokeWidth={over || isIns ? 0.9 : 0.6} pointerEvents="none" />
                {/* Yorliq tasmasi */}
                <g transform={`translate(${r.x0} ${r.y0})`} filter="url(#fSoft)">
                  <Prims prims={strips[ri].prims} />
                </g>
                <g transform={`translate(${r.x0} ${r.y0})`}>
                  {strips[ri].cells.map((c, i) => (
                    <rect key={c.key} x={c.x} y={0} width={c.w} height={project.labelHeight} fill="transparent" className="lcell"
                      stroke={mode === 'label' && c.overflow ? '#F70001' : 'none'} strokeWidth={0.6} strokeDasharray="1.4 1"
                      onPointerDown={e => { e.stopPropagation(); const it = row.items[i]; startDrag({ kind: 'move', id: it.id }, e, () => setUi({ sel: it.id, insert: null })); }} />
                  ))}
                </g>
                {/* O'lcham */}
                <text x={r.x0 + cw + 4} y={r.cy + CH / 2 - 1} fontFamily="APMono" fontSize={3.4} fill={over ? '#F70001' : '#6b7280'}>{Math.round(used * 10) / 10}</text>
                <text x={r.x0 + cw + 4} y={r.cy + CH / 2 + 4} fontFamily="APMono" fontSize={3} fill="#9aa1a9">/{g.cap} mm</text>
                <text x={FR / 2 + 0.2} y={r.cy + CH / 2 + 1.6} textAnchor="middle" fontFamily="APMono" fontSize={4} fill="#9aa1a9">{ri + 1}</text>
                {/* Sudrash nishoni */}
                {drag.active && drag.target?.row === ri && (() => {
                  const ix = r.x0 + xOf(ri, drag.target.index);
                  return (
                    <g pointerEvents="none">
                      <rect x={r.x0 - 2} y={r.cy} width={cw} height={CH} rx={2.2} fill="#F70001" opacity={0.08} />
                      <line x1={ix} y1={r.y0 - 2} x2={ix} y2={r.cy + CH + 2} stroke="#F70001" strokeWidth={1.1} />
                      <circle cx={ix} cy={r.y0 - 2} r={1.6} fill="#F70001" />
                      <circle cx={ix} cy={r.cy + CH + 2} r={1.6} fill="#F70001" />
                    </g>
                  );
                })()}
              </g>
            );
          })}

          {/* Tanlangan qurilma */}
          {(() => {
            for (let ri = 0; ri < project.rows.length; ri++) {
              const i = project.rows[ri].items.findIndex(it => it.id === sel);
              if (i < 0) continue;
              const r = g.rows[ri];
              const sx = r.x0 + xOf(ri, i), w = itemWidth(project.rows[ri].items[i]);
              const hh = r.cy + CH - r.y0 + 2;
              return (
                <g pointerEvents="none">
                  <rect x={sx - 1} y={r.y0 - 1} width={w + 2} height={hh} rx={2} fill="none" stroke="#F70001" strokeOpacity={0.18} strokeWidth={4} />
                  <rect x={sx - 1} y={r.y0 - 1} width={w + 2} height={hh} rx={2} fill="none" stroke="#F70001" strokeWidth={1.1} />
                </g>
              );
            }
            return null;
          })()}
        </svg>
      </div>
      {drag.active && drag.payload && <DragGhost payload={drag.payload} x={drag.x} y={drag.y} zoom={zoom} />}
    </div>
  );
}

function DragGhost({ payload, x, y, zoom }: { payload: NonNullable<ReturnType<typeof useDrag.getState>['payload']>; x: number; y: number; zoom: number }) {
  const project = useApp(s => s.project);
  let d: Device | undefined;
  if (payload.kind === 'new') d = getDevice(payload.deviceId);
  else {
    for (const r of project.rows) { const it = r.items.find(i => i.id === payload.id); if (it) d = getDevice(it.deviceId); }
  }
  if (!d) return null;
  const w = widthOf(d).mm;
  const src = d.image.isFront ? asset(d.image.front) : undefined;
  return (
    <div className="ghost" style={{ left: x, top: y }}>
      {src ? <img src={src} alt="" style={{ width: w * zoom, height: w * zoom * (d.image.ratio ?? 1) * 0.74, objectFit: 'cover' }} /> : <div className="gbox" style={{ width: w * zoom, height: 50 * zoom }} />}
      <span>{shortName(d)}</span>
    </div>
  );
}

function Defs() {
  return (
    <defs>
      <linearGradient id="gRail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e3e6ea" /><stop offset=".45" stopColor="#b4bbc3" /><stop offset="1" stopColor="#d5d9de" /></linearGradient>
      <linearGradient id="gFrame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e8e9eb" /></linearGradient>
      <linearGradient id="gCover" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fdfdfd" /><stop offset="1" stopColor="#f3f4f5" /></linearGradient>
      <linearGradient id="gLipT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".5" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
      <linearGradient id="gLipB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#000" stopOpacity=".35" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
      <linearGradient id="gGrayBody" x1="0" x2="1"><stop offset="0" stopColor="#f6f7f8" /><stop offset=".85" stopColor="#eceef0" /><stop offset="1" stopColor="#d7dadd" /></linearGradient>
      <radialGradient id="gScrew" cx=".35" cy=".32" r=".85"><stop offset="0" stopColor="#ffffff" /><stop offset=".55" stopColor="#d3d7db" /><stop offset="1" stopColor="#8b929a" /></radialGradient>
      <filter id="fBlur" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="5" /></filter>
      <filter id="fDev" x="-8%" y="-4%" width="116%" height="112%"><feDropShadow dx=".5" dy=".9" stdDeviation=".7" floodColor="#000" floodOpacity=".45" /></filter>
      <filter id="fSoft" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="1.2" stdDeviation="1.4" floodColor="#000" floodOpacity=".18" /></filter>
    </defs>
  );
}

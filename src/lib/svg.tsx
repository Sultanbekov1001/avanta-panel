// Primitivlar → SVG (ekran). PDF bilan bir xil geometriya.
import { memo } from 'react';
import { FAMILY } from './fonts';
import { ICONS, ICON_STROKE } from './icons';
import type { Prim } from './label';

const ANCHOR = { start: 'start', middle: 'middle', end: 'end' } as const;

export const Prims = memo(function Prims({ prims }: { prims: Prim[] }) {
  return (
    <>
      {prims.map((p, i) => {
        switch (p.t) {
          case 'rect':
            return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={p.r} fill={p.fill ?? 'none'} stroke={p.stroke} strokeWidth={p.stroke ? p.sw ?? 0.2 : undefined} />;
          case 'text':
            return (
              <text key={i} x={p.x} y={p.y} fontFamily={FAMILY[p.font]} fontSize={p.size} textAnchor={ANCHOR[p.anchor]} fill={p.fill} style={{ fontKerning: 'none' }}>
                {p.s}
              </text>
            );
          case 'line':
            return <line key={i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke={p.stroke} strokeWidth={p.sw} strokeDasharray={p.dash?.join(' ')} />;
          case 'poly':
            return <polyline key={i} points={p.pts.map(q => q.join(',')).join(' ')} fill="none" stroke={p.stroke} strokeWidth={p.sw} />;
          case 'icon':
            return <IconG key={i} name={p.name} x={p.x} y={p.y} size={p.size} color={p.color} />;
        }
      })}
    </>
  );
});

export function IconG({ name, x, y, size, color }: { name: string; x: number; y: number; size: number; color: string }) {
  const parts = ICONS[name];
  if (!parts) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 24})`} stroke={color} strokeWidth={ICON_STROKE} strokeLinecap="round" strokeLinejoin="round">
      {parts.map((q, j) => (
        <path key={j} d={q.d} fill={q.fill ? color : 'none'} strokeDasharray={q.dash ? '2.2 2.4' : undefined} />
      ))}
    </g>
  );
}

/** Yorliq belgisini interfeysda (24×24) ko'rsatish. */
export function LoadIcon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <IconG name={name} x={0} y={0} size={24} color="currentColor" />
    </svg>
  );
}

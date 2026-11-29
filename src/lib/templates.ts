// Namuna shablonlar. Bu — joylashuv namunasi, elektr qoidasi emas: nominal tanlanmaydi (elektrik tanlaydi).
// Shablonlarni texnik elektriklar tasdiqlagach, shu fayl ularning jadvali bilan almashtiriladi.
import type { Feed, PanelType, Project, Row } from '../types';

type T = [deviceId: string, load: string, room: string, feed?: Feed];

const HOME: T[][] = [
  [
    ['cnc-ych7-125n-2p', 'main', ''],
    ['digitop-vp-m2w', 'relay', ''],
    ['cnc-ycb7le-63y-1pn', 'sockets', '@bath'],
    ['cnc-ycb7le-63y-1pn', 'washer', '@bath'],
    ['cnc-ycb7-63n-1p', 'light', '@all'],
    ['cnc-ycb7-63n-1p', 'sockets', '@kitchen'],
    ['cnc-ycb7-63n-1p', 'oven', '@kitchen'],
    ['cnc-ycb7-63n-1p', 'sockets', '@living'],
    ['cnc-ycb7-63n-1p', 'ac', '@living'],
  ],
  [
    ['cnc-ycb7-63n-1p', 'sockets', '@bedroom'],
    ['cnc-ycb7-63n-1p', 'ac', '@bedroom'],
    ['cnc-ycb7-63n-1p', 'sockets', '@kids'],
    ['cnc-ycb7-63n-1p', 'boiler', '@bath'],
    ['cnc-ycb7-63n-1p', 'reserve', ''],
  ],
];

const STAB: T[][] = [
  [
    ['cnc-ych7-125n-2p', 'main', '', 'direct'],
    ['cnc-bypass-ycb6-hs-2p', 'bypass', '', 'direct'],
    ['cnc-ycb7-63n-1p', 'light', '@all', 'stab'],
    ['cnc-ycb7-63n-1p', 'sockets', '@kitchen', 'stab'],
    ['cnc-ycb7-63n-1p', 'fridge', '@kitchen', 'stab'],
    ['cnc-ycb7-63n-1p', 'sockets', '@living', 'stab'],
    ['cnc-ycb7-63n-1p', 'tech', '@living', 'stab'],
    ['cnc-ycb7-63n-1p', 'sockets', '@bedroom', 'stab'],
  ],
  [
    ['cnc-ycb7-63n-1p', 'oven', '@kitchen', 'direct'],
    ['cnc-ycb7-63n-1p', 'ac', '@living', 'direct'],
    ['cnc-ycb7-63n-1p', 'ac', '@bedroom', 'direct'],
    ['cnc-ycb7-63n-1p', 'boiler', '@bath', 'direct'],
    ['cnc-ycb7-63n-1p', 'reserve', '', 'direct'],
  ],
];

export const uid = (): string => Math.random().toString(36).slice(2, 10);

export function makeProject(type: PanelType, opts: { blank?: boolean; name: string; stabilizer?: Project['stabilizer'] }): Project {
  const src = opts.blank ? [[], []] : type === 'stab' ? STAB : HOME;
  const rows: Row[] = src.map(r => ({
    id: uid(),
    items: r.map(([deviceId, load, room, feed]) => ({
      id: uid(), deviceId, variantId: '', code: '', load, text: '', room, icon: null, color: null,
      ...(type === 'stab' ? { feed: feed ?? 'direct' } : {}),
    })),
  }));
  return {
    v: 1,
    name: opts.name,
    type,
    modulesPerRow: 18,
    labelHeight: 20,
    showNominal: true,
    showIcon: true,
    labelLang: 'uz',
    stabilizer: opts.stabilizer ?? null,
    rows,
  };
}

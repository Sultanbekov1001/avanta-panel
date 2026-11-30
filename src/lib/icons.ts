// Belgilar — o'zimizniki, 24×24 to'r, chiziq 1.75. Ekran (SVG) va PDF bir xil yo'l ma'lumotidan chizadi.

/** Yorliq belgilari (yuklama turlari). Faqat <path>, <circle>, <rect>, <ellipse>. */
const RAW: Record<string, string> = {
  power: '<path d="M12 3.5v7.5"/><path d="M7.4 6.6a7 7 0 1 0 9.2 0"/>',
  phase: '<path d="M4 8h14l-3.2-3.2"/><path d="M20 16H6l3.2 3.2"/>',
  bypass: '<path d="M3 15h5l3-6h10"/><path d="M3 15h18"/><path d="M18 6l3 3-3 3"/>',
  shield: '<path d="M12 3l7 2.8v5.4c0 4.4-2.9 7.9-7 9.8-4.1-1.9-7-5.4-7-9.8V5.8z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  socket: '<circle cx="12" cy="12" r="8.5"/><circle cx="8.8" cy="12" r="1.35" fill="1"/><circle cx="15.2" cy="12" r="1.35" fill="1"/>',
  bulb: '<path d="M9.2 17.6h5.6M10 20.6h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1 1.3 1 2.2v.6h5.2V16c0-.9.3-1.6 1-2.2A6 6 0 0 0 12 3z"/>',
  stove: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><circle cx="8.6" cy="8.6" r="2.2"/><circle cx="15.4" cy="8.6" r="2.2"/><circle cx="8.6" cy="15.4" r="2.2"/><circle cx="15.4" cy="15.4" r="2.2"/>',
  oven: '<rect x="3.5" y="3" width="17" height="18" rx="2"/><path d="M3.5 8h17"/><rect x="7" y="11" width="10" height="6.5" rx="1"/><path d="M7 5.5h.01M10 5.5h.01"/>',
  washer: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 7.5h16M7 5.3h.01"/><circle cx="12" cy="14" r="4.3"/>',
  dish: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 7.5h16M7 5.3h.01"/><path d="M8.5 11v7M12 11v7M15.5 11v7"/>',
  fridge: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M6 9.5h12M9 5.2v2M9 12.2v3"/>',
  ac: '<rect x="3" y="4.5" width="18" height="8" rx="2"/><path d="M6.5 9.5h11"/><path d="M8 15.5c-.8 1.2-.8 2.3 0 3.5M12 15.5c-.8 1.2-.8 2.3 0 3.5M16 15.5c-.8 1.2-.8 2.3 0 3.5"/>',
  boiler: '<rect x="6.5" y="2.5" width="11" height="16" rx="5.5"/><path d="M10 18.5v3M14 18.5v3"/><path d="M12 7.5c1.6 1.9 2.2 2.9 2.2 4a2.2 2.2 0 0 1-4.4 0c0-1.1.6-2.1 2.2-4z"/>',
  floor: '<path d="M3.5 7c2-1.6 3.6 1.6 5.6 0s3.6 1.6 5.6 0 3.6 1.6 5.8 0M3.5 11.5c2-1.6 3.6 1.6 5.6 0s3.6 1.6 5.6 0 3.6 1.6 5.8 0"/><path d="M3 17.5h18M3 20.5h18"/>',
  pump: '<path d="M12 3c3.6 4.4 5.6 7.4 5.6 10.4a5.6 5.6 0 0 1-11.2 0C6.4 10.4 8.4 7.4 12 3z"/>',
  gate: '<path d="M4 21V6M20 21V6M4 9h16M4 16h16M9.3 9v7M14.7 9v7"/>',
  tv: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8.5 20h7M12 16v4"/>',
  gauge: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.5 15a4.5 4.5 0 0 1 9 0"/><path d="M12 15l2.6-3"/>',
  bolt: '<path d="M13.5 2.5L5.5 13h6l-1 8.5 8-10.5h-6z"/>',
  reserve: '<circle cx="12" cy="12" r="8.5" dash="1"/><path d="M12 8.5v7M8.5 12h7"/>',
  car: '<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3.5 16h17v3h-17z"/><circle cx="7.5" cy="13" r="1"/><circle cx="16.5" cy="13" r="1"/>',
  pc: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M2 20h20"/>',
  kettle: '<path d="M6 9h10l1 11H5z"/><path d="M16 11h2a2 2 0 0 1 0 4h-1.6"/><path d="M8.5 9V7h5v2"/><path d="M6 11.5L3.5 9"/>',
  iron: '<path d="M3 17h17l-1.4-6a3 3 0 0 0-2.9-2.3H9"/><path d="M3 17a6 6 0 0 1 6-6h10.2"/><path d="M9 8.7l.8-2.7h5"/>',
  hairdryer: '<circle cx="9" cy="9" r="5"/><circle cx="9" cy="9" r="1.6"/><path d="M14 7h6v4h-6"/><path d="M8 14l1.4 7h3l-1-7.3"/>',
  microwave: '<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="5.5" y="8" width="10" height="8" rx="1"/><path d="M18.5 9h.01M18.5 12h.01M18.5 15h.01"/>',
  coffee: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8.5 3c-.6 1 .6 2 0 3M11.5 3c-.6 1 .6 2 0 3"/><path d="M4 21h14"/>',
  heater: '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 6v12M12 6v12M16 6v12"/><path d="M6.5 18v2M17.5 18v2"/>',
  vacuum: '<circle cx="16.5" cy="16.5" r="3.5"/><path d="M13.5 15V4.5a1.5 1.5 0 0 1 1.5-1.5h1"/><path d="M3 20h10"/><path d="M5 20l1.5-3h5.5"/>',
};

export interface IconPart { d: string; fill: boolean; dash: boolean }

const num = (s: string, k: string): number => {
  const m = new RegExp(`\\b${k}="([-\\d.]+)"`).exec(s);
  return m ? parseFloat(m[1]) : 0;
};
const f = (n: number) => String(Math.round(n * 1000) / 1000);

function circle(cx: number, cy: number, rx: number, ry = rx): string {
  return `M${f(cx - rx)} ${f(cy)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0z`;
}
function rect(x: number, y: number, w: number, h: number, r: number): string {
  if (!r) return `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}z`;
  return `M${f(x + r)} ${f(y)}h${f(w - 2 * r)}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(r)}v${f(h - 2 * r)}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(r)}` +
    `h${f(-(w - 2 * r))}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(-r)}v${f(-(h - 2 * r))}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(-r)}z`;
}

function parse(markup: string): IconPart[] {
  const parts: IconPart[] = [];
  for (const m of markup.matchAll(/<(path|circle|rect|ellipse)\b([^>]*)\/>/g)) {
    const [, tag, a] = m;
    const fill = /\bfill="1"/.test(a), dash = /\bdash="1"/.test(a);
    let d = '';
    if (tag === 'path') d = /\bd="([^"]+)"/.exec(a)?.[1] ?? '';
    else if (tag === 'circle') d = circle(num(a, 'cx'), num(a, 'cy'), num(a, 'r'));
    else if (tag === 'ellipse') d = circle(num(a, 'cx'), num(a, 'cy'), num(a, 'rx'), num(a, 'ry'));
    else d = rect(num(a, 'x'), num(a, 'y'), num(a, 'width'), num(a, 'height'), num(a, 'rx'));
    if (d) parts.push({ d, fill, dash });
  }
  return parts;
}

export const ICONS: Record<string, IconPart[]> = Object.fromEntries(Object.entries(RAW).map(([k, v]) => [k, parse(v)]));
export const ICON_KEYS = Object.keys(ICONS);
export const ICON_STROKE = 1.75;

/* ---------- Interfeys belgilari (faqat ekran) ---------- */
export const UI_ICONS: Record<string, string> = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
  grip: '<circle cx="9" cy="6" r="1" fill="currentColor"/><circle cx="15" cy="6" r="1" fill="currentColor"/><circle cx="9" cy="12" r="1" fill="currentColor"/><circle cx="15" cy="12" r="1" fill="currentColor"/><circle cx="9" cy="18" r="1" fill="currentColor"/><circle cx="15" cy="18" r="1" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  warn: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  ext: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  pdf: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/><path d="M9 14h6M9 17h4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  left: '<path d="M15 6l-6 6 6 6"/>',
  right: '<path d="M9 6l6 6-6 6"/>',
  wand: '<path d="M4 20L15 9"/><path d="M14 4v3M12.5 5.5h3M19 8v3M17.5 9.5h3M18 15v2M17 16h2"/>',
  hash: '<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  stab: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 9.5c1.4-1.6 2.6-1.6 4 0s2.6 1.6 4 0"/><path d="M8 15.5h8"/>',
  avr: '<path d="M4 6h6M4 18h6M10 6l5 6M10 18l5-6M15 12h5"/>',
  krm: '<path d="M8 4v16M16 4v16M3 12h5M16 12h5"/>',
  ruler: '<rect x="2" y="7" width="20" height="10" rx="1.5"/><path d="M6 7v4M10 7v3M14 7v4M18 7v3"/>',
  fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  rows: '<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/>',
};

/** Yuklama → belgi va guruh rangi (PAL indeksi). Bezak uchun, elektr qoidasi emas. */
export const LOADS: Record<string, { icon: string; color: number }> = {
  main: { icon: 'power', color: 0 },
  input: { icon: 'power', color: 0 },
  bypass: { icon: 'bypass', color: 0 },
  relay: { icon: 'gauge', color: 0 },
  phase: { icon: 'phase', color: 0 },
  rcd: { icon: 'shield', color: 0 },
  sockets: { icon: 'socket', color: 6 },
  light: { icon: 'bulb', color: 3 },
  stove: { icon: 'stove', color: 2 },
  oven: { icon: 'oven', color: 2 },
  washer: { icon: 'washer', color: 5 },
  dishwasher: { icon: 'dish', color: 5 },
  fridge: { icon: 'fridge', color: 5 },
  ac: { icon: 'ac', color: 5 },
  boiler: { icon: 'boiler', color: 7 },
  floor: { icon: 'floor', color: 2 },
  pump: { icon: 'pump', color: 5 },
  gate: { icon: 'gate', color: 4 },
  tech: { icon: 'pc', color: 6 },
  reserve: { icon: 'reserve', color: 0 },
};
export const LOAD_KEYS = Object.keys(LOADS);
export const ROOM_KEYS = ['kitchen', 'living', 'bedroom', 'kids', 'bath', 'wc', 'hall', 'balcony', 'yard', 'garage', 'all'];

/** Guruh ranglari: tasma rangi (h) va undagi yozuv rangi (i). */
export const PAL = [
  { h: '#5d6774', i: '#ffffff' }, { h: '#E2231A', i: '#ffffff' }, { h: '#F28C28', i: '#1b1b1b' }, { h: '#F5C518', i: '#1b1b1b' },
  { h: '#2E9E55', i: '#ffffff' }, { h: '#14929A', i: '#ffffff' }, { h: '#2F6FDB', i: '#ffffff' }, { h: '#7E57C2', i: '#ffffff' },
];

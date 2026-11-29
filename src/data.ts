import raw from '../data/devices.json';
import type { Category, Device, Item, Variant } from './types';

export const DEVICES: Device[] = (raw as unknown as { devices: Device[] }).devices;
const BY_ID = new Map(DEVICES.map(d => [d.id, d]));

export const getDevice = (id: string): Device | undefined => BY_ID.get(id);
/** Variant topilmasa yoki tanlanmagan bo'lsa — undefined. */
export const getVariant = (d: Device | undefined, id: string): Variant | undefined =>
  d && id ? d.variants.find(v => v.id === id) : undefined;

/* ---------- Rasmlar: src/assets/devices dan (bitta faylli yig'ishda ichiga joylanadi) ---------- */
const IMGS = import.meta.glob('./assets/devices/*/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
/** data/devices.json dagi yo'l ('devices/front/x.webp') → brauzer URL. */
export const asset = (p?: string): string | undefined => (p ? IMGS['./assets/' + p] : undefined);

/** Modul (DIN) bo'yicha nominal qadam, mm — qator sig'imi uchun. Qurilma eni har doim o'z manbasidan. */
export const MODULE_MM = 18;

/** Qurilmaning shchitdagi eni, mm. Manbasi yo'q bo'lsa — qutblar × 18 (tekshirilmagan). */
export function widthOf(d: Device): { mm: number; verified: boolean } {
  if (d.width.mm) return { mm: d.width.mm, verified: d.width.verified };
  const p = parseInt(d.poles, 10) || d.width.modules || 1;
  return { mm: p * MODULE_MM, verified: false };
}

export const itemWidth = (it: Item): number => {
  const d = getDevice(it.deviceId);
  return d ? widthOf(d).mm : MODULE_MM;
};

export const CATEGORIES: { key: Category; kinds: Device['kind'][] }[] = [
  { key: 'mcb', kinds: ['mcb'] },
  { key: 'rcbo', kinds: ['rcbo'] },
  { key: 'rccb', kinds: ['rccb'] },
  { key: 'switch', kinds: ['switch', 'bypass'] },
  { key: 'relay', kinds: ['voltage', 'phase', 'impulse', 'contactor'] },
];

export const BRANDS = ['CNC Electric', 'DigiTOP'] as const;
export const DIN_DEVICES = DEVICES.filter(d => d.placement === 'din');
export const STABILIZERS = DEVICES.filter(d => d.kind === 'stabilizer');

/** Qisqa nom kartochka uchun: "YCB7-63N 1P". */
export const shortName = (d: Device): string => [d.series, d.poles].filter(Boolean).join(' ');

/** Saytdagi qidiruv sahifasi (avantagroup.uz/catalog?search=…). Aniq mahsulot ssilkasi admin paneldan keyin. */
export const siteSearch = (q: string): string => `https://avantagroup.uz/catalog?search=${encodeURIComponent(q)}`;
export const SITE = 'https://avantagroup.uz';

/** Eni manbasi → tarjima kaliti (data/devices.json dagi matn ma'lumot uchun, interfeysda tarjimasi). */
export function sourceKey(src: string): string {
  if (src.startsWith('CNC katalogi')) return 'src.cnc';
  if (src.startsWith('DigiTOP')) return 'src.digitop';
  if (src.startsWith('Kartochka va katalog')) return 'src.none';
  if (src.startsWith('Shchitdan')) return 'src.external';
  return src;
}

/** mm ni o'zbek/rus yozuvida: 17.8 → "17,8". */
export const fmtMm = (n: number): string => String(Math.round(n * 10) / 10).replace('.', ',');

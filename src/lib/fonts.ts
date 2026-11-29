// Yorliq shriftlari. Bir xil TTF fayl: ekranda (@font-face) o'lchash uchun ham, PDF'ga joylash uchun ham.
// Shuning uchun ekrandagi va chopdagi matn kengligi bir xil hisoblanadi.
import fontkit from '@pdf-lib/fontkit';
import labelUrl from '../assets/fonts/FiraSansCondensed-SemiBold.ttf?url';
import labelMUrl from '../assets/fonts/FiraSansCondensed-Medium.ttf?url';
import monoUrl from '../assets/fonts/GeistMono-SemiBold.ttf?url';

export type FontKey = 'label' | 'labelM' | 'mono';

/** CSS dagi oila nomlari (styles.css @font-face bilan bir xil). */
export const FAMILY: Record<FontKey, string> = { label: 'APLabel', labelM: 'APLabelM', mono: 'APMono' };

const URLS: Record<FontKey, string> = { label: labelUrl, labelM: labelMUrl, mono: monoUrl };

type FkFont = ReturnType<typeof fontkit.create>;
let BYTES: Record<FontKey, Uint8Array> | null = null;
let FK: Record<FontKey, FkFont> | null = null;
const cache = new Map<string, number>();

export async function loadFonts(): Promise<void> {
  if (FK) return;
  const keys = Object.keys(URLS) as FontKey[];
  const bufs = await Promise.all(keys.map(async k => {
    const u = URLS[k];
    if (u.startsWith('data:')) { // bitta faylli nusxa: fetch o'rniga to'g'ridan dekodlash
      const bin = atob(u.slice(u.indexOf(',') + 1));
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    const r = await fetch(u);
    if (!r.ok) throw new Error(`font ${k}: ${r.status}`);
    return new Uint8Array(await r.arrayBuffer());
  }));
  BYTES = Object.fromEntries(keys.map((k, i) => [k, bufs[i]])) as Record<FontKey, Uint8Array>;
  FK = Object.fromEntries(keys.map((k, i) => [k, fontkit.create(bufs[i])])) as Record<FontKey, FkFont>;
  // Ekrandagi shrift ham tayyor bo'lsin (SVG matni o'lchov bilan bir xil chiqishi uchun)
  if (document.fonts) await Promise.all(keys.map(k => document.fonts.load(`16px ${FAMILY[k]}`).catch(() => undefined)));
}

export const fontBytes = (k: FontKey): Uint8Array => {
  if (!BYTES) throw new Error('fonts not loaded');
  return BYTES[k];
};

/** Matn kengligi, mm (size — shrift o'lchami, mm). */
export function measure(font: FontKey, text: string, size: number): number {
  if (!text) return 0;
  const key = font + '|' + text;
  let w = cache.get(key);
  if (w === undefined) {
    if (!FK) throw new Error('fonts not loaded');
    const f = FK[font];
    // PDF ko'rinishi glif enlarini (kerningsiz) ishlatadi — o'lchov ham shunday; ekranda font-kerning: none.
    w = f.layout(text).glyphs.reduce((a, g) => a + g.advanceWidth, 0) / f.unitsPerEm;
    cache.set(key, w);
  }
  return w * size;
}

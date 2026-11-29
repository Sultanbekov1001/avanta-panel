import uz from './uz.json';
import ru from './ru.json';
import type { Lang } from '../types';

const DICT: Record<Lang, Record<string, string>> = { uz, ru };

export type Params = Record<string, string | number>;

/** Tarjima: kalit topilmasa — o'zbekchasi, u ham bo'lmasa — kalitning o'zi (xato ko'rinib turadi). */
export function tr(lang: Lang, key: string, p?: Params): string {
  let s = DICT[lang][key] ?? DICT.uz[key] ?? key;
  if (p) s = s.replace(/\{(\w+)\}/g, (_, k: string) => String(p[k] ?? ''));
  return s;
}

/** Yuklama yoki xona kaliti ('@kitchen') bo'lsa — tarjimasi, aks holda matnning o'zi. */
export function roomText(lang: Lang, room: string): string {
  return room.startsWith('@') ? tr(lang, 'room.' + room.slice(1)) : room;
}
export function loadText(lang: Lang, load: string): string {
  return load ? tr(lang, 'load.' + load) : '';
}

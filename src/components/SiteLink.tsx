import { deviceLink, deviceSearch, variantLink } from '../data';
import { useT } from '../state/useT';
import type { Device } from '../types';
import { Icon } from './ui';

/** Saytdagi mahsulot: aniq sahifa (artikul mos) → qidiruv (seriya bor) → «saytda hali yo'q». Narx ko'rsatilmaydi. */
export function SiteLink({ d, variantId = '', exact = false, s = 12 }: { d: Device; variantId?: string; exact?: boolean; s?: number }) {
  const t = useT();
  const url = exact && variantId ? variantLink(variantId) : deviceLink(d, variantId);
  if (url) return <a className="lnk" href={url} target="_blank" rel="noreferrer">{t('site.price')} <Icon n="ext" s={s} /></a>;
  const q = deviceSearch(d);
  if (q) return <a className="lnk" href={q} target="_blank" rel="noreferrer">{t('site.search')} <Icon n="ext" s={s} /></a>;
  return <span className="nolnk">{t('site.missing')}</span>;
}

/** Katalog kartochkasi uchun qisqa matn. */
export function siteState(d: Device, variantId = ''): 'price' | 'search' | 'missing' {
  return deviceLink(d, variantId) ? 'price' : deviceSearch(d) ? 'search' : 'missing';
}

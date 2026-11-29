// Loyiha qurilmasi → yorliq katagi (yorliq tilida).
import { getDevice, getVariant, itemWidth } from '../data';
import { loadText, roomText } from '../i18n';
import type { Item, Project } from '../types';
import { LOADS } from './icons';
import { layoutStrip, type Cell, type StripLayout } from './label';

export const iconOf = (it: Item): string | null => (it.icon === null ? LOADS[it.load]?.icon ?? null : it.icon || null);
export const colorOf = (it: Item): number => it.color ?? LOADS[it.load]?.color ?? 0;

export function cellOf(it: Item, p: Project): Cell {
  const d = getDevice(it.deviceId);
  const v = getVariant(d, it.variantId);
  return {
    key: it.id,
    w: itemWidth(it),
    code: it.code,
    nom: v?.label ?? '',
    text: it.text.trim() || loadText(p.labelLang, it.load),
    room: roomText(p.labelLang, it.room.trim()),
    icon: iconOf(it),
    color: colorOf(it),
    stab: p.type === 'stab' && it.feed === 'stab',
  };
}

export const stripOpts = (p: Project) => ({ H: p.labelHeight, showNominal: p.showNominal, showIcon: p.showIcon });

export function rowStrip(p: Project, ri: number): StripLayout {
  return layoutStrip(p.rows[ri].items.map(it => cellOf(it, p)), stripOpts(p));
}

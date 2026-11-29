import { useCallback } from 'react';
import { tr, type Params } from '../i18n';
import { useApp } from './store';

/** Interfeys tilidagi tarjima funksiyasi. */
export function useT() {
  const lang = useApp(s => s.lang);
  return useCallback((k: string, p?: Params) => tr(lang, k, p), [lang]);
}

import { useEffect } from 'react';
import { Canvas } from './components/Canvas';
import { Catalog } from './components/Catalog';
import { BottomBar, LabelTools, ToastView, TopBar } from './components/Chrome';
import { Inspector } from './components/Inspector';
import { Calc } from './components/Calc';
import { Result } from './components/Result';
import { Start } from './components/Start';
import { tr } from './i18n';
import { find, useApp } from './state/store';

function useKeys() {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const s = useApp.getState();
      if (s.start) return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); if (e.shiftKey) s.redo(); else s.undo(); return; }
      if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); s.redo(); return; }
      if (s.mode === 'result' || s.mode === 'calc') return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && s.sel) { e.preventDefault(); s.removeItem(s.sel); return; }
      if (e.key === 'Escape') { s.setUi({ sel: null, insert: null }); return; }
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && s.sel) {
        e.preventDefault();
        const dir = e.key === 'ArrowLeft' ? -1 : 1;
        if (e.altKey) { s.shiftItem(s.sel, dir); return; }
        const all = s.project.rows.flatMap(r => r.items);
        const i = all.findIndex(it => it.id === s.sel);
        const nx = all[i + dir];
        if (nx) s.setUi({ sel: nx.id });
        return;
      }
      if ((e.ctrlKey || e.metaKey) && k === 'd' && s.sel && find(s.project, s.sel)) { e.preventDefault(); s.duplicate(s.sel); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
}

export function App() {
  const mode = useApp(s => s.mode);
  const start = useApp(s => s.start);
  const lang = useApp(s => s.lang);
  useKeys();
  useEffect(() => { document.documentElement.lang = lang; document.title = tr(lang, 'app'); }, [lang]);
  return (
    <div className="app">
      <TopBar />
      {mode === 'calc' ? <Calc /> : mode === 'result' ? <Result /> : (
        <main className="mid">
          {mode === 'label' ? <LabelTools /> : <Catalog />}
          <Canvas />
          <Inspector />
        </main>
      )}
      <BottomBar />
      {start && <Start />}
      <ToastView />
    </div>
  );
}

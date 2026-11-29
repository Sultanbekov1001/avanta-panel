import { createRoot } from 'react-dom/client';
import { App } from './App';
import { tr } from './i18n';
import { loadFonts } from './lib/fonts';
import { useApp } from './state/store';
import './styles.css';

const root = createRoot(document.getElementById('root')!);

loadFonts()
  .then(() => root.render(<App />))
  .catch(e => {
    root.render(<div className="fatal">{tr(useApp.getState().lang, 'fatal.fonts', { e: String(e?.message ?? e) })}</div>);
  });

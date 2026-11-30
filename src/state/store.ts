import { create } from 'zustand';
import { getDevice, itemWidth, MODULE_MM } from '../data';
import type { Params } from '../i18n';
import { uid, makeProject } from '../lib/templates';
import { FIT_DEVICE, inStab, planLines } from '../lib/power';
import type { Appliance, Category, Item, Kind, Lang, Mode, PanelType, Paper, Project } from '../types';

const KEY = 'avanta-panel:v1';

/** Qurilma turiga qarab avto-markirovka matni (yuklama kaliti). Bezak, elektr qoidasi emas. */
const KIND_LOAD: Partial<Record<Kind, string>> = { switch: 'main', voltage: 'relay', phase: 'phase', rccb: 'rcd', bypass: 'bypass', changeover: 'bypass' };

export interface Toast { id: number; key: string; params?: Params; undo?: boolean }

interface Ui {
  lang: Lang;
  mode: Mode;
  sel: string | null;
  insert: { row: number; index: number } | null;
  zoom: number | null; // null — moslash
  paper: Paper;
  cat: Category;
  brand: string;
  q: string;
  start: boolean;
  startClosable: boolean;
  storageOk: boolean;
  toast: Toast | null;
}

interface State extends Ui {
  project: Project;
  past: Project[];
  future: Project[];
  lastVariant: Record<string, string>;
  _tag: string;
  _time: number;

  setUi: (p: Partial<Ui>) => void;
  commit: (fn: (p: Project) => void, tag?: string) => void;
  undo: () => void;
  redo: () => void;
  newProject: (type: PanelType, o?: { blank?: boolean; stabilizer?: Project['stabilizer']; name?: string }) => void;
  addDevice: (deviceId: string, at?: { row: number; index: number }) => void;
  moveItem: (id: string, row: number, index: number) => void;
  removeItem: (id: string) => void;
  duplicate: (id: string) => void;
  shiftItem: (id: string, dir: -1 | 1) => void;
  updateItem: (id: string, patch: Partial<Item>, tag?: string) => void;
  setVariant: (id: string, variantId: string) => void;
  addRow: () => void;
  removeLastRow: () => void;
  autoLabel: () => void;
  renumber: () => void;
  showToast: (key: string, params?: Params, undo?: boolean) => void;
  addAppliance: (key: string) => void;
  updateAppliance: (id: string, patch: Partial<Appliance>, tag?: string) => void;
  removeAppliance: (id: string) => void;
  fitPanelToCalc: () => number;
  chooseStabilizer: (deviceId: string, variantId: string) => boolean;
}

export const find = (p: Project, id: string | null) => {
  if (!id) return null;
  for (let ri = 0; ri < p.rows.length; ri++) {
    const ii = p.rows[ri].items.findIndex(it => it.id === id);
    if (ii >= 0) return { ri, ii, item: p.rows[ri].items[ii] };
  }
  return null;
};

export const rowUsed = (p: Project, ri: number): number => Math.round(p.rows[ri].items.reduce((a, it) => a + itemWidth(it), 0) * 10) / 10;
export const rowCap = (p: Project): number => p.modulesPerRow * MODULE_MM;

function nextCode(p: Project, prefix: string): string {
  let max = 0;
  const re = new RegExp(`^${prefix}(\\d+)$`);
  for (const r of p.rows) for (const it of r.items) { const m = re.exec(it.code); if (m) max = Math.max(max, +m[1]); }
  return prefix + (max + 1);
}

function renumberIn(p: Project): void {
  const n: Record<string, number> = {};
  for (const r of p.rows) for (const it of r.items) {
    const d = getDevice(it.deviceId);
    const pre = d?.prefix || 'X';
    n[pre] = (n[pre] ?? 0) + 1;
    it.code = pre + n[pre];
  }
}

function load(): { project: Project; lastVariant: Record<string, string>; lang?: Lang } | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (d?.project?.v !== 1 || !Array.isArray(d.project.rows)) return null;
    return d;
  } catch { return null; }
}

const saved = load();
const initialLang: Lang = saved?.lang ?? (navigator.language?.startsWith('ru') ? 'ru' : 'uz');
let tid = 0;

export const useApp = create<State>((set, get) => ({
  lang: initialLang,
  mode: 'build',
  sel: null,
  insert: null,
  zoom: null,
  paper: 'a4l',
  cat: 'mcb',
  brand: 'CNC Electric',
  q: '',
  start: !saved,
  startClosable: false,
  storageOk: true,
  toast: null,
  project: saved?.project ?? makeProject('home', { name: '' }),
  past: [],
  future: [],
  lastVariant: saved?.lastVariant ?? {},
  _tag: '',
  _time: 0,

  setUi: p => set(p),

  commit: (fn, tag) => {
    const s = get();
    const next = structuredClone(s.project);
    fn(next);
    const now = Date.now();
    const merge = !!tag && tag === s._tag && now - s._time < 1200;
    set({
      project: next,
      past: merge ? s.past : [...s.past, s.project].slice(-150),
      future: [],
      _tag: tag ?? '',
      _time: now,
    });
  },

  undo: () => {
    const s = get();
    if (!s.past.length) return;
    const prev = s.past[s.past.length - 1];
    set({ project: prev, past: s.past.slice(0, -1), future: [s.project, ...s.future], _tag: '', sel: find(prev, s.sel) ? s.sel : null });
  },
  redo: () => {
    const s = get();
    if (!s.future.length) return;
    const nx = s.future[0];
    set({ project: nx, past: [...s.past, s.project], future: s.future.slice(1), _tag: '', sel: find(nx, s.sel) ? s.sel : null });
  },

  newProject: (type, o = {}) => {
    const p = makeProject(type, { blank: o.blank, name: o.name ?? '', stabilizer: o.stabilizer });
    p.labelLang = get().lang;
    renumberIn(p);
    set({ project: p, past: [], future: [], sel: null, insert: null, mode: 'build', start: false, startClosable: false, zoom: null, _tag: '' });
  },

  addDevice: (deviceId, at) => {
    const d = getDevice(deviceId);
    if (!d || d.placement !== 'din') return;
    const s = get();
    const p = s.project;
    let target = at ?? s.insert;
    if (!target) {
      const f = find(p, s.sel);
      if (f) target = { row: f.ri, index: f.ii + 1 };
    }
    if (!target) {
      const w = itemWidth({ deviceId } as Item);
      const ri = p.rows.findIndex((_, i) => rowUsed(p, i) + w <= rowCap(p) + 0.01);
      const row = ri >= 0 ? ri : Math.max(0, p.rows.length - 1);
      target = { row, index: p.rows[row]?.items.length ?? 0 };
    }
    const item: Item = {
      id: uid(), deviceId, variantId: s.lastVariant[deviceId] ?? (d.variants.length === 1 ? d.variants[0].id : ''),
      code: nextCode(p, d.prefix || 'X'), load: KIND_LOAD[d.kind] ?? '', text: '', room: '', icon: null, color: null,
      ...(p.type === 'stab' ? { feed: 'stab' as const } : {}),
    };
    const t = target;
    get().commit(np => {
      if (!np.rows.length) np.rows.push({ id: uid(), items: [] });
      const r = np.rows[Math.min(t.row, np.rows.length - 1)];
      r.items.splice(Math.min(t.index, r.items.length), 0, item);
    });
    set({ sel: item.id, insert: null });
    get().showToast('toast.added', { x: item.code });
  },

  moveItem: (id, row, index) => {
    get().commit(p => {
      const f = find(p, id);
      if (!f) return;
      const [it] = p.rows[f.ri].items.splice(f.ii, 1);
      let idx = index;
      if (f.ri === row && f.ii < index) idx -= 1;
      const r = p.rows[Math.min(row, p.rows.length - 1)];
      r.items.splice(Math.max(0, Math.min(idx, r.items.length)), 0, it);
    });
    set({ sel: id });
  },

  removeItem: id => {
    const f = find(get().project, id);
    if (!f) return;
    get().commit(p => { p.rows[f.ri].items.splice(f.ii, 1); });
    set({ sel: null });
    get().showToast('toast.deleted', { x: f.item.code }, true);
  },

  duplicate: id => {
    const p0 = get().project;
    const f = find(p0, id);
    if (!f) return;
    const d = getDevice(f.item.deviceId);
    const copy: Item = { ...structuredClone(f.item), id: uid(), code: nextCode(p0, d?.prefix || 'X') };
    get().commit(p => { p.rows[f.ri].items.splice(f.ii + 1, 0, copy); });
    set({ sel: copy.id });
  },

  shiftItem: (id, dir) => {
    const p0 = get().project;
    const f = find(p0, id);
    if (!f) return;
    const len = p0.rows[f.ri].items.length;
    if (dir < 0 && f.ii === 0) {
      if (f.ri === 0) return;
      get().moveItem(id, f.ri - 1, p0.rows[f.ri - 1].items.length);
    } else if (dir > 0 && f.ii === len - 1) {
      if (f.ri === p0.rows.length - 1) return;
      get().moveItem(id, f.ri + 1, 0);
    } else get().moveItem(id, f.ri, f.ii + (dir > 0 ? 2 : -1));
  },

  updateItem: (id, patch, tag) => {
    get().commit(p => {
      const f = find(p, id);
      if (f) Object.assign(p.rows[f.ri].items[f.ii], patch);
    }, tag ? tag + ':' + id : undefined);
  },

  setVariant: (id, variantId) => {
    const f = find(get().project, id);
    if (!f) return;
    get().updateItem(id, { variantId });
    set({ lastVariant: { ...get().lastVariant, [f.item.deviceId]: variantId } });
  },

  addRow: () => get().commit(p => { p.rows.push({ id: uid(), items: [] }); }),
  removeLastRow: () => {
    const p = get().project;
    if (p.rows.length <= 1 || p.rows[p.rows.length - 1].items.length) return;
    get().commit(np => { np.rows.pop(); });
  },

  autoLabel: () => get().commit(p => {
    for (const r of p.rows) for (const it of r.items) {
      if (it.text.trim() || it.load) continue;
      const d = getDevice(it.deviceId);
      const l = d ? KIND_LOAD[d.kind] : undefined;
      if (l) it.load = l;
    }
  }),

  renumber: () => get().commit(renumberIn),

  addAppliance: key => get().commit(p => {
    const list = (p.appliances ??= []);
    const same = key !== 'other' ? list.find(a => a.key === key && a.kw === null && !a.itemId && !a.room) : undefined;
    if (same) same.qty += 1;
    else list.push({ id: uid(), key, name: '', qty: 1, kw: null, room: '', itemId: null });
  }),
  updateAppliance: (id, patch, tag) => get().commit(p => {
    const a = p.appliances?.find(x => x.id === id);
    if (a) Object.assign(a, patch);
  }, tag ? tag + ':' + id : undefined),
  removeAppliance: id => get().commit(p => { p.appliances = (p.appliances ?? []).filter(a => a.id !== id); }),

  fitPanelToCalc: () => {
    const plan = planLines(get().project);
    if (!plan.length) return 0;
    // Kirish va boshqaruv qurilmalari saqlanadi; liniya avtomatlari (avtomat, difavtomat) hisob bo'yicha qayta qo'yiladi
    const KEEP = new Set<Kind>(['switch', 'voltage', 'phase', 'rccb', 'changeover', 'bypass', 'contactor', 'impulse', 'timer', 'monitor']);
    get().commit(np => {
      const kept = np.rows.flatMap(r => r.items).filter(it => { const d = getDevice(it.deviceId); return !!d && KEEP.has(d.kind); });
      const link = new Map<string, string>();
      // Stabilizatorli shchitda: guruh texnikasidan birortasi stabilizator hisobida bo'lsa — liniya stabilizatordan
      const offStab = new Set((np.appliances ?? []).filter(a => a.stab === false).map(a => a.id));
      const lines: Item[] = plan.map(g => {
        const id = uid();
        g.appIds.forEach(a => link.set(a, id));
        const feed = g.appIds.every(a => offStab.has(a)) ? 'direct' as const : 'stab' as const;
        return {
          id, deviceId: FIT_DEVICE, variantId: '', code: '', load: g.load, text: g.load ? '' : g.name,
          room: g.room, icon: null, color: null, ...(np.type === 'stab' ? { feed } : {}),
        };
      });
      for (const a of np.appliances ?? []) a.itemId = link.get(a.id) ?? null;
      const cap = rowCap(np);
      const rows: Item[][] = [[]];
      let used = 0;
      for (const it of [...kept, ...lines]) {
        const w = itemWidth(it);
        if (used + w > cap + 0.01 && rows[rows.length - 1].length) { rows.push([]); used = 0; }
        rows[rows.length - 1].push(it);
        used += w;
      }
      // qatorlar soni kamaymaydi: bo'sh qolgan qatorlar zaxira bo'lib turadi
      while (rows.length < np.rows.length) rows.push([]);
      np.rows = rows.map(items => ({ id: uid(), items }));
      renumberIn(np);
    });
    set({ sel: null, insert: null });
    return plan.length;
  },

  // Stabilizator tavsiyasidan tanlash. Uy shchiti bo'lsa — stabilizatorli shchitga o'tadi: kirish qurilmalari
  // stabilizatorsiz, texnikasi stabilizator hisobidagi liniyalar stabilizatordan (namuna, elektrik o'zgartiradi).
  chooseStabilizer: (deviceId, variantId) => {
    const p0 = get().project;
    const converted = p0.type !== 'stab';
    const items0 = new Map(p0.rows.flatMap(r => r.items).map(it => [it.id, it]));
    const viaStab = new Map<string, boolean>();
    for (const a of p0.appliances ?? []) if (a.itemId) viaStab.set(a.itemId, (viaStab.get(a.itemId) ?? false) || inStab(p0, a, items0));
    const INPUT = new Set<Kind>(['switch', 'voltage', 'phase', 'changeover', 'bypass']);
    get().commit(np => {
      np.stabilizer = { deviceId, variantId };
      if (!converted) return;
      np.type = 'stab';
      for (const r of np.rows) for (const it of r.items) {
        const d = getDevice(it.deviceId);
        it.feed = d && INPUT.has(d.kind) ? 'direct' : viaStab.get(it.id) ?? true ? 'stab' : 'direct';
      }
    });
    return converted;
  },

  showToast: (key, params, undo) => {
    const id = ++tid;
    set({ toast: { id, key, params, undo } });
    setTimeout(() => { if (get().toast?.id === id) set({ toast: null }); }, undo ? 5000 : 2200);
  },
}));

/* ---------- Avtosaqlash (brauzer xotirasi) ---------- */
let timer: ReturnType<typeof setTimeout> | undefined;
useApp.subscribe((s, prev) => {
  if (s.project === prev.project && s.lastVariant === prev.lastVariant && s.lang === prev.lang) return;
  if (s.start) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ project: s.project, lastVariant: s.lastVariant, lang: s.lang }));
      if (!useApp.getState().storageOk) useApp.setState({ storageOk: true });
    } catch {
      useApp.setState({ storageOk: false });
    }
  }, 400);
});

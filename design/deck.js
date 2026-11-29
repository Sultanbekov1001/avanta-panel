'use strict';
/* Shchit konstruktori — dizayn konsepti (taqdimot).
   Mahsulot nomlari, narxlari va rasmlari avantagroup.uz saytidan (28.11.2026) olingan.
   Modul eni va qurilma o'lchamlari katalog bilan tekshirilmagan — chizmalar namunaviy. */

const U = 18, DH = 82;
let _id = 0; const nid = () => 'k' + (++_id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
const r2 = n => Math.round(n * 100) / 100;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const SRC = 'avantagroup.uz, 28.11.2026';

/* ---------------- Ma'lumot (avantagroup.uz dan) ---------------- */
const PRODUCTS = {
  // wmm — eni, mm: CNC kataloglaridan (Drive: tavsiflar/*.xlsx, "Ширина, мм"). DigiTOP — kartochkadagi modul soni × 18 mm (taxminiy).
  ycb7_1p: { brand:'CNC Electric', series:'YCB7-63N', title:'YCB7-63N 1P', full:'Avtomatik o‘chirgich YCB7-63N 1P', kind:'mcb', poles:1, mod:1, wmm:17.8, wsrc:'katalog', front:'img/front/ycb7_1p.png', ratio:4.2156, img:'img/card/ycb7_1p.png', ka:'6 kA',
    variants:[['C1',16000],['C4',16000],['C6',16000],['C10',12600],['C16',12600],['C20',12600],['C25',12600],['C32',13900],['C40',13900],['C50',16400],['C63',16400],['B2',16800],['B6',16800],['B10',14400],['B16',14400],['B25',14400]] },
  ycb7_2p: { brand:'CNC Electric', series:'YCB7-63N', title:'YCB7-63N 2P', full:'Avtomatik o‘chirgich YCB7-63N 2P', kind:'mcb', poles:2, mod:2, wmm:35.6, wsrc:'katalog', front:'img/front/ycb7_2p.png', ratio:2.1333, img:'img/card/ycb7_2p.png', ka:'6 kA',
    variants:[['C2',33600],['C4',33600],['C6',33600],['C10',25700],['C16',25700],['C25',25700],['C32',29400],['C40',28800],['C50',33600],['C63',33600]] },
  ycb7_3p: { brand:'CNC Electric', series:'YCB7-63N', title:'YCB7-63N 3P', full:'Avtomatik o‘chirgich YCB7-63N 3P', kind:'mcb', poles:3, mod:3, wmm:53.4, wsrc:'katalog', front:'img/front/ycb7_3p.png', ratio:1.4309, img:'img/card/ycb7_3p.png', ka:'6 kA',
    variants:[['C2',51600],['C3',51600],['C4',51600],['C6',51600],['C10',41600],['C16',41600],['C20',41600],['C25',41600],['C32',41600],['C40',44200],['C50',54400],['C63',51600]] },
  ycb7_4p: { brand:'CNC Electric', series:'YCB7-63N', title:'YCB7-63N 4P', full:'Avtomatik o‘chirgich YCB7-63N 4P', kind:'mcb', poles:4, mod:4, wmm:71.2, wsrc:'katalog', front:'img/front/ycb7_4p.png', ratio:1.0732, img:'img/card/ycb7_4p.png', ka:'6 kA',
    variants:[['C4',72000],['C10',60000],['C16',60000],['C25',60000],['C32',60000],['C40',60000],['C50',72000],['C63',72000]] },
  ycb7le: { brand:'CNC Electric', series:'YCB7LE-63Y', title:'YCB7LE-63Y 1P+N', full:'Difavtomat YCB7LE-63Y 1P+N', kind:'rcbo', poles:1, mod:2, wmm:35.4, wsrc:'katalog', front:'img/front/ycb7le.png', ratio:2.0465, img:'img/card/ycb7le.png', variants:[['C10',66000]] },
  ych7_2p: { brand:'CNC Electric', series:'YCH7-125N', title:'YCH7-125N 2P', full:'Yuklama uzgich YCH7-125N 2P', kind:'switch', poles:2, mod:2, wmm:36, wsrc:'katalog', front:'img/front/ych7_2p.png', ratio:2.0676, img:'img/card/ych7_2p.png', variants:[['32A',null]] },
  ycb9_1p: { brand:'CNC Electric', series:'YCB9-80M', title:'YCB9-80M 1P', full:'Avtomatik o‘chirgich YCB9-80M 1P', kind:'mcb', poles:1, mod:1, wmm:17.8, wsrc:'katalog', img:'img/ycb9.png', ka:'10 kA',
    variants:[['1A',38400],['2A',38400],['4A',38400],['6A',30000],['10A',30000],['16A',30000],['25A',30000],['32A',38400],['40A',38400],['50A',38400],['63A',38400],['80A',38400]] },
  ps63:   { brand:'DigiTOP', series:'PS-63A', title:'PS-63A M6W', full:'Faza almashtirgich DigiTOP PS-63A M6W', kind:'ps', poles:3, mod:6, wmm:108, wsrc:'modul', front:'img/front/ps63.png', ratio:0.8153, img:'img/card/ps63.png', variants:[['63A',1020000]] },
  vp63m2w:{ brand:'DigiTOP', series:'VP-63A', title:'VP-63A M2W', full:'Kuchlanish relesi DigiTOP VP-63A M2W', kind:'relay', poles:1, mod:2, wmm:36, wsrc:'modul', front:'img/front/vp63m2w.png', ratio:2.3912, img:'img/card/vp63m2w.png', variants:[['63A',null]] },
  vp63m3r:{ brand:'DigiTOP', series:'VP-63A', title:'VP-63A M3R', full:'Kuchlanish relesi DigiTOP VP-63A M3R', kind:'relay', poles:1, mod:3, wmm:54, wsrc:'modul', front:'img/front/vp63m3r.png', ratio:1.641, img:'img/card/vp63m3r.png', variants:[['63A',null]] }
};
const mmf = n => String(n).replace('.', ',');
const minPrice = k => { const ps = PRODUCTS[k].variants.map(v => v[1]).filter(v => v != null); return ps.length ? Math.min(...ps) : null; };
const priceOf = (k, v) => { const p = PRODUCTS[k]; const f = p.variants.find(x => x[0] === v); return f ? f[1] : minPrice(k); };

const PAL = [
  { h:'#5d6774', i:'#fff' }, { h:'#E2231A', i:'#fff' }, { h:'#F28C28', i:'#1b1b1b' }, { h:'#F5C518', i:'#1b1b1b' },
  { h:'#2E9E55', i:'#fff' }, { h:'#14929A', i:'#fff' }, { h:'#2F6FDB', i:'#fff' }, { h:'#7E57C2', i:'#fff' }
];
const ICONS = {
  power:'<path d="M12 3.5v7.5"/><path d="M7.4 6.6a7 7 0 1 0 9.2 0"/>',
  phase:'<path d="M4 8h14l-3.2-3.2"/><path d="M20 16H6l3.2 3.2"/>',
  shield:'<path d="M12 3l7 2.8v5.4c0 4.4-2.9 7.9-7 9.8-4.1-1.9-7-5.4-7-9.8V5.8z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  socket:'<circle cx="12" cy="12" r="8.5"/><circle cx="8.8" cy="12" r="1.35" fill="currentColor" stroke="none"/><circle cx="15.2" cy="12" r="1.35" fill="currentColor" stroke="none"/>',
  bulb:'<path d="M9.2 17.6h5.6M10 20.6h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1 1.3 1 2.2v.6h5.2V16c0-.9.3-1.6 1-2.2A6 6 0 0 0 12 3z"/>',
  stove:'<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><circle cx="8.6" cy="8.6" r="2.2"/><circle cx="15.4" cy="8.6" r="2.2"/><circle cx="8.6" cy="15.4" r="2.2"/><circle cx="15.4" cy="15.4" r="2.2"/>',
  oven:'<rect x="3.5" y="3" width="17" height="18" rx="2"/><path d="M3.5 8h17"/><rect x="7" y="11" width="10" height="6.5" rx="1"/><path d="M7 5.5h.01M10 5.5h.01"/>',
  washer:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 7.5h16M7 5.3h.01"/><circle cx="12" cy="14" r="4.3"/>',
  fridge:'<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M6 9.5h12M9 5.2v2M9 12.2v3"/>',
  ac:'<rect x="3" y="4.5" width="18" height="8" rx="2"/><path d="M6.5 9.5h11"/><path d="M8 15.5c-.8 1.2-.8 2.3 0 3.5M12 15.5c-.8 1.2-.8 2.3 0 3.5M16 15.5c-.8 1.2-.8 2.3 0 3.5"/>',
  boiler:'<rect x="6.5" y="2.5" width="11" height="16" rx="5.5"/><path d="M10 18.5v3M14 18.5v3"/><path d="M12 7.5c1.6 1.9 2.2 2.9 2.2 4a2.2 2.2 0 0 1-4.4 0c0-1.1.6-2.1 2.2-4z"/>',
  floor:'<path d="M3.5 7c2-1.6 3.6 1.6 5.6 0s3.6 1.6 5.6 0 3.6 1.6 5.8 0M3.5 11.5c2-1.6 3.6 1.6 5.6 0s3.6 1.6 5.6 0 3.6 1.6 5.8 0"/><path d="M3 17.5h18M3 20.5h18"/>',
  pump:'<path d="M12 3c3.6 4.4 5.6 7.4 5.6 10.4a5.6 5.6 0 0 1-11.2 0C6.4 10.4 8.4 7.4 12 3z"/>',
  gate:'<path d="M4 21V6M20 21V6M4 9h16M4 16h16M9.3 9v7M14.7 9v7"/>',
  tv:'<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8.5 20h7M12 16v4"/>',
  gauge:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.5 15a4.5 4.5 0 0 1 9 0"/><path d="M12 15l2.6-3"/>',
  bolt:'<path d="M13.5 2.5L5.5 13h6l-1 8.5 8-10.5h-6z"/>',
  reserve:'<circle cx="12" cy="12" r="8.5" stroke-dasharray="2.2 2.4"/><path d="M12 8.5v7M8.5 12h7"/>',
  car:'<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3.5 16h17v3h-17z"/><circle cx="7.5" cy="13" r="1"/><circle cx="16.5" cy="13" r="1"/>',
  pc:'<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M2 20h20"/>'
};
const ic = (name, sz = 20, sw = 1.8) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || UI[name] || ''}</svg>`;
const UI = {
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  grip:'<circle cx="9" cy="6" r="1" fill="currentColor"/><circle cx="15" cy="6" r="1" fill="currentColor"/><circle cx="9" cy="12" r="1" fill="currentColor"/><circle cx="15" cy="12" r="1" fill="currentColor"/><circle cx="9" cy="18" r="1" fill="currentColor"/><circle cx="15" cy="18" r="1" fill="currentColor"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  warn:'<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5h.01"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  ext:'<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  cart:'<path d="M3 4h2.5l2.2 11h10.6l2-8H6.6"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
  pdf:'<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/><path d="M9 14h6M9 17h4"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  left:'<path d="M15 6l-6 6 6 6"/>', right:'<path d="M9 6l6 6-6 6"/>',
  qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7h-4M14 18v3"/>',
  wand:'<path d="M4 20L15 9"/><path d="M14 4v3M12.5 5.5h3M19 8v3M17.5 9.5h3M18 15v2M17 16h2"/>',
  layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  store:'<path d="M4 10v10h16V10"/><path d="M3 10l2-6h14l2 6"/><path d="M9 20v-6h6v6"/>',
  bolt2:'<path d="M13.5 2.5L5.5 13h6l-1 8.5 8-10.5h-6z"/>',
  home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  print:'<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  ruler:'<rect x="2" y="7" width="20" height="10" rx="1.5"/><path d="M6 7v4M10 7v3M14 7v4M18 7v3"/>',
  db:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  drive:'<path d="M8 3h8l6 11-4 7H6l-4-7z"/><path d="M8 3l6 11H2M16 3l-6 11M14 14l4 7"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z"/>',
  filter:'<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
  dots:'<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>',
  sparkle:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
  phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>'
};
const ar = (cls = '') => `<span class="ar ${cls}">${ic('arrow', 18, 2.2)}</span>`;

/* ---------------- Matn o'lchash ---------------- */
const mctx = document.createElement('canvas').getContext('2d');
const wcache = new Map();
function tw(str, size, wt = 600, cond = true) {
  const k = `${wt}|${cond}|${str}`; let w = wcache.get(k);
  if (w === undefined) { mctx.font = `${wt} 100px Archivo`; try { mctx.fontStretch = cond ? 'condensed' : 'normal'; } catch (e) {} w = mctx.measureText(str).width; wcache.set(k, w); }
  return w / 100 * size;
}
function mw(str, size) { const k = 'm|' + str; let w = wcache.get(k); if (w === undefined) { mctx.font = '600 100px "Geist Mono"'; try { mctx.fontStretch = 'normal'; } catch (e) {} w = mctx.measureText(str).width; wcache.set(k, w); } return w / 100 * size; }
function wrapWords(words, maxW, s, hard) {
  const lines = []; let cur = '';
  for (const w of words) {
    if (tw(w, s) > maxW) { if (!hard) return null; if (cur) { lines.push(cur); cur = ''; } let part = ''; for (const ch of w) { if (part && tw(part + ch, s) > maxW) { lines.push(part); part = ch; } else part += ch; } cur = part; continue; }
    const cand = cur ? cur + ' ' + w : w;
    if (tw(cand, s) <= maxW) cur = cand; else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur); return lines;
}
function fitText(str, maxW, maxH, maxS = 3.5) {
  const words = str.trim().split(/\s+/);
  for (let s = maxS; s >= 1.9 - 1e-9; s = Math.round((s - .1) * 10) / 10) {
    const lh = s * 1.08, maxLines = Math.min(3, Math.max(1, Math.floor((maxH + s * .08) / lh)));
    const lines = wrapWords(words, maxW, s, false);
    if (lines && lines.length <= maxLines) return { lines, size: s };
  }
  return { lines: wrapWords(words, maxW, 1.9, true).slice(0, 3), size: 1.9 };
}

/* ---------------- Yorliq tasmasi ---------------- */
const INK = '#16191d', CUT = '#b3b9c0';
const F_L = 'Archivo', F_M = 'Geist Mono';
function bandNom(it) { return it.kind === 'ps' ? '' : (it.v || ''); }
function cellSVG(it, x, w, H, o) {
  const band = clamp(H * .22, 3.6, 5.2), roomH = clamp(H * .17, 3, 3.8);
  let s = `<rect x="${r2(x)}" y="0" width="${r2(w)}" height="${H}" fill="#fff"/>`;
  if (it.blank) return s;
  const col = PAL[it.color] || PAL[0];
  s += `<rect x="${r2(x)}" y="0" width="${r2(w)}" height="${r2(band)}" fill="${col.h}"/>`;
  const fs = Math.min(2.5, band * .56), pad = .7, nom = o.nom === false ? '' : bandNom(it);
  const both = !nom || mw(it.code, fs) + mw(nom, fs) + 1 <= w - 2 * pad;
  s += `<text x="${r2(x + pad)}" y="${r2(band / 2 + fs * .36)}" font-family="${F_M}" font-weight="600" font-size="${fs}" fill="${col.i}">${esc(it.code)}</text>`;
  if (nom && both) s += `<text x="${r2(x + w - pad)}" y="${r2(band / 2 + fs * .36)}" text-anchor="end" font-family="${F_M}" font-weight="600" font-size="${fs}" fill="${col.i}">${esc(nom)}</text>`;
  const top = band + .6, bottom = H - roomH - .2; let y = top;
  if (it.icon && bottom - top >= 8) {
    const sz = Math.min(6.4, (bottom - top) * .46, w - 3);
    s += `<g transform="translate(${r2(x + w / 2 - sz / 2)} ${r2(y + .3)}) scale(${(sz / 24).toFixed(4)})" fill="none" stroke="${INK}" color="${INK}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${ICONS[it.icon]}</g>`;
    y += sz + .8;
  }
  if (it.text) {
    const f = fitText(it.text, w - 1.4, bottom - y, o.maxS || 3.4), lh = f.size * 1.08, blk = f.lines.length * lh;
    const y0 = y + Math.max(0, (bottom - y - blk) / 2) + f.size * .84;
    f.lines.forEach((ln, i) => { s += `<text x="${r2(x + w / 2)}" y="${r2(y0 + i * lh)}" text-anchor="middle" font-family="${F_L}" font-stretch="condensed" font-weight="650" font-size="${f.size}" fill="${INK}">${esc(ln)}</text>`; });
  }
  return s;
}
function bracketSVG(gx, gw, H, text) {
  const roomH = clamp(H * .17, 3, 3.8); let fs = Math.min(2.3, roomH * .64); const y = H - roomH / 2, maxTw = gw - 2.4;
  let w = tw(text, fs, 500); while (w > maxTw && fs > 1.5) { fs = Math.round((fs - .1) * 10) / 10; w = tw(text, fs, 500); }
  const cx = gx + gw / 2;
  let s = `<text x="${r2(cx)}" y="${r2(y + fs * .36)}" text-anchor="middle" font-family="${F_L}" font-stretch="condensed" font-weight="500" font-size="${fs}" fill="${INK}">${esc(text)}</text>`;
  const a = gx + 1, b = cx - w / 2 - .8, c = cx + w / 2 + .8, d = gx + gw - 1;
  if (b - a > 1.2) s += `<path d="M${r2(a)} ${r2(y - 1.1)}V${r2(y)}H${r2(b)}M${r2(c)} ${r2(y)}H${r2(d)}V${r2(y - 1.1)}" fill="none" stroke="${INK}" stroke-width=".22"/>`;
  return s;
}
function strip(items, H, o = {}) {
  const xs = []; let x = 0; items.forEach(it => { xs.push(x); x += it.w; });
  const W = x; if (!W) return '';
  let s = '';
  items.forEach((it, i) => { s += cellSVG(it, xs[i], it.w, H, o); });
  for (let i = 0; i < items.length;) {
    const rt = items[i].room; let j = i;
    while (rt && j + 1 < items.length && items[j + 1].room === rt) j++;
    if (rt) s += bracketSVG(xs[i], xs[j] + items[j].w - xs[i], H, rt);
    i = j + 1;
  }
  const roomH = clamp(H * .17, 3, 3.8);
  items.forEach((it, i) => { if (!i) return; const same = it.room && it.room === items[i - 1].room; s += `<line x1="${r2(xs[i])}" y1="0" x2="${r2(xs[i])}" y2="${r2(same ? H - roomH : H)}" stroke="${CUT}" stroke-width=".2"/>`; });
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width=".25"/>`;
  return s;
}

/* ---------------- Qurilmalar (old ko'rinish, vektor) ---------------- */
function screw(cx, cy, r = 3.2, brass) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${brass ? 'gBrass' : 'gScrew'})" stroke="#8d949b" stroke-width=".25"/>` +
    (brass ? `<circle cx="${cx}" cy="${cy}" r="${r * .45}" fill="#5c4630"/>` : `<path d="M${r2(cx - r * .55)} ${cy}h${r2(r * 1.1)}M${cx} ${r2(cy - r * .55)}v${r2(r * 1.1)}" stroke="#6f767e" stroke-width=".55" stroke-linecap="round"/>`);
}
function cncBadge(x, y, w = 13.2) {
  return `<rect x="${x}" y="${y}" width="${w}" height="4.6" rx="2.3" fill="#E31B23"/><text x="${r2(x + w / 2)}" y="${r2(y + 3.55)}" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="3.6" letter-spacing=".25" fill="#fff">CNC</text>`;
}
function microText(x, y, n = 3, w = 7) { let s = ''; for (let i = 0; i < n; i++) s += `<rect x="${x}" y="${r2(y + i * 1.7)}" width="${w - (i % 2) * 1.5}" height=".55" rx=".25" fill="#c3c7cc"/>`; return s; }
function mcbFront(it) {
  const P = PRODUCTS[it.prod], n = P.poles, w = n * U; let s = '';
  s += `<rect x=".3" y="0" width="${w - .6}" height="${DH}" rx="1.4" fill="url(#gBody)" stroke="#c4c9ce" stroke-width=".35"/>`;
  for (let p = 0; p < n; p++) {
    const x0 = p * U;
    s += `<rect x="${x0 + 1.5}" y="1.2" width="${U - 3}" height="13.8" rx="1" fill="url(#gTerm)" stroke="#dcdfe3" stroke-width=".3"/>` + screw(x0 + 9, 8.2);
    s += `<rect x="${x0 + 1.5}" y="${DH - 15}" width="${U - 3}" height="13.8" rx="1" fill="url(#gTerm)" stroke="#dcdfe3" stroke-width=".3"/>` + screw(x0 + 9, DH - 8);
  }
  s += `<rect x=".9" y="16" width="${w - 1.8}" height="51" rx="1.1" fill="url(#gFace)" stroke="#dfe2e6" stroke-width=".3"/>`;
  for (let p = 1; p < n; p++) s += `<line x1="${p * U}" y1="16.3" x2="${p * U}" y2="66.7" stroke="#e1e4e8" stroke-width=".35"/>`;
  s += cncBadge(2.4, 19.2);
  for (let p = 1; p < n; p++) s += `<rect x="${p * U + 3}" y="21" width="12" height=".9" rx=".45" fill="#E31B23"/>`;
  s += `<text x="2.6" y="27.4" font-family="Geist" font-weight="500" font-size="2.15" fill="#4d5258">${esc(P.series)}</text>`;
  s += `<text x="2.5" y="31.6" font-family="Archivo" font-weight="800" font-size="3.7" fill="#1e2125">${esc(it.v || '')}</text>`;
  s += `<rect x="2.8" y="33.6" width="3.6" height="1.5" rx=".4" fill="#25b04a"/>` + microText(2.8, 37, 3, 7.2);
  for (let p = 0; p < n; p++) {
    const x0 = p * U;
    s += `<rect x="${x0 + 3.1}" y="45.5" width="11.8" height="20.5" rx="1" fill="url(#gRed)"/>`;
    s += `<rect x="${x0 + 2.4}" y="57.2" width="13.2" height="9.2" rx="1.3" fill="url(#gCap)"/><rect x="${x0 + 3.2}" y="57.8" width="11.6" height="1.1" rx=".5" fill="#fff" opacity=".28"/>`;
  }
  if (n > 1) s += `<rect x="3.1" y="49" width="${w - 6.2}" height="2.6" rx=".6" fill="#B9121A"/>`;
  return s;
}
function rcboFront(it) {
  const w = 2 * U; let s = '';
  s += `<rect x=".3" y="0" width="${w - .6}" height="${DH}" rx="1.4" fill="url(#gBody)" stroke="#c4c9ce" stroke-width=".35"/>`;
  for (let p = 0; p < 2; p++) {
    const x0 = p * U;
    s += `<rect x="${x0 + 1.5}" y="1.2" width="${U - 3}" height="13.8" rx="1" fill="url(#gTerm)" stroke="#dcdfe3" stroke-width=".3"/>` + screw(x0 + 9, 8.2);
    s += `<rect x="${x0 + 1.5}" y="${DH - 15}" width="${U - 3}" height="13.8" rx="1" fill="url(#gTerm)" stroke="#dcdfe3" stroke-width=".3"/>` + screw(x0 + 9, DH - 8);
  }
  s += `<rect x=".9" y="16" width="${w - 1.8}" height="51" rx="1.1" fill="url(#gFace)" stroke="#dfe2e6" stroke-width=".3"/>`;
  s += cncBadge(2.4, 19.2);
  s += `<text x="2.6" y="27.4" font-family="Geist" font-weight="500" font-size="2.05" fill="#4d5258">YCB7LE-63Y</text>`;
  s += `<text x="2.5" y="31.6" font-family="Archivo" font-weight="800" font-size="3.7" fill="#1e2125">${esc(it.v || '')}</text>`;
  s += `<rect x="2.8" y="33.6" width="3.6" height="1.5" rx=".4" fill="#25b04a"/>` + microText(2.8, 37, 3, 7.2);
  s += `<rect x="${U + 2}" y="19.4" width="13" height="16" rx=".8" fill="none" stroke="#c9cdd2" stroke-width=".35"/><path d="M${U + 4} 23h4l2 3h3M${U + 4} 31h9M${U + 8.5} 23v8" fill="none" stroke="#9aa0a7" stroke-width=".35"/>`;
  s += `<rect x="${U + 4.5}" y="40" width="8" height="5.4" rx="1" fill="#F39A1E"/><text x="${U + 8.5}" y="44" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="3" fill="#fff">T</text>`;
  s += `<text x="${U + 14.5}" y="62.5" text-anchor="end" font-family="Archivo" font-weight="800" font-size="3.2" fill="#55595e">N</text>`;
  s += `<rect x="3.1" y="45.5" width="11.8" height="20.5" rx="1" fill="url(#gRed)"/><rect x="2.4" y="57.2" width="13.2" height="9.2" rx="1.3" fill="url(#gCap)"/><rect x="3.2" y="57.8" width="11.6" height="1.1" rx=".5" fill="#fff" opacity=".28"/>`;
  return s;
}
function psFront(it) {
  const w = 4 * U; let s = '';
  s += `<rect x=".3" y="0" width="${w - .6}" height="${DH}" rx="1.6" fill="url(#gGrayBody)" stroke="#bfc4c9" stroke-width=".35"/>`;
  s += `<rect x="1.5" y="1.2" width="${w - 3}" height="13.8" rx="1" fill="url(#gTerm)" stroke="#d7dade" stroke-width=".3"/>`;
  ['L1','L2','L3','N'].forEach((l, i) => { const cx = 9 + i * U; s += screw(cx, 7.4, 3, true) + `<text x="${cx}" y="13.6" text-anchor="middle" font-family="Geist" font-weight="600" font-size="1.9" fill="#55595e">${l}</text>`; });
  s += `<rect x="1.5" y="${DH - 15}" width="${w - 3}" height="13.8" rx="1" fill="url(#gTerm)" stroke="#d7dade" stroke-width=".3"/>`;
  [0,1,2,3].forEach(i => { s += screw(9 + i * U, DH - 7.6, 3, true); });
  s += `<rect x="1" y="16" width="${w - 2}" height="51" rx="1.2" fill="#f7f8f9" stroke="#dcdfe3" stroke-width=".3"/>`;
  s += `<text x="3" y="21.6" font-family="Times New Roman, serif" font-weight="700" font-size="3.3" fill="#1d1f22">DigiTOP</text><text x="${w - 3}" y="21.6" text-anchor="end" font-family="Geist" font-weight="600" font-size="2.6" fill="#33373b">PS-63A</text>`;
  for (let i = 0; i < 3; i++) {
    const x = 3 + i * 19.2;
    s += `<rect x="${x}" y="24" width="17.6" height="11.5" rx="1" fill="#0f1011"/><text x="${x + 8.8}" y="32.6" text-anchor="middle" font-family="Geist Mono" font-weight="600" font-size="7" fill="#ff3b30" letter-spacing="-.2">230</text>`;
    s += `<text x="${x + 8.8}" y="39" text-anchor="middle" font-family="Geist" font-weight="600" font-size="2" fill="#55595e">L${i + 1}</text>`;
  }
  [26, 31, 36, 41].forEach(y => { s += `<rect x="${w - 7.6}" y="${y + 18}" width="4.6" height="3.2" rx="1" fill="#6b7076"/>`; });
  s += `<rect x="4" y="44" width="2.6" height="1.3" fill="#e0262c"/><rect x="23.2" y="44" width="2.6" height="1.3" fill="#2b2f33"/><rect x="42.4" y="44" width="2.6" height="1.3" fill="#2b2f33"/>`;
  s += microText(4, 50, 3, 22) + microText(30, 50, 3, 18);
  return s;
}
function devH(it) { const P = PRODUCTS[it.prod]; return P.front ? it.w * P.ratio : DH; }
function front(it) {
  const P = PRODUCTS[it.prod];
  if (P.front) return `<image href="${P.front}" x="0" y="0" width="${it.w}" height="${r2(it.w * P.ratio)}" preserveAspectRatio="none"/>`;
  return it.kind === 'rcbo' ? rcboFront(it) : it.kind === 'ps' ? psFront(it) : mcbFront(it);
}

/* ---------------- Namuna loyiha: hovli uy, 3 faza ---------------- */
function D(prod, v, code, text, room, icon, color) { const P = PRODUCTS[prod]; return { prod, v, code, text, room, icon, color, mod: P.mod, w: P.wmm, kind: P.kind, price: priceOf(prod, v) }; }
const ROWS = [
  { items: [
    D('ycb7_4p','C40','QF1','Umumiy o‘chirish','','power',0),
    D('ps63','','KV1','Faza almashtirgich','','phase',0),
    D('ycb7_1p','C16','QF2','Rozetkalar','Oshxona','socket',6),
    D('ycb7_1p','C16','QF3','Duxovka','Oshxona','oven',2),
    D('ycb7_1p','C10','QF4','Yoritish','Butun uy','bulb',3),
    D('ycb7_1p','C16','QF5','Rozetkalar','Mehmonxona','socket',6),
    D('ycb7_1p','C16','QF6','Konditsioner','Mehmonxona','ac',5),
    D('ycb7_1p','C16','QF7','Rozetkalar','Yotoqxona','socket',6),
    D('ycb7_1p','C16','QF8','Konditsioner','Yotoqxona','ac',5),
    D('ycb7_1p','C20','QF9','Kir yuvish mashinasi','Hammom','washer',5)
  ]},
  { items: [
    D('ycb7le','C10','QFD1','Rozetkalar','Hammom','socket',6),
    D('ycb7le','C10','QFD2','Suv isitgich','Hammom','boiler',7),
    D('ycb7_3p','C25','QF10','Nasos','Hovli','pump',5),
    D('ycb7_1p','C10','QF11','Yoritish','Hovli','bulb',3),
    D('ycb7_1p','C16','QF12','Darvoza','Hovli','gate',4),
    D('ycb7_2p','C16','QF13','Issiq pol','Mehmonxona','floor',2)
  ]}
];
const ALL = ROWS.flatMap(r => r.items);
const TOTAL = ALL.reduce((a, it) => a + it.price, 0);
const used = r => Math.round(r.items.reduce((a, it) => a + it.w, 0) * 10) / 10;

/* ---------------- Shchit qutisi ---------------- */
function panelSVG(rows, o = {}) {
  const mods = o.mods || 18, LH = o.LH || 20, FR = 12, SM = 9, CH = 56, TOP = 10;
  const RP = LH + 3 + CH + 13, IW = mods * U + SM * 2, W = IW + FR * 2, H = FR * 2 + TOP + rows.length * RP - 4;
  let s = '';
  if (!o.flat) s += `<rect x="3" y="6" width="${W - 6}" height="${H - 2}" rx="10" fill="#000" opacity=".22" filter="url(#fBlur)"/>`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" rx="9" fill="url(#gFrame)" stroke="#cfd2d6" stroke-width=".5"/>`;
  s += `<rect x="${FR - 3.5}" y="${FR - 3.5}" width="${IW + 7}" height="${H - 2 * FR + 7}" rx="6" fill="url(#gCover)" stroke="#dfe1e4" stroke-width=".5"/>`;
  [[FR / 2, FR / 2], [W - FR / 2, FR / 2], [FR / 2, H - FR / 2], [W - FR / 2, H - FR / 2]].forEach(([cx, cy]) => { s += screw(cx, cy, 2.1); });
  const geo = [];
  rows.forEach((row, ri) => {
    const y0 = FR + TOP + ri * RP, x0 = FR + SM, cy = y0 + LH + 3, cw = mods * U + 4, cid = nid();
    geo.push({ y0, x0, cy, CH, LH });
    s += `<rect x="${x0 - 2}" y="${cy}" width="${cw}" height="${CH}" rx="2.2" fill="#262a30"/>`;
    s += `<rect x="${x0 - 2}" y="${cy + CH / 2 - 6.5}" width="${cw}" height="13" fill="url(#gRail)"/>`;
    for (let k = 0; k < mods * 2; k++) s += `<rect x="${r2(x0 + k * 9 + 2.5)}" y="${cy + CH / 2 - 1.4}" width="4.2" height="2.8" rx="1.2" fill="#8d959e"/>`;
    s += `<clipPath id="${cid}"><rect x="${x0 - 2}" y="${cy}" width="${cw}" height="${CH}" rx="2.2"/></clipPath><g clip-path="url(#${cid})">`;
    let x = x0;
    row.items.forEach((it, i) => {
      const op = it.ghost ? ' opacity=".5"' : '';
      s += `<g transform="translate(${r2(x)},${r2(cy + CH / 2 - devH(it) / 2)})" filter="url(#fDev)"${op}>${front(it)}</g>`; x += it.w;
    });
    const u = used({ items: row.items });
    const nFree = Math.floor((mods * U - u) / U + 1e-6);
    for (let k = 0; k < nFree; k++) {
      const fx = x0 + u + k * U;
      s += `<rect x="${fx + 1}" y="${cy + 4}" width="${U - 2}" height="${CH - 8}" rx="1.6" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".45" stroke-dasharray="1.6 1.2"/>`;
      if (k === 0 && !o.noPlus) s += `<path d="M${fx + U / 2 - 3} ${cy + CH / 2}h6M${fx + U / 2} ${cy + CH / 2 - 3}v6" stroke="#fff" stroke-opacity=".55" stroke-width=".7" stroke-linecap="round"/>`;
    }
    s += `</g>`;
    if (o.dim) s += `<rect x="${x0 - 2}" y="${cy}" width="${cw}" height="${CH}" rx="2.2" fill="#f2f2f2" opacity=".55"/>`;
    (o.hl || []).filter(h => h.r === ri).forEach(h => { s += `<rect x="${r2(x0 + h.x + .6)}" y="${cy + 2}" width="${r2(h.w - 1.2)}" height="${CH - 4}" rx="2" fill="${h.c}" fill-opacity=".16" stroke="${h.c}" stroke-width="1" stroke-dasharray="${h.dash ? '2.4 1.6' : '0'}"/>`; });
    s += `<rect x="${x0 - 2}" y="${cy}" width="${cw}" height="4" fill="url(#gLipT)"/><rect x="${x0 - 2}" y="${cy + CH - 3}" width="${cw}" height="3" fill="url(#gLipB)"/>`;
    s += `<rect x="${x0 - 2}" y="${cy}" width="${cw}" height="${CH}" rx="2.2" fill="none" stroke="#c9ccd0" stroke-width=".6"/>`;
    if (o.labels !== false) s += `<g transform="translate(${x0},${y0})" filter="url(#fSoft)">${strip(row.items.filter(i => !i.ghost), LH, o)}</g>`;
    if (o.sel) {
      let sx = x0; row.items.forEach((it) => { if (it.code === o.sel) s += `<rect x="${r2(sx - 1)}" y="${y0 - 1}" width="${r2(it.w + 2)}" height="${cy + CH - y0 + 2}" rx="2" fill="none" stroke="#F70001" stroke-width="1.2"/><rect x="${r2(sx - 1)}" y="${y0 - 1}" width="${r2(it.w + 2)}" height="${cy + CH - y0 + 2}" rx="2" fill="none" stroke="#F70001" stroke-opacity=".18" stroke-width="4"/>`; sx += it.w; });
    }
  });
  return { s, W, H, geo, FR, SM, U };
}
function panelEl(rows, px, o = {}) { const p = panelSVG(rows, o); return { html: `<svg viewBox="0 0 ${p.W} ${p.H}" width="${r2(p.W * px)}" height="${r2(p.H * px)}" style="overflow:visible;display:block">${p.s}</svg>`, w: p.W * px, h: p.H * px, p }; }
function stripEl(items, H, px, o = {}) { const W = items.reduce((a, it) => a + it.w, 0); return `<svg viewBox="-.5 -.5 ${W + 1} ${H + 1}" width="${r2((W + 1) * px)}" height="${r2((H + 1) * px)}" style="display:block">${strip(items, H, o)}</svg>`; }
function deviceEl(it, px, o = {}) { const w = it.w, h = devH(it); return `<svg viewBox="-1 -1 ${w + 2} ${r2(h + 2)}" width="${r2((w + 2) * px)}" height="${r2((h + 2) * px)}" style="display:block;overflow:visible"><g filter="url(#fDev)"${o.op ? ` opacity="${o.op}"` : ''}>${front(it)}</g></svg>`; }

/* ---------------- Mockup bloklari ---------------- */
const LOGO = '<img class="logo" src="img/avanta-logo.svg" alt="Avanta">';
function topbar(mode, o = {}) {
  const m = (n, t) => `<span class="${mode === n ? 'on' : (o.done && o.done.includes(n) ? 'done' : '')}"><b>${o.done && o.done.includes(n) ? '✓' : n}</b>${t}</span>`;
  return `<div class="tb">${LOGO}<span class="sep"></span><span class="pname">Shchit konstruktori</span>
    <span class="proj"><span class="dot"></span>Hovli uy · 3 faza · <span style="color:#9a9a9a">saqlandi</span></span>
    <div class="modes">${m(1, 'Yig‘ish')}${m(2, 'Markirovka')}${m(3, 'Natija')}</div>
    <span class="ibtn">${ic('undo', 18)}</span><span class="ibtn">${ic('redo', 18)}</span>
    <span class="chip out" style="height:40px;border-radius:12px">UZ <span style="color:#bbb">/</span> RU</span>
    <span class="btn wh">${ic('link', 17)} Ulashish</span>
    <span class="btn red">PDF va ro‘yxat ${ar()}</span></div>`;
}
function browser(x, y, w, h, inner, url = 'panel.avantagroup.uz') {
  return `<div class="browser" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="bbar"><i></i><i></i><i></i><div class="url"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>${url}</div></div>${inner}</div>`;
}
function catalogPanel(o = {}) {
  const pc = (k, extra = '') => { const P = PRODUCTS[k]; const vs = P.variants.map(v => v[0]);
    const meta = P.variants.length > 1 ? `${vs[0]}…${vs.filter(v => v.startsWith('C')).slice(-1)[0] || vs[vs.length - 1]}${P.ka ? ' · ' + P.ka : ''} · ${mmf(P.wmm)} mm` : `${vs[0]} · ${mmf(P.wmm)} mm`;
    const mp = minPrice(k);
    return `<div class="pc ${extra}"><img src="${P.img}" alt=""><div><div class="t">${esc(P.title)}</div><div class="m">${esc(meta)}</div><div class="p">${mp == null ? '<small>narx saytdan</small>' : fmt(mp) + ' so‘m' + (P.variants.length > 1 ? ' <small>dan</small>' : '')}</div></div><span class="grip">${ic('grip', 18)}</span></div>`; };
  return `<div class="panel-l">
    <div class="search">${ic('search', 18)} Model yoki nom: YCB7, rele…</div>
    <div class="brands"><div class="brand on"><img src="img/logo-cnc.png" alt="CNC Electric"></div><div class="brand"><img src="img/logo-upower.png" alt="Upower"></div><div class="brand"><img src="img/logo-digitop.png" alt="DigiTOP"></div></div>
    <div class="cats"><span class="chip on">Avtomatlar</span><span class="chip">Difavtomat</span><span class="chip">Rele</span><span class="chip">Faza</span><span class="chip">Boshqa</span></div>
    <div class="sect"><span>CNC Electric · himoya</span><span style="letter-spacing:0;text-transform:none;font-weight:500">332 ta</span></div>
    <div class="pl">${pc('ycb7_1p', o.dragFirst ? 'drag' : '')}${pc('ycb7_2p')}${pc('ycb7_3p')}${pc('ycb7_4p')}${pc('ycb7le')}${o.short ? '' : pc('ych7_2p')}</div>
  </div>`;
}

/* ---------------- Slaydlar ---------------- */
let PAGE = 0; const TOTAL_PAGES = 20;
function foot(dark) { PAGE++; return `<div class="sf"><img src="img/${dark ? 'avanta-logo-white' : 'avanta-logo'}.svg" alt=""><span>Shchit konstruktori · dizayn konsepti</span><span class="pg">${String(PAGE).padStart(2, '0')} / ${TOTAL_PAGES}</span></div>`; }
function head(n, kick, title, lead) { return `<div class="sh"><div class="kick"><b>${String(PAGE).padStart(2, '0')}</b>${kick}</div><h2>${title}</h2>${lead ? `<p class="lead">${lead}</p>` : ''}</div>`; }

const SLIDES = [];

/* 1. Muqova */
SLIDES.push(() => {
  const pe = panelEl(ROWS, 2.55, { sel: null });
  const stripes = (() => { let d = ''; const cx = 980, cy = 1560; for (let k = 0; k < 9; k++) { const r = 1240 - k * 74, w = 52 - k * 2.2; d += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#F70001" stroke-width="${w}"/>`; } return `<svg class="abs" style="left:0;top:0" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><clipPath id="cvClip"><rect x="980" y="0" width="940" height="1080"/></clipPath></defs><g clip-path="url(#cvClip)">${d}</g></svg>`; })();
  return `<section class="slide dark" style="background:#0B0B0B">
    ${stripes}
    <div class="abs" style="left:1010px;top:800px;width:880px;height:150px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.55),rgba(0,0,0,0) 70%)"></div>
    <div class="abs" style="left:80px;top:72px"><img src="img/avanta-logo-white.svg" style="height:26px" alt="Avanta"></div>
    <div class="abs" style="left:80px;top:250px;width:860px">
      <div class="kick" style="color:#ff6b6b">Dizayn konsepti · avantagroup.uz uchun</div>
      <h1 style="margin-top:28px">Shchit<br>konstruktori</h1>
      <p class="lead" style="font-size:27px;max-width:760px;margin-top:34px">Elektr shchitini ekranda yig‘ing, markirovka qo‘ying va chop eting. CNC Electric, Upower va DigiTOP katalogi bilan, narx va buyurtma saytning o‘zida.</p>
      <div style="display:flex;gap:12px;margin-top:40px"><span class="tag dk" style="background:rgba(255,255,255,.1);color:#fff;height:38px;padding:0 16px;font-size:15px">1 · Yig‘ish</span><span class="tag dk" style="background:rgba(255,255,255,.1);color:#fff;height:38px;padding:0 16px;font-size:15px">2 · Markirovka</span><span class="tag dk" style="background:rgba(255,255,255,.1);color:#fff;height:38px;padding:0 16px;font-size:15px">3 · PDF va buyurtma</span></div>
    </div>
    <div class="abs" style="left:${Math.round(1440 - pe.w / 2)}px;top:${Math.round(520 - pe.h / 2)}px">${pe.html}</div>
    <div class="abs note" style="left:80px;bottom:78px;color:rgba(255,255,255,.45);max-width:820px">“Shchit konstruktori” — ishchi nom. Domen (masalan, panel.avantagroup.uz) hali tanlanmagan. Qurilma rasmlari va eni — Drive’dagi CNC/DigiTOP katalogidan, narxlar — avantagroup.uz, 28.11.2026.</div>
    ${foot(true)}</section>`;
});

/* 2. Uch qadam */
SLIDES.push(() => {
  const row = ROWS[0].items.slice(2, 7);
  const mini = panelEl([{ items: ROWS[0].items.slice(2, 8) }], 1.62, { mods: 8, noPlus: true });
  const card = (n, t, d, vis) => `<div class="card" style="position:relative;padding:40px;display:flex;flex-direction:column;gap:14px;height:640px">
      <div style="display:flex;align-items:center;gap:14px"><span class="mono" style="width:46px;height:46px;border-radius:14px;background:#0B0B0B;color:#fff;display:grid;place-items:center;font-weight:700;font-size:20px">${n}</span><h3 style="font-size:38px">${t}</h3></div>
      <p class="lead" style="font-size:20px;margin:4px 0 0">${d}</p>
      <div style="margin-top:auto;height:400px;border-radius:20px;background:#F4F4F4;position:relative;overflow:hidden">${vis}</div></div>`;
  const v1 = `<div class="abs" style="left:50%;top:150px;transform:translateX(-50%)">${mini.html}</div><div class="abs" style="left:${Math.round(mini.w * 0)}px"></div>
     <div class="pc drag abs" style="left:40px;top:34px;width:300px;transform:rotate(-3deg)"><img src="img/card/ycb7_1p.png" alt=""><div><div class="t">YCB7-63N 1P</div><div class="m">C16 · 6 kA · 17,8 mm</div><div class="p">12 600 so‘m</div></div><span class="grip">${ic('grip', 18)}</span></div>`;
  const v2 = `<div class="abs" style="left:50%;top:50%;transform:translate(-50%,-50%)">${stripEl(row, 22, 5.2)}</div>`;
  const v3 = `<div class="abs" style="left:30px;top:40px;width:210px;height:300px;background:#fff;border-radius:6px;box-shadow:0 10px 30px rgba(0,0,0,.12);padding:14px;overflow:hidden">
      <div style="font:800 12px Archivo">Hovli uy · 3 faza</div><div style="font:500 9px Geist;color:#888;margin-top:3px">Masshtab 1:1 · varaq 1/1</div>
      <div style="margin-top:14px">${stripEl(ROWS[0].items.slice(2, 10), 20, 1.24)}</div><div style="margin-top:12px">${stripEl(ROWS[1].items.slice(0, 4), 20, 1.24)}</div><div style="margin-top:12px">${stripEl(ROWS[1].items.slice(4, 6), 20, 1.24)}</div>
      <svg width="150" height="20" style="position:absolute;left:16px;bottom:16px"><path d="M0 12h140" stroke="#222" stroke-width="1"/>${Array.from({ length: 29 }, (_, i) => `<path d="M${i * 5} 12v${i % 2 ? -3 : -6}" stroke="#222" stroke-width=".8"/>`).join('')}</svg></div>
     <div class="abs" style="right:26px;top:52px;width:228px;display:flex;flex-direction:column;gap:8px">
      ${[['ycb7_1p', '× 9', 'C10/C16/C20'], ['ycb7le', '× 2', 'C10'], ['ycb7_4p', '× 1', 'C40']].map(([k, q, v]) => `<div style="display:flex;align-items:center;gap:10px;background:#fff;border-radius:12px;padding:6px 10px 6px 6px"><img src="${PRODUCTS[k].img}" style="width:40px;height:40px;object-fit:contain;border-radius:8px"><div style="flex:1;font:600 12px Geist">${PRODUCTS[k].title}<div style="font:400 11px Geist;color:#888">${v}</div></div><b style="font:700 13px Geist">${q}</b></div>`).join('')}
      <span class="btn blk" style="height:40px;justify-content:space-between;margin-top:6px">Savatga ${ar()}</span></div>`;
  return `<section class="slide">${head(1, 'G‘oya', 'Uch qadam: yig‘ing, belgilang, oling', 'Kirgan odam shchitini xayolidagidek yig‘adi. Forma to‘ldirmaydi, jadval yozmaydi: qurilmani olib qo‘yadi, yorliq o‘zi chiqadi.')}
    <div class="abs" style="left:80px;right:80px;top:330px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
      ${card(1, 'Yig‘ing', 'Katalogdan qurilmani shchitga sudrab qo‘ying. Bo‘sh joy, qutb va qator sig‘imi darrov ko‘rinadi.', v1)}
      ${card(2, 'Belgilang', 'Har avtomat ustida yorliq: xona, yuklama, belgi, rang. Matn yorliqqa o‘zi sig‘adi.', v2)}
      ${card(3, 'Oling', '1:1 PDF chop varag‘i, qurilmalar ro‘yxati narxi bilan, saytda buyurtma yoki ssilka.', v3)}
    </div>${foot()}</section>`;
});

/* 3. Kim uchun */
SLIDES.push(() => {
  const pc = (icn, who, role, gets, lines, accent) => `<div class="card" style="padding:40px;display:flex;flex-direction:column;gap:18px;${accent ? 'background:#0B0B0B;color:#fff' : ''}">
      <div style="display:flex;align-items:center;gap:16px"><span style="width:60px;height:60px;border-radius:18px;display:grid;place-items:center;background:${accent ? '#F70001' : '#F2F2F2'};color:${accent ? '#fff' : '#0B0B0B'}">${ic(icn, 30)}</span><div><h3 style="font-size:34px">${who}</h3><div style="font:500 16px Geist;color:${accent ? 'rgba(255,255,255,.6)' : '#8a8a8a'};margin-top:4px">${role}</div></div></div>
      <div style="font:700 22px/1.35 Geist">${gets}</div>
      <ul style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:12px">${lines.map(l => `<li style="display:flex;gap:12px;font:400 18px/1.4 Geist;color:${accent ? 'rgba(255,255,255,.78)' : '#4a4a4a'}"><span style="color:#F70001;margin-top:2px">${ic('check', 20, 2.4)}</span>${l}</li>`).join('')}</ul></div>`;
  return `<section class="slide">${head(2, 'Kim uchun', 'Asosiy foydalanuvchi — elektrik', 'Uy egasi va diler ham shu loyihadan foyda oladi: biri ssilka orqali shchitini ko‘radi, ikkinchisi ro‘yxat bo‘yicha sotadi.')}
    <div class="abs" style="left:80px;right:80px;top:330px;display:grid;grid-template-columns:1.15fr 1fr 1fr;gap:28px">
      ${pc('bolt2', 'Elektrik', 'asosiy foydalanuvchi', 'Mijozga toza, tushunarli shchit topshiradi', ['Shchitni ekranda yig‘adi, qurilma qutbi va joyi o‘zi hisoblanadi', 'Yorliqlarni qo‘lda yozmaydi: 1:1 PDF chiqadi', 'Qurilmalar ro‘yxati narxi bilan tayyor', 'Loyihani ssilka bilan mijozga yuboradi'], true)}
      ${pc('home', 'Uy egasi', 'ssilka orqali kiradi', 'Qaysi avtomat qaysi xonaga — bir qarashda', ['Shchitini telefonda ko‘radi', 'Xona yoki yuklama bo‘yicha qidiradi', 'Kerak bo‘lsa, elektrikka qayta yuboradi'])}
      ${pc('store', 'Diler, do‘kon', 'ro‘yxat bo‘yicha sotadi', 'Loyiha ro‘yxati to‘g‘ridan-to‘g‘ri savatga', ['Mijoz loyihasini ochadi', 'Ro‘yxatni avantagroup.uz savatiga o‘tkazadi', 'CNC Electric, Upower, DigiTOP birga sotiladi'])}
    </div>
    <div class="abs card" style="left:80px;right:80px;top:868px;height:120px;display:flex;align-items:center;gap:40px;padding:0 40px;background:#FFE9E5">
      <span style="font:800 24px Archivo;color:#C40F0F;white-space:nowrap">Avanta uchun</span>
      <span style="font:500 19px/1.4 Geist;color:#5b1a1a">Har bir loyiha — CNC Electric, Upower va DigiTOP mahsulotlaridan tuzilgan tayyor ro‘yxat va saytga o‘tish. Natijani o‘lchaymiz: loyihalar, PDF’lar, saytga o‘tishlar, savatlar.</span></div>
    ${foot()}</section>`;
});

/* 4. Foydalanuvchi yo'li */
SLIDES.push(() => {
  const steps = [
    ['Boshlash', 'Bo‘sh shchit, tayyor shablon yoki elektrik yuborgan ssilka', 'Qutini va qatorlar sonini taklif qiladi', 'home'],
    ['Qurilma qo‘yish', 'Katalogdan sudrab qo‘yadi, nominalni tanlaydi', 'Joy, qutb va sig‘imni hisoblaydi, ID beradi', 'layers'],
    ['Markirovka', 'Xona va yuklamani tanlaydi yoki o‘zi yozadi', 'Belgi, rang va matnni yorliqqa sig‘diradi', 'wand'],
    ['Tekshiruv', 'Ogohlantirishlarni ko‘rib, tuzatadi', 'Bo‘sh joy, takror ID, sig‘magan matnni topadi', 'check'],
    ['Natija', 'PDF oladi, ro‘yxatni ko‘radi', '1:1 varaq, legenda, narx saytdan', 'pdf'],
    ['Buyurtma va ulashish', 'Savatga o‘tkazadi yoki ssilka yuboradi', 'avantagroup.uz savati, uy egasi sahifasi', 'cart']
  ];
  const X0 = 80, W = 1760, n = steps.length, cw = W / n;
  let h = `<div class="abs" style="left:${X0}px;top:376px;width:${W}px;height:4px;background:linear-gradient(90deg,#0B0B0B,#F70001)"></div>`;
  steps.forEach((s, i) => {
    const x = X0 + i * cw;
    h += `<div class="abs" style="left:${x}px;top:340px;width:${cw - 24}px">
      <div style="width:76px;height:76px;border-radius:24px;background:${i === n - 1 ? '#F70001' : '#0B0B0B'};color:#fff;display:grid;place-items:center;box-shadow:0 0 0 10px #F2F2F2">${ic(s[3], 34)}</div>
      <div class="mono" style="font-size:15px;color:#9a9a9a;margin-top:30px">${String(i + 1).padStart(2, '0')}</div>
      <h3 style="font-size:28px;margin-top:6px">${s[0]}</h3></div>`;
    h += `<div class="abs card" style="left:${x}px;top:590px;width:${cw - 24}px;height:170px;padding:22px 22px"><div class="fl">Foydalanuvchi</div><div style="font:500 19px/1.4 Geist">${s[1]}</div></div>`;
    h += `<div class="abs" style="left:${x}px;top:780px;width:${cw - 24}px;height:170px;padding:22px 22px;border-radius:26px;background:#0B0B0B;color:#fff"><div class="fl" style="color:#ff7a7a">Konstruktor o‘zi</div><div style="font:500 19px/1.4 Geist;color:rgba(255,255,255,.85)">${s[2]}</div></div>`;
  });
  return `<section class="slide">${head(3, 'Foydalanuvchi yo‘li', 'Oltita qadam, bitta loyiha ma’lumoti', 'Shchit bir marta yig‘iladi. Yorliq, legenda, ro‘yxat va ssilka — shu ma’lumotning turli ko‘rinishi.')}${h}${foot()}</section>`;
});

/* 5. Bosh ekran */
SLIDES.push(() => {
  const hero = panelEl(ROWS, 1.42, {});
  const tpl = (name, meta, rows, mods, tag) => { const p0 = panelSVG(rows, { mods }); const pe = panelEl(rows, Math.min(330 / p0.W, 100 / p0.H), { mods, noPlus: true, flat: true });
    return `<div style="background:#fff;border-radius:22px;padding:14px 16px;display:flex;flex-direction:column;gap:10px"><div style="height:112px;border-radius:14px;background:#F2F2F2;display:grid;place-items:center">${pe.html}</div>
      <div><div style="font:800 19px Archivo">${name}</div><div style="font:500 13px Geist;color:#8a8a8a;margin-top:4px">${meta}</div></div><span class="chip ${tag ? 'red' : ''}" style="align-self:flex-start;height:28px">${tag || 'Namuna, moslashtiriladi'}</span></div>`; };
  const kv = [{ items: [D('ycb7_2p','C40','QF1','Umumiy','','power',0), ...['socket','oven','bulb','socket','ac','socket','washer'].map((icn, i) => D('ycb7_1p','C16','QF' + (i + 2), '', '', icn, [6,2,3,6,5,6,5][i]))] }, { items: [D('ycb7le','C10','QFD1','','','socket',6), D('ycb7le','C10','QFD2','','','boiler',7), D('ycb7_1p','C16','QF9','','','bulb',3)] }];
  const shop = [{ items: [D('ycb7_2p','C40','QF1','','','power',0), D('ycb7_1p','C16','QF2','','','socket',6), D('ycb7_1p','C16','QF3','','','bulb',3), D('ycb7_1p','C16','QF4','','','ac',5), D('ycb7_1p','C16','QF5','','','tv',6)] }];
  const office = [{ items: [D('ycb7_4p','C40','QF1','','','power',0), D('ps63','','KV1','','','phase',0), ...Array.from({ length: 6 }, (_, i) => D('ycb7_1p','C16','QF' + (i + 2), '', '', ['socket','socket','pc','pc','bulb','ac'][i], [6,6,6,6,3,5][i]))] }, { items: Array.from({ length: 10 }, (_, i) => D('ycb7_1p','C16','QF' + (i + 8), '', '', ['socket','pc','bulb','ac','socket','pc','bulb','ac','tv','socket'][i], [6,6,3,5,6,6,3,5,6,6][i])) }, { items: [D('ycb7_3p','C25','QF18','','','pump',5), D('ycb7_1p','C10','QF19','','','bulb',3)] }];
  const inner = `<div style="height:calc(100% - 40px);background:#F2F2F2;overflow:hidden">
    <div style="height:64px;background:#fff;display:flex;align-items:center;gap:22px;padding:0 32px;border-bottom:1px solid #E7E7E7">${LOGO.replace('class="logo"', 'style="height:18px"')}<span class="sep"></span><span style="font:800 19px Archivo">Shchit konstruktori</span>
      <span style="margin-left:24px;font:500 15px Geist;color:#555">Qanday ishlaydi</span><span style="font:500 15px Geist;color:#555">Mening loyihalarim</span><span style="font:500 15px Geist;color:#555">Katalog ↗</span>
      <span class="chip out" style="margin-left:auto;height:40px;border-radius:12px">UZ <span style="color:#bbb">/</span> RU</span></div>
    <div style="margin:20px 32px 0;height:392px;border-radius:28px;background:radial-gradient(circle at 76% 58%,rgba(247,0,1,.55),rgba(14,13,12,0) 55%),#0B0B0B;position:relative;overflow:hidden;color:#fff">
      <div style="position:absolute;left:52px;top:44px;width:640px">
        <span class="tag" style="background:#FE9900;color:#fff;height:30px">Bepul · ro‘yxatdan o‘tmasdan</span>
        <div style="font:850 56px/1 Archivo;letter-spacing:-.02em;margin-top:20px">Shchitingizni<br>yig‘ing</div>
        <div style="font:400 19px/1.45 Geist;color:rgba(255,255,255,.75);margin-top:16px;max-width:560px">Qurilmani qo‘ying, yorliqni belgilang, PDF va ro‘yxatni oling.</div>
        <div style="display:flex;gap:12px;margin-top:28px"><span class="btn red lg">Bo‘sh shchitdan boshlash ${ar()}</span><span class="btn lg" style="background:rgba(255,255,255,.12);color:#fff;padding:0 22px">${ic('link', 18)} Ssilka orqali ochish</span></div>
      </div>
      <div style="position:absolute;right:56px;top:${Math.round(196 - hero.h / 2)}px">${hero.html}</div>
    </div>
    <div style="margin:18px 32px 0;display:flex;align-items:baseline;justify-content:space-between"><div style="font:800 28px Archivo">Tayyor shablondan boshlang</div><div style="display:flex;gap:8px"><span class="chip on">Hammasi</span><span class="chip">1 faza</span><span class="chip">3 faza</span></div></div>
    <div style="margin:12px 32px 0;display:grid;grid-template-columns:repeat(4,1fr);gap:18px">
      ${tpl('Kvartira', '1 faza · 24 modul · 11 ta qurilma', kv, 12)}${tpl('Hovli uy', '3 faza · 36 modul · 16 ta qurilma', ROWS, 18)}${tpl('Ofis', '3 faza · 54 modul · 20 ta qurilma', office, 18)}${tpl('Do‘kon', '1 faza · 12 modul · 5 ta qurilma', shop, 12)}
    </div></div>`;
  return `<section class="slide">${head(4, 'Bosh ekran', 'Birinchi soniyadan nima qilishni tushunadi')}
    ${browser(80, 186, 1760, 836, inner)}
    <div class="callout" style="left:840px;top:608px"><span class="num">1</span><span class="txt">Bitta asosiy tugma: bo‘sh shchit</span></div>
    <div class="callout" style="left:610px;top:722px"><span class="num">2</span><span class="txt">Shablon — tayyor joylashuv, elektrik moslaydi</span></div>
    <div class="abs note" style="right:80px;top:120px;max-width:560px;text-align:right">“Bepul” va “ro‘yxatdan o‘tmasdan” — ko‘rib chiqilayotgan taklif, tasdiqlanmagan.</div>
    ${foot()}</section>`;
});

/* 6. Konstruktor — asosiy ekran */
SLIDES.push(() => {
  const X = 60, Y = 160, W = 1800, Hh = 858;
  const cw = W - 320 - 350;
  const pe = panelEl(ROWS, 2.72, { sel: 'QF5' });
  const sel = ROWS[0].items[5], P = PRODUCTS[sel.prod];
  const insp = `<div class="panel-r">
    <div style="display:flex;gap:14px;align-items:center"><img src="${P.img}" style="width:84px;height:84px;object-fit:contain;border-radius:14px;background:#F6F6F6"><div><div style="font:600 12px Geist;color:#F70001">CNC Electric · QF5</div><div style="font:800 19px/1.15 Archivo;margin-top:4px">YCB7-63N 1P C16A 6kA</div><div style="font:700 16px Geist;margin-top:6px">12 600 so‘m <span style="font:500 12px Geist;color:#8a8a8a">· saytdan</span></div><div style="font:500 12px Geist;color:#1FA34A;margin-top:4px">${ic('check', 12, 2.6)} Eni 17,8 mm · katalog</div></div></div>
    <div><div class="fl">Nominal · mavjud variantlar</div><div style="display:flex;flex-wrap:wrap;gap:6px">${['C6','C10','C16','C20','C25','C32','C40','C50','C63'].map(v => `<span class="chip ${v === 'C16' ? 'sel' : ''}" style="height:30px;padding:0 10px">${v}</span>`).join('')}</div>
      <div class="hint" style="margin-top:10px">Nominalni elektrik tanlaydi. Qoidalar jadvali ulangach, tanlov tekshiriladi va asosi ko‘rsatiladi.</div></div>
    <div><div class="fl">Yorliq</div><div style="display:flex;gap:12px;align-items:center"><div style="padding:10px;background:#F6F6F6;border-radius:12px">${stripEl([sel], 20, 4.6)}</div>
      <div style="display:flex;flex-direction:column;gap:8px;flex:1"><div class="field">${ic('socket', 18)} Rozetkalar</div><div class="field">${ic('home', 18)} Mehmonxona</div></div></div></div>
    <div><div class="fl">Guruh rangi</div><div style="display:flex;gap:7px">${PAL.map((c, i) => `<span style="width:30px;height:30px;border-radius:9px;background:${c.h};box-shadow:${i === 6 ? '0 0 0 2px #fff,0 0 0 4px #0B0B0B' : 'inset 0 0 0 1px rgba(0,0,0,.1)'}"></span>`).join('')}</div></div>
    <div style="display:flex;gap:8px;margin-top:auto"><span class="btn lt" style="flex:1;justify-content:center">${ic('copy', 16)} Nusxa</span><span class="btn lt" style="flex:1;justify-content:center">${ic('left', 16)}${ic('right', 16)}</span><span class="btn lt" style="color:#C40F0F">${ic('trash', 16)}</span></div>
    <a style="font:600 13px Geist;color:#0B0B0B;display:flex;align-items:center;gap:6px;justify-content:center">Saytda ko‘rish ${ic('ext', 15)}</a></div>`;
  const canvas = `<div class="canvas">
     <div class="ctools"><span class="tool">${ic('minus', 16)}<span class="mono">100%</span>${ic('plus', 16)}</span><span class="tool">${ic('eye', 17)} Qopqoq</span><span class="tool">Qator qo‘shish ${ic('plus', 15)}</span></div>
     <div style="right:16px;top:16px;z-index:3" class="tool"><span style="width:9px;height:9px;border-radius:50%;background:#1FA34A;display:block"></span>Xato yo‘q · 1 eslatma</div>
     <div style="left:${Math.round(cw / 2 - pe.w / 2)}px;top:${Math.round((Hh - 40 - 62 - 58) / 2 - pe.h / 2 + 20)}px">${pe.html}</div>
     <div style="left:50%;bottom:16px;transform:translateX(-50%)" class="tool">Qurilmani katalogdan sudrang yoki <b style="margin:0 4px">+</b> ni bosing</div>
    </div>`;
  const bb = `<div class="bb"><div class="meter">1-qator <span class="bar"><i style="width:${used(ROWS[0]) / 324 * 100}%"></i></span> <span class="mono">${mmf(used(ROWS[0]))} / 324 mm</span></div><div class="meter">2-qator <span class="bar"><i style="width:${used(ROWS[1]) / 324 * 100}%"></i></span> <span class="mono">${mmf(used(ROWS[1]))} / 324 mm</span></div>
    <span class="sep"></span><span class="status"><i style="background:#1FA34A"></i>16 ta qurilma</span>
    <div class="total"><b>${fmt(TOTAL)} so‘m</b><small>Narxlar avantagroup.uz dan · 28.11.2026</small></div><span class="btn blk">${ic('cart', 17)} Savatga ${ar()}</span></div>`;
  const inner = `<div class="app">${topbar(1)}<div class="mid" style="grid-template-columns:320px 1fr 350px">${catalogPanel()}${canvas}${insp}</div>${bb}</div>`;
  return `<section class="slide" style="background:#E9E9E9">
    <div class="sh" style="top:40px"><div class="kick"><b>${String(PAGE).padStart(2, '0')}</b>Konstruktor · Yig‘ish rejimi</div><h2 style="font-size:44px;margin-top:12px">Shchit ko‘z oldida: qopqoq, qatorlar, haqiqiy qurilmalar</h2></div>
    <div class="abs note" style="right:80px;top:96px;max-width:520px;text-align:right">Qurilma rasmlari — Drive’dagi seriya rasmlari. Rasmdagi nominal yozuvi (C16, C32…) tanlangan variantdan farq qilishi mumkin.</div>
    ${browser(X, Y, W, Hh, inner)}${foot()}</section>`;
});

/* ---------------- Yig'ish ---------------- */
function build() {
  document.getElementById('deck').innerHTML = SLIDES.map(f => f()).join('');
  window.__ready = true;
}
Promise.all([
  document.fonts.load('condensed 650 20px Archivo'), document.fonts.load('condensed 500 20px Archivo'), document.fonts.load('800 20px Archivo'),
  document.fonts.load('900 20px Archivo'), document.fonts.load('500 20px Geist'), document.fonts.load('600 20px "Geist Mono"')
]).catch(() => {}).then(() => document.fonts.ready).then(build);

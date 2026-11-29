'use strict';
/* Slaydlar: shchit turi, stabilizatorli shchit, AVR 0,4 kV, KRM/UKRM.
   Mahsulot nomlari, rasmlari va kartochka qiymatlari — Drive (UPOWER, CNC papkalari).
   Montaj paneli va sxemadagi o'lchamlar taxminiy; elektr qiymatlari namuna. */

const X = 'img/x/';
const tagS = (t, c = '#5d6774', ink = '#fff') => `<span style="display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;background:${c};color:${ink};font:700 11.5px 'Geist Mono'">${t}</span>`;
const stageChip = (t, on) => `<span class="tag ${on ? 'dk' : ''}" style="height:26px;${on ? '' : 'background:#F2F2F2;color:#555'}">${t}</span>`;

/* ---------- Bir chiziqli sxema belgilari (px) ---------- */
const S = { c: '#0B0B0B', r: '#F70001', g: '#7c7c7c' };
const ln = (x1, y1, x2, y2, o = {}) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${o.c || S.c}" stroke-width="${o.w || 2}" ${o.d ? `stroke-dasharray="${o.d}"` : ''} fill="none" stroke-linecap="round"/>`;
const txt = (x, y, t, o = {}) => `<text x="${x}" y="${y}" ${o.a ? `text-anchor="${o.a}"` : ''} font-family="${o.f || 'Geist'}" font-weight="${o.wt || 500}" font-size="${o.s || 13}" fill="${o.c || '#333'}">${esc(t)}</text>`;
function brk(x, y, h, code, sub, o = {}) { // avtomat (IEC: × kontaktda)
  const a = y + 12, b = y + h - 12;
  return ln(x, y, x, a) + ln(x, b, x + 13, a + 3) + ln(x, b, x, y + h) + ln(x - 5, a - 5, x + 5, a + 5) + ln(x - 5, a + 5, x + 5, a - 5)
    + (code ? txt(x + 20, y + h / 2 - 2, code, { f: 'Geist Mono', wt: 700, s: 12.5, c: S.c }) : '') + (sub ? txt(x + 20, y + h / 2 + 14, sub, { s: 11.5, c: '#666' }) : '');
}
function km(x, y, h, code, sub) { // kontaktor
  const a = y + 12, b = y + h - 12;
  return ln(x, y, x, a) + ln(x, b, x + 13, a + 3) + ln(x, b, x, y + h) + `<path d="M${x - 6} ${a}a6 6 0 0 0 12 0" stroke="${S.c}" stroke-width="2" fill="none"/>`
    + txt(x + 18, y + h / 2 - 2, code, { f: 'Geist Mono', wt: 700, s: 12, c: S.c }) + (sub ? txt(x + 18, y + h / 2 + 13, sub, { s: 11, c: '#666' }) : '');
}
function fu(x, y, h, code) { const m = y + h / 2; return ln(x, y, x, m - 13) + `<rect x="${x - 6}" y="${m - 13}" width="12" height="26" rx="2" fill="#fff" stroke="${S.c}" stroke-width="2"/>` + ln(x, m - 13, x, m + 13, { w: 1.4 }) + ln(x, m + 13, x, y + h) + (code ? txt(x + 14, m + 4, code, { f: 'Geist Mono', wt: 700, s: 12, c: S.c }) : ''); }
function cap(x, y, code, sub) { return ln(x, y, x, y + 10) + ln(x - 14, y + 10, x + 14, y + 10, { w: 3 }) + ln(x - 14, y + 18, x + 14, y + 18, { w: 3 }) + txt(x, y + 40, code, { a: 'middle', f: 'Geist Mono', wt: 700, s: 12, c: S.c }) + (sub ? txt(x, y + 56, sub, { a: 'middle', s: 11.5, c: '#555' }) : ''); }
function bus(x1, x2, y, label) { return ln(x1, y, x2, y, { w: 4 }) + (label ? txt(x1, y - 9, label, { s: 12, wt: 600, c: '#444' }) : ''); }
function box(x, y, w, h, t1, t2, o = {}) { return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${o.fill || '#fff'}" stroke="${o.c || S.c}" stroke-width="2"/>` + txt(x + w / 2, y + h / 2 - (t2 ? 4 : -4), t1, { a: 'middle', wt: 700, s: 13.5, c: S.c }) + (t2 ? txt(x + w / 2, y + h / 2 + 14, t2, { a: 'middle', s: 11.5, c: '#666' }) : ''); }
function out(x, y, t) { return ln(x, y, x, y + 14) + `<path d="M${x - 5} ${y + 10}l5 7 5-7" fill="none" stroke="${S.c}" stroke-width="2"/>` + txt(x, y + 36, t, { a: 'middle', s: 11.5, c: '#333' }); }
const sldWrap = (w, h, inner) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block">${inner}</svg>`;

/* ---------- Qo'shimcha qurilmalar (DIN uchun) ---------- */
PRODUCTS.bypass = { brand: 'CNC Electric', series: 'YCB6 HS', title: 'Bypass YCB6HS-63 2P', kind: 'bypass', poles: 2, mod: 2, wmm: 36, wsrc: 'taxminiy', variants: [['63A', null]] };
PRODUCTS.ycq1b = { brand: 'CNC Electric', series: 'YCQ1B-63', title: 'AVR YCQ1B-63/2P', kind: 'ats', poles: 2, mod: 8, wmm: 150, wsrc: 'kartochka', front: X + 'ycq1b.png', ratio: 570 / 640, variants: [['63A', null]] };
const _front0 = front;
front = function (it) {
  if (it.kind === 'bypass') {
    const w = it.w;
    return `<rect x=".3" y="0" width="${w - .6}" height="82" rx="1.4" fill="url(#gBody)" stroke="#c4c9ce" stroke-width=".35"/><rect x="1.5" y="1.2" width="${w - 3}" height="13.8" rx="1" fill="url(#gTerm)"/><rect x="1.5" y="67" width="${w - 3}" height="13.8" rx="1" fill="url(#gTerm)"/>
      <rect x=".9" y="16" width="${w - 1.8}" height="51" rx="1.1" fill="url(#gFace)" stroke="#dfe2e6" stroke-width=".3"/><circle cx="${w / 2}" cy="44" r="10" fill="#2b2f35"/><rect x="${w / 2 - 2}" y="35" width="4" height="18" rx="1.5" fill="#F70001"/>
      <text x="${w / 2}" y="27" text-anchor="middle" font-family="Geist Mono" font-weight="700" font-size="4" fill="#333">1  0  2</text><text x="${w / 2}" y="62" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="3.4" fill="#333">BYPASS</text>`;
  }
  return _front0(it);
};

/* ---------- A. Shchit turini tanlash ---------- */
const typeSlide = () => {
  const card = (t, first, adds, prods, stage, on, vis) => `<div style="background:#fff;border-radius:24px;padding:18px;display:flex;flex-direction:column;gap:12px;${on ? 'box-shadow:0 0 0 3px #F70001' : ''}">
      <div style="height:250px;border-radius:16px;background:#F2F2F2;position:relative;overflow:hidden">${vis}</div>
      <div style="display:flex;justify-content:space-between;align-items:center"><div style="font:800 24px/1.1 Archivo">${t}</div>${stage}</div>
      <div style="font:500 14px/1.45 Geist;color:#555"><b style="color:#0B0B0B">Avval:</b> ${first}</div>
      <div style="font:500 14px/1.45 Geist;color:#555"><b style="color:#0B0B0B">Shablon qo‘shadi:</b> ${adds}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:auto">${prods.map(p => `<span class="chip" style="height:28px;font-size:12px">${p}</span>`).join('')}</div>
      <span class="btn ${on ? 'red' : 'blk'}" style="justify-content:space-between">Tanlash ${ar()}</span></div>`;
  const mini = panelEl(ROWS, 0.84, { noPlus: true, flat: true });
  const img = (src, l, t, h, extra = '') => `<img src="${X}${src}" style="position:absolute;left:${l}px;top:${t}px;height:${h}px;${extra}" alt="">`;
  const v1 = `<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)">${mini.html}</div>`;
  const v2 = img('svc10.png', 36, 26, 196) + `<div style="position:absolute;right:20px;top:66px">${panelEl([{ items: ROWS[0].items.slice(2, 8) }], 0.95, { mods: 7, noPlus: true, flat: true }).html}</div>`;
  const v3 = img('ycq1b.png', 30, 40, 150) + img('ycq9ms.png', 190, 120, 96) + `<div style="position:absolute;left:206px;top:30px;width:150px;height:72px;border-radius:12px;background:#fff;display:grid;place-items:center;font:600 12px/1.3 Geist;color:#444;text-align:center">Tarmoq + generator<br>yoki 2 tarmoq</div>`;
  const v4 = img('bsmj.png', 34, 54, 170) + img('cj19.png', 128, 70, 140) + img('jkw9.png', 210, 30, 120) + `<div style="position:absolute;left:214px;top:168px;font:700 26px Archivo">kvar</div>`;
  const inner = `<div style="height:calc(100% - 40px);background:#F2F2F2;overflow:hidden">
    <div style="height:64px;background:#fff;display:flex;align-items:center;gap:22px;padding:0 32px;border-bottom:1px solid #E7E7E7">${LOGO.replace('class="logo"', 'style="height:18px"')}<span class="sep"></span><span style="font:800 19px Archivo">Shchit konstruktori</span><span class="chip out" style="margin-left:auto;height:40px;border-radius:12px">UZ <span style="color:#bbb">/</span> RU</span></div>
    <div style="padding:26px 32px 0"><div style="font:850 40px Archivo;letter-spacing:-.01em">Qanday shchit yig‘amiz?</div><div style="font:400 17px Geist;color:#666;margin-top:6px">Turini tanlang — konstruktor sxema shablonini ochadi. Keyin hammasini o‘zgartirasiz.</div></div>
    <div style="margin:22px 32px 0;display:grid;grid-template-columns:repeat(4,1fr);gap:18px">
      ${card('Uy shchiti', 'xonalar va qatorlar soni', 'kirish, UZO/difavtomat, liniyalar', ['YCB7-63N', 'YCB7LE-63Y', 'DigiTOP VP'], stageChip('1-bosqich', true), false, v1)}
      ${card('Stabilizatorli', 'stabilizator (Upower)', 'kirish, bypass, ikki guruh liniya', ['Upower SVC', 'TSD', 'UTM', 'SCR', 'YCB6 HS'], stageChip('1-bosqich', true), true, v2)}
      ${card('AVR · 0,4 kV', 'kirishlar, tok, qutblar', 'ikki kirish himoyasi, AVR, chiqishlar', ['YCQ1B', 'YCQ4-100E', 'YCQ9Ms', 'RDS2'], stageChip('taklif: 2'), false, v3)}
      ${card('KRM / UKRM', 'kvar: hisoblash yoki qo‘lda', 'kontroller, pog‘onalar: saqlagich + kontaktor + kondensator', ['JKW9-12J', 'CJ19', 'BSMJ', 'MSQ'], stageChip('taklif: 3'), false, v4)}
    </div></div>`;
  return `<section class="slide">${head(0, 'Shchit turi', 'Boshida shchit turi tanlanadi', 'Har bir tur o‘z sxema shabloni bilan ochiladi. Shablonlarni kompaniyaning texnik elektriklari tasdiqlaydi. Bosqichlar tartibi — taklif, ko‘rib chiqilmoqda.')}${browser(80, 250, 1760, 772, inner)}${foot()}</section>`;
};

/* ---------- B. Stabilizatorli shchit ---------- */
const stabSlide = () => {
  const stabs = [['svc10', 'SVC-10KVA', 'Lator · 110–270 V → 220 V ±3%', true], ['tsd5', 'TSD-5000VA', 'Lator, devoriy · 110–250 V', false], ['utm5', 'UTM-5KVA', 'Rele · 95–280 V → 220 V ±10%', false], ['scr20', 'SCR-20KVA', 'Tiristor · 95–280 V → 220 V ±3%', false], ['usb2', 'USB-2000VA', 'Rele · 100–260 V → 220 V ±10%', false]];
  const left = `<div class="panel-l" style="gap:12px">
    <div style="display:flex;align-items:center;gap:10px"><span class="mono" style="width:28px;height:28px;border-radius:9px;background:#F70001;color:#fff;display:grid;place-items:center;font-weight:700">1</span><span style="font:800 19px Archivo">Stabilizatorni tanlang</span></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap"><span class="chip on" style="height:28px">Hammasi</span><span class="chip" style="height:28px">Lator</span><span class="chip" style="height:28px">Rele</span><span class="chip" style="height:28px">Tiristor</span></div>
    <div style="display:flex;flex-direction:column;gap:8px">${stabs.map(([k, n, d, on]) => `<div class="pc" style="${on ? 'background:#fff;box-shadow:inset 0 0 0 2px #F70001' : ''}"><img src="${X}${k}.png" alt=""><div><img src="img/logo-upower.png" style="height:10px;display:block" alt=""><div class="t" style="margin-top:4px">${n}</div><div class="m">${d}</div></div>${on ? `<span style="color:#F70001">${ic('check', 20, 2.6)}</span>` : ''}</div>`).join('')}</div>
    <div class="hint">Qiymatlar mahsulot nomidan. Quvvat va kirish oralig‘i pasport bo‘yicha tekshiriladi.</div></div>`;
  // sxema
  let g = '';
  g += txt(300, 26, 'Tarmoq ~ 230 V', { a: 'middle', wt: 700, s: 13, c: S.c }) + ln(300, 34, 300, 58);
  g += brk(300, 58, 54, 'QF1', 'kirish · [jadvaldan]');
  g += ln(300, 112, 300, 140) + ln(110, 140, 470, 140) + `<circle cx="300" cy="140" r="4" fill="${S.c}"/>`;
  g += ln(470, 140, 470, 170) + box(395, 170, 150, 70, 'Stabilizator', 'Upower SVC-10KVA', { fill: '#FFF5F5', c: S.r }) + ln(470, 240, 470, 290);
  g += ln(300, 140, 300, 290);
  g += `<rect x="250" y="290" width="270" height="56" rx="10" fill="#fff" stroke="${S.c}" stroke-width="2"/>` + txt(385, 314, 'QS1 · Bypass 1–0–2', { a: 'middle', wt: 700, s: 13.5, c: S.c }) + txt(385, 332, 'YCB6 HS · nominal [jadvaldan]', { a: 'middle', s: 11.5, c: '#666' });
  g += txt(290, 285, 'T', { a: 'middle', f: 'Geist Mono', wt: 700, s: 11, c: '#888' }) + txt(480, 285, 'S', { a: 'middle', f: 'Geist Mono', wt: 700, s: 11, c: S.r });
  g += ln(385, 346, 385, 400) + bus(300, 640, 400, 'Stabilizatordan');
  [['QF2', 'Rozetkalar'], ['QF3', 'Yoritish'], ['QF4', 'Konditsioner'], ['QF5', 'Texnika']].forEach(([c, t], i) => { const x = 330 + i * 86; g += brk(x, 400, 50, c, '') + out(x, 450, t); });
  g += ln(110, 140, 110, 400) + bus(50, 230, 400, 'To‘g‘ridan');
  [['QF6', 'Duxovka'], ['QF7', 'Suv isitgich']].forEach(([c, t], i) => { const x = 80 + i * 96; g += brk(x, 400, 50, c, '') + out(x, 450, t); });
  g += `<rect x="40" y="380" width="200" height="130" rx="12" fill="none" stroke="#bbb" stroke-dasharray="4 4"/>`;
  const sld = `<div style="background:#fff;position:relative;padding:18px 18px 0"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font:800 18px Archivo">Bir chiziqli sxema</span><span class="tag" style="background:#F2F2F2">avtomatik chiziladi</span></div>
    <div style="margin-top:6px">${sldWrap(680, 520, g)}</div></div>`;
  // panel
  const D2 = (prod, v, code, text, room, icon, color) => Object.assign(D(prod, v, code, text, room, icon, color), {});
  const rows = [{ items: [D2('ycb7_2p', 'C40', 'QF1', 'Kirish', '', 'power', 0), D2('bypass', '', 'QS1', 'Bypass', '', 'phase', 0), D2('ycb7_1p', 'C16', 'QF2', 'Rozetkalar', 'Stabilizatordan', 'socket', 6), D2('ycb7_1p', 'C10', 'QF3', 'Yoritish', 'Stabilizatordan', 'bulb', 3), D2('ycb7_1p', 'C16', 'QF4', 'Konditsioner', 'Stabilizatordan', 'ac', 5), D2('ycb7_1p', 'C16', 'QF5', 'Texnika', 'Stabilizatordan', 'tv', 6), D2('ycb7_1p', 'C16', 'QF6', 'Duxovka', 'To‘g‘ridan', 'oven', 2), D2('ycb7_1p', 'C16', 'QF7', 'Suv isitgich', 'To‘g‘ridan', 'boiler', 7)] }];
  rows[0].items.forEach(it => { if (it.prod === 'bypass') it.v = ''; });
  const pe = fitPanel(rows, { mods: 12, noPlus: true }, 600, 300);
  const right = `<div class="panel-r" style="gap:14px">
    <div style="font:800 18px Archivo">Shchit</div>
    <div style="padding:10px;border-radius:14px;background:#F2F2F2;display:grid;place-items:center">${pe.html}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><span class="tag" style="background:#E8F0FF;color:#1d4fb8">Stabilizatordan · 4 liniya</span><span class="tag" style="background:#F2F2F2">To‘g‘ridan · 2 liniya</span></div>
    <div class="hint">Yorliqda guruh ko‘rinadi: elektrik va uy egasi qaysi liniya stabilizatordan ekanini biladi.</div>
    <div class="hint" style="background:#FFF3D6;color:#6b4a00">Kirish avtomati, bypass va kabel kesimi — texnik elektriklar jadvalidan. Qaysi liniya stabilizatordan o‘tishini elektrik hal qiladi.</div>
    <div class="hint">Bypass (YCB6 HS) praysda bor, kartochkasi va rasmi yo‘q — shchitda shartli chizildi.</div></div>`;
  const inner = `<div class="app nobb"><div class="tb">${LOGO}<span class="sep"></span><span class="pname">Shchit konstruktori</span><span class="proj"><span class="dot"></span>Uy · stabilizator bilan</span><div class="modes"><span class="on"><b>1</b>Yig‘ish</span><span><b>2</b>Markirovka</span><span><b>3</b>Natija</span></div><span class="btn red">PDF va ro‘yxat ${ar()}</span></div>
    <div class="mid" style="grid-template-columns:360px 1fr 640px">${left}${sld}${right}</div></div>`;
  return `<section class="slide" style="background:#E9E9E9"><div class="sh" style="top:40px"><div class="kick"><b>${String(PAGE).padStart(2, '0')}</b>Stabilizatorli shchit</div><h2 style="font-size:44px;margin-top:12px">Avval stabilizator, keyin unga mos shchit</h2></div>${browser(60, 160, 1800, 858, inner)}${foot()}</section>`;
};

/* ---------- C. AVR 0,4 kV ---------- */
const avrSlide = () => {
  const opts = [['ycq1b', 'YCQ1B-63/2P', 'DIN · 63 A · 150 × 138 × 115 mm', true], ['ycq4', 'YCQ4-100E 2P 63A', 'DIN · 63 A', false], ['ycq9ms', 'YCQ9Ms-125/3P', '125 A · montaj paneli', false], ['rds2', 'RDS2-160B 4P', 'Upower · 160 A · montaj paneli', false]];
  const left = `<div class="panel-l" style="gap:14px">
    <div style="font:800 19px Archivo">AVR parametrlari</div>
    <div><div class="fl">Kirishlar</div><div class="modes" style="margin:0;width:100%"><span class="on" style="flex:1;justify-content:center"><b>1</b>Tarmoq + generator</span><span style="flex:1;justify-content:center"><b>2</b>2 tarmoq</span></div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><div class="fl">Yuklama toki</div><div class="field mono">63 A</div></div><div><div class="fl">Qutblar</div><div class="field mono">2P · 1 faza</div></div></div>
    <div class="fl" style="margin:4px 0 0">Mos AVR’lar · katalogdan</div>
    <div style="display:flex;flex-direction:column;gap:8px">${opts.map(([k, n, d, on]) => `<div class="pc" style="${on ? 'background:#fff;box-shadow:inset 0 0 0 2px #F70001' : ''}"><img src="${X}${k}.png" alt=""><div><div class="t">${n}</div><div class="m">${d}</div></div>${on ? `<span style="color:#F70001">${ic('check', 20, 2.6)}</span>` : ''}</div>`).join('')}</div>
    <div class="hint">Saralash katalogdagi tok va qutblar bo‘yicha. Kirish avtomatlari nominali — qoidalar jadvalidan.</div></div>`;
  let g = '';
  g += txt(200, 26, 'Tarmoq ~ 230 V', { a: 'middle', wt: 700, s: 13, c: S.c }) + ln(200, 34, 200, 70);
  g += `<circle cx="470" cy="44" r="18" fill="#fff" stroke="${S.c}" stroke-width="2"/>` + txt(470, 49, 'G~', { a: 'middle', wt: 800, s: 13, c: S.c }) + txt(500, 30, 'Generator', { wt: 700, s: 13, c: S.c }) + ln(470, 62, 470, 70);
  g += brk(200, 70, 56, 'QF1', 'asosiy kirish') + brk(470, 70, 56, 'QF2', 'zaxira kirish');
  g += ln(200, 126, 200, 180) + ln(470, 126, 470, 180);
  g += `<rect x="150" y="180" width="370" height="78" rx="12" fill="#FFF5F5" stroke="${S.r}" stroke-width="2"/>` + txt(335, 212, 'QA1 · AVR CNC YCQ1B-63/2P', { a: 'middle', wt: 800, s: 14, c: S.c }) + txt(335, 234, '1 → asosiy  ·  2 → zaxira', { a: 'middle', s: 12, c: '#666' }) + txt(190, 176, '1', { a: 'middle', f: 'Geist Mono', wt: 700, s: 11, c: '#888' }) + txt(480, 176, '2', { a: 'middle', f: 'Geist Mono', wt: 700, s: 11, c: '#888' });
  g += ln(335, 258, 335, 320) + bus(130, 600, 320, 'Yuklama');
  [['QF3', 'Rozetkalar'], ['QF4', 'Yoritish'], ['QF5', 'Nasos'], ['QF6', 'Qozon']].forEach(([c, t], i) => { const x = 170 + i * 120; g += brk(x, 320, 52, c, '') + out(x, 372, t); });
  const sld = `<div style="background:#fff;padding:18px 18px 0"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font:800 18px Archivo">Bir chiziqli sxema</span><span class="tag" style="background:#F2F2F2">avtomatik chiziladi</span></div><div style="margin-top:6px">${sldWrap(660, 460, g)}</div></div>`;
  const rows = [{ items: [D('ycb7_2p', 'C40', 'QF1', 'Asosiy kirish', 'Kirishlar', 'power', 0), D('ycb7_2p', 'C40', 'QF2', 'Generator', 'Kirishlar', 'power', 0), D('ycq1b', '63A', 'QA1', 'AVR', '', 'phase', 1)] }, { items: [D('ycb7_1p', 'C16', 'QF3', 'Rozetkalar', '', 'socket', 6), D('ycb7_1p', 'C10', 'QF4', 'Yoritish', '', 'bulb', 3), D('ycb7_1p', 'C16', 'QF5', 'Nasos', '', 'pump', 5), D('ycb7_1p', 'C16', 'QF6', 'Qozon', '', 'boiler', 7)] }];
  rows[0].items[2].v = '';
  const pe = fitPanel(rows, { mods: 18, noPlus: true }, 600, 380);
  const right = `<div class="panel-r" style="gap:14px"><div style="font:800 18px Archivo">Shchit</div>
    <div style="padding:10px;border-radius:14px;background:#F2F2F2;display:grid;place-items:center">${pe.html}</div>
    <div class="hint">YCQ1B-63/2P o‘lchami kartochkadan: 150 × 138 × 115 mm. Yorliq eni shunga teng.</div>
    <div class="hint">125 A dan katta (YCQ9Ms, Upower RDS2) — montaj paneli ko‘rinishida, KRM kabi.</div></div>`;
  const inner = `<div class="app nobb"><div class="tb">${LOGO}<span class="sep"></span><span class="pname">Shchit konstruktori</span><span class="proj"><span class="dot"></span>Hovli uy · AVR · 0,4 kV</span><div class="modes"><span class="on"><b>1</b>Yig‘ish</span><span><b>2</b>Markirovka</span><span><b>3</b>Natija</span></div><span class="btn red">PDF va ro‘yxat ${ar()}</span></div>
    <div class="mid" style="grid-template-columns:380px 1fr 640px">${left}${sld}${right}</div></div>`;
  return `<section class="slide" style="background:#E9E9E9"><div class="sh" style="top:40px"><div class="kick"><b>${String(PAGE).padStart(2, '0')}</b>AVR · faqat 0,4 kV</div><h2 style="font-size:44px;margin-top:12px">Ikki kirish — bitta shablon: tarmoq, generator, AVR</h2></div>${browser(60, 160, 1800, 858, inner)}${foot()}</section>`;
};

/* ---------- D. KRM / UKRM ---------- */
const krmSlide = () => {
  const P = 100, c1 = 0.75, c2 = 0.95, tg = c => Math.sqrt(1 - c * c) / c, Q = P * (tg(c1) - tg(c2));
  const steps = [5, 10, 10, 15, 15];
  const kmOf = q => q <= 12 ? 'CJ19-25' : 'CJ19-32';
  const left = `<div class="panel-l" style="gap:14px">
    <div style="font:800 19px Archivo">KRM parametrlari</div>
    <div class="modes" style="margin:0;width:100%"><span class="on" style="flex:1;justify-content:center"><b>1</b>Hisoblash</span><span style="flex:1;justify-content:center"><b>2</b>Qo‘lda: kvar</span></div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">${[['Faol quvvat', '100 kW'], ['cos φ hozir', '0,75'], ['cos φ maqsad', '0,95']].map(([l, v]) => `<div><div class="fl" style="font-size:10.5px">${l}</div><div class="field mono" style="padding:0 10px">${v}</div></div>`).join('')}</div>
    <div style="border-radius:16px;background:#0B0B0B;color:#fff;padding:14px 16px"><div style="font:500 12px Geist;color:rgba(255,255,255,.6)">Kerakli quvvat · namuna hisob</div><div style="font:850 34px Archivo;margin-top:2px">≈ ${Math.round(Q)} kvar</div><div style="font:500 12px 'Geist Mono';color:rgba(255,255,255,.6);margin-top:4px">Q = P · (tg φ₁ − tg φ₂)</div></div>
    <div class="hint" style="background:#FFF3D6;color:#6b4a00;margin-top:-4px">Hisob usuli va zaxira — texnik elektriklar tasdiqlaydi. Qo‘lda rejimda elektrik kvar’ni o‘zi kiritadi.</div>
    <div><div class="fl">Pog‘onalar · ${steps.length} ta · jami ${steps.reduce((a, b) => a + b, 0)} kvar</div><div style="display:flex;gap:6px;flex-wrap:wrap">${steps.map((q, i) => `<span class="chip ${i === 3 ? 'sel' : ''}" style="height:32px">C${i + 1} · ${q}</span>`).join('')}<span class="chip out" style="height:32px">+</span></div></div>
    <div><div class="fl">Kontroller</div><div class="pc" style="background:#fff;box-shadow:inset 0 0 0 1.5px #E3E3E3"><img src="${X}jkw9.png" alt=""><div><img src="img/logo-upower.png" style="height:10px;display:block" alt=""><div class="t" style="margin-top:4px">JKW9-12J</div><div class="m">12 pog‘ongacha · yoki PFR-12</div></div></div></div></div>`;
  // montaj paneli
  const W = 560, H = 640; const col0 = 1;
  const col = i => 82 + i * 99;
  let m = `<rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="#cfd3d7"/><rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="8" fill="#eceef0" stroke="#bfc4c9"/>`;
  [140, 350].forEach(y => { m += `<rect x="34" y="${y}" width="${W - 68}" height="22" rx="3" fill="#d6d9dc" stroke="#c3c7cb"/>` + Array.from({ length: 22 }, (_, k) => `<rect x="${44 + k * 22}" y="${y + 4}" width="12" height="14" rx="2" fill="#c6cacd"/>`).join(''); });
  m += `<image href="${X}nh1.png" x="40" y="40" width="96" height="88"/><image href="${X}nh1.png" x="140" y="40" width="96" height="88"/><image href="${X}nh1.png" x="240" y="40" width="96" height="88"/>`;
  m += `<g transform="translate(372 52)"><rect width="150" height="64" rx="8" fill="#fff" stroke="#bfc4c9"/><text x="75" y="28" text-anchor="middle" font-family="Geist" font-weight="700" font-size="13" fill="#333">TA1 · MSQ</text><text x="75" y="46" text-anchor="middle" font-family="Geist" font-size="11" fill="#777">tok transformatori</text></g>`;
  steps.forEach((q, i) => {
    const x = col(i);
    m += `<rect x="${x - 14}" y="176" width="28" height="56" rx="4" fill="#fff" stroke="#9aa1a8"/><rect x="${x - 8}" y="182" width="16" height="22" rx="3" fill="#2b2f35"/>`;
    m += `<image href="${X}cj19.png" x="${x - 30}" y="236" width="60" height="64"/>`;
    m += `<image href="${X}bsmj.png" x="${x - 30}" y="392" width="60" height="${q >= 15 ? 200 : q >= 10 ? 184 : 166}" preserveAspectRatio="xMidYMax meet"/>`;
    const tag = (y, t, c, w = 48) => `<g transform="translate(${x - w / 2} ${y})"><rect width="${w}" height="17" rx="3" fill="#fff" stroke="#16191d" stroke-width=".8"/><rect width="${w}" height="5" rx="1.5" fill="${c}"/><text x="${w / 2}" y="14" text-anchor="middle" font-family="Geist Mono" font-weight="700" font-size="9.5" fill="#16191d">${t}</text></g>`;
    m += tag(152, 'FU' + (i + 1), '#5d6774') + tag(306, 'KM' + (i + 1), '#2F6FDB') + tag(600, `C${i + 1}·${q}kvar`, '#F70001', 84);
    if (i === 3) m += `<rect x="${x - 44}" y="146" width="88" height="478" rx="10" fill="none" stroke="#F70001" stroke-width="2.5"/>`;
  });
  const panel = `<div style="background:#fff;padding:18px;display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font:800 18px Archivo">Montaj paneli</span><span class="tag" style="background:#F2F2F2">o‘lchamlar taxminiy</span></div>
    <div style="display:flex;gap:16px;align-items:flex-start"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block">${m}</svg>
      <div style="display:flex;flex-direction:column;gap:8px;align-items:center;padding-top:20px"><div style="width:120px;height:140px;border-radius:12px;border:2px dashed #bbb;display:grid;place-items:center"><img src="${X}jkw9.png" style="width:96px" alt=""></div><div style="font:600 12px/1.3 Geist;color:#555;text-align:center">Eshikda:<br>JKW9-12J</div></div></div></div>`;
  // sxema
  let g = '';
  g += bus(30, 470, 40, '') + txt(250, 31, 'Shina 0,4 kV', { s: 12, wt: 600, c: '#444' }) + `<circle cx="80" cy="40" r="9" fill="#fff" stroke="${S.c}" stroke-width="2"/><circle cx="92" cy="40" r="9" fill="none" stroke="${S.c}" stroke-width="2"/>` + txt(70, 70, 'TA1', { f: 'Geist Mono', wt: 700, s: 12, c: S.c });
  g += box(330, 64, 140, 50, 'JKW9-12J', 'kontroller', { fill: '#FFF5F5', c: S.r }) + ln(101, 40, 101, 89, { c: S.r, w: 1.4, d: '4 3' }) + ln(101, 89, 330, 89, { c: S.r, w: 1.4, d: '4 3' });
  g += fu(200, 40, 70, 'QS1') + ln(200, 110, 200, 150) + bus(60, 470, 150, '');
  steps.forEach((q, i) => {
    const x = 90 + i * 88;
    g += fu(x, 150, 56, 'FU' + (i + 1)) + km(x, 206, 56, 'KM' + (i + 1), '') + cap(x, 262, 'C' + (i + 1), q + ' kvar');
    g += ln(400, 114, 400, 132, { c: S.r, w: 1.2, d: '3 3' }) + ln(x + 22, 132, 400, 132, { c: S.r, w: 1.2, d: '3 3' }) + ln(x + 22, 132, x + 22, 226, { c: S.r, w: 1.2, d: '3 3' });
  });
  const right = `<div class="panel-r" style="gap:12px"><div style="font:800 18px Archivo">Bir chiziqli sxema</div>${sldWrap(500, 340, g)}
    <div style="font:800 16px Archivo;margin-top:4px">Ro‘yxat</div>
    <div style="display:flex;flex-direction:column;gap:6px">${[['jkw9', 'Upower JKW9-12J', '× 1'], ['cj19', 'Kontaktor CJ19-25 (12 kvar) / CJ19-32 (18 kvar)', '× 3 / × 2'], ['bsmj', 'BSMJ 0,45-5-3 / -10-3 / -15-3', '× 1 / 2 / 2'], ['nh1', 'NH1 saqlagich ushlagichi', '× 3']].map(([k, n, q]) => `<div style="display:grid;grid-template-columns:38px 1fr auto;gap:10px;align-items:center;padding:5px 8px 5px 5px;border-radius:10px;background:#F6F6F6"><img src="${X}${k}.png" style="width:38px;height:38px;object-fit:contain;background:#fff;border-radius:8px" alt=""><span style="font:600 12.5px/1.25 Geist">${n}</span><b style="font:700 12px 'Geist Mono'">${q}</b></div>`).join('')}</div>
    <div class="hint">Kontaktor va kondensator mosligi katalogdagi kvar bo‘yicha tekshiriladi (CJ19-25 — 12 kvar, kartochka). Narx — saytdan.</div></div>`;
  const inner = `<div class="app nobb"><div class="tb">${LOGO}<span class="sep"></span><span class="pname">Shchit konstruktori</span><span class="proj"><span class="dot"></span>Sex · UKRM 55 kvar</span><div class="modes"><span class="on"><b>1</b>Yig‘ish</span><span><b>2</b>Markirovka</span><span><b>3</b>Natija</span></div><span class="btn red">PDF va ro‘yxat ${ar()}</span></div>
    <div class="mid" style="grid-template-columns:400px 1fr 540px">${left}${panel}${right}</div></div>`;
  return `<section class="slide" style="background:#E9E9E9"><div class="sh" style="top:40px"><div class="kick"><b>${String(PAGE).padStart(2, '0')}</b>KRM / UKRM</div><h2 style="font-size:44px;margin-top:12px">kvar hisoblanadi yoki qo‘lda kiritiladi — shkaf o‘zi yig‘iladi</h2></div>${browser(60, 160, 1800, 858, inner)}
    <div class="abs note" style="right:80px;top:128px;max-width:520px;text-align:right">Namuna: 100 kW, cos φ 0,75 → 0,95. Qiymatlar misol uchun.</div>${foot()}</section>`;
};

/* ---------- Joylashtirish ---------- */
(function insert() {
  const iStart = 4;           // "Bosh ekran" indeksi
  SLIDES.splice(iStart + 1, 0, typeSlide);
  const iShare = SLIDES.findIndex(f => String(f).includes("head(11, 'Ulashish'"));
  SLIDES.splice(iShare + 1, 0, stabSlide, avrSlide, krmSlide);
})();

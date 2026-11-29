'use strict';
/* Slaydlar 7–16. deck.js dagi kutubxonadan foydalanadi. */

function vis(w, h, inner, bg) { return `<div style="position:relative;width:${w}px;height:${h}px;border-radius:20px;overflow:hidden;background:${bg || 'radial-gradient(ellipse at 50% 40%,#FBFBFB,#E7E7E7)'}">${inner}</div>`; }
function fitPanel(rows, o, bw, bh) { const p0 = panelSVG(rows, o); const px = Math.min(bw / p0.W, bh / p0.H); return panelEl(rows, px, o); }

/* 7. Sudrab qo'yish detallari */
SLIDES.push(() => {
  const BW = 512, BH = 470;
  // a) joy bor
  const ghost = Object.assign(D('ycb7_1p', 'C16', 'QF14', '', '', 'socket', 6), { ghost: true });
  const rowsA = [{ items: [ROWS[1].items[3], ROWS[1].items[4], ROWS[1].items[5], ghost] }];
  const uA = used({ items: rowsA[0].items.slice(0, 3) }); const oA = { mods: 7, noPlus: true, hl: [{ r: 0, x: uA, w: ghost.w, c: '#1FA34A' }] };
  const peA = fitPanel(rowsA, oA, BW - 40, 300); const gA = peA.p.geo[0], pxA = peA.w / peA.p.W;
  const lA = (BW - peA.w) / 2, tA = 150;
  const visA = vis(BW, BH, `<div class="abs" style="left:${lA}px;top:${tA}px">${peA.html}</div>
     <div class="pc drag abs" style="left:26px;top:22px;width:270px;transform:rotate(-2.5deg)"><img src="img/card/ycb7_1p.png" alt=""><div><div class="t">YCB7-63N 1P</div><div class="m">C16 · 6 kA · 17,8 mm</div><div class="p">12 600 so‘m</div></div><span class="grip">${ic('grip', 18)}</span></div>
     <div class="abs" style="left:${Math.round(lA + (gA.x0 + uA + ghost.w / 2) * pxA) - 92}px;top:${Math.round(tA + (gA.cy + gA.CH) * pxA) + 12}px;background:#1FA34A;color:#fff;border-radius:10px;padding:7px 12px;font:600 13px Geist;white-space:nowrap">${ic('check', 14, 2.6)} Joy bor · 17,8 mm</div>`);
  // b) joy yetmaydi
  const rowsB = [{ items: ROWS[0].items.slice(6, 10) }];
  const uB = used(rowsB[0]); const oB = { mods: 6, noPlus: true, hl: [{ r: 0, x: uB, w: 6 * U - uB, c: '#F70001', dash: true }] };
  const peB = fitPanel(rowsB, oB, BW - 60, 260); const lB = (BW - peB.w) / 2, tB = 120;
  const visB = vis(BW, BH, `<div class="abs" style="left:${lB}px;top:${tB}px">${peB.html}</div>
     <div class="abs" style="right:24px;top:18px;transform:rotate(3deg);filter:drop-shadow(0 14px 20px rgba(0,0,0,.25))">${deviceEl(D('ycb7_4p', 'C40', 'QF', '', '', '', 0), 1.25)}</div>
     <div class="pop" style="left:24px;right:24px;bottom:22px;padding:16px 18px;display:flex;flex-direction:column;gap:10px">
       <div style="display:flex;gap:10px;align-items:center;font:700 15px Geist"><span style="color:#F70001">${ic('warn', 20, 2)}</span>Bu qatorda ${mmf(r2(6 * U - uB))} mm bo‘sh, 71,2 mm kerak</div>
       <div style="display:flex;gap:8px"><span class="btn blk" style="height:38px;padding:0 6px 0 14px;font-size:13px">2-qatorga qo‘yish ${ar()}</span><span class="btn lt" style="height:38px;font-size:13px">Yangi qator</span><span class="btn lt" style="height:38px;font-size:13px">Bekor</span></div></div>`);
  // c) variant almashtirish
  const rowsC = [{ items: ROWS[0].items.slice(4, 7) }];
  const peC = fitPanel(rowsC, { mods: 3, noPlus: true, sel: 'QF5' }, 230, 330); const tC = 70;
  const vr = [['C10', 12600], ['C16', 12600], ['C20', 12600], ['C25', 12600], ['C32', 13900], ['C40', 13900], ['C50', 16400], ['C63', 16400]];
  const visC = vis(BW, BH, `<div class="abs" style="left:24px;top:${tC}px">${peC.html}</div>
     <div class="pop" style="right:20px;top:40px;width:240px;padding:16px;display:flex;flex-direction:column;gap:6px">
       <div style="font:600 12px Geist;color:#F70001">QF5 · YCB7-63N 1P</div><div style="font:800 17px Archivo;margin-bottom:6px">Nominalni tanlang</div>
       ${vr.map(([v, p]) => `<div style="display:flex;justify-content:space-between;align-items:center;height:34px;padding:0 10px;border-radius:9px;font:600 14px Geist;${v === 'C16' ? 'background:#0B0B0B;color:#fff' : 'background:#F5F5F5'}"><span>${v}</span><span style="font-weight:500;${v === 'C16' ? '' : 'color:#666'}">${fmt(p)} so‘m</span></div>`).join('')}
       <div style="font:400 11.5px/1.35 Geist;color:#8a8a8a;margin-top:4px">Saytda mavjud variantlar va narxlar</div></div>`);
  const box = (n, title, text, v) => `<div class="card" style="padding:28px;display:flex;flex-direction:column;gap:16px">${v}
     <div style="display:flex;gap:14px;align-items:center;margin-top:6px"><span style="width:34px;height:34px;border-radius:50%;background:#F70001;color:#fff;display:grid;place-items:center;font:700 15px 'Geist Mono'">${n}</span><h3 style="font-size:27px">${title}</h3></div>
     <p class="lead" style="font-size:18px;margin:0">${text}</p></div>`;
  return `<section class="slide">${head(6, 'Yig‘ish · detallar', 'Sudrab qo‘yasiz — qolganini konstruktor hisoblaydi')}
    <div class="abs" style="left:80px;right:80px;top:250px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
      ${box(1, 'Joy bor — yashil', 'Qurilma qo‘yiladigan joy oldindan yonadi. Eni katalogdan olinadi (YCB7-63N — 17,8 mm), qator sig‘imi va ID avtomatik.', visA)}
      ${box(2, 'Joy yetmasa — taklif', 'Xato chiqmaydi: konstruktor boshqa qatorni yoki yangi qatorni taklif qiladi.', visB)}
      ${box(3, 'Nominal — bir bosishda', 'Faqat saytda bor variantlar chiqadi, narxi yonida. Ro‘yxat va jami summa darrov yangilanadi.', visC)}
    </div>${foot()}</section>`;
});

/* 8. Katalog va mahsulot kartasi */
SLIDES.push(() => {
  const P = PRODUCTS.ycb7_1p;
  const cat = `<div class="abs" style="left:80px;top:250px;width:380px;height:760px;border-radius:24px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.10)">${catalogPanel({})}</div>`;
  const vr = P.variants.filter(v => v[0].startsWith('C'));
  const detail = `<div class="abs card" style="left:500px;top:250px;width:760px;height:760px;padding:36px;display:grid;grid-template-columns:300px 1fr;gap:34px;box-shadow:0 20px 50px rgba(0,0,0,.10)">
    <div style="display:flex;flex-direction:column;gap:14px">
      <div style="height:300px;border-radius:20px;background:#F6F6F6;display:grid;place-items:center"><img src="${P.img}" style="width:260px;height:260px;object-fit:contain" alt=""></div>
      <div style="display:flex;gap:8px">${['img/card/ycb7_1p.png', 'img/front/ycb7_1p.png', 'img/card/ycb7_2p.png'].map((k, i) => `<div style="flex:1;height:84px;border-radius:14px;background:#F6F6F6;display:grid;place-items:center;${i === 1 ? 'box-shadow:inset 0 0 0 2px #0B0B0B' : ''}"><img src="${k}" style="width:70px;height:70px;object-fit:contain" alt=""></div>`).join('')}</div>
      <div style="background:#F6F6F6;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px">
        <div style="display:flex;justify-content:space-between;font:500 14px Geist"><span style="color:#7c7c7c">Qutblar soni</span><b>1P</b></div>
        <div style="display:flex;justify-content:space-between;font:500 14px Geist"><span style="color:#7c7c7c">Uzish qobiliyati</span><b>6 kA</b></div>
        <div style="display:flex;justify-content:space-between;align-items:center;font:500 14px Geist"><span style="color:#7c7c7c">Eni</span><span><b>17,8 mm</b> <span class="tag ok" style="height:22px;margin-left:4px">katalog</span></span></div>
        <div style="display:flex;justify-content:space-between;align-items:center;font:500 14px Geist"><span style="color:#7c7c7c">Old ko‘rinish rasmi</span><span class="tag ok" style="height:22px">Drive · PNG</span></div>
      </div></div>
    <div style="display:flex;flex-direction:column;gap:16px">
      <img src="img/logo-cnc.png" style="height:34px;align-self:flex-start" alt="CNC Electric">
      <div style="font:800 34px/1.08 Archivo">Avtomatik o‘chirgich<br>YCB7-63N 1P</div>
      <div style="font:500 15px Geist;color:#7c7c7c">Saytdagi nom: “Автоматический выключатель YCB7-63N 1P C16A 6kA”</div>
      <div><div class="fl">Nominal · narx</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
        ${vr.map(([v, p]) => `<div style="border-radius:12px;padding:10px 10px;${v === 'C16' ? 'background:#0B0B0B;color:#fff' : 'background:#F5F5F5'}"><div style="font:800 17px Archivo">${v}</div><div style="font:500 12px Geist;opacity:.75;margin-top:2px">${fmt(p)}</div></div>`).join('')}</div>
        <div style="font:500 13px Geist;color:#8a8a8a;margin-top:10px">B-xarakteristika ham bor: B2, B6, B10, B16, B25</div></div>
      <div style="display:flex;align-items:baseline;gap:12px;margin-top:4px;white-space:nowrap"><span style="font:850 38px Archivo">12 600 so‘m</span><span style="font:500 13px Geist;color:#8a8a8a">C16 · ${SRC}</span></div>
      <div style="display:flex;gap:10px;margin-top:auto"><span class="btn red lg" style="flex:1;justify-content:space-between">Shchitga qo‘shish ${ar()}</span><span class="btn wh lg" style="padding:0 20px">Saytda ${ic('ext', 18)}</span></div>
    </div></div>`;
  const pt = (icn, t, d) => `<div style="display:flex;gap:16px"><span style="flex:none;width:48px;height:48px;border-radius:15px;background:#0B0B0B;color:#fff;display:grid;place-items:center">${ic(icn, 22)}</span><div><div style="font:800 21px Archivo">${t}</div><div style="font:400 16px/1.45 Geist;color:#555;margin-top:5px">${d}</div></div></div>`;
  const right = `<div class="abs" style="left:1300px;top:262px;width:540px;display:flex;flex-direction:column;gap:30px">
    ${pt('globe', 'Sayt bilan bir xil', 'Nom, rasm, variant va narx avantagroup.uz dan. Konstruktorda alohida narx saqlanmaydi.')}
    ${pt('layers', 'Faqat shchitga sig‘adigan', 'Katalogda modulli qurilmalar: avtomat, difavtomat, rele, faza almashtirgich.')}
    ${pt('filter', 'Brendlar aralashmaydi', 'CNC Electric, Upower, DigiTOP — har biri alohida bo‘limda, o‘z logotipi bilan.')}
    ${pt('info', 'Har maydonning holati bor', 'Tekshirilgan qiymat oddiy ko‘rinadi. Manbasi yo‘q qiymat sariq belgi bilan chiqadi.')}
    <div style="border-radius:22px;background:#fff;padding:18px;display:flex;flex-direction:column;gap:10px">
      <div class="fl" style="margin:0">Boshqa brend bo‘limlari</div>
      <div style="display:flex;align-items:center;gap:12px"><img src="img/card/ps63.png" style="width:56px;height:56px;object-fit:contain;border-radius:10px;background:#F6F6F6" alt=""><div style="flex:1"><img src="img/logo-digitop.png" style="height:13px;display:block" alt="DigiTOP"><div style="font:700 14px Geist;margin-top:5px">Faza almashtirgich PS-63A M6W · 6 modul</div></div><b style="font:700 14px Geist">1 020 000</b></div>
      <div style="display:flex;align-items:center;gap:12px"><img src="img/card/vp63m2w.png" style="width:56px;height:56px;object-fit:contain;border-radius:10px;background:#F6F6F6" alt=""><div style="flex:1"><img src="img/logo-digitop.png" style="height:13px;display:block" alt="DigiTOP"><div style="font:700 14px Geist;margin-top:5px">Kuchlanish relesi VP-63A M2W · 2 modul</div></div><span style="font:500 12.5px Geist;color:#8a8a8a">narx saytdan</span></div>
      <div style="display:flex;align-items:center;gap:12px"><span style="width:56px;height:56px;border-radius:10px;background:#F6F6F6;display:grid;place-items:center;color:#aaa">${ic('layers', 24)}</span><div style="flex:1"><img src="img/logo-upower.png" style="height:13px;display:block" alt="Upower"><div style="font:500 13.5px Geist;color:#777;margin-top:5px">Modulli qurilmalar ro‘yxati katalog bo‘yicha kelishiladi</div></div></div></div>
  </div>`;
  return `<section class="slide">${head(7, 'Katalog', 'Katalog — saytning o‘zi, faqat shchit uchun')}${cat}${detail}${right}${foot()}</section>`;
});

/* 9. Markirovka rejimi */
SLIDES.push(() => {
  const X = 60, Y = 160, W = 1800, Hh = 858, cw = W - 330 - 350;
  const pe = panelEl(ROWS, 2.66, { sel: 'QF6', dim: true });
  const g = pe.p.geo[0], px = pe.w / pe.p.W;
  const left = `<div class="panel-l" style="gap:16px">
    <span class="btn blk" style="justify-content:space-between;height:48px">${ic('wand', 18)} Avto-markirovka ${ar()}</span>
    <div class="hint" style="margin-top:-6px">Qurilma turi va xonaga qarab yorliqlar o‘zi to‘ldiriladi, keyin tuzatasiz.</div>
    <div><div class="fl">Xonalar</div><div style="display:flex;flex-wrap:wrap;gap:6px">${['Oshxona', 'Mehmonxona', 'Yotoqxona', 'Bolalar xonasi', 'Hammom', 'Koridor', 'Hovli', 'Garaj', 'Butun uy', '+ O‘zingiz'].map(r => `<span class="chip ${r === 'Mehmonxona' ? 'on' : ''}" style="height:30px">${r}</span>`).join('')}</div></div>
    <div><div class="fl">Yuklama</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">${[['socket', 'Rozetka'], ['bulb', 'Yoritish'], ['ac', 'Konditsioner'], ['oven', 'Duxovka'], ['washer', 'Kir yuvish'], ['boiler', 'Suv isitgich'], ['floor', 'Issiq pol'], ['pump', 'Nasos'], ['gate', 'Darvoza']].map(([i, t]) => `<div style="height:64px;border-radius:12px;background:${i === 'ac' ? '#0B0B0B' : '#F5F5F5'};color:${i === 'ac' ? '#fff' : '#222'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font:600 11.5px Geist">${ic(i, 22)}${t}</div>`).join('')}</div></div>
    <div><div class="fl">Guruh ranglari</div><div style="display:flex;flex-direction:column;gap:6px">${[[6, 'Rozetkalar'], [3, 'Yoritish'], [5, 'Iqlim, maishiy texnika'], [2, 'Oshxona texnikasi, issiq pol']].map(([c, t]) => `<div style="display:flex;align-items:center;gap:10px;font:500 13px Geist"><span style="width:18px;height:18px;border-radius:6px;background:${PAL[c].h}"></span>${t}</div>`).join('')}</div></div>
  </div>`;
  const sel = ROWS[0].items[6];
  const pL = Math.round(cw / 2 - pe.w / 2), pT = Math.round(360 - pe.h / 2);
  const popX = pL + Math.round((g.x0 + used({ items: ROWS[0].items.slice(0, 7) })) * px) + 16, popTop = pT + Math.round((g.y0 + g.LH + 3) * px) + 6;
  const canvas = `<div class="canvas">
     <div class="ctools"><span class="tool">${ic('minus', 16)}<span class="mono">120%</span>${ic('plus', 16)}</span><span class="tool">${ic('eye', 17)} Qurilmalarni xiralashtirish</span></div>
     <div style="left:${Math.round(cw / 2 - pe.w / 2)}px;top:${Math.round(360 - pe.h / 2)}px">${pe.html}</div>
     <div class="pop" style="left:${popX}px;top:${popTop}px;width:330px;padding:16px;display:flex;flex-direction:column;gap:10px"><span style="position:absolute;left:-8px;top:22px;width:16px;height:16px;background:#fff;transform:rotate(45deg);border-radius:3px"></span>
        <div style="display:flex;justify-content:space-between;align-items:center"><span style="font:700 13px 'Geist Mono';color:#F70001">QF6 · C16</span><span style="font:500 12px Geist;color:#1FA34A">${ic('check', 13, 2.6)} matn sig‘di</span></div>
        <div class="field" style="background:#fff;box-shadow:inset 0 0 0 2px #0B0B0B;font-size:16px;font-weight:600">Konditsioner<span style="width:2px;height:20px;background:#F70001;margin-left:-4px"></span></div>
        <div style="display:flex;gap:6px">${['socket', 'bulb', 'ac', 'oven', 'washer', 'boiler'].map(i => `<span style="width:40px;height:36px;border-radius:9px;display:grid;place-items:center;background:${i === 'ac' ? '#0B0B0B' : '#F2F2F2'};color:${i === 'ac' ? '#fff' : '#333'}">${ic(i, 19)}</span>`).join('')}<span style="width:40px;height:36px;border-radius:9px;display:grid;place-items:center;background:#F2F2F2">${ic('dots', 19)}</span></div>
        <div style="display:flex;gap:6px;align-items:center">${PAL.map((c, i) => `<span style="width:26px;height:26px;border-radius:8px;background:${c.h};${i === 5 ? 'box-shadow:0 0 0 2px #fff,0 0 0 4px #0B0B0B' : ''}"></span>`).join('')}</div>
        <div style="display:flex;gap:6px"><span class="chip on" style="height:30px">Mehmonxona</span><span class="chip" style="height:30px">Xonani o‘zgartirish</span></div>
     </div>
     <div style="left:50%;bottom:16px;transform:translateX(-50%)" class="tool">Yorliqni bosing — shu yerning o‘zida tahrirlanadi</div>
    </div>`;
  const right = `<div class="panel-r">
    <div style="font:800 20px Archivo">Yorliq sozlamalari</div>
    <div><div class="fl">Yorliq balandligi</div><div style="display:flex;gap:8px;align-items:center"><div class="field" style="flex:1;font-family:'Geist Mono'">20 mm</div><span class="ibtn">${ic('minus', 16)}</span><span class="ibtn">${ic('plus', 16)}</span></div>
      <div class="hint" style="margin-top:8px">Shchitdagi yorliq oynasini lineyka bilan o‘lchab kiriting.</div></div>
    <div><div class="fl">Yorliqda ko‘rsatish</div>${[['ID va nominal', true], ['Belgi', true], ['Xona', true], ['Narx', false]].map(([t, on]) => `<div style="display:flex;justify-content:space-between;align-items:center;height:38px;font:500 14px Geist">${t}<span style="width:40px;height:24px;border-radius:12px;background:${on ? '#0B0B0B' : '#E2E2E2'};position:relative"><i style="position:absolute;top:3px;${on ? 'right:3px' : 'left:3px'};width:18px;height:18px;border-radius:50%;background:#fff"></i></span></div>`).join('')}</div>
    <div><div class="fl">Yorliq tili</div><div style="display:flex;gap:6px"><span class="chip on">O‘zbekcha</span><span class="chip">Русский</span></div><div class="hint" style="margin-top:8px">Interfeys tilidan alohida: elektrik o‘zbekcha ishlaydi, mijozga ruscha yorliq chiqaradi.</div></div>
    <div><div class="fl">Ko‘rinish</div><div style="padding:12px;border-radius:12px;background:#F6F6F6;display:grid;place-items:center">${stripEl(ROWS[0].items.slice(5, 9), 20, 3.1)}</div></div>
  </div>`;
  const inner = `<div class="app nobb">${topbar(2, { done: [1] })}<div class="mid" style="grid-template-columns:330px 1fr 350px">${left}${canvas}${right}</div></div>`;
  return `<section class="slide" style="background:#E9E9E9"><div class="sh" style="top:40px"><div class="kick"><b>${String(PAGE).padStart(2, '0')}</b>Markirovka rejimi</div><h2 style="font-size:44px;margin-top:12px">Yorliq shchitning o‘zida tahrirlanadi</h2></div>${browser(X, Y, W, Hh, inner)}${foot()}</section>`;
});

/* 10. Tekshiruv va tavsiya */
SLIDES.push(() => {
  const item = (sev, t, d, act) => { const c = { err: '#F70001', warn: '#F29900', info: '#8a8a8a', ok: '#1FA34A' }[sev]; const icn = { err: 'warn', warn: 'warn', info: 'info', ok: 'check' }[sev];
    return `<div style="display:flex;gap:14px;padding:16px;border-radius:16px;background:#F7F7F7"><span style="color:${c};flex:none;margin-top:1px">${ic(icn, 22, 2)}</span><div style="flex:1"><div style="font:700 16px/1.35 Geist">${t}</div><div style="font:400 14px/1.45 Geist;color:#666;margin-top:3px">${d}</div>${act ? `<div style="display:flex;gap:8px;margin-top:10px">${act}</div>` : ''}</div></div>`; };
  const checks = `<div class="abs card" style="left:80px;top:256px;width:820px;height:750px;padding:32px;display:flex;flex-direction:column;gap:14px;box-shadow:0 20px 50px rgba(0,0,0,.08)">
    <div style="display:flex;align-items:center;justify-content:space-between"><div style="font:800 28px Archivo">Tekshiruv</div><div style="display:flex;gap:8px"><span class="tag" style="background:#F2F2F2">${ic('check', 14, 2.6)} Xato 0</span><span class="tag warn">Ogohlantirish 2</span><span class="tag" style="background:#F2F2F2">Eslatma 2</span></div></div>
    ${item('warn', 'QF9: matn 3 qatorga bo‘lindi va kichraydi', '“Kir yuvish mashinasi” 1 modulli yorliqqa sig‘ishi uchun shrift 2,3 mm gacha tushdi.', '<span class="chip" style="height:30px">“Kir yuvish” deb qisqartirish</span><span class="chip" style="height:30px">Shunday qoldirish</span>')}
    ${item('warn', 'KV1 (PS-63A M6W): eni modul sonidan hisoblandi', 'Kartochkada “6 modul” deb yozilgan, mm yo‘q. Hisob: 6 × 18 = 108 mm. Chopdan keyin lineyka bilan tekshiring.', '')}
    ${item('info', 'QF4 va QF11 — ikkalasi ham “Yoritish”', 'Xona har xil: Butun uy va Hovli. Yorliqda xona ko‘rinib turadi.', '')}
    ${item('info', `2-qatorda ${mmf(r2(324 - used(ROWS[1])))} mm bo‘sh`, 'Yana 7 ta YCB7-63N 1P (17,8 mm) sig‘adi. Bo‘sh joyga zaglushka qo‘yish mumkin.', '<span class="chip" style="height:30px">Zaglushka qo‘shish</span>')}
    ${item('ok', 'Hamma qurilmada yorliq va ID bor', 'Takror ID yo‘q, qatorlar sig‘imidan oshmagan.', '')}
    <div style="margin-top:auto;font:400 14px/1.45 Geist;color:#8a8a8a">Bu tekshiruvlar faqat ma’lumot to‘liqligi va joylashuvga tegishli. Elektr qoidasi emas.</div></div>`;
  const rec = `<div class="abs" style="left:940px;top:256px;width:900px;height:750px;border-radius:26px;background:#0B0B0B;color:#fff;padding:36px;display:flex;flex-direction:column;gap:18px;overflow:hidden">
    <div style="display:flex;align-items:center;justify-content:space-between"><div style="font:800 28px Archivo">Elektr tavsiyasi</div><span class="tag" style="background:rgba(255,255,255,.12);color:#fff">Namuna maket · qoidalar kutilmoqda</span></div>
    <div style="border-radius:20px;background:#fff;color:#0B0B0B;padding:24px;display:flex;flex-direction:column;gap:14px">
      <div style="display:flex;gap:12px;align-items:center"><span style="width:40px;height:40px;border-radius:12px;background:#FFE9E5;color:#C40F0F;display:grid;place-items:center">${ic('sparkle', 20)}</span><div style="font:700 18px Geist">QF13 · Issiq pol</div><span class="tag warn" style="margin-left:auto">ko‘rib chiqing</span></div>
      <div style="display:grid;grid-template-columns:140px 1fr;gap:10px 16px;font:500 15px/1.45 Geist">
        <span style="color:#8a8a8a">Taklif</span><span>[qoidalar jadvalidan olinadi]</span>
        <span style="color:#8a8a8a">Asos</span><span>[masalan: kabel kesimi va materiali — elektrik kiritgan qiymat]</span>
        <span style="color:#8a8a8a">Manba</span><span>Texnik elektriklar qoidalari, versiya va sana</span></div>
      <div style="display:flex;gap:8px"><span class="btn blk" style="height:38px;font-size:13px;padding:0 14px">Qabul qilish</span><span class="btn lt" style="height:38px;font-size:13px">O‘zim tanlayman</span></div></div>
    <div style="display:flex;flex-direction:column;gap:14px;margin-top:6px">
      ${[['Tanlov elektrikda qoladi', 'Konstruktor taklif qiladi va tekshiradi, o‘zi tanlamaydi. Bu interfeysda ochiq yoziladi.'], ['Har tavsiya yonida asos', 'Nima uchun shunday: kabel, yuklama, hujjat — bir qarashda ko‘rinadi.'], ['Qoidalar kodda emas, jadvalda', 'Jadvalni kompaniyaning texnik elektriklari yozadi va tasdiqlaydi.'], ['Tavsiya ishni to‘xtatmaydi', 'Elektrik o‘z tanlovini qoldirsa ham, loyiha saqlanadi va PDF chiqadi.']].map(([t, d]) => `<div style="display:flex;gap:14px"><span style="color:#F70001;flex:none">${ic('check', 22, 2.4)}</span><div><div style="font:700 18px Geist">${t}</div><div style="font:400 15px/1.45 Geist;color:rgba(255,255,255,.65);margin-top:3px">${d}</div></div></div>`).join('')}
    </div>
    <div style="margin-top:auto;font:400 13.5px/1.45 Geist;color:rgba(255,255,255,.45)">Kvadrat qavsdagi matn o‘rniga qoidalar jadvalidagi qiymat chiqadi. Hozircha jadval yo‘q — maketda elektr qiymati ko‘rsatilmagan.</div></div>`;
  return `<section class="slide">${head(9, 'Tekshiruv va tavsiya', 'Xatoni chopdan oldin ko‘rsatadi, asosi bilan')}${checks}${rec}${foot()}</section>`;
});

/* 11. Natija: PDF va ro'yxat */
SLIDES.push(() => {
  const X = 60, Y = 160, W = 1800, Hh = 858;
  // spetsifikatsiya
  const agg = {}; ALL.forEach(it => { const k = it.prod + '|' + it.v; (agg[k] = agg[k] || { it, n: 0 }).n++; });
  const rows = Object.values(agg).sort((a, b) => b.it.price * b.n - a.it.price * a.n);
  const sheetW = 820, A4 = { w: 297, h: 210 }, spx = sheetW / A4.w;
  const sheet = `<div style="position:relative;width:${sheetW}px;height:${Math.round(A4.h * spx)}px;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.08),0 18px 40px rgba(0,0,0,.14);border-radius:3px">
      <svg viewBox="0 0 ${A4.w} ${A4.h}" width="${sheetW}" height="${Math.round(A4.h * spx)}" style="display:block">
        <text x="12" y="16" font-family="Archivo" font-weight="800" font-size="5">Hovli uy · 3 faza</text>
        <text x="12" y="22" font-family="Geist" font-weight="500" font-size="2.8" fill="#666">Masshtab 1:1 · yorliq balandligi 20 mm · varaq 1 / 1</text>
        ${[[ROWS[0].items.slice(0, 7), '1-qator · 1/2 qism'], [ROWS[0].items.slice(7), '1-qator · 2/2 qism'], [ROWS[1].items, '2-qator']].map(([its, lbl], i) => { const y = 36 + i * 38; const w = r2(its.reduce((a, it) => a + it.w, 0)); return `<text x="16" y="${y - 2.5}" font-family="Archivo" font-stretch="condensed" font-weight="600" font-size="3" fill="#555">${lbl} · ${w} mm</text><g transform="translate(12 ${y})">${strip(its, 20, {})}</g>
          <path d="M${12 - 4} ${y}h2.6M12 ${y - 4}v2.6M${12 + w + 1.4} ${y}h2.6M${12 + w} ${y - 4}v2.6M${12 - 4} ${y + 20}h2.6M12 ${y + 21.4}v2.6M${12 + w + 1.4} ${y + 20}h2.6M${12 + w} ${y + 21.4}v2.6" stroke="#222" stroke-width=".2" fill="none"/>`; }).join('')}
        <g transform="translate(12 190)"><path d="M0 0h100" stroke="#111" stroke-width=".25"/>${Array.from({ length: 101 }, (_, i) => `<path d="M${i} 0v${i % 10 === 0 ? -3.6 : i % 5 === 0 ? -2.4 : -1.4}" stroke="#111" stroke-width=".16"/>`).join('')}${Array.from({ length: 11 }, (_, i) => `<text x="${i * 10}" y="4" text-anchor="middle" font-family="Geist Mono" font-size="2.3">${i * 10}</text>`).join('')}
          <text x="106" y="-1" font-family="Archivo" font-weight="700" font-size="3">Tekshiruv chizg‘ichi — 100 mm</text><text x="106" y="3.4" font-family="Geist" font-size="2.4" fill="#555">Lineyka bilan o‘lchang. Farq bo‘lsa, printer masshtabini tekshiring.</text></g>
      </svg></div>`;
  const left = `<div style="background:#ECECEC;position:relative;overflow:hidden;padding:20px 28px;display:flex;flex-direction:column;gap:14px">
     <div style="display:flex;gap:8px;align-items:center"><span class="chip on">Yorliqlar</span><span class="chip">Legenda</span><span class="chip" style="color:#9a9a9a">${ic('lock', 13, 2.2)} ID nakleyka · 2-bosqich</span><span class="chip" style="color:#9a9a9a">${ic('lock', 13, 2.2)} Kabel · 2-bosqich</span>
       <span style="margin-left:auto;display:flex;gap:6px"><span class="chip out on" style="background:#0B0B0B">A4 albom</span><span class="chip out">A4 kitob</span><span class="chip out">A3</span></span></div>
     <div style="display:grid;place-items:center;flex:1">${sheet}</div>
     <div style="display:flex;gap:10px;align-items:center;justify-content:center;font:500 14px Geist;color:#555"><span class="tag" style="background:#fff">1-qator ${mmf(used(ROWS[0]))} mm — A4 ga sig‘madi, avtomatik ikkiga bo‘lindi</span>${ic('print', 18)} Printerda <b style="margin:0 4px">100%</b> yoki <b style="margin:0 4px">Haqiqiy o‘lcham</b> ni tanlang · chopdan keyin chizg‘ichni o‘lchang</div></div>`;
  const right = `<div class="panel-r" style="gap:12px">
     <div style="display:flex;justify-content:space-between;align-items:baseline"><div style="font:800 22px Archivo">Qurilmalar ro‘yxati</div><span style="font:500 13px Geist;color:#8a8a8a">${ALL.length} ta</span></div>
     <div style="display:flex;flex-direction:column;gap:6px">${rows.map(({ it, n }) => { const P = PRODUCTS[it.prod]; return `<div style="display:grid;grid-template-columns:40px 1fr auto;gap:10px;align-items:center;padding:5px 8px 5px 5px;border-radius:12px;background:#F6F6F6">
        <img src="${P.img}" style="width:40px;height:40px;object-fit:contain;border-radius:8px;background:#fff" alt=""><div><div style="font:700 13px/1.25 Geist">${esc(P.title)} ${esc(it.v)}</div><div style="font:400 12px Geist;color:#888">${n} × ${fmt(it.price)}</div></div><b style="font:700 13.5px Geist">${fmt(it.price * n)}</b></div>`; }).join('')}</div>
     <div style="margin-top:auto;border-top:1px solid #EAEAEA;padding-top:12px;display:flex;justify-content:space-between;align-items:baseline"><span style="font:600 14px Geist">Jami</span><span style="font:850 28px Archivo">${fmt(TOTAL)} so‘m</span></div>
     <div style="font:400 12px Geist;color:#8a8a8a;margin-top:-8px;text-align:right">Narxlar ${SRC} · har ochilganda saytdan yangilanadi</div>
     <span class="btn red" style="justify-content:space-between;height:50px;font-size:16px">${ic('pdf', 20)} PDF yuklab olish ${ar()}</span>
     <span class="btn blk" style="justify-content:space-between;height:50px;font-size:16px">${ic('cart', 20)} avantagroup.uz savatiga ${ar()}</span></div>`;
  const inner = `<div class="app nobb">${topbar(3, { done: [1, 2] })}<div class="mid" style="grid-template-columns:1fr 430px">${left}${right}</div></div>`;
  return `<section class="slide" style="background:#E9E9E9"><div class="sh" style="top:40px"><div class="kick"><b>${String(PAGE).padStart(2, '0')}</b>Natija</div><h2 style="font-size:44px;margin-top:12px">1:1 chop varag‘i va narxli ro‘yxat — bitta ekranda</h2></div>${browser(X, Y, W, Hh, inner)}${foot()}</section>`;
});

/* 12. Ulashish va uy egasi sahifasi */
SLIDES.push(() => {
  // dekorativ QR (skanerlanmaydi)
  let q = ''; const N = 25, cs = 7.2; let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const finder = (x, y) => `<rect x="${x * cs}" y="${y * cs}" width="${7 * cs}" height="${7 * cs}" fill="#0B0B0B"/><rect x="${(x + 1) * cs}" y="${(y + 1) * cs}" width="${5 * cs}" height="${5 * cs}" fill="#fff"/><rect x="${(x + 2) * cs}" y="${(y + 2) * cs}" width="${3 * cs}" height="${3 * cs}" fill="#0B0B0B"/>`;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const inF = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9); if (!inF && rnd() > .52) q += `<rect x="${x * cs}" y="${y * cs}" width="${cs}" height="${cs}" fill="#0B0B0B"/>`; }
  q = `<svg width="${N * cs}" height="${N * cs}" viewBox="0 0 ${N * cs} ${N * cs}">${q}${finder(0, 0)}${finder(N - 7, 0)}${finder(0, N - 7)}</svg>`;
  const modal = `<div class="abs card" style="left:80px;top:256px;width:900px;height:750px;padding:40px;display:flex;flex-direction:column;gap:22px;box-shadow:0 30px 70px rgba(0,0,0,.12)">
    <div style="display:flex;justify-content:space-between;align-items:center"><div style="font:800 32px Archivo">Loyihani ulashish</div><span class="ibtn" style="transform:rotate(45deg)">${ic('plus', 18)}</span></div>
    <div style="display:grid;grid-template-columns:1fr 220px;gap:28px">
      <div style="display:flex;flex-direction:column;gap:16px">
        <div><div class="fl">Ssilka</div><div style="display:flex;gap:8px"><div class="field" style="flex:1;font-family:'Geist Mono';font-size:15px">panel.avantagroup.uz/p/•••••</div><span class="btn blk" style="padding:0 16px">${ic('copy', 17)} Nusxa</span></div></div>
        <div><div class="fl">Kim uchun</div>
          <div style="display:flex;flex-direction:column;gap:8px">
            <div style="display:flex;gap:14px;align-items:center;padding:14px;border-radius:14px;box-shadow:inset 0 0 0 2px #0B0B0B"><span style="width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 7px #0B0B0B"></span><div><div style="font:700 16px Geist">Uy egasi — faqat ko‘rish</div><div style="font:400 13.5px Geist;color:#777;margin-top:2px">Shchit, yorliqlar va qaysi avtomat qayerga</div></div></div>
            <div style="display:flex;gap:14px;align-items:center;padding:14px;border-radius:14px;background:#F6F6F6"><span style="width:22px;height:22px;border-radius:50%;box-shadow:inset 0 0 0 2px #bbb"></span><div><div style="font:700 16px Geist">Elektrik — nusxa olib tahrirlash</div><div style="font:400 13.5px Geist;color:#777;margin-top:2px">Asl loyiha o‘zgarmaydi</div></div></div>
          </div></div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:10px"><div style="padding:16px;border-radius:18px;background:#fff;box-shadow:inset 0 0 0 1.5px #E3E3E3">${q}</div><div style="font:500 12.5px Geist;color:#8a8a8a;text-align:center">QR shchit eshigiga<br>yopishtiriladi</div></div>
    </div>
    <div style="display:flex;gap:10px"><span class="btn red lg" style="flex:1;justify-content:space-between">Telegram’da yuborish ${ar()}</span><span class="btn wh lg" style="padding:0 22px">${ic('qr', 18)} QR’ni PDF’ga qo‘shish</span></div>
    <div style="margin-top:auto;font:400 14px/1.45 Geist;color:#8a8a8a">5-bosqich. Loyiha qayerda saqlanishi (ssilka ichida yoki serverda) hali tanlanmagan. QR — namunaviy rasm.</div></div>`;
  const ph = (x, y, inner) => `<div class="phone" style="left:${x}px;top:${y}px"><div class="scr"><div class="notch"></div>${inner}</div></div>`;
  const mini = panelEl(ROWS, 0.78, { noPlus: true });
  const list = ALL.filter(it => it.kind !== 'ps').slice(1, 9).map(it => `<div style="display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:12px;background:#fff"><span style="min-width:44px;height:24px;border-radius:7px;background:${PAL[it.color].h};color:${PAL[it.color].i};display:grid;place-items:center;font:700 11px 'Geist Mono'">${it.code}</span><span style="color:#222">${ic(it.icon, 17)}</span><div style="flex:1;font:600 13px/1.2 Geist">${esc(it.text)}<div style="font:400 11px Geist;color:#888">${esc(it.room || '—')}</div></div><span style="font:600 12px 'Geist Mono';color:#555">${esc(it.v)}</span></div>`).join('');
  const home = `<div class="sb"><span>9:41</span><span>●●●</span></div>
    <div style="padding:6px 16px 0;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;align-items:center"><img src="img/avanta-logo.svg" style="height:11px" alt=""><span style="font:600 11px Geist;color:#888">UZ / RU</span></div>
      <div style="font:850 26px/1.05 Archivo">Mening shchitim</div><div style="font:500 12.5px Geist;color:#777;margin-top:-6px">Hovli uy · 3 faza · 16 ta avtomat</div>
      <div style="border-radius:16px;background:#E9E9E9;padding:8px;display:grid;place-items:center;overflow:hidden">${mini.html}</div>
      <div class="search" style="height:38px;background:#fff">${ic('search', 16)} Qaysi avtomat? masalan: oshxona</div>
      <div style="display:flex;flex-direction:column;gap:6px">${list}</div></div>`;
  return `<section class="slide">${head(11, 'Ulashish', 'Elektrik ssilka yuboradi, uy egasi shchitini telefonda ko‘radi')}${modal}
    ${ph(1180, 250, home)}
    <div class="abs" style="left:1560px;top:300px;width:280px;display:flex;flex-direction:column;gap:22px">
      ${[['Qidiruv', 'Uy egasi “oshxona” deb yozadi — kerakli avtomat yonadi.'], ['Ro‘yxatdan o‘tmasdan', 'Ssilkani ochadi va ko‘radi. Ilova o‘rnatish shart emas.'], ['Elektrik bilan aloqa', 'Shchit o‘zgarsa, elektrik yangi ssilka yuboradi.']].map(([t, d]) => `<div><div style="font:800 21px Archivo">${t}</div><div style="font:400 16px/1.45 Geist;color:#555;margin-top:6px">${d}</div></div>`).join('')}
    </div>${foot()}</section>`;
});

/* 13. Mobil versiya */
SLIDES.push(() => {
  const ph = (x, inner) => `<div class="phone" style="left:${x}px;top:258px"><div class="scr"><div class="notch"></div>${inner}</div></div>`;
  const rowA = fitPanel([{ items: ROWS[0].items.slice(2, 10) }], { mods: 9, sel: 'QF5' }, 296, 260);
  const bar = (m) => `<div style="display:flex;align-items:center;gap:10px;padding:8px 14px;background:#fff;border-bottom:1px solid #EEE"><img src="img/avanta-logo.svg" style="height:10px" alt=""><span style="font:800 13px Archivo">Shchit konstruktori</span><span style="margin-left:auto;display:flex;gap:4px">${[1, 2, 3].map(n => `<span style="width:22px;height:22px;border-radius:7px;display:grid;place-items:center;font:700 11px 'Geist Mono';${n === m ? 'background:#0B0B0B;color:#fff' : n < m ? 'background:#1FA34A;color:#fff' : 'background:#EEE;color:#666'}">${n < m ? '✓' : n}</span>`).join('')}</span></div>`;
  const p1 = `<div class="sb"><span>9:41</span><span>●●●</span></div>${bar(1)}
    <div style="height:300px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#FBFBFB,#E6E6E6)"><div style="position:absolute;left:${Math.round((316 - rowA.w) / 2)}px;top:52px">${rowA.html}</div>
      <div style="position:absolute;right:10px;top:10px;height:32px;font-size:12px" class="tool">1-qator · ${mmf(used(ROWS[0]))}/324 mm</div></div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:330px;background:#fff;border-radius:24px 24px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.10);padding:10px 14px;display:flex;flex-direction:column;gap:10px">
      <span style="width:40px;height:5px;border-radius:3px;background:#DDD;align-self:center"></span>
      <div class="search" style="height:38px">${ic('search', 16)} YCB7, rele…</div>
      <div style="display:flex;gap:6px"><span class="chip on" style="height:28px">CNC Electric</span><span class="chip" style="height:28px">DigiTOP</span><span class="chip" style="height:28px">Upower</span></div>
      ${['ycb7_1p', 'ycb7_2p', 'ycb7le'].map(k => { const P = PRODUCTS[k]; return `<div class="pc" style="grid-template-columns:48px 1fr auto;padding:6px 10px 6px 6px"><img src="${P.img}" style="width:48px;height:48px" alt=""><div><div class="t" style="font-size:13px">${P.title}</div><div class="p" style="font-size:12px">${fmt(minPrice(k))} so‘m${P.variants.length > 1 ? ' <small>dan</small>' : ''}</div></div><span style="width:30px;height:30px;border-radius:9px;background:#F70001;color:#fff;display:grid;place-items:center">${ic('plus', 16, 2.4)}</span></div>`; }).join('')}</div>`;
  const sel = ROWS[0].items[6];
  const p2 = `<div class="sb"><span>9:41</span><span>●●●</span></div>${bar(2)}
    <div style="height:250px;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#FBFBFB,#E6E6E6)">${(() => { const e = fitPanel([{ items: ROWS[0].items.slice(2, 10) }], { mods: 9, sel: 'QF6', dim: true }, 296, 220); return `<div style="position:absolute;left:${Math.round((316 - e.w) / 2)}px;top:22px">${e.html}</div>`; })()}</div>
    <div style="position:absolute;left:0;right:0;bottom:0;height:420px;background:#fff;border-radius:24px 24px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.10);padding:10px 16px;display:flex;flex-direction:column;gap:12px">
      <span style="width:40px;height:5px;border-radius:3px;background:#DDD;align-self:center"></span>
      <div style="display:flex;gap:14px;align-items:center"><div style="padding:8px;border-radius:12px;background:#F5F5F5">${stripEl([sel], 20, 3.6)}</div><div><div style="font:700 12px 'Geist Mono';color:#F70001">QF6 · C16</div><div style="font:800 19px Archivo;margin-top:2px">Konditsioner</div><div style="font:500 12px Geist;color:#1FA34A;margin-top:4px">${ic('check', 12, 2.6)} matn sig‘di</div></div></div>
      <div class="field" style="background:#fff;box-shadow:inset 0 0 0 2px #0B0B0B">Konditsioner</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${['Oshxona', 'Mehmonxona', 'Yotoqxona', 'Hammom', 'Hovli'].map(r => `<span class="chip ${r === 'Mehmonxona' ? 'on' : ''}" style="height:30px">${r}</span>`).join('')}</div>
      <div style="display:flex;gap:6px">${['socket', 'bulb', 'ac', 'oven', 'washer', 'boiler'].map(i => `<span style="flex:1;height:40px;border-radius:10px;display:grid;place-items:center;background:${i === 'ac' ? '#0B0B0B' : '#F2F2F2'};color:${i === 'ac' ? '#fff' : '#333'}">${ic(i, 19)}</span>`).join('')}</div>
      <div style="display:flex;gap:6px">${PAL.map((c, i) => `<span style="flex:1;height:30px;border-radius:8px;background:${c.h};${i === 5 ? 'box-shadow:0 0 0 2px #fff,0 0 0 4px #0B0B0B' : ''}"></span>`).join('')}</div>
      <div style="display:flex;gap:8px;margin-top:auto;margin-bottom:18px"><span class="btn lt" style="flex:1;justify-content:center">${ic('left', 16)} QF5</span><span class="btn lt" style="flex:1;justify-content:center">QF7 ${ic('right', 16)}</span></div></div>`;
  const p3 = `<div class="sb"><span>9:41</span><span>●●●</span></div>${bar(3)}
    <div style="padding:12px 16px;display:flex;flex-direction:column;gap:10px">
      <div style="font:850 24px Archivo">Natija</div>
      <div style="border-radius:16px;background:#fff;padding:12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 1px 0 #eee">
        <div style="font:600 11px Geist;color:#888">Chop varag‘i · A4 · 1:1</div>${stripEl(ROWS[0].items.slice(2, 10), 20, 1.86)}${stripEl(ROWS[1].items.slice(0, 4), 20, 1.86)}</div>
      <div style="border-radius:16px;background:#fff;padding:14px;display:flex;flex-direction:column;gap:8px">
        ${[['ycb7_1p', 10], ['ycb7le', 2], ['ycb7_4p', 1], ['ps63', 1]].map(([k, n]) => `<div style="display:flex;align-items:center;gap:10px"><img src="${PRODUCTS[k].img}" style="width:34px;height:34px;object-fit:contain" alt=""><span style="flex:1;font:600 12.5px Geist">${PRODUCTS[k].title}</span><b style="font:700 12.5px Geist">× ${n}</b></div>`).join('')}
        <div style="display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid #EEE;padding-top:8px;margin-top:2px"><span style="font:600 13px Geist">Jami</span><b style="font:850 20px Archivo">${fmt(TOTAL)} so‘m</b></div></div>
      <span class="btn red" style="justify-content:space-between;height:46px">${ic('pdf', 18)} PDF yuklab olish ${ar()}</span>
      <span class="btn blk" style="justify-content:space-between;height:46px">${ic('cart', 18)} Savatga ${ar()}</span>
      <span class="btn wh" style="justify-content:center;height:42px">${ic('link', 17)} Mijozga ssilka</span></div>`;
  const cap = (x, n, t, d) => `<div class="abs" style="left:${x}px;top:990px;width:340px;display:flex;gap:12px;align-items:flex-start"><span style="flex:none;width:30px;height:30px;border-radius:50%;background:#F70001;color:#fff;display:grid;place-items:center;font:700 13px 'Geist Mono'">${n}</span><div><div style="font:800 19px Archivo">${t}</div><div style="font:400 14px/1.4 Geist;color:#666;margin-top:3px">${d}</div></div></div>`;
  return `<section class="slide">${head(12, 'Mobil versiya', 'Elektrik obyektda — telefon bilan')}
    ${ph(150, p1)}${ph(790, p2)}${ph(1430, p3)}
    ${[[150, '1 · Yig‘ish'], [790, '2 · Markirovka'], [1430, '3 · Natija: PDF, ro‘yxat, ssilka']].map(([x, t]) => `<div class="abs" style="left:${x}px;top:206px;width:340px;text-align:center"><span class="tag dk" style="height:32px;padding:0 14px;font-size:14px">${t}</span></div>`).join('')}
    <div class="abs" style="left:540px;top:430px;width:220px;font:400 17px/1.5 Geist;color:#555">Katalog pastdan chiqadi. <b>+</b> bosiladi — qurilma tanlangan joydan keyin turadi.</div>
    <div class="abs" style="left:1180px;top:430px;width:220px;font:400 17px/1.5 Geist;color:#555">Yorliq katta ko‘rinishda tahrirlanadi. Qo‘shni avtomatga bir bosishda o‘tiladi.</div>
    ${foot()}</section>`;
});

/* 14. Dizayn tizimi */
SLIDES.push(() => {
  const sw = (c, n, v, dark) => `<div style="display:flex;flex-direction:column;gap:10px"><div style="height:120px;border-radius:20px;background:${c};${dark ? '' : 'box-shadow:inset 0 0 0 1.5px #E3E3E3'}"></div><div style="font:700 16px Geist">${n}</div><div style="font:500 13px 'Geist Mono';color:#888;margin-top:-6px">${v}</div></div>`;
  const colors = `<div class="abs card" style="left:80px;top:250px;width:860px;height:370px;padding:30px">
    <div class="fl">Rang · Avanta brendbuki (2026)</div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:18px">${sw('#F70001', 'Crimson Velocity', '#F70001 · Pantone 186 C', 1)}${sw('#0B0B0B', 'Eclipse Black', '#0B0B0B · Black 6 C', 1)}${sw('#FBFBFE', 'Arctic Whisper', '#FBFBFE · Pantone 656 C')}${sw('#F2F2F2', 'Interfeys foni', '#F2F2F2 · saytdagidek')}</div>
    <div class="fl" style="margin-top:24px">Guruh ranglari · yorliq uchun, chopga mos</div>
    <div style="display:flex;gap:10px">${PAL.map(c => `<div style="flex:1;height:44px;border-radius:12px;background:${c.h};display:grid;place-items:center;font:600 11.5px 'Geist Mono';color:${c.i}">${c.h}</div>`).join('')}</div></div>`;
  const type = `<div class="abs card" style="left:980px;top:250px;width:860px;height:370px;padding:30px;display:flex;flex-direction:column;gap:16px">
    <div class="fl">Shrift</div>
    <div style="display:flex;align-items:baseline;gap:20px"><span style="font:850 64px/1 Archivo;letter-spacing:-.02em">Aa</span><div><div style="font:800 24px Archivo">Archivo — sarlavhalar</div><div style="font:500 14px Geist;color:#888">Brendbuk shrifti — TT Hoves Pro. Litsenziya kelishilsa, shunga o‘tadi</div></div></div>
    <div style="display:flex;align-items:baseline;gap:20px"><span style="font:500 52px/1 Geist">Aa</span><div><div style="font:600 20px Geist">Geist — interfeys matni</div><div style="font:500 14px Geist;color:#888">Saytning asosiy shrifti</div></div></div>
    <div style="display:flex;align-items:baseline;gap:20px"><span style="font:650 50px/1 Archivo;font-stretch:condensed">Rozetkalar</span><div><div style="font:600 20px Geist">Archivo Condensed — yorliq</div><div style="font:500 14px Geist;color:#888">Tor yorliqqa ko‘proq matn sig‘adi · <span class="mono">Geist Mono</span> — ID, narx</div></div></div></div>`;
  const comps = `<div class="abs card" style="left:80px;top:650px;width:1180px;height:360px;padding:30px;display:flex;flex-direction:column;gap:20px">
    <div class="fl">Komponentlar</div>
    <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="btn red lg">PDF yuklab olish ${ar()}</span><span class="btn blk lg">Savatga ${ar()}</span><span class="btn wh lg" style="padding:0 22px">${ic('link', 18)} Ulashish</span><span class="btn lt lg" style="padding:0 22px">Bekor</span></div>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="chip on">Avtomatlar</span><span class="chip">Difavtomat</span><span class="chip sel">C16</span><span class="tag ok">${ic('check', 13, 2.6)} Xato yo‘q</span><span class="tag warn">tekshirilmagan</span><span class="tag red">Namuna</span>
      <div class="modes" style="margin:0"><span class="done"><b>✓</b>Yig‘ish</span><span class="on"><b>2</b>Markirovka</span><span><b>3</b>Natija</span></div></div>
    <div style="display:flex;gap:16px;align-items:center"><div class="pc" style="width:330px"><img src="img/card/ycb7_2p.png" alt=""><div><div class="t">YCB7-63N 2P</div><div class="m">C2…C63 · 6 kA · 35,6 mm</div><div class="p">25 700 so‘m <small>dan</small></div></div><span class="grip">${ic('grip', 18)}</span></div>
      <div style="padding:10px;border-radius:14px;background:#F6F6F6">${stripEl(ROWS[0].items.slice(2, 6), 20, 3.2)}</div>
      <div style="padding:10px 18px;border-radius:12px;background:#EDEDED">${deviceEl(ROWS[0].items[2], 1.2)}</div>
      <div style="display:flex;align-items:center;gap:14px;background:#0B0B0B;color:#fff;border-radius:12px;padding:10px 10px 10px 16px;font:500 14px Geist;white-space:nowrap">Qo‘shildi: QF14 · YCB7-63N 1P <span style="color:#ff6b6b;font-weight:700">Bekor qilish</span></div></div></div>`;
  const icons = `<div class="abs card" style="left:1300px;top:650px;width:540px;height:360px;padding:30px">
    <div class="fl">Yorliq belgilari · o‘zimizning chizma</div>
    <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px">${['power', 'phase', 'socket', 'bulb', 'stove', 'oven', 'washer', 'fridge', 'ac', 'boiler', 'floor', 'pump', 'gate', 'tv', 'pc', 'car', 'bolt', 'reserve'].map(n => `<div style="height:66px;border-radius:14px;background:#F5F5F5;display:grid;place-items:center">${ic(n, 28, 1.7)}</div>`).join('')}</div></div>`;
  return `<section class="slide">${head(13, 'Dizayn tizimi', 'Avanta brendbuki va sayt uslubida')}${colors}${type}${comps}${icons}${foot()}</section>`;
});

/* 15. Ma'lumot manbasi */
SLIDES.push(() => {
  const src = (icn, t, items, x, y, st) => `<div class="abs card" style="left:${x}px;top:${y}px;width:400px;padding:26px;display:flex;flex-direction:column;gap:12px;${st || ''}"><div style="display:flex;gap:12px;align-items:center"><span style="width:46px;height:46px;border-radius:14px;background:#0B0B0B;color:#fff;display:grid;place-items:center">${ic(icn, 22)}</span><div style="font:800 22px Archivo">${t}</div></div>${items.map(i => `<div style="display:flex;gap:10px;font:500 15px/1.4 Geist;color:#444"><span style="color:#F70001;flex:none">•</span>${i}</div>`).join('')}</div>`;
  const fields = [['Model, artikul, brend', 'Drive + sayt', 'ok', 'bor'], ['Qutb, nominal, Icn', 'Drive (katalog)', 'ok', 'bor'], ['Eni, mm', 'Drive (katalog)', 'ok', 'bor'], ['DigiTOP eni', 'kartochka: modul soni', 'warn', 'mm kerak'], ['Old ko‘rinish rasmi', 'Drive (PNG)', 'ok', 'bor'], ['Rasmdagi nominal yozuvi', 'seriya rasmi', 'warn', 'mos emas'], ['Katalog PDF, pasport', 'Drive', 'ok', 'bor'], ['Narx', 'sayt (Drive’da yo‘q)', 'ok', 'saytdan'], ['Elektr qoidalari', 'texnik elektriklar', 'warn', 'kerak']];
  const card = `<div class="abs card" style="left:560px;top:256px;width:620px;height:744px;padding:30px;display:flex;flex-direction:column;gap:10px;box-shadow:0 20px 50px rgba(0,0,0,.08)">
    <div style="font:800 26px Archivo">Mahsulot kartasi</div><div style="font:400 15px Geist;color:#777;margin-top:-4px">Konstruktor bazasidagi har bir qurilma</div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">${fields.map(([f, s, st, lbl]) => `<div style="display:grid;grid-template-columns:1fr 170px 130px;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;background:#F6F6F6"><span style="font:600 15px Geist">${f}</span><span style="font:500 13px Geist;color:#777">${s}</span><span class="tag ${st}" style="justify-self:end;height:26px">${lbl}</span></div>`).join('')}</div>
    <div style="margin-top:auto;font:400 14px/1.45 Geist;color:#777">Manbasi yo‘q qiymat “tekshirilmagan” belgisi bilan saqlanadi va interfeysda shunday ko‘rinadi. Tasdiqlangan kabi ko‘rsatilmaydi.</div></div>`;
  const arrow = (x, y) => `<div class="abs" style="left:${x}px;top:${y}px;color:#F70001">${ic('arrow', 40, 2.4)}</div>`;
  const quality = `<div class="abs" style="left:1240px;top:256px;width:600px;height:744px;border-radius:26px;background:#0B0B0B;color:#fff;padding:32px;display:flex;flex-direction:column;gap:16px">
    <div style="font:800 26px Archivo">Ma’lumotda topilgan nomuvofiqliklar</div>
    <div style="font:400 15px/1.45 Geist;color:rgba(255,255,255,.65)">Sayt, prays va katalog bir-biriga mos kelmaydigan joylar bor. Konstruktorga qo‘yishdan oldin bir manbaga keltirish kerak.</div>
    ${[['Sayt · YCB9-80M 4P 32A 10kA', 'Xususiyatda: 2P, 04А'], ['Sayt · YCB7-63N 2P C06А 6kA', 'Xususiyatda: 3P'], ['Drive · YCB9-80M', 'Praysda 10 kA, katalogda 6 kA (M)'], ['Drive · YCB6-63H', 'Praysda 6 kA, katalogda 4,5 kA (H)']].map(([n, v]) => `<div style="border-radius:16px;background:rgba(255,255,255,.07);padding:16px 18px"><div style="font:600 14px/1.35 'Geist Mono'">${n}</div><div style="font:500 14px Geist;color:#ff8a8a;margin-top:8px;display:flex;gap:8px;align-items:center">${ic('warn', 16, 2)} ${v}</div></div>`).join('')}
    <div style="margin-top:auto;font:400 13.5px/1.45 Geist;color:rgba(255,255,255,.45)">Manba: avantagroup.uz (28.11.2026) va Drive’dagi tavsif jadvallarining “Manba” varag‘i. To‘liq ro‘yxatni tuzib, sayt jamoasiga berish mumkin.</div></div>`;
  return `<section class="slide">${head(14, 'Ma’lumot', 'Qurilmalar qayerdan keladi')}
    ${src('drive', 'Google Drive · ulandi', ['Prays: 2 270 qator, 1 202 tasi konstruktorga mos', 'Tayyor (rasm + o‘lcham): 417 ta', 'Eni, mm — CNC kataloglaridan', 'Old ko‘rinish PNG, katalog, pasport', 'Narx ustuni yo‘q'], 80, 256)}
    ${src('globe', 'avantagroup.uz', ['Narx (har safar saytdan)', 'Mahsulot ssilkasi va savat'], 80, 600)}
    ${src('user', 'Texnik elektriklar', ['Qoidalar jadvali: nominal, kabel, UZO', 'Har qoidaga asos hujjat'], 80, 826, 'background:#FFE9E5')}
    ${arrow(496, 600)}${card}${foot()}${quality}</section>`;
});

/* 16. Bosqichlar va keyingi qadam */
SLIDES.push(() => {
  const st = [['1', 'Yig‘ish, markirovka, PDF', 'Katalog va narx bilan. Yorliq real shchitga mos tushishi odam tomonidan tekshiriladi.', true], ['2', 'Legenda, ID va kabel nakleykalari', 'Har turi chop qilib tekshiriladi.'], ['3', 'Ulanishlar muharriri', '5–10 elektrik sinab ko‘radi.'], ['4', 'Savat va buyurtma', 'avantagroup.uz bilan to‘liq bog‘lanish.'], ['5', 'Ssilka va saqlangan loyihalar', 'Uy egasi sahifasi, QR.']];
  const tl = `<div class="abs" style="left:80px;top:270px;width:960px;display:flex;flex-direction:column;gap:12px">${st.map(([n, t, d, on]) => `<div style="display:flex;gap:20px;align-items:center;padding:22px 26px;border-radius:22px;background:${on ? '#0B0B0B' : '#fff'};color:${on ? '#fff' : '#0B0B0B'}"><span style="flex:none;width:52px;height:52px;border-radius:16px;background:${on ? '#F70001' : '#F2F2F2'};display:grid;place-items:center;font:700 20px 'Geist Mono'">${n}</span><div style="flex:1"><div style="font:800 24px Archivo">${t}</div><div style="font:400 16px Geist;color:${on ? 'rgba(255,255,255,.65)' : '#777'};margin-top:4px">${d}</div></div>${on ? '<span class="tag red">birinchi</span>' : ''}</div>`).join('')}
    <div style="font:400 14.5px/1.45 Geist;color:#777;margin-top:6px">Taklif: katalog va narxni 4-bosqichdan 1-bosqichga olib chiqish — dizayn shunga qurilgan.</div>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px"><span style="font:700 15px Geist">Shchit turlari (ko‘rib chiqilmoqda):</span><span class="tag dk">Uy + stabilizatorli</span><span style="color:#999">→</span><span class="tag" style="background:#fff">AVR · 0,4 kV</span><span style="color:#999">→</span><span class="tag" style="background:#fff">KRM / UKRM</span></div></div>`;
  const need = [['Dizayn yo‘nalishini tasdiqlash', 'Shu taqdimot bo‘yicha: nima qoladi, nima o‘zgaradi'], ['DigiTOP qurilmalar eni, mm', 'Kartochkada faqat modul soni bor (PS-63A — 6, VP-63A M2W — 2)'], ['Qoidalar jadvali', 'Texnik elektriklardan'], ['Narx manbai va domen', 'Drive fayllarida narx yo‘q: sayt narxi olinadimi? Subdomen nomi'], ['Asosiy foydalanuvchi', 'Elektrik bo‘lib qoladimi yoki har qanday mijozmi — interfeys matni shunga qarab'], ['Rasmdagi nominal yozuvi', 'Har variantga alohida rasm yoki seriya rasmi qoldiriladi — qaror kerak'], ['Sxema shablonlari va KRM hisobi', 'Stabilizator, AVR, KRM shablonlari va kvar hisob usuli — texnik elektriklardan'], ['Birinchi sinov', 'Bitta real shchitda chop qilib, yorliq mos tushishini tekshirish']];
  const right = `<div class="abs" style="left:1090px;top:270px;width:750px;height:730px;border-radius:28px;background:#fff;padding:36px;display:flex;flex-direction:column;gap:16px">
    <div style="font:800 30px Archivo;margin-bottom:6px">Kodga o‘tishdan oldin kerak</div>
    ${need.map(([t, d], i) => `<div style="display:flex;gap:16px;align-items:flex-start"><span style="flex:none;width:30px;height:30px;border-radius:9px;box-shadow:inset 0 0 0 2px #0B0B0B;margin-top:2px"></span><div><div style="font:700 19px Geist">${t}</div><div style="font:400 15px/1.4 Geist;color:#777;margin-top:3px">${d}</div></div></div>`).join('')}
    <span class="btn red lg" style="margin-top:auto;justify-content:space-between">Tasdiqlansa — 1-bosqich kodini boshlaymiz ${ar()}</span></div>`;
  return `<section class="slide">${head(15, 'Keyingi qadam', 'Bosqichlar va sizdan kerak bo‘lgan narsalar')}${tl}${right}${foot()}</section>`;
});

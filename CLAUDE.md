# avanta-panel — loyiha qoidalari

Bu fayl har bir sessiya boshida o'qiladi. Unda loyihaning maqsadi, qabul qilingan
qarorlar va ishlash qoidalari turadi. Qaror o'zgarsa, avval shu fayl yangilanadi,
keyin kod.

Oxirgi yangilanish: 2026-11-30 (stabilizator tanlash tavsiyasi)

## 1. Loyiha nima

Elektriklar uchun onlayn asbob: elektrik shchitni ekranda yig'adi, markirovka
yorliqlarini PDF qilib oladi, chop etib shchitga yopishtiradi.

Namuna sifatida electromarker.com olingan. Funksiya jihatdan unga o'xshaydi, lekin
kod, dizayn, belgilar va matnlar o'zimizniki bo'ladi. Ularning hech narsasi
ko'chirilmaydi.

Egasi: AVANTA (CNC Electric / EMG Group), marketing bo'limi. Bozor: O'zbekiston.

## 2. Tasdiqlangan qarorlar

- Asosiy foydalanuvchi — elektrik. Uy egasi asbobga elektrik yuborgan ssilka orqali
  kiradi, shchitni o'zi loyihalamaydi.
- Mahsulotlar: CNC Electric, Upower, DigiTOP. Har bir brend kutubxonada alohida
  bo'limda turadi, kommunikatsiyasi aralashtirilmaydi.
- Birinchi versiya funksiya kengligi bo'yicha ham Electromarkerga yaqin bo'ladi
  (6-bo'limga qarang), toraytirilgan variant emas.
- Asbob elektrik qoidalari bo'yicha tavsiya beradi. Qoidalarni kompaniyaning texnik
  elektriklari yozadi va tasdiqlaydi.
- Texnik elektriklar tasdiqlaguncha asbob «ПУЭ ma'lumotnomasi» rejimida ishlaydi (2026-11-29):
  elektrik liniyaga kabelni kiritadi, asbob normativ jadval qiymatini (ПУЭ 1.3.4/1.3.5) manbasi bilan
  ko'rsatadi va tanlangan nominalni shu qiymat bilan solishtiradi. Ustida «ПУЭ bo'yicha ma'lumot,
  kompaniya elektriklari hali tasdiqlamagan» yoziladi. Amaliyot qoidalari («odatda 16 A») kirmaydi.
  Elektriklar tasdiqlagach, shu ma'lumot tavsiyaga aylanadi.
- Keyin avantagroup.uz bilan ulanadi: narx va mahsulot ssilkasi saytdan olinadi.
- Admin panel bo'ladi (9-bo'limga qarang).
- Funksiya kengligi, muharrir qulayligi va chop aniqligi — uchalasi ham muhim.
  Chop aniqligi chiqarish sharti (7-bo'lim).
- Interfeys — chiroyli vizual shchit konstruktori, avantagroup.uz uslubida: kirgan
  odam qurilmani shchitga qo'yadi, markirovka qiladi va natijani olib chiqib ketadi.
  Forma yoki jadval ko'rinishidagi asbob emas. Electromarker ko'rinishi qaytarilmaydi.
- Qurilma ma'lumoti (o'lcham, katalog, rasm, narx) loyiha egasining Google
  Drive'idagi fayllardan olinadi.
- Konstruktor faqat uy shchiti emas: stabilizatorli shchit, KRM/UKRM va AVR uchun ham
  mos sxema va shchit yig'a olishi kerak (mahsulotlarimiz bor: BSMJ, CJ19, JKW9,
  YCQ, YCS1 va boshqalar).
- Stabilizatorlar — o'zimizniki, Upower (SVC, TSD, USB, UTM, UTB, SCR). Drive'da
  rasm papkalari bor, tavsif jadvallarida hali yo'q. Xususiyatlar manbasi — Upower pasportlari.
- AVR faqat 0,4 kV. 10–35 kV uskunalar konstruktorga kirmaydi.
- KRM quvvati ikki usulda: konstruktor hisoblaydi va foydalanuvchi qo'lda kiritishi
  ham mumkin. Hisob usuli va zaxira texnik elektriklardan.
- Dizayn konsepti (`design/`, taqdimot PDF) tasdiqlandi (2026-11-29). Kod shu dizayn
  bo'yicha yoziladi.
- Shchit turlari sxema shabloni orqali: avval asosiy qurilma yoki parametr tanlanadi,
  shablon qolgan qismni qo'yadi, elektrik o'zgartiradi. Shablonlarni texnik elektriklar
  tasdiqlaydi. KRM va AVR uchun montaj paneli va bir chiziqli sxema ko'rinishi.
- Shchit turlari tartibi: uy va stabilizatorli shchit → AVR (0,4 kV) → KRM/UKRM.
  AVR va KRM qaysi bosqichda chiqishi keyin belgilanadi.
- Katalog (Drive ma'lumoti) 1-bosqichga kiradi. Narx 5-bo'limdagi qoida bo'yicha
  saytdan olinadi; sayt bilan ulanish bo'lmaguncha "narxni saytdan ko'ring" chiqadi.
- Konstruktor mahsulotlari guruhlashi `docs/konstruktor-mahsulotlar.xlsx` bo'yicha.
- Quvvat kalkulyatori bo'ladi (2026-11-30): elektrik ham, uy egasi ham ishlatadi. Maishiy texnika ro'yxati
  taxminiy quvvati bilan; har qiymatning manbasi `docs/texnika-quvvati.xlsx` da, marketing to'ldiradi va
  tasdiqlaydi. Foydalanuvchiga ochiq aytiladi: «quvvat modelingizga qarab farq qiladi — yorlig'idan qarab
  o'zingiz kiriting». Natija — jami kVt va I = P/U (220 V) arifmetikasi; texnikani liniyaga bog'lasa, liniya
  toki nominal bilan solishtiriladi (IEC 60364-4-43, Ib ≤ In). Avtomat tanlash tavsiyasi berilmaydi (5-bo'lim).
- Stabilizator tanlash tavsiyasi (2026-11-30, loyiha egasi qarori; avvalgi «stabilizator tavsiya qilinmaydi»
  o'rniga): faqat Upower pasportidagi qoidalar asosida — umumiy yuklama ≤ stabilizator quvvati; dvigatel asosiy
  iste'molchi bo'lgan texnika (muzlatgich, konditsioner, nasos) × 3; kirish kuchlanishi pasayganda quvvat kamayishi
  (pasport grafigi: 80 V — 30%, 160 V dan — 100%). Har qadam asosi bilan ko'rsatiladi; faqat pasporti bor modellar
  (SVC, TSD) tavsiya qilinadi; eng kichik mos model va bir pog'ona katta (zaxira bilan) ko'rsatiladi; «taxminiy,
  elektrik bilan tasdiqlang» yoziladi. Maqsad — uy egasi ham tushunib tanlashi (bilim berish).
- Shchitni hisobga moslash (2026-11-30): kalkulyatordagi texnika liniya turi va xona bo'yicha guruhlanadi, har
  guruhga bitta liniya qo'yiladi (namuna qurilma CNC YCB7-63N 1P). Nominal tanlanmaydi — har liniyaning hisob toki
  ko'rsatiladi, qurilma va nominalni elektrik tanlaydi. Kirish qurilmalari saqlanadi, mavjud avtomat/difavtomatlar
  almashtiriladi (bekor qilish mumkin). Bu namuna joylashuv, texnik elektriklar tasdiqlamagan.
- Asbob alohida yangi domenda turadi, avantagroup.uz subdomeni emas (2026-11-29). Domen olinguncha
  ichki sinov uchun vaqtincha bepul hostingda turadi — faqat sinov uchun, mijozlarga tarqatilmaydi.

## 3. Ko'rib chiqilayotgan takliflar (hali tasdiqlanmagan)

- Asbob nominalni o'zi tanlamaydi: taklif qiladi va tanlovni tekshiradi. Yakuniy
  qaror elektrikda qoladi va bu interfeysda ochiq yoziladi.
- Boshida ma'lumot (qurilmalar, qoidalar) jadval fayllaridan o'qiladi, admin panel
  ma'lumot tuzilmasi sinovda o'zini oqlagandan keyin quriladi.
- Asbob foydalanuvchi uchun to'liq bepul.
- Keyingi tur bo'lishi mumkin: dvigatel / nasos boshqaruv shchiti (praysda CJX2,
  YCP5, JR28, chastota o'zgartirgich, UPP-IB bor).

## 4. Ochiq savollar

- Qoidalar jadvali: loyihasi `docs/qoidalar-loyiha.xlsx` da (internet tadqiqoti, 2026-11-29,
  `docs/tadqiqot-2026-11-29.md`). Texnik elektriklar tasdig'i kutilmoqda (ta'tilda). Ungacha faqat
  «ПУЭ ma'lumotnomasi» (2-bo'lim). O'zbekiston ПУЭ 7.1-bobida UZO bandlari yo'q — UZO talablari uchun
  ШНҚ 2.04.17-2019 matni kerak (internetda topilmadi).
- avantagroup.uz dan narx va mahsulotni tashqaridan o'qish mumkinmi, kalit bilanmi?
  Sayt backendini yuritadigan dasturchilardan so'raladi. Ma'lum: ochiq sahifalarda SKU va narx bor;
  mahsulot ssilkalari artikul = SKU bo'yicha `scripts/build_site_links.py` bilan yig'iladi (narx yozilmaydi).
- Asbobda qaysi narx ko'rinadi (sayt o'zini ulgurji deb tanitadi)?
- Narx manbai: Drive'dagi tavsif va prays fayllarida (Mahsulotlar nazorati, B2B) narx
  ustuni yo'q. Sayt narxi olinadimi? 5-bo'limdagi "narx har safar saytdan olinadi" qoidasi bilan mos.
- Drive'dagi qurilma rasmlari seriya rasmi: rasmdagi nominal yozuvi variantga mos
  emas. Har variantga rasm kerakmi yoki seriya rasmi qoladimi?
- Yangi domen nomi (avantagroup.uz subdomeni emas).
- Vaqtincha hosting: Netlify. Token loyiha egasi tomonidan muhit sozlamalariga (Network secrets,
  api.netlify.com) qo'shilishi kerak; keyin `scripts/deploy_netlify.sh`.
- Bypass avtomatlari (YCB6 HS va boshqalar) praysda bor, kartochkasi va rasmi yo'q; «HS» ma'nosi va eni
  CNC manbalarida topilmadi — yetkazib beruvchidan pasport kerak. Katalogda YCBZ 1-0-2 almashtirgich bor.
- Upower: SVC va TSD pasportlari olindi (2026-11-29), xususiyatlar `data/devices.json` da. TM pasporti praysdagi
  UTM uchunmi — tasdiqlanmagan; USB, UTB, SCR pasportlari yo'q. Praysdagi SVC «110–270V» pasportdagi 110–250 V ga zid.
- Sayt va Drive artikullari ayrim seriyalarda farq qiladi (`docs/sayt-moslik.md`) — marketing tuzatadi.
- Quvvat kalkulyatori: `docs/texnika-quvvati.xlsx` — 22 texnika; 17 tasida taxminiy quvvat, 7 tasida oraliq
  (manbalari: YASNO, iChip, Virginia Tech, Penn State, FTC, Danfoss, EnergySage — ikkilamchi manbalar).
  Muzlatgich, idish yuvish mashinasi, nasos — faqat oraliq; darvoza yuritmasi — ma'lumot yo'q. Marketing tasdiqlaydi.
- Stabilizator tanlash: `docs/texnika-quvvati.xlsx` dagi «Dvigatel» ustuni (× 3). Pasport misollari — chuqurlik nasosi,
  muzlatgich; konditsioner va darvoza yuritmasi biz qo'shdik; changyutgich, kir yuvish mashinasi — elektrik tasdiqlaydi.
  Pasportda VA va Vt farqi berilmagan — hisobda cos φ = 1. Rasm faqat SVC-10KVA va TSD-5000VA da, qolgan modellarda
  «seriya rasmi» yoziladi. SVC va TSD saytda hali yo'q.
- Upower modulli qurilmalari: VP63A, MP63A, UPV8, UPT8, UPI8, UPL8, UPM8 katalogda (o'lcham pasportdan).
  O'lchami yo'q, kiritilmagan: VA63A, VA63T, VP-2168D, SP3-80V/VA, SP3-63NR, SP8-100N, NP6-VA, SP11, NP7-PS,
  YC6VAZs, NV, N52. Modulli hisoblagichlar DDS/DTS praysda Upower, rasmda CNC brendi — brendi va o'lchami aniqlanadi.

## 5. Aniqlik qoidalari (buzilmaydi)

- Quvvat, tok, kuchlanish, o'lcham, modul eni, narx, mavjudlik, kafolat va
  sertifikat o'ylab topilmaydi. Manba — aynan shu modelning katalogi yoki pasporti.
- Manbasi yo'q qiymat `data/` ichida `"verified": false` bilan belgilanadi va
  interfeysda "tekshirilmagan" deb ko'rinadi. Vaqtincha qiymat hech qachon
  tasdiqlangan kabi ko'rsatilmaydi.
- Elektr qoidalari (nominal, kabel kesimi, UZO) faqat texnik elektriklar bergan
  jadvaldan olinadi. Kodga qo'lda "odatda shunday" degan qoida yozilmaydi.
  Istisno (2-bo'lim, «ПУЭ ma'lumotnomasi»): ular tasdiqlaguncha faqat normativ hujjat jadvalidagi qiymat,
  hujjat va band bilan, «tasdiqlanmagan» belgisi ostida ko'rsatiladi.
- Har bir tavsiya yonida asosi ko'rinadi (masalan: "kabel 2,5 mm² mis bo'lgani uchun").
- Narx asbobda saqlanmaydi, har safar saytdan olinadi. Sayt javob bermasa, narx
  o'rniga "narxni saytdan ko'ring" chiqadi, eski narx ko'rsatilmaydi.

## 6. Bo'limlar va bosqichlar

| Bosqich | Nima chiqadi | Natija mezoni |
|---|---|---|
| 1 | Uy va stabilizatorli shchit: katalog, markirovka, tavsiya, PDF | Yorliq real shchitga mos tushadi |
| 2 | Legenda, ID nakleykalar, kabel nakleykalari, etiketkalar | Har bir turi chop qilib tekshirilgan |
| 3 | Ulanishlar muharriri | 5–10 elektrik sinab ko'rgan |
| 4 | Savat va buyurtma: avantagroup.uz bilan to'liq bog'lanish | Ro'yxatdan saytga o'tishlar soni |
| 5 | Loyiha ssilkasi, saqlangan loyihalar | Ssilka orqali kelgan buyurtmalar |

Hamma bo'lim bitta loyiha ma'lumotidan chiqadi: elektrik shchitni bir marta yig'adi,
qolgan bo'limlar shu ma'lumotning boshqa ko'rinishdagi chopi. Ma'lumot tuzilmasi
boshidanoq oltala bo'limga moslab quriladi.

Bo'limlar shu tartibda bittalab chiqariladi va har biri tayyor bo'lgach sinaladi.

## 7. Chop aniqligi — chiqarish sharti

- PDF 1:1 masshtabda chiqadi, o'lchamlar millimetrda hisoblanadi.
- Har bir PDF'da tekshiruv chizg'ichi bo'ladi: elektrik chopdan keyin masshtabni
  lineyka bilan tekshiradi.
- Yorliq real shchit va real avtomatlarga mos tushgani tasdiqlanmaguncha bosqich
  "tayyor" deyilmaydi. Tekshiruvni odam qiladi, kod emas. Sessiyada "chopga tayyor"
  deb yozish uchun shu tasdiq kerak.

## 8. Til va matn

- Interfeys: o'zbek (yangi lotin alifbosi) va rus. Barcha matnlar tarjima faylida
  turadi, kod ichiga yozilmaydi.
- Ohang: oddiy, aniq, professional. "Eng yaxshi", "100% kafolat" kabi dalilsiz
  da'volar yo'q.
- Foydalanuvchiga ko'rinadigan hech bir joyda shaxsiy ism yoki AI vositasi nomi
  bo'lmaydi. Vaqtinchalik emas, doimiy domen ishlatiladi.

## 9. Admin panel (keyingi bosqich)

| Bo'lim | Nima boshqariladi | Kim |
|---|---|---|
| Qurilmalar | Seriya, model, qutblar, eni, rasmi | Marketing |
| Qoidalar | Liniya turi, kabel, nominal, asos hujjat | Texnik elektriklar |
| Saytga bog'lash | Model saytdagi qaysi mahsulotga olib boradi | Marketing |
| Belgilar va matnlar | Ikonkalar, xona nomlari, o'zbekcha va ruscha matn | Marketing |
| Statistika | Loyihalar, PDF'lar, saytga o'tishlar | Rahbar |

Mahsulot va narx bu panelga qo'shilmaydi: ular mavjud Avanta sayt panelida yuritiladi.

## 10. Xavfsizlik

- Parol, API kalit va token hech qachon kodga, bu faylga yoki commit'ga yozilmaydi.
  Ular hosting sozlamalaridagi maxfiy o'zgaruvchilarda turadi.
- Saytga ulanish kaliti faqat o'qishga ruxsatli bo'ladi.
- Kalit kerak bo'lgan har qanday so'rov brauzerdan emas, server qismidan yuboriladi.

## 11. Texnik asos (1-bosqich kodi bilan aniqlandi)

- Brauzerda ishlaydigan ilova: Vite, React, TypeScript, holat — zustand.
- PDF brauzerning o'zida yasaladi (pdf-lib), serverga yuborilmaydi.
- Ekrandagi yorliq va PDF bitta dvigateldan (`src/lib/label.ts`) chiziladi, o'lcham mm da,
  matn kengligi shu TTF shriftdan o'lchanadi. Shriftlar: Fira Sans Condensed, Geist Mono (OFL).
- Ma'lumot `data/` papkasidagi fayllarda. Qurilmalar `data/devices.json` —
  `scripts/build_devices.py` Drive eksportidan yig'adi. ПУЭ jadvallari `data/rules/pue-current.json`
  (O'zbekiston ПУЭ, lex.uz). Texnika quvvati `data/appliances.json` — `scripts/build_appliances.py`
  `docs/texnika-quvvati.xlsx` dan yig'adi. Kompaniya qoidalar jadvali hali yo'q.
- Loyiha foydalanuvchi brauzerida saqlanadi, birinchi versiyada ro'yxatdan o'tish yo'q.
- Shablonda nominal tanlanmaydi (bo'sh qoladi, tekshiruv eslatadi). Elektrik tanlagan
  nominal shu qurilma keyingi safar qo'shilganda takrorlanadi — bu foydalanuvchi tanlovi, tavsiya emas.

## 12. Ishlash tartibi

- `main` ga to'g'ridan-to'g'ri yozilmaydi: har bir ish alohida branch'da, ko'rib
  chiqilgandan keyin qo'shiladi.
- Bajarilmagan ish bajarilgandek ko'rsatilmaydi. Har sessiya oxirida nima tayyor,
  nima tekshirilmagan — aniq yoziladi.
- Bu loyihaga boshqa loyihalarning (hub sayt, AVANTA Fikr va boshqalar) qarorlari
  va materiallari aralashtirilmaydi.
- Yakuniy biznes qarorlari, budjet va tasdiq — loyiha egasida.

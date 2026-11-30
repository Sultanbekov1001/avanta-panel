# avanta-panel — shchit konstruktori

Elektriklar uchun onlayn asbob: shchitni ekranda yig'ish, markirovka qilish va yorliqlarni
1:1 PDF qilib chop etish. Loyiha qoidalari va qarorlar — [`CLAUDE.md`](CLAUDE.md).

## Holat

1-bosqich (uy va stabilizatorli shchit) ishlab chiqilmoqda. Yorliq real shchit va real
avtomatlarda chop qilib tekshirilmagan — shu tekshiruvsiz bosqich "tayyor" emas (CLAUDE.md, 7-bo'lim).

## Ishga tushirish

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # dist/ — hostingga qo'yiladigan statik sayt
npm run build:single # dist-single/index.html — bitta faylli ko'rib chiqish nusxasi
```

## Tuzilma

| Joy | Nima |
|---|---|
| `data/devices.json` | Qurilmalar: seriya, qutblar, eni (manbasi bilan), variantlar. Narx yo'q. |
| `scripts/build_devices.py` | `devices.json` va rasmlarni Drive eksportidan yig'adi |
| `src/assets/devices/` | Qurilma rasmlari (WebP), Drive'dan |
| `src/assets/fonts/` | Yorliq shriftlari (Fira Sans Condensed, Geist Mono — OFL) |
| `src/lib/label.ts` | Yorliq dvigateli, hammasi mm da |
| `src/lib/sheets.ts`, `src/lib/pdf.ts` | Chop varaqlari va PDF (brauzerda) |
| `src/lib/checks.ts` | Tekshiruv: joy, belgilar, to'liqlik, manbasi yo'q qiymatlar |
| `src/lib/templates.ts` | Namuna shablonlar (texnik elektriklar hali tasdiqlamagan) |
| `src/lib/pue.ts`, `data/rules/pue-current.json` | ПУЭ ma'lumotnomasi (O'zbekiston ПУЭ 1.3.4–1.3.7) |
| `src/lib/power.ts`, `data/appliances.json` | Quvvat kalkulyatori; ro'yxat `docs/texnika-quvvati.xlsx` dan (`scripts/build_appliances.py`) |
| `scripts/build_site_links.py` | avantagroup.uz mahsulot ssilkalari (artikul = SKU), narxsiz |
| `scripts/deploy_netlify.sh` | Vaqtincha sinov hostingiga joylash |
| `src/i18n/uz.json`, `ru.json` | Barcha interfeys matnlari |
| `design/` | Tasdiqlangan dizayn konsepti |

## Ma'lumotni yangilash

Drive'dagi tavsif/prays jadvallari va rasm papkalari yuklab olingach:

```bash
python3 scripts/build_devices.py --x <xlsx papka> --series <png papka> --extra design/img/x
```

Manbasi yo'q qiymat `"verified": false` bilan yoziladi va interfeysda "tekshirilmagan" deb chiqadi.

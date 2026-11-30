"""docs/texnika-quvvati.xlsx → data/appliances.json (quvvat kalkulyatori ro'yxati).

Jadvalni marketing to'ldiradi va tasdiqlaydi. Manbasiz quvvat yozilmaydi: bo'sh qolsa,
konstruktor foydalanuvchidan texnika yorlig'idagi quvvatni so'raydi.
  python3 scripts/build_appliances.py
"""
import json, os
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
wb = openpyxl.load_workbook(os.path.join(ROOT, 'docs', 'texnika-quvvati.xlsx'), data_only=True)
ws = wb['Texnika']
rows = list(ws.iter_rows(values_only=True))
hdr = rows[0]
ix = {h: i for i, h in enumerate(hdr)}
out = []
for r in rows[1:]:
    if not r or not r[ix['Kalit']]:
        continue
    kw = r[ix['Taxminiy quvvat, kVt']]
    src = (r[ix['Manba']] or '').strip()
    if kw not in (None, '') and not src:
        raise SystemExit(f"{r[ix['Kalit']]}: quvvat bor, manbasi yo'q — CLAUDE.md 5-bo'lim")
    out.append({
        'key': r[ix['Kalit']],
        'name': {'uz': r[ix['Nomi (uz)']], 'ru': r[ix['Nomi (ru)']]},
        'icon': r[ix['Belgi']] or 'reserve',
        'load': r[ix['Liniya turi']] or '',
        'kw': float(kw) if kw not in (None, '') else None,
        'source': src,
        'note': r[ix['Izoh']] or '',
        'approved': r[ix['Tasdiq']] == 'Tasdiqlandi',
    })
json.dump({'note': 'Taxminiy quvvatlar. Manba: docs/texnika-quvvati.xlsx', 'items': out},
          open(os.path.join(ROOT, 'data', 'appliances.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'items;', sum(1 for x in out if x['kw'] is not None), 'with power')

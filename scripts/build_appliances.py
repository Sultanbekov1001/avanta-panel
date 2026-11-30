"""docs/texnika-quvvati.xlsx → data/appliances.json (quvvat kalkulyatori ro'yxati).

Jadvalni marketing to'ldiradi va tasdiqlaydi. Manbasiz son yozilmaydi (CLAUDE.md, 5-bo'lim):
quvvat yoki oraliq bo'lsa, manbasi ham bo'lishi shart.
  python3 scripts/build_appliances.py
"""
import json, os
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ws = openpyxl.load_workbook(os.path.join(ROOT, 'docs', 'texnika-quvvati.xlsx'), data_only=True)['Texnika']
rows = list(ws.iter_rows(values_only=True))
ix = {h: i for i, h in enumerate(rows[0])}


def num(v):
    return float(v) if v not in (None, '') else None


out = []
for r in rows[1:]:
    if not r or not r[ix['Kalit']]:
        continue
    key = r[ix['Kalit']]
    kw, src = num(r[ix['Taxminiy quvvat, kVt']]), (r[ix['Manba']] or '').strip()
    lo, hi, rsrc = num(r[ix['Oraliq min, kVt']]), num(r[ix['Oraliq max, kVt']]), (r[ix['Oraliq manbasi']] or '').strip()
    if kw is not None and not src:
        raise SystemExit(f"{key}: quvvat bor, manbasi yo'q")
    if (lo is not None or hi is not None) and not rsrc:
        raise SystemExit(f"{key}: oraliq bor, manbasi yo'q")
    out.append({
        'key': key,
        'name': {'uz': r[ix['Nomi (uz)']], 'ru': r[ix['Nomi (ru)']]},
        'icon': r[ix['Belgi']] or 'reserve',
        'load': r[ix['Liniya turi']] or '',
        'kw': kw, 'source': src,
        'range': [lo, hi] if lo is not None and hi is not None else None, 'rangeSource': rsrc,
        'unit': r[ix['Birlik']] or 'piece',
        'hint': {'uz': r[ix['Maslahat (uz)']] or '', 'ru': r[ix['Maslahat (ru)']] or ''},
        'approved': r[ix['Tasdiq']] == 'Tasdiqlandi',
        # Stabilizator tanlash: dvigatel asosiy iste'molchi bo'lsa × 3 (Upower pasporti SVC, TSD)
        'motor': 'Dvigatel' in ix and r[ix['Dvigatel']] == 'ha',
    })
json.dump({'note': 'Taxminiy quvvatlar. Manba: docs/texnika-quvvati.xlsx', 'items': out},
          open(os.path.join(ROOT, 'data', 'appliances.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'items;', sum(1 for x in out if x['motor']), 'motor;', sum(1 for x in out if x['kw'] is not None), 'with power;', sum(1 for x in out if x['range']), 'with range')

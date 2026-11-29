#!/usr/bin/env python3
"""data/devices.json va src/assets/devices/* ni Drive eksportidan yig'adi.

Kirish (lokal papkalar, Drive'dan yuklab olingan):
  --x       tavsiflar/*.xlsx, prays_belgilangan/*.xlsx va "Mahsulotlar nazorati.xlsx" turgan papka
  --series  seriya png rasmlari, index.json va front_choice.json turgan papka
  --extra   qo'shimcha rasmlar papkasi (stabilizatorlar va h.k.)
Chiqish:
  data/devices.json, src/assets/devices/front/*.webp, src/assets/devices/card/*.webp

Qoida: o'lcham faqat manbadan olinadi. Manbasi yo'q qiymat "verified": false bilan yoziladi.
Narx yozilmaydi (CLAUDE.md, 5-bo'lim).
"""
import argparse, json, os, re
import openpyxl
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--x', required=True)
ap.add_argument('--series', required=True)
ap.add_argument('--extra', required=True)
ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
a = ap.parse_args()
OUT_JSON = os.path.join(a.root, 'data', 'devices.json')
IMG = os.path.join(a.root, 'src', 'assets', 'devices')
os.makedirs(os.path.join(IMG, 'front'), exist_ok=True)
os.makedirs(os.path.join(IMG, 'card'), exist_ok=True)

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

def jadval(fname):
    wb = openpyxl.load_workbook(os.path.join(a.x, fname), read_only=True, data_only=True)
    rows = list(wb['Jadval'].iter_rows(values_only=True))
    hdr = [str(h) if h else '' for h in rows[0]]
    return [dict(zip(hdr, r)) for r in rows[1:] if r and r[0] is not None]

def parse_width(v):
    if v is None: return None, None
    s = str(v).strip()
    if s in ('', '—', '-'): return None, None
    m = re.match(r'([\d.,]+)', s)
    if not m: return None, None
    mm = float(m.group(1).replace(',', '.'))
    mod = re.search(r'\(([\d,]+)\s*мод', s)
    return mm, (float(mod.group(1).replace(',', '.')) if mod else None)

# ---------- rasmlar ----------
series_index = json.load(open(os.path.join(a.series, 'index.json')))
front_choice = json.load(open(os.path.join(a.series, 'front_choice.json')))
NOT_FRONT = {'YCB6HLE_63_1P_N', 'YCIR_16_1C', 'YCIR_16_10', 'YCIR_16_11', 'YCCH7'}

def save_images(dev_id, src_front, src_card=None, is_front=True):
    out = {}
    if src_front and os.path.exists(src_front):
        im = Image.open(src_front).convert('RGBA'); bb = im.getchannel('A').point(lambda p: 255 if p > 8 else 0).getbbox()
        c = im.crop(bb)
        ratio = round(c.height / c.width, 4)
        if c.height > 640: c = c.resize((round(c.width * 640 / c.height), 640), Image.LANCZOS)
        c.save(os.path.join(IMG, 'front', dev_id + '.webp'), 'WEBP', quality=86, method=6)
        out['front'] = f'devices/front/{dev_id}.webp'; out['ratio'] = ratio; out['isFront'] = is_front
    src_card = src_card or src_front
    if src_card and os.path.exists(src_card):
        im = Image.open(src_card).convert('RGBA'); bb = im.getchannel('A').point(lambda p: 255 if p > 8 else 0).getbbox()
        c = im.crop(bb); side = max(c.size); pad = int(side * .06)
        can = Image.new('RGBA', (side + 2 * pad, side + 2 * pad), (0, 0, 0, 0)); can.paste(c, ((side - c.width) // 2 + pad, (side - c.height) // 2 + pad))
        can.resize((240, 240), Image.LANCZOS).save(os.path.join(IMG, 'card', dev_id + '.webp'), 'WEBP', quality=86, method=6)
        out['card'] = f'devices/card/{dev_id}.webp'
    return out

def series_imgs(key):
    e = next((x for x in series_index if x['key'] == key), None)
    if not e: return None, None
    front = os.path.join(a.series, os.path.basename(front_choice.get(key, ''))) if key in front_choice else None
    others = [os.path.join(a.series, p) for p in e['png'] if front is None or os.path.basename(front) != p]
    return front, (others[0] if others else front)

devices = []
KIND = {
    'mcb':   ({'uz': 'Avtomatik o‘chirgich', 'ru': 'Автоматический выключатель'}, 'QF'),
    'rcbo':  ({'uz': 'Difavtomat', 'ru': 'Дифавтомат'}, 'QFD'),
    'rccb':  ({'uz': 'UZO', 'ru': 'УЗО'}, 'QD'),
    'switch': ({'uz': 'Yuklama uzgich', 'ru': 'Выключатель нагрузки'}, 'QS'),
    'contactor': ({'uz': 'Modulli kontaktor', 'ru': 'Модульный контактор'}, 'KM'),
    'impulse': ({'uz': 'Impulsli rele', 'ru': 'Импульсное реле'}, 'KK'),
    'voltage': ({'uz': 'Kuchlanish relesi', 'ru': 'Реле напряжения'}, 'KV'),
    'phase': ({'uz': 'Faza almashtirgich', 'ru': 'Переключатель фаз'}, 'KV'),
    'bypass': ({'uz': 'Bypass avtomati', 'ru': 'Автомат байпас'}, 'QS'),
    'changeover': ({'uz': 'Uch holatli almashtirgich (1-0-2)', 'ru': 'Трёхпозиционный переключатель (1-0-2)'}, 'QS'),
    'timer': ({'uz': 'Vaqt relesi', 'ru': 'Реле времени'}, 'KT'),
    'monitor': ({'uz': 'Nazorat relesi', 'ru': 'Реле контроля'}, 'KA'),
    'stabilizer': ({'uz': 'Kuchlanish stabilizatori', 'ru': 'Стабилизатор напряжения'}, 'TV'),
}

def add_series(dev_id, brand, series, poles, kind, rows, width_mm, modules, wsrc, verified, img, extra=None):
    names, prefix = KIND[kind]
    d = {
        'id': dev_id, 'brand': brand, 'series': series, 'poles': poles, 'kind': kind, 'prefix': prefix,
        'name': {'uz': f"{names['uz']} {series} {poles}".strip(), 'ru': f"{names['ru']} {series} {poles}".strip()},
        'placement': 'external' if kind == 'stabilizer' else 'din',
        'width': {'mm': width_mm, 'modules': modules, 'source': wsrc, 'verified': verified},
        'image': img or {},
        'variants': rows,
    }
    if extra: d.update(extra)
    devices.append(d)

# ---------- CNC: avtomatlar ----------
mcb = jadval('CNC - MCB YCB7 YCB6 YCB9 YCB1 - tavsif.xlsx')
def group(rows, model_re):
    out = {}
    for r in rows:
        m = re.match(model_re, str(r.get('Модель', '')))
        if m: out.setdefault(m.group(1), []).append(r)
    return out
for series_key, rows in group(mcb, r'^((?:YCB7-63N|YCB6-63H|YCB9-80M) \dP)').items():
    series, poles = series_key.split(' ')
    mm, mod = parse_width(rows[0].get('Ширина, мм'))
    variants = []
    for r in rows:
        curve = str(r.get('Характеристика срабатывания') or '').strip() or 'C'
        amps = str(r.get('Номинальный ток In, А') or '').strip()
        variants.append({'id': r['Артикул'], 'label': f'{curve}{amps}', 'curve': curve, 'amps': amps,
                         'priceNo': str(r['№ прайс']), 'nameRu': r['Наименование (прайс)']})
    icn = str(rows[0].get('Номинальная отключающая способность Icn, кА') or '')
    key = series.replace('-', '_') + '_' + poles
    f, c = series_imgs(key)
    dev_id = slug(f'cnc-{series}-{poles}')
    add_series(dev_id, 'CNC Electric', series, poles, 'mcb', variants, mm, mod, 'CNC katalogi (Drive: tavsiflar, "Ширина, мм")', mm is not None,
               save_images(dev_id, f, c, key not in NOT_FRONT), {'icn': f'{icn} kA' if icn else ''})

# ---------- CNC: difavtomatlar ----------
rcbo = jadval('CNC - RCBO difavtomatlar - tavsif.xlsx')
for series_key, rows in group(rcbo, r'^((?:YCB7LE-63Y|YCB6HLN-63|YCB6HLE-63|YCB9NL-40) 1P\+N)').items():
    series, poles = series_key.split(' ')
    mm, mod = parse_width(rows[0].get('Ширина, мм'))
    variants = []
    for r in rows:
        curve = str(r.get('Характеристика срабатывания') or 'C').strip()
        amps = str(r.get('Номинальный ток In, А') or '').strip()
        ma = str(r.get('Номинальный отключающий дифференциальный ток IΔn, мА') or r.get('Номинальный дифференциальный ток IΔn, мА') or '').strip()
        variants.append({'id': r['Артикул'], 'label': f'{curve}{amps}', 'curve': curve, 'amps': amps, 'leakage': ma,
                         'priceNo': str(r['№ прайс']), 'nameRu': r['Наименование (прайс)']})
    key = series.replace('-', '_') + '_1P_N'
    f, c = series_imgs(key)
    dev_id = slug(f'cnc-{series}-1pn')
    add_series(dev_id, 'CNC Electric', series, poles, 'rcbo', variants, mm, mod, 'CNC katalogi (Drive: tavsiflar, "Ширина, мм")', mm is not None,
               save_images(dev_id, f, c, key not in NOT_FRONT))

# ---------- CNC: UZO (rasmsiz, eni katalogdan) ----------
uzo = jadval('CNC - UZO YCB7RL YCB9RL - tavsif.xlsx')
for series_key, rows in group(uzo, r'^((?:YCB7RL-63|YCB7RL-100|YCB9RL-100) (?:1P\+N|2P|3P\+N|4P))').items():
    series, poles = series_key.split(' ')
    mm, mod = parse_width(rows[0].get('Ширина, мм'))
    variants = []
    for r in rows:
        amps = str(r.get('Номинальный ток In, А') or '').strip()
        ma = str(r.get('Номинальный отключающий дифференциальный ток IΔn, мА') or '').strip()
        if not ma:  # ustun bo'sh bo'lsa — prays nomidan ("... AC 30mA")
            mm_ = re.search(r'(\d+)\s*mA', str(r['Наименование (прайс)']))
            ma = mm_.group(1) if mm_ else ''
        variants.append({'id': r['Артикул'], 'label': f"{amps}A" + (f" {ma}mA" if ma else ''), 'amps': amps, 'leakage': ma,
                         'priceNo': str(r['№ прайс']), 'nameRu': r['Наименование (прайс)']})
    add_series(slug(f'cnc-{series}-{poles}'), 'CNC Electric', series, poles, 'rccb', variants, mm, mod, 'CNC katalogi (Drive: tavsiflar, "Ширина, мм")', mm is not None, {})

# ---------- CNC: modulli jihozlar ----------
mod_rows = jadval('CNC - Modul jihozlar YCH7 YCBZ YCCH YCIR YCB9ZF YCS6 - tavsif.xlsx')
for series_key, rows in group(mod_rows, r'^(YCH7-125N \dP)').items():
    series, poles = series_key.split(' ')
    mm, mod = parse_width(rows[0].get('Ширина, мм'))
    variants = [{'id': r['Артикул'], 'label': f"{str(r.get('Номинальный ток Ie, А') or '').strip()}A", 'amps': str(r.get('Номинальный ток Ie, А') or '').strip(),
                 'priceNo': str(r['№ прайс']), 'nameRu': r['Наименование (прайс)']} for r in rows]
    key = 'YCH7_125_' + poles
    f, c = series_imgs(key)
    dev_id = slug(f'cnc-{series}-{poles}')
    add_series(dev_id, 'CNC Electric', series, poles, 'switch', variants, mm, mod, 'CNC katalogi (Drive: tavsiflar, "Ширина, мм")', mm is not None, save_images(dev_id, f, c, True))
# YCBZ — uch holatli almashtirgich (1-0-2), stabilizator bypass'i uchun. Rasm yuklanmagan.
for series_key, rows in group(mod_rows, r'^(YCBZ-\d+ \dP)').items():
    series, poles = series_key.split(' ')
    mm, mod = parse_width(rows[0].get('Ширина, мм'))
    variants = [{'id': r['Артикул'], 'label': re.search(r'(\d+A)', str(r['Модель'])).group(1), 'amps': re.search(r'(\d+)A', str(r['Модель'])).group(1),
                 'priceNo': str(r['№ прайс']), 'nameRu': r['Наименование (прайс)']} for r in rows]
    src = 'CNC katalogi (Drive: tavsiflar, "Ширина, мм")' if mm else 'Drive tavsif jadvalida eni yo‘q — qutblar × 18 mm deb olindi'
    add_series(slug(f'cnc-{series}-{poles}'), 'CNC Electric', series, poles, 'changeover', variants, mm, mod, src, mm is not None, {})
cc = [r for r in mod_rows if str(r.get('Модель', '')).startswith('YCCH7')]
for r in cc:
    mm, mod = parse_width(r.get('Ширина, мм'))
    model = str(r['Модель']).replace(' AC220V', '')
    dev_id = slug(f'cnc-{model}')
    f, c = series_imgs('YCCH7')
    add_series(dev_id, 'CNC Electric', model, '', 'contactor', [{'id': r['Артикул'], 'label': model.split('-')[1], 'priceNo': str(r['№ прайс']), 'nameRu': r['Наименование (прайс)']}],
               mm, mod, 'CNC katalogi (Drive: tavsiflar, "Ширина, мм")', mm is not None, save_images(dev_id, f, c, False))
for r in [r for r in mod_rows if str(r.get('Модель', '')).startswith('YCIR')]:
    mm, mod = parse_width(r.get('Ширина, мм'))
    model = str(r['Модель'])
    key = model.replace('/', '_').replace('-', '_')
    f, c = series_imgs(key)
    dev_id = slug(f'cnc-{model}')
    add_series(dev_id, 'CNC Electric', model, '', 'impulse', [{'id': r['Артикул'], 'label': '16A', 'priceNo': str(r['№ прайс']), 'nameRu': r['Наименование (прайс)']}],
               mm, mod, 'CNC katalogi (Drive: tavsiflar, "Ширина, мм")', mm is not None, save_images(dev_id, f, c, False))

# ---------- DigiTOP ----------
wb = openpyxl.load_workbook(os.path.join(a.x, 'DigiTop - tavsif.xlsx'), read_only=True, data_only=True)
dt = {}
for ws in wb.worksheets:
    num = model = mods = name = None
    for r in ws.iter_rows(values_only=True):
        cells = [str(x) for x in r if x is not None]
        if not cells: continue
        m = re.match(r'Прайс № (\d+): (.*)', cells[0])
        if m: num, name = m.group(1), m.group(2).split('|')[0].replace('＊', '').strip()
        if cells[0] == 'Модель' and len(cells) > 1: model = cells[1]
        if 'модулей' in cells[0] and len(cells) > 1: mods = cells[1]
    if num and name: dt[num] = {'name': name, 'model': model, 'mods': mods}
# Rasmiy pasportlar (Drive: DIGITOP/<seriya>/<model>/Pasport - Instrukciya…pdf), "Габаритні розміри, мм"
DT_PASSPORT = {
    'VP': (35.0, 'DigiTOP pasporti «2DIN VP-16…63A r14»: 90×35×67 mm, 2 modul × 17,5 mm'),
    'VP-M3R': (52.5, 'DigiTOP pasporti «V-protector VP-20…63A M3R» r14: 90×52,5×68 mm'),
    'VA': (35.0, 'DigiTOP pasporti «2DIN VA-25…63A r15»: 90×35×67 mm, 2 modul × 17,5 mm'),
    'PS-63A': (105.0, 'DigiTOP pasporti «PS-40A/PS-63A M6R/M6W G3 r5»: 90×105×67 mm, 6 modul × 17,5 mm'),
}
FAM = [('VP', 'M2W', 'voltage'), ('VP', 'M2R', 'voltage'), ('VP', 'M3R', 'voltage'), ('VA', 'M2W', 'voltage'), ('VA', 'M2R', 'voltage'), ('PS-63A', 'M6W', 'phase'), ('PS-63A', 'M6R', 'phase')]
for fam, suf, kind in FAM:
    rows = []
    for num, d in sorted(dt.items(), key=lambda kv: int(kv[0])):
        n = d['name']
        if suf in n and (('PS-63A' in n) if fam == 'PS-63A' else re.search(rf'\b{fam}-\d+A {suf}\b', n)):
            amps = re.search(r'-(\d+)A', n)
            rows.append({'id': f'dt-{slug(n)}', 'label': f"{amps.group(1)}A" if amps else n, 'amps': amps.group(1) if amps else '', 'priceNo': num, 'nameRu': n, 'modules': d['mods']})
    if not rows: continue
    mods = rows[0]['modules']
    mod_n = float(re.match(r'([\d.]+)', mods).group(1)) if mods else None
    series = f'{fam} {suf}' if fam != 'PS-63A' else f'PS-63A {suf}'
    # rasm: shu oilaning birinchi modeli papkasidan
    first = rows[0]['nameRu']
    key = next((e['key'] for e in series_index if first.split('DigiTOP ')[-1].replace(' ', '_').replace('-', '_') in e['key'].replace('-', '_')), None)
    f, c = series_imgs(key) if key else (None, None)
    dev_id = slug(f'digitop-{series}')
    if fam in DT_PASSPORT:  # eni rasmiy pasportdan (Drive, har model papkasida)
        mm_, src_ = DT_PASSPORT[fam if fam != 'VP' or suf != 'M3R' else 'VP-M3R']
        add_series(dev_id, 'DigiTOP', series, '', kind, rows, mm_, mod_n, src_, True, save_images(dev_id, f, c, True))
    else:
        add_series(dev_id, 'DigiTOP', series, '', kind, rows, round(mod_n * 18, 1) if mod_n else None, mod_n,
                   'DigiTOP kartochkasi: modul soni × 18 mm (mm da tekshirilmagan)', False, save_images(dev_id, f, c, True))

# ---------- Bypass (praysdan; rasm va eni yo'q) ----------
wb = openpyxl.load_workbook(os.path.join(a.x, 'Mahsulotlar nazorati.xlsx'), read_only=True, data_only=True)
byp = {}
for r in list(wb['CNC'].iter_rows(values_only=True))[1:]:
    if r and r[1] and 'БАЙПАС' in str(r[1]) and r[2]:
        n = str(r[2]); m = re.search(r'(DZ47 HS|YCB6 ?HS(?:-63)?|YCB1-125 HS) (\dP) (\d+)A', n)
        if not m: continue
        series = m.group(1).replace('YCB6HS-63', 'YCB6 HS'); poles = m.group(2)
        byp.setdefault((series, poles), []).append({'id': f'byp-{slug(n)}', 'label': f'{m.group(3)}A', 'amps': m.group(3), 'priceNo': str(r[0]), 'nameRu': n})
for (series, poles), rows in byp.items():
    p = int(poles[0])
    add_series(slug(f'cnc-bypass-{series}-{poles}'), 'CNC Electric', series, poles, 'bypass', rows, None, p,
               'Kartochka va katalog yo‘q — eni noma’lum', False, {})

# ---------- Upower modulli relelari (DIN) ----------
# O'lcham: Drive «UPOWER - Rele UPP IB UKK … tavsif.xlsx», «Размеры, мм» (manba: Upower pasportlari);
# VP63 va MP63: Drive «Upower katalog passportlar» dagi pasportlar gabarit chizmasi (38 va 36 mm).
# VA63A/VA63T, SP3, NP6, VP-2168D — pasport va o'lcham yo'q, hozircha kiritilmadi.
up_rows = {str(r.get('№ прайс')): r for r in jadval('UPOWER - Rele UPP IB UKK ventilyator izolyator - tavsif.xlsx') if r.get('№ прайс')}
UP_DIN = [
    # (prays №, dev_id, series, kind, label, rasm)
    ('1011', 'upower-vp63a', 'VP63A', 'voltage', '63A', 'up-vp63a.png'),
    ('1013', 'upower-mp63a', 'MP63A', 'voltage', '63A', None),  # rasm: korpusda model yo'q (taxmin) — qo'yilmadi
    ('159', 'upower-upv8-vw2', 'UPV8-VW2', 'voltage', 'VW2', 'up-upv8-vw2.png'),
    ('156', 'upower-upt8-n2', 'UPT8-N2', 'timer', 'N2', None),
    ('157', 'upower-upt8-2t', 'UPT8-2T', 'timer', '2T', 'up-upt8-2t.png'),
    ('158', 'upower-upt8-lm', 'UPT8-LM', 'timer', 'LM', 'up-upt8-lm.png'),
    ('160', 'upower-upi8-04', 'UPI8-04', 'monitor', '1,6–16A', None),
    ('161', 'upower-upl8-02', 'UPL8-02', 'monitor', '02', None),
    ('162', 'upower-upm8-02', 'UPM8-02', 'impulse', '02', None),
]
for num, dev_id, series, kind, label, img_name in UP_DIN:
    r = up_rows.get(num)
    if not r:
        continue
    size = str(r.get('Размеры, мм') or '')
    m = re.match(r'\s*\d+\s*×\s*([\d.,]+)\s*×', size)
    mods = re.search(r'\((\d+)\s*модул', size)
    PASS = {'VP63A': (38.0, 'Upower pasporti «Реле напряжения VP63 UPOWER»: gabarit chizmasi, old eni 38 mm'),
            'MP63A': (36.0, 'Upower pasporti «MP63 UPOWER»: gabarit chizmasi 36 × 85 × 49 mm; qisqa tutashuv himoyasi yo‘q')}
    if series in PASS:
        (mm, src), mod = PASS[series], 2.0
    elif m:
        mm, src = float(m.group(1).replace(',', '.')), f'Upower pasporti (Drive tavsif jadvali): {size}'
        mod = float(mods.group(1)) if mods else None
    else:
        mm, src, mod = None, 'O‘lcham manbasi yo‘q', None
    img = save_images(dev_id, os.path.join(a.extra, img_name), None, True) if img_name else {}
    add_series(dev_id, 'Upower', series, '', kind,
               [{'id': r['Артикул'], 'label': label, 'priceNo': num, 'nameRu': r['Наименование (прайс)']}],
               mm, mod, src, mm is not None, img)

# ---------- Upower stabilizatorlari (praysdan + rasmiy pasportlar) ----------
# Pasportlar: loyiha egasi 2026-11-29 da yubordi («Паспорт … SVC 500–30000 UPOWER», «TSD 500–10000 UPOWER»).
# TM pasporti ham bor, lekin praysda TM yo'q (UTM/UTB/USB bor, xususiyatlari boshqacha) — moslik tasdiqlanmaguncha qo'llanmaydi.
UPOWER_PASSPORT = {
    'SVC': {'input': '110–250 V', 'output': '220 V ±3%', 'cutoff': '260±5 V',
            'powers': [500, 1000, 1500, 2000, 3000, 5000, 8000, 10000, 12000, 15000, 20000, 30000],
            'bypass': (3000, 10000), 'current': {},
            'source': 'Upower pasporti «SVC 500–30000»'},
    'TSD': {'input': '110–250 V', 'output': '220 V ±3%', 'cutoff': '245±5 V',
            'powers': [500, 1000, 2000, 3000, 5000, 7000, 10000, 15000],
            'bypass': (3000, 10000),
            'current': {500: 2.3, 1000: 4.5, 2000: 9.1, 3000: 13.6, 5000: 22.7, 7000: 31.8, 10000: 45.5, 15000: 68.2},
            'source': 'Upower pasporti «TSD 500–10000» (jadvalda 15000 VA ham bor)'},
}
# Pasport grafigi (uchala pasportda bir xil): kirish 80 V da 30%, 160 V dan yuqorida 100% quvvat.
DERATE = [[80, 30], [160, 100], [265, 100]]


def power_va(model):
    m = re.search(r'-([\d.,]+)(K?)VA', model)
    if not m:
        return None
    v = float(m.group(1).replace(',', '.'))
    return int(v * 1000) if m.group(2) else int(v)


STAB_IMG = {'SVC-10KVA': 'svc10', 'TSD-5000VA': 'tsd5', 'UTM-5KVA': 'utm5', 'USB-2000VA': 'usb2', 'SCR-20KVA': 'scr20'}
for r in list(wb['UPOWER'].iter_rows(values_only=True))[1:]:
    if not r or not r[1] or 'Стабилизатор' not in str(r[1]) or not r[2]: continue
    n = str(r[2])
    m = re.search(r'((?:SVC|TSD|USB|UTM|UTB|SCR)-[\d.,]+K?VA)', n)
    if not m: continue
    model = m.group(1)
    rng = re.search(r'\(([^)]*)\)', n)
    price_rng = rng.group(1).replace(' ', '') if rng else ''
    typ = 'lator' if 'латор' in n.lower() else 'rele' if 'релейн' in n.lower() else 'tiristor' if 'тиристор' in n.lower() else ''
    form = 'floor' if 'напольн' in n.lower() else 'wall' if 'настенн' in n.lower() else ''
    variant = {'id': slug(n), 'label': model, 'form': form, 'priceRange': price_rng, 'priceNo': str(r[0]), 'nameRu': n}
    sid = slug('upower-' + model)
    prev = next((d for d in devices if d['id'] == sid), None)
    if prev:
        prev['variants'].append(variant); continue
    img = {}
    if model in STAB_IMG:
        src = os.path.join(a.extra, STAB_IMG[model] + '.png')
        img = save_images(sid, src, src, False)
    fam = model.split('-')[0]
    pw = power_va(model)
    pp = UPOWER_PASSPORT.get(fam)
    st = {'type': typ, 'power': pw, 'wall': form == 'wall' or fam == 'TSD', 'derate': None, 'bypass': False, 'current': None}
    if pp and pw in pp['powers']:
        st.update({'input': pp['input'], 'output': pp['output'], 'cutoff': pp['cutoff'], 'source': pp['source'], 'verified': True,
                   'bypass': pp['bypass'][0] <= pw <= pp['bypass'][1], 'current': pp['current'].get(pw), 'derate': DERATE})
    else:
        st.update({'input': price_rng, 'output': '', 'cutoff': '', 'source': 'prays nomi (pasport bilan tekshiriladi)', 'verified': False})
    add_series(sid, 'Upower', model, '', 'stabilizer', [variant], None, None, 'Shchitdan tashqarida', True, img, {'stabilizer': st})

json.dump({'generated': 'Drive eksportidan', 'note': 'Narx yozilmaydi; eni manbasi har qurilmada', 'devices': devices}, open(OUT_JSON, 'w'), ensure_ascii=False, indent=1)
from collections import Counter
print(len(devices), 'series;', sum(len(d['variants']) for d in devices), 'variants')
print(Counter(d['kind'] for d in devices))
print('no width:', [d['id'] for d in devices if d['width']['mm'] is None and d['placement'] == 'din'])
print('no image:', [d['id'] for d in devices if not d['image'].get('front')])

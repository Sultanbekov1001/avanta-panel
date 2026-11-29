"""avantagroup.uz ochiq katalogidan mahsulot ssilkalarini yig'adi → data/site-links.json.

Moslik faqat artikul bo'yicha (saytdagi "sku" == Drive tavsif jadvalidagi "Артикул").
Narx yozilmaydi (CLAUDE.md, 5-bo'lim): narx har safar saytdan olinadi.
Mos kelmaganlar hisobotga chiqadi — saytdagi yoki Drive'dagi nomutanosiblikni tuzatish uchun.

  python3 scripts/build_site_links.py            # data/site-links.json + docs/sayt-moslik.md
"""
import datetime, json, os, re, subprocess, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://avantagroup.uz'
ITEM = re.compile(
    r'\{"id":"([0-9a-f-]{36})","slug":"([^"]+)","name":"([^"]+)".{0,500}?"brand":\{"slug":"([^"]*)"'
    r'.{0,300}?"variantId":"([0-9a-f-]{36})","sku":"([^"]+)"', re.S)


def fetch(url: str) -> str:
    r = subprocess.run(['curl', '-sS', '-m', '30', '-A', 'Mozilla/5.0', url], capture_output=True, text=True)
    return r.stdout.replace('\\\\"', '"').replace('\\"', '"')


def crawl() -> list[dict]:
    seen, out = set(), []
    for page in range(1, 200):
        items = ITEM.findall(fetch(f'{SITE}/catalog?page={page}'))
        new = [i for i in items if i[4] not in seen]
        if not new:
            break
        for pid, slug, name, brand, vid, sku in new:
            seen.add(vid)
            out.append({'slug': slug, 'name': name, 'brand': brand, 'variantId': vid, 'sku': sku})
        time.sleep(0.4)
    return out


def main() -> None:
    site = crawl()
    dev = json.load(open(os.path.join(ROOT, 'data', 'devices.json'), encoding='utf-8'))['devices']
    ours = {v['id']: (d, v) for d in dev for v in d['variants']}
    by_sku = {s['sku']: s for s in site}
    today = datetime.date.today().isoformat()

    links = {}
    for vid in ours:
        s = by_sku.get(vid)
        if s:
            links[vid] = {'url': f"{SITE}/product/{s['slug']}?variant={s['variantId']}", 'sku': s['sku']}
    # Artikul mos kelmasa, lekin seriya va qutblar saytdagi nomda bo'lsa — qidiruv ssilkasi (aniq emas)
    norm = lambda x: re.sub(r'[^a-z0-9]', '', x.lower())
    names = [norm(s['name']) for s in site]
    search = {}
    for d in dev:
        if any(v['id'] in links for v in d['variants']):
            continue
        key = norm(f"{d['series']} {d['poles']}")
        if key and any(key in n for n in names):
            search[d['id']] = f"{SITE}/catalog?q={d['series']}"
    json.dump({'checked': today, 'source': f'{SITE}/catalog (ochiq sahifalar)', 'match': 'artikul = sku',
               'note': 'Narx yozilmaydi. search — artikul mos emas, seriya saytda bor: qidiruv sahifasi', 'links': links, 'search': search},
              open(os.path.join(ROOT, 'data', 'site-links.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    # Hisobot
    din = [d for d in dev if d['placement'] == 'din' or d['kind'] == 'stabilizer']
    rows = []
    for d in din:
        have = [v for v in d['variants'] if v['id'] in links]
        rows.append((d['brand'], f"{d['series']} {d['poles']}".strip(), len(have), len(d['variants'])))
    ours_brands = {'cnc-electric', 'digitop', 'upower'}
    stray = [s for s in site if s['brand'] in ours_brands and s['sku'] not in ours]
    L = [f'# Sayt va konstruktor ma’lumoti mosligi', '',
         f'Tekshirildi: {today}. Manba: {SITE}/catalog ochiq sahifalari ({len(site)} variant).',
         'Moslik faqat artikul bo‘yicha: saytdagi SKU = Drive tavsif jadvalidagi «Артикул». Narx yozilmaydi.', '',
         f'Konstruktordagi {len(ours)} variantdan saytda artikul bo‘yicha topildi: **{len(links)}**.', '',
         '## Konstruktor qurilmalari saytda', '', '| Brend | Seriya | Saytda | Jami variant |', '|---|---|---|---|']
    for b, n, h, t in rows:
        L.append(f'| {b} | {n} | {"✅ " if h == t else "❌ " if not h else "⚠️ "}{h} | {t} |')
    norm = lambda x: re.sub(r'[^a-z0-9]', '', x.lower())
    series = {norm(d['series']) for d in dev}
    near = [s for s in stray if any(k and k in norm(s['name']) for k in series)]
    other = [s for s in stray if s not in near]
    L += ['', '## Saytda bor, seriyasi konstruktorda ham bor, lekin artikul mos emas', '',
          'Qaysi biri to‘g‘riligini marketing tekshiradi (sayt yoki Drive jadvali); tuzatilgach skript qayta ishga tushiriladi.',
          'DigiTOP: Drive jadvalida artikul ustuni yo‘q, konstruktordagi ID nomdan yasalgan — shuning uchun mos kelmaydi.', '',
          '| Saytdagi SKU | Saytdagi nom |', '|---|---|']
    L += [f"| `{s['sku']}` | {s['name']} |" for s in near]
    L += ['', '## Saytdagi boshqa mahsulotlar (konstruktorda hali yo‘q)', '',
          'AVR va KRM bosqichi uchun kerak bo‘lishi mumkin.', '', '| Saytdagi SKU | Saytdagi nom |', '|---|---|']
    seen_slug = set()
    for s in other:
        if s['name'] in seen_slug:
            continue
        seen_slug.add(s['name'])
        L.append(f"| `{s['sku']}` | {s['name']} |")
    open(os.path.join(ROOT, 'docs', 'sayt-moslik.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print(f'site variants: {len(site)}; matched: {len(links)}; search-only devices: {len(search)}; stray (our brands): {len(stray)}')


if __name__ == '__main__':
    main()

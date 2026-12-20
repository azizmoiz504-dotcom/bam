#!/usr/bin/env python3
"""Build the site's product data and images from the salesman app's BAM catalogue.

Usage:  python3 tools/build_data.py /mnt/project-files/fakhri/app/bam-catalogue

Reads data.js (window.BAM_DATA) from the catalogue folder, DROPS EVERY PRICE,
and writes assets/data/catalogue.js plus webp copies of the product photos,
spec sheets and range covers under assets/img/.  The public site never shows
prices: this script stops if any price field would leak.
"""
import json, os, re, sys, subprocess
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/fakhri/app/bam-catalogue'
OUT_IMG = os.path.join(ROOT, 'assets', 'img')

js = subprocess.check_output(['node', '-e', '''
global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.BAM_DATA));
''', os.path.join(SRC, 'data.js')])
data = json.loads(js)

# Short public blurbs per range (from the app's own range ledes; edited for the web).
TITLE_FIX = {'kapusi': 'Kapusi Hand Tools', 'sgs': 'SGS Tools', 'formwork': 'Formwork',
             'tile-leveling-items': 'Tile Levelling', 'nails-fasteners': 'Nails & Fasteners'}
LEDE_FIX = {
    'kapusi': 'The full Kapusi hand tool range: sockets, spanners, pliers, saws, measuring, air tools and tool storage, listed by part number.',
    'sgs': 'The SGS range held by Bait Al Maqdis: construction, tiling and finishing tools, listed by part number.',
    'formwork': 'Formwork ties, wing nuts, water stops and fittings for concrete shuttering.',
    'tile-leveling-items': 'Tile levelling clips and wedges for flat, even tile joints.',
}
GROUP = {  # how ranges are grouped on the site
    'kapusi': 'Tools', 'sgs': 'Tools', 'hammers': 'Tools', 'handequipment': 'Tools', 'paint': 'Tools',
    'castor': 'Hardware', 'nails-fasteners': 'Hardware', 'gifittings': 'Hardware', 'gichain': 'Hardware',
    'bindingwire': 'Site supplies', 'meshes': 'Site supplies', 'shednet': 'Site supplies', 'tarpaulin': 'Site supplies',
    'ropes': 'Site supplies', 'packing': 'Site supplies', 'formwork': 'Site supplies', 'tile-leveling-items': 'Site supplies',
    'hoses': 'Site supplies', 'shovels': 'Tools', 'safety': 'Safety',
}

def tidy(s):
    if s is None: return None
    s = re.sub(r'\s+', ' ', str(s)).strip()
    return s or None

def nice_name(n):
    n = tidy(n)
    # The app stores many names in capitals; show them in title case on the site
    # but keep units/codes (MM, GSM, PVC, GI, SS, 1/2", K-0025...) intact.
    if n and n.upper() == n and re.search(r'[A-Z]{3,}', n):
        keep = {'PVC','GI','SS','MS','PP','PU','TPR','HDPE','LDPE','GSM','MM','CM','KG','LED','UV','PE','SDS','HSS','TCT','HB','CI','DB','D/B','BSP','NPT','ID','OD','HD','UPVC','PPR','ABS','EPDM','NBR','EVA','PCS','PC','SGS','MDF','AC','DC','V','W','A','XL','XXL','L','M','S','YZP','ZP','HDG','LH','RH','UK','USA','UAE','II','III','IV'}
        out = []
        for w in n.split(' '):
            core = re.sub(r'[^A-Za-z/]', '', w)
            if core.upper() in keep or re.search(r'\d', w): out.append(w)
            else: out.append(w[:1] + w[1:].lower())
        n = ' '.join(out)
    return n

def webp(src_rel, dst_rel, size):
    src = os.path.join(SRC, src_rel)
    dst = os.path.join(OUT_IMG, dst_rel)
    if not os.path.exists(src): return None
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        im = Image.open(src)
        if im.mode in ('RGBA', 'LA', 'P'):
            im = im.convert('RGBA'); bg = Image.new('RGB', im.size, 'white'); bg.paste(im, mask=im.split()[-1]); im = bg
        else: im = im.convert('RGB')
        im.thumbnail((size, size), Image.LANCZOS)
        im.save(dst, 'WEBP', quality=80, method=4)
    return 'assets/img/' + dst_rel

ranges, products = [], []
for c in data['cats']:
    cid = c['id']
    cover = c.get('cover') or ''
    if not cover or not os.path.exists(os.path.join(SRC, cover)):
        cover = 'tiles/%s.jpg' % cid if os.path.exists(os.path.join(SRC, 'tiles/%s.jpg' % cid)) else ''
    first_img = None
    sections, count, sizes = [], 0, 0
    for si, s in enumerate(c['secs']):
        sec_name = tidy(s.get('n')) or 'Range'
        sections.append(sec_name)
        for it in s['items']:
            count += 1
            pid = '%s-%d' % (cid, count)
            base = os.path.splitext(os.path.basename(it['img']))[0] if it.get('img') else None
            img = webp(it['img'], 'p/%s/%s.webp' % (cid, base), 640) if it.get('img') else None
            first_img = first_img or img
            specs = []
            for sp in it.get('spec') or []:
                b = os.path.splitext(os.path.basename(sp))[0]
                u = webp(sp, 'p/%s/%s.webp' % (cid, b), 900)
                if u: specs.append(u)
            rows = []
            for r in it['r']:
                code, size = tidy(r[0]), tidy(r[1])
                rows.append([code, size])          # r[2] is the price: never copied
            sizes += len(rows)
            products.append({'id': pid, 'n': nice_name(it['n']), 'r': cid, 's': si, 'img': img,
                             'spec': specs, 'rows': rows})
    cov = webp(cover, 'covers/%s.webp' % cid, 1400) if cover else None
    ranges.append({'id': cid, 'name': TITLE_FIX.get(cid, nice_name(c.get('title') or c['name'])),
                   'lede': LEDE_FIX.get(cid, tidy(c.get('lede')) or ''), 'group': GROUP.get(cid, 'Site supplies'),
                   'cover': cov or first_img, 'secs': sections, 'count': count, 'sizes': sizes})

out = {'ranges': ranges, 'products': products}
blob = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
# Safety: the source prices are the 3rd element of each row; make sure none slipped through.
for p in products:
    for r in p['rows']:
        assert len(r) == 2, 'price leak in ' + p['id']
assert 'AED' not in blob
os.makedirs(os.path.join(ROOT, 'assets', 'data'), exist_ok=True)
with open(os.path.join(ROOT, 'assets', 'data', 'catalogue.js'), 'w') as f:
    f.write('/* Bait Al Maqdis catalogue for the website: built by tools/build_data.py from the salesman app. No prices. */\n')
    f.write('window.CAT=' + blob + ';\n')
print(len(ranges), 'ranges', len(products), 'products', sum(r['sizes'] for r in ranges), 'sizes')

# Small thumbnails (320 px) for grids and the 3D aisle.
import glob
for f in glob.glob(os.path.join(OUT_IMG, 'p', '*', '*.webp')):
    d = f.replace(os.sep + 'p' + os.sep, os.sep + 't' + os.sep)
    if os.path.exists(d) and os.path.getmtime(d) >= os.path.getmtime(f): continue
    os.makedirs(os.path.dirname(d), exist_ok=True)
    im = Image.open(f); im.thumbnail((320, 320)); im.save(d, 'WEBP', quality=74)

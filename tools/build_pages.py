#!/usr/bin/env python3
"""Writes every HTML page of the site from one shared shell (header, menus, footer).

Usage:  python3 tools/build_pages.py
Edit the page bodies in tools/pages/*.html; edit the shell here.
"""
import os, json, re, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = os.path.join(ROOT, 'tools', 'pages')
SITE = 'https://azizmoiz504-dotcom.github.io/bam/'
V = '1'  # bump to refresh cached css/js

cat = json.loads(subprocess.check_output(['node', '-e',
    "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.CAT))",
    os.path.join(ROOT, 'assets', 'data', 'catalogue.js')]))
R = cat['ranges']
N_PROD = len(cat['products'])
N_SIZE = sum(r['sizes'] for r in R)

PHONE = '+971 52 112 3260'
TEL = '+971521123260'
WA = '971521123260'
EMAIL = 'info@bambmt.com'
ADDR = 'Exhibition Showroom No. 06, Jurf Industrial Zone 1, Ajman, UAE'
MAPS = 'https://www.google.com/maps/search/?api=1&query=Bait+Al+Maqdis+Building+Materials+Trading+Jurf+Industrial+Zone+1+Ajman'

def esc(s): return (s or '').replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

GROUPS = ['Tools', 'Hardware', 'Site supplies', 'Safety']

def mega():
    cols = []
    for g in GROUPS:
        items = ''.join('<li><a href="products.html?r=%s" data-cover="%s"><span>%s</span><em>%d</em></a></li>' %
                        (r['id'], r['cover'] or '', esc(r['name']), r['count']) for r in R if r['group'] == g)
        cols.append('<div class="mega__col"><h6>%s</h6><ul>%s</ul></div>' % (g, items))
    return ''.join(cols)

def footer_ranges():
    return ''.join('<li><a href="products.html?r=%s">%s</a></li>' % (r['id'], esc(r['name'])) for r in R[:10])

SHELL = open(os.path.join(PAGES, '_shell.html')).read()

def build(name, title, desc, body_class, scripts=''):
    body = open(os.path.join(PAGES, name)).read()
    html = SHELL
    rep = {
        '{{TITLE}}': esc(title), '{{DESC}}': esc(desc), '{{BODY_CLASS}}': body_class, '{{MAIN}}': body,
        '{{MEGA}}': mega(), '{{FOOT_RANGES}}': footer_ranges(), '{{SCRIPTS}}': scripts, '{{V}}': V,
        '{{CANON}}': SITE + ('' if name == 'index.html' else name),
    }
    for k, v in rep.items(): html = html.replace(k, v)
    # data placeholders usable inside page bodies too
    for k, v in {'{{N_PROD}}': '{:,}'.format(N_PROD), '{{N_SIZE}}': '{:,}'.format(N_SIZE), '{{N_RANGE}}': str(len(R)),
                 '{{PHONE}}': PHONE, '{{TEL}}': TEL, '{{WA}}': WA, '{{EMAIL}}': EMAIL, '{{ADDR}}': ADDR,
                 '{{MAPS}}': MAPS, '{{V}}': V}.items():
        html = html.replace(k, v)
    if name == '404.html': html = html.replace('<head>', '<head>\n<base href="/bam/">', 1)
    assert '{{' not in html, (name, re.findall(r'\{\{\w+\}\}', html))
    open(os.path.join(ROOT, name), 'w').write(html)

S = lambda *n: ''.join('<script src="assets/js/%s?v=%s" defer></script>' % (x, V) for x in n)

build('index.html', 'Bait Al Maqdis | Building Materials Trading, Ajman',
      'Hand tools, castor wheels, fasteners, hoses, safety gear, shade net and tarpaulin. %d products from Showroom No. 06, Jurf Industrial Zone 1, Ajman.' % N_PROD,
      'page-home', S('home.js'))
build('products.html', 'All products | Bait Al Maqdis', 'Browse all %d Bait Al Maqdis products by range, with every size and part number.' % N_PROD, 'page-products', S('products.js'))
build('product.html', 'Product | Bait Al Maqdis', 'Sizes and part numbers. Add to your quote list and send it on WhatsApp or email.', 'page-product', S('product.js'))
build('brands.html', 'Brands | Bait Al Maqdis', 'Kapusi hand tools, SGS tools and the castor wheel range, with catalogues to download.', 'page-brands', S('brands.js'))
build('about.html', 'About | Bait Al Maqdis', 'Bait Al Maqdis Building Materials Trading LLC, part of Fakhri Group (est. 2006), Ajman.', 'page-about', S('about.js'))
build('contact.html', 'Contact | Bait Al Maqdis', 'Visit Showroom No. 06, Jurf Industrial Zone 1, Ajman, call %s or email %s.' % (PHONE, EMAIL), 'page-contact', S('contact.js'))
build('quote.html', 'Quote list | Bait Al Maqdis', 'Your quote list. Send it on WhatsApp or email and we reply with prices.', 'page-quote', S('quote.js'))
build('privacy.html', 'Privacy | Bait Al Maqdis', 'How this website handles your information.', 'page-privacy')
build('404.html', 'Page not found | Bait Al Maqdis', 'This page is not on the shelf.', 'page-404')
print('pages ok', N_PROD, N_SIZE)

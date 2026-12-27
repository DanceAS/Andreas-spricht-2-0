"""Build the isolated static review pages; never modifies WordPress content."""
from pathlib import Path
from html import escape
from hashlib import sha256
import json
import re

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'bordeaux/portfolio-vorschau'
SOURCE = (ROOT / 'bordeaux/index.html').read_text()
HEADER = re.search(r'<header.*?</header>', SOURCE, re.S).group()
FOOTER = re.search(r'<footer.*?</footer>', SOURCE, re.S).group()
BOOKS = json.loads((BASE / 'books.json').read_text())
# Dates are never inferred from IDs, filenames, or the order of the input.
BOOKS = sorted(BOOKS, key=lambda b: b['published'] or '', reverse=True)


def author(book):
    name = escape(book['author'])
    if book['author_url']:
        return f'<a href="{escape(book["author_url"])}" target="_blank" rel="noopener noreferrer">{name}<span class="external-arrow" aria-hidden="true">↗</span></a>'
    return name


def cover(book, nested):
    image = BASE / 'assets' / book['cover']
    if not image.is_file():
        raise FileNotFoundError(f'Required original cover is missing: {image.name}')
    src = ('../' if nested else '') + 'assets/' + book['cover']
    content = f'<img src="{src}" alt="Original-Hörbuchcover: {escape(book["title"])} von {escape(book["author"])}" width="800" height="800" loading="lazy" decoding="async">'
    return f'<figure class="cover-frame">{content}</figure>'


def facts(book):
    y, m, d = book['published'].split('-')
    return f'<ul class="book-facts"><li>{escape(book["genre"])}</li><li>Hörbuchdauer: {escape(book["duration"])}</li><li>Erscheinung: <time datetime="{book["published"]}">{d}.{m}.{y}</time></li></ul>'


def credits(book, card=False):
    service = '<p class="production-credit" aria-hidden="true"></p>' if card else ''
    if book['production']:
        p = book['production']
        service = f'<p class="production-credit">{escape(p["role"])}: {escape(p["name"])}</p>'
    return f'<p class="author">{author(book)}</p><p class="speaker">Sprecher: {escape(book["speaker"])}</p>{service}'


def style_href(name, prefix=''):
    digest = sha256((BASE / name).read_bytes()).hexdigest()[:12]
    return f'{prefix}{name}?v={digest}'


def footer(nested=False):
    prefix = '../' if nested else ''
    f = FOOTER.replace('href="#', f'href="{prefix}startseite/#').replace('href="impressum/"', f'href="{prefix}impressum/"').replace('href="datenschutz/"', f'href="{prefix}datenschutz/"')
    actor = '<a class="footer-actor-link" href="https://andreas-scharrer.info/" target="_blank" rel="noopener noreferrer">Andreas spielt auch. <span class="footer-external-arrow" aria-hidden="true">↗</span></a>'
    return f.replace('</nav></footer>', actor + '</nav></footer>')


def shell(title, main, nested=False, extra_css=(), skip_target='portfolio-inhalt'):
    prefix = '../' if nested else ''
    h = HEADER.replace('href="#', f'href="{prefix}startseite/#')
    player = f'<link rel="stylesheet" href="{style_href('player.css', prefix)}"><script src="{style_href('player.js', prefix)}" defer></script>'
    styles = ''.join(f'<link rel="stylesheet" href="{escape(css)}">' for css in extra_css)
    return f'''<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#591f30"><title>{escape(title)} · Andreas spricht</title><link rel="stylesheet" href="{prefix}../styles.css"><link rel="stylesheet" href="{style_href('portfolio.css', prefix)}">{styles}{player}<link rel="stylesheet" href="{style_href('footer.css', prefix)}"></head>
<body class="portfolio-page"><a class="skip" href="#{skip_target}">Zum Inhalt</a>
{h}
{main}
{footer(nested)}
</body></html>'''


def build_legal():
    for slug, title in [('impressum', 'Impressum'), ('datenschutz', 'Datenschutzerklärung')]:
        source = (ROOT / 'bordeaux' / slug / 'index.html').read_text()
        main = re.search(r'<main\b.*?</main>', source, re.S).group()
        target = re.search(r'<main[^>]*id="([^"]+)"', main).group(1)
        styles = ['../../impressum.css']
        if slug == 'datenschutz':
            styles.append('../../datenschutz.css')
        dest = BASE / slug
        dest.mkdir(exist_ok=True)
        (dest / 'index.html').write_text(shell(title, main, True, styles, target))


def update_home():
    path = BASE / 'startseite/index.html'
    home = path.read_text()
    home, count = re.subn(r'<footer\b.*?</footer>', lambda _: footer(True), home, flags=re.S)
    assert count == 1, 'Expected one footer in the existing home preview'
    for name in ['home-preview.css', 'footer.css', 'player.css']:
        href = style_href(name, '../')
        pattern = r'href="\.\./' + re.escape(name) + r'(?:\?[^"]*)?"'
        home, found = re.subn(pattern, lambda _: f'href="{href}"', home)
        if not found:
            assert name in ['footer.css', 'player.css'], 'Missing home preview stylesheet'
            home = home.replace('</head>', f'<link rel="stylesheet" href="{href}"></head>')
    image = '<img src="../assets/die-letzte-vorstellung-hoerbuch.webp" alt="Original-Hörbuchcover: Die letzte Vorstellung von Simon Harth" width="800" height="800" loading="lazy" decoding="async">'
    home, count = re.subn(r'(<div class="home-released-cover">).*?(</div>)(?=<div><h4>)', lambda m: m.group(1) + image + '</div>', home, count=1, flags=re.S)
    assert count == 1, 'Expected exactly one current release cover'
    home = re.sub(r'<script src="(?:\.\./){3}app\.js" defer></script>', '', home)
    home = re.sub(r'<script src="\.\./start-preview\.js(?:\?[^"]*)?" defer></script>',
                  lambda _: f'<script src="{style_href("start-preview.js", "../")}" defer></script>', home)
    home = re.sub(r'<script src="\.\./player\.js(?:\?[^"]*)?" defer></script>', '', home)
    home = home.replace('</head>', f'<script src="{style_href("player.js", "../")}" defer></script></head>')
    home = re.sub(r'<dialog id="legal-dialog".*?</dialog>', '', home, flags=re.S)
    samples = re.findall(r"title: '([^']+)'.*?src: '([^']+)'", (ROOT / 'bordeaux/sample-content.js').read_text(), re.S)
    assert len(samples) == 3, 'Expected exactly three existing home samples'
    fallback = '<noscript>' + ''.join(
        f'<p>{escape(title)}</p><audio controls preload="none" aria-label="{escape(title)}" src="../../{escape(src)}"></audio>'
        for title, src in samples) + '</noscript>'
    home = re.sub(r'<noscript>.*?</noscript>', lambda _: fallback, home, flags=re.S)
    path.write_text(home)


def audio_source(book):
    name = book['audio']
    if (BASE / 'assets' / name).is_file():
        return '../assets/' + name
    if (ROOT / 'bordeaux/assets' / name).is_file():
        return '../../assets/' + name
    raise FileNotFoundError(f'Required sample is missing: {name}')


def build():
    cards = []
    for b in BOOKS:
        cards.append(f'''<article class="portfolio-card"><a class="cover-link" href="{b['slug']}/" aria-label="Hörbuch entdecken: {escape(b['title'])}">{cover(b, False)}</a><h2>{escape(b['title'])}</h2>{credits(b, True)}<p class="card-genre">{escape(b['genre'])}</p><p class="card-duration">Hörbuchdauer: {escape(b['duration'])}</p><a class="text-link" href="{b['slug']}/">Hörbuch entdecken <span aria-hidden="true">→</span></a></article>''')
    main = f'''<main id="portfolio-inhalt">
<section class="portfolio-intro"><div class="wrap"><a class="back-link" href="startseite/">← Zur Startseite</a><p class="eyebrow section-label">GESCHICHTEN MIT STIMME</p><h1>Meine <span class="compound">Hörbuch&shy;produktionen</span></h1><p class="portfolio-claim">Geschichten, erzählt von Menschen für Menschen.</p></div></section>
<section class="portfolio-editorial portfolio-gallery" aria-label="Hörbuchgalerie"><div class="wrap"><div class="portfolio-grid">{''.join(cards)}</div></div></section>
<section class="portfolio-function"><div class="wrap"><p class="eyebrow section-label">LASS UNS INS GESPRÄCH KOMMEN</p><h2>Deine Geschichte. Meine Stimme.</h2><p>Du suchst einen Sprecher für dein Hörbuch?</p><a class="text-link" href="startseite/#kontakt">Kontakt aufnehmen <span aria-hidden="true">→</span></a></div></section>
</main>'''
    (BASE / 'index.html').write_text(shell('Meine Hörbuchproduktionen', main))
    for b in BOOKS:
        path = BASE / b['slug']
        path.mkdir(exist_ok=True)
        description = ''.join(f'<p class="description">{escape(paragraph)}</p>' for paragraph in b['description'])
        note = f'<h3 class="personal-heading">Persönliche Anmerkung</h3><p class="personal-note">{escape(b["note"])}</p>' if b['note'] else ''
        sample = f'<div class="portfolio-audio"><div class="player"><figure class="wp-block-audio"><audio controls preload="none" aria-label="{escape(b["title"])}" src="{audio_source(b)}">Dein Browser unterstützt den Audioplayer nicht.</audio></figure></div></div>'
        links = ''.join(f'<a class="text-link" href="{escape(p["url"])}" target="_blank" rel="noopener noreferrer">{escape(p["name"])}<span class="external-arrow" aria-hidden="true">↗</span></a>' for p in b['platforms'])
        main = f'''<main id="portfolio-inhalt">
<section class="portfolio-intro"><div class="wrap"><a class="back-link" href="../">← Alle Hörbücher</a><article class="detail-layout">{cover(b, True)}<div class="detail-copy"><h1>{escape(b['title'])}</h1>{credits(b)}{facts(b)}</div></article></div></section>
<section class="portfolio-editorial"><div class="wrap reading-width"><h2>Über das Hörbuch</h2>{description}{note}<h2 class="sample-heading">Reinhören</h2>{sample}</div></section>
<section class="portfolio-function"><div class="wrap"><p class="eyebrow section-label">DIE GANZE GESCHICHTE</p><h2>Hörbuch erhältlich bei</h2><div class="sources">{links}</div></div></section>
</main>'''
        (path / 'index.html').write_text(shell(b['title'], main, True))
    build_legal()
    update_home()


if __name__ == '__main__':
    build()

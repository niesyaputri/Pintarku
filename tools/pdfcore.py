"""Core helpers: read worksheet pages of a CreanovativeCo 'Math & Logic Fun' PDF into activity cards."""
import re
import logging
import pdfplumber

logging.getLogger('pdfminer').setLevel(logging.ERROR)


def fam(w):
    f = w.get('fontname', '')
    return f.split('+')[-1]


def is_fredoka(w):
    return 'Fredoka' in fam(w)


def words_of(page):
    return page.extract_words(extra_attrs=['size', 'fontname'], keep_blank_chars=False, x_tolerance=3, y_tolerance=2)


def page_number(ws):
    # "Page N" label at top right
    for i, w in enumerate(ws):
        if w['text'] == 'Page' and w['top'] < 60 and i + 1 < len(ws):
            n = ws[i + 1]['text']
            if n.isdigit() and abs(ws[i + 1]['top'] - w['top']) < 3:
                return int(n)
    return None


def find_headers(ws):
    """Activity headers: a digit 1-6 in Fredoka followed on the same line by a bigger Fredoka title."""
    heads = []
    for i, w in enumerate(ws):
        if not (is_fredoka(w) and re.fullmatch(r'[1-6]', w['text']) and 140 < w['top'] < 790):
            continue
        # title words: same line, to the right, larger size
        title = [x for x in ws if is_fredoka(x) and abs(x['top'] - w['top']) < 4 and 8 < x['x0'] - w['x1'] < 260
                 and x['size'] > w['size'] + 0.8]
        if not title:
            continue
        title.sort(key=lambda x: x['x0'])
        # keep contiguous run
        run = [title[0]]
        for t in title[1:]:
            if t['x0'] - run[-1]['x1'] < 12 and abs(t['size'] - run[0]['size']) < 0.3:
                run.append(t)
            else:
                break
        if run[0]['x0'] - w['x1'] > 25:
            continue
        heads.append({'n': int(w['text']), 'x0': w['x0'], 'top': w['top'], 'title': ' '.join(t['text'] for t in run),
                      'title_x1': run[-1]['x1'], 'tsize': run[0]['size']})
    # one header per number
    out = {}
    for h in heads:
        out.setdefault(h['n'], h)
    return [out[k] for k in sorted(out)]


def card_regions(heads, W=595.92, H=841.92, foot=795):
    mid = W / 2
    regs = []
    for h in heads:
        pair = [o for o in heads if o is not h and abs(o['top'] - h['top']) < 15]
        if pair:
            x0, x1 = (0, mid) if h['x0'] < mid else (mid, W)
        else:
            x0, x1 = 0, W
        # next header below that overlaps horizontally
        below = [o for o in heads if o['top'] > h['top'] + 20 and (x1 > (0 if o['x0'] < mid else mid))]
        below = [o for o in below if not (o['x0'] >= mid and x1 <= mid)]
        y1 = min([o['top'] for o in below], default=foot) - 8
        regs.append(dict(h, x0=x0, x1=x1, y0=h['top'] - 12, y1=y1, full=not pair))
    return regs


def in_reg(o, r):
    cx = (o['x0'] + o['x1']) / 2
    cy = (o['top'] + o['bottom']) / 2
    return r['x0'] <= cx < r['x1'] and r['y0'] <= cy < r['y1']


def card_words(ws, r):
    out = []
    for w in ws:
        if not in_reg(w, r):
            continue
        # drop header line (number, title, points)
        if abs(w['top'] - r['top']) < 5 and is_fredoka(w):
            continue
        if abs(w['top'] - r['top']) < 14 and (re.fullmatch(r'pts|points?', w['text']) or (w['text'].isdigit() and is_fredoka(w) and w['x0'] > r['title_x1'])):
            continue
        out.append(w)
    # drop "Work space ✎" and anything after it vertically in the same card (G6)
    pen = [w for w in out if '✎' in w['text']]
    if pen:  # G6: "Work space ✎" box at the bottom of each card
        t = min(w['top'] for w in pen)
        out = [w for w in out if w['top'] < t - 4]
    # G4 story problems: drop the "Work space" label only
    drop = set()
    for i, w in enumerate(out):
        if w['text'] == 'Work':
            for x in out:
                if x['text'] == 'space' and abs(x['top'] - w['top']) < 2 and 0 < x['x0'] - w['x1'] < 8:
                    drop.add(id(w)); drop.add(id(x))
    out = [w for w in out if id(w) not in drop]
    out = [w for w in out if w['text'] not in ('✎',)]
    return out


def lines_of(ws, tol=3.0):
    """Group words into lines by top coordinate."""
    ws = sorted(ws, key=lambda w: (round(w['top']), w['x0']))
    lines = []
    for w in ws:
        for L in lines:
            if abs(L['top'] - w['top']) <= tol:
                L['w'].append(w)
                break
        else:
            lines.append({'top': w['top'], 'w': [w]})
    for L in lines:
        L['w'].sort(key=lambda w: w['x0'])
        L['text'] = ' '.join(w['text'] for w in L['w'])
    lines.sort(key=lambda L: L['top'])
    return lines


def open_pages(path):
    pdf = pdfplumber.open(path)
    return pdf, pdf.pages

import sys, json, collections
sys.path.insert(0, '/home/claude/work/tools')
from pdfcore import *
path = sys.argv[1]
pdf, pages = open_pages(path)
stats = collections.Counter(); bad = []
out = {}
for pi, p in enumerate(pages):
    ws = words_of(p)
    n = page_number(ws)
    if not n: continue
    heads = find_headers(ws)
    if len(heads) != 6:
        bad.append((pi, n, [h['title'] for h in heads])); 
    regs = card_regions(heads, p.width, p.height)
    vec = [o for o in p.objects.get('curve', []) + p.objects.get('rect', []) if 7 <= o['x1'] - o['x0'] <= 20 and 7 <= o['bottom'] - o['top'] <= 20]
    cards = []
    for r in regs:
        cw = card_words(ws, r)
        pts = None
        rw = sorted([w for w in ws if in_reg(w, r) and abs(w['top'] - r['top']) < 14], key=lambda w: w['x0'])
        for i, w in enumerate(rw):
            if w['text'] in ('pts', 'point', 'points') and i and rw[i-1]['text'].isdigit(): pts = int(rw[i-1]['text'])
        shp = {}
        for o in vec:
            if not in_reg(o, r): continue
            col = o.get('non_stroking_color')
            if not col or not isinstance(col, (list, tuple)) or len(col) != 3 or min(col) > 0.9: continue
            key = (round(o['x0']), round(o['top']))
            shp.setdefault(key, [round(o['x0'],1), round(o['top'],1), round(o['x1']-o['x0'],1), round(o['bottom']-o['top'],1), [round(v,3) for v in col], o['object_type']])
        cards.append({'shapes': list(shp.values()), 'n': r['n'], 'title': r['title'], 'full': r['full'], 'pts': pts, 'box': [round(r['x0']), round(r['y0']), round(r['x1']), round(r['y1'])],
                      'lines': [[ [round(w['x0']), round(w['top']), round(w['size'],1), w['text'], round(w['x1'])] for w in L['w']] for L in lines_of(cw)]})
        stats[r['title']] += 1
    out[n] = {'pi': pi, 'cards': cards}
json.dump(out, open(sys.argv[2], 'w'))
print(len(out), 'pages'); print(bad[:10]); print(stats.most_common())

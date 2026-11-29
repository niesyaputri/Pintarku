import sys, re, json
sys.path.insert(0, '/home/claude/work/tools')
from pdfcore import *

def parse_keys(path):
    pdf, pages = open_pages(path)
    keys = {}
    for p in pages:
        ws = words_of(p)
        txt = ' '.join(w['text'] for w in ws[:40])
        if not re.search(r'Answer\s*Key|A N SW E R|ANSWER', txt, re.I):
            continue
        mid = p.width / 2
        for side in (0, 1):
            col = [w for w in ws if (w['x0'] < mid - 5) == (side == 0) and 60 < w['top'] < 790]
            lines = lines_of(col, tol=2.5)
            cur = None; item = None
            for L in lines:
                t = L['text']
                m = re.match(r'^Page (\d+)\b', t)
                if m:
                    cur = int(m.group(1)); keys[cur] = {}; item = None; lab_x = None; continue
                if cur is None: continue
                first = L['w'][0]
                m = re.match(r'^([1-6])\s+(.*)$', t)
                ok = m and first['text'] == m.group(1) and len(L['w']) > 1 and int(m.group(1)) == (item or 0) + 1
                if ok and lab_x is not None and abs(first['x0'] - lab_x) > 4: ok = False
                if ok:
                    item = int(m.group(1)); keys[cur][item] = [m.group(2)]
                    if item == 1: lab_x = first['x0']
                elif item is not None:
                    keys[cur][item].append(t)
    return keys

if __name__ == '__main__':
    k = parse_keys(sys.argv[1])
    json.dump(k, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
    print(len(k), [p for p in range(1,101) if p not in k or len(k[p]) != 6])
    for p in (1, 4, 50, 100): print(p, k.get(p))

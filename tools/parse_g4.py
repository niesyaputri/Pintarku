"""Grade 4 'Math & Logic Fun' (CreanovativeCo) -> PintarKu book JSON.
Input: cards JSON from dump.py and answer keys from keys.py."""
import json, re, sys, itertools
from fractions import Fraction

CARDS, KEYS, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
D = json.load(open(CARDS)); K = json.load(open(KEYS))
problems = []


def W(card):
    return [dict(x=w[0], y=w[1], s=w[2], t=w[3]) for L in card['lines'] for w in L]


def lines(ws, tol=3):
    out = []
    for w in sorted(ws, key=lambda w: (w['y'], w['x'])):
        for L in out:
            if abs(L[0]['y'] - w['y']) <= tol:
                L.append(w); break
        else:
            out.append([w])
    for L in out: L.sort(key=lambda w: w['x'])
    return out


def jt(ws):
    s = ' '.join(w['t'] for w in sorted(ws, key=lambda w: w['x']))
    s = re.sub(r'\s+([.,?!;:])', r'\1', s)
    s = re.sub(r'\(\s+', '(', s)
    return s


def alltext(ws):
    return ' '.join(jt(L) for L in lines(ws))


def instr(ws, card, sizes=(9.3, 9.5), maxlines=3):
    x0 = card['box'][0] + 50
    out = []
    for L in lines(ws):
        if L[0]['x'] <= x0 and all(sizes[0] <= w['s'] <= sizes[1] for w in L):
            out.append(jt(L))
            if len(out) >= maxlines: break
        elif out:
            break
    return ' '.join(out)


def nums_only(ws):
    return [w for w in ws if re.fullmatch(r'[\d,.]+', w['t'])]


def keyparts(s, sep='·'):
    return [x.strip() for x in s.split(sep)]


def num(s):
    s = s.replace(',', '').replace('−', '-').strip()
    if ' ' in s and '/' in s:
        w, f = s.split(' ', 1); return int(w) + Fraction(f)
    if '/' in s: return Fraction(s)
    return Fraction(s)


def bad(pn, t, msg):
    problems.append(f'p{pn} {t}: {msg}')


def big(ws, smin=11.5):
    return [w for w in ws if w['s'] >= smin]


def fracs(ws, smin=15):
    """Stacked fractions: numerator above denominator with similar x centre."""
    cand = [w for w in ws if w['s'] >= smin and re.fullmatch(r'\d+', w['t'])]
    used = set(); out = []
    for a in sorted(cand, key=lambda w: (w['y'], w['x'])):
        if id(a) in used: continue
        ca = a['x'] + 3 * len(a['t'])
        for b in sorted(cand, key=lambda w: w['y']):
            if id(b) in used or b is a: continue
            cb = b['x'] + 3 * len(b['t'])
            if 12 < b['y'] - a['y'] < 24 and abs(ca - cb) < 8:
                used.add(id(a)); used.add(id(b)); out.append({'n': a['t'], 'd': b['t'], 'x': min(a['x'], b['x']), 'y': (a['y'] + b['y']) / 2})
                break
    return out, used


def F(n, d):
    return '{%s/%s}' % (n, d)


# ---------------------------------------------------------------- parsers
def p_multiply(pn, c, ws, key):
    tops = sorted([w for w in big(ws, 17) if re.fullmatch(r'[\d,]+', w['t'])], key=lambda w: (w['y'], w['x']))
    ys = sorted(set(round(w['y']) for w in tops))
    r1 = sorted([w for w in tops if round(w['y']) == ys[0]], key=lambda w: w['x'])
    r2 = sorted([w for w in tops if round(w['y']) == ys[-1]], key=lambda w: w['x'])
    ops = sorted([w for w in ws if w['t'] in '×+−' and w['s'] >= 17], key=lambda w: w['x'])
    ans = keyparts(key)
    items = []
    for i, (a, b) in enumerate(zip(r1, r2)):
        op = ops[i]['t'] if i < len(ops) else '×'
        A, B = num(a['t']), num(b['t'])
        val = A * B if op == '×' else A + B if op == '+' else A - B
        if num(ans[i]) != val: bad(pn, c['title'], f'{a["t"]}{op}{b["t"]}={val} vs {ans[i]}')
        items.append({'f': {'k': 'vop', 'a': a['t'], 'b': b['t'], 'op': op}, 'q': '[_]', 'a': [ans[i]]})
    if len(items) != 3: bad(pn, c['title'], f'items {len(items)}')
    return {'it': items}


def p_divide(pn, c, ws, key):
    bigs = [w for w in big(ws, 17) if re.fullmatch(r'[\d,]+', w['t'])]
    ys = sorted(set(round(w['y']) for w in bigs))
    divs = sorted([w for w in bigs if round(w['y']) == ys[0]], key=lambda w: w['x'])
    nums = sorted([w for w in bigs if round(w['y']) != ys[0]], key=lambda w: w['x'])
    ans = keyparts(key); items = []
    for i, (d, n) in enumerate(zip(divs, nums)):
        q, r = divmod(int(num(n['t'])), int(num(d['t'])))
        exp = f'{q:,}' + (f' R{r}' if r else '')
        if exp.replace(',', '') != ans[i].replace(',', ''): bad(pn, c['title'], f'{n["t"]}/{d["t"]} -> {exp} vs {ans[i]}')
        a = ans[i]
        if 'R' in a:
            qq, rr = a.split('R')
            items.append({'f': {'k': 'div', 'd': d['t'], 'n': n['t']}, 'q': '[_] sisa [_]', 'a': [qq.strip(), rr.strip()]})
        else:
            items.append({'f': {'k': 'div', 'd': d['t'], 'n': n['t']}, 'q': '[_]', 'a': [a]})
    if len(items) != 3: bad(pn, c['title'], f'items {len(items)}')
    return {'it': items}


def p_equal_fr(pn, c, ws, key):
    fr, used = fracs(ws)
    ans = keyparts(key)
    rest = [w for w in ws if id(w) not in used and re.fullmatch(r'\d+', w['t']) and w['s'] >= 15]
    items = []
    for i, f in enumerate(sorted(fr, key=lambda f: f['y'])):
        g = min(rest, key=lambda w: abs(w['y'] - f['y']))
        rest.remove(g)
        if g['y'] > f['y']:  # given denominator, blank numerator
            ok = Fraction(int(f['n']), int(f['d'])) == Fraction(int(ans[i]), int(g['t'])); q = F('[_]', g['t'])
        else:
            ok = Fraction(int(f['n']), int(f['d'])) == Fraction(int(g['t']), int(ans[i])); q = F(g['t'], '[_]')
        if not ok: bad(pn, c['title'], 'not equal')
        items.append({'q': F(f['n'], f['d']) + ' = ' + q, 'a': [ans[i]]})
    return {'it': items}


def p_compare_fr(pn, c, ws, key):
    fr, _ = fracs(ws)
    fr.sort(key=lambda f: (round(f['y'] / 10), f['x']))
    ans = keyparts(key); items = []
    for i in range(0, len(fr), 2):
        a, b = fr[i], fr[i + 1]
        va, vb = Fraction(int(a['n']), int(a['d'])), Fraction(int(b['n']), int(b['d']))
        exp = '>' if va > vb else '<' if va < vb else '='
        if exp != ans[i // 2]: bad(pn, c['title'], f'{va} {vb} {exp} vs {ans[i//2]}')
        items.append({'q': F(a['n'], a['d']) + ' [?] ' + F(b['n'], b['d']), 'o': ['>', '<', '='], 'a': [ans[i // 2]]})
    return {'it': items}


def p_area(pn, c, ws, key):
    dims = [w for w in ws if re.fullmatch(r'\d+', w['t']) and w['s'] < 11]
    unit = [w for w in ws if w['s'] < 11 and w['t'] in ('cm', 'm', 'ft', 'in', 'yd')]
    u = unit[0]['t'] if unit else 'cm'
    side = max(dims, key=lambda w: w['x'])  # right side label = height
    bottom = max(dims, key=lambda w: w['y'])
    a, p = keyparts(key)
    A = num(a.split()[0]); P = num(p.split()[0])
    w_, h_ = int(bottom['t']), int(side['t'])
    if A != w_ * h_ or P != 2 * (w_ + h_): bad(pn, c['title'], f'{w_}x{h_} vs {key}')
    return {'it': [{'f': {'k': 'rect', 'w': f'{w_} {u}', 'h': f'{h_} {u}'}, 'q': f'Area = [_] sq {u}\nPerimeter = [_] {u}', 'a': [str(A), str(P)]}]}


def p_tricky(pn, c, ws, key):
    dims = [w for w in ws if re.fullmatch(r'\d+', w['t']) and w['s'] < 11]
    unit = [w for w in ws if w['s'] < 11 and w['t'] in ('cm', 'm', 'ft', 'in', 'yd')]
    u = unit[0]['t'] if unit else 'ft'
    top = min(dims, key=lambda w: w['y']); bottom = max(dims, key=lambda w: w['y'])
    left = min(dims, key=lambda w: w['x']); right = max(dims, key=lambda w: w['x'])
    T, B, L, R = (int(w['t']) for w in (top, bottom, left, right))
    a, p = keyparts(key); A = num(a.split()[0]); P = num(p.split()[0])
    if A != B * L - (B - T) * (L - R) or P != 2 * (B + L): bad(pn, c['title'], f'T{T} B{B} L{L} R{R} vs {key}')
    return {'it': [{'f': {'k': 'lshape', 'top': T, 'bottom': B, 'left': L, 'right': R, 'u': u}, 'q': f'Area = [_] sq {u}\nPerimeter = [_] {u}', 'a': [str(A), str(P)]}]}


def p_round(pn, c, ws, key):
    ins = instr(ws, c)
    m = re.search(r'Round ([\d,]+) to the nearest ([a-z ]+?)\s*\.', ins)
    if not m: bad(pn, c['title'], 'no round ' + ins); return None
    n, place = num(m.group(1)), m.group(2).strip()
    step = {'ten': 10, 'hundred': 100, 'thousand': 1000, 'ten thousand': 10000, 'hundred thousand': 100000}[place]
    exp = int((n + Fraction(step, 2)) // step * step)
    if exp != num(key): bad(pn, c['title'], f'{n} {place} {exp} vs {key}')
    return {'i': ins, 'it': [{'q': f'{m.group(1)} → about [_]', 'a': [key]}]}


def p_pattern(pn, c, ws, key):
    ns = sorted([w for w in ws if re.fullmatch(r'[\d,]+', w['t']) and w['s'] >= 11.5], key=lambda w: w['x'])
    xs = [w['x'] for w in ns]
    gaps = [b - a for a, b in zip(xs, xs[1:])]
    step = min(gaps)
    seq = []
    for i, w in enumerate(ns):
        seq.append(w['t'])
        if i < len(ns) - 1 and gaps[i] > step * 1.5:
            seq.append(None)
    if None not in seq: seq.append(None)
    m = re.match(r'^([\d,]+)\s*(?:\((.*)\))?$', key)
    ans, rule = m.group(1), (m.group(2) or '')
    q = ', '.join('[_]' if s is None else s for s in seq)
    return {'it': [{'q': q, 'a': [ans], 'w': f'Rule: {rule}.' if rule else ''}]}


def solve_scale(W1, W2, cv, tv):
    sols = []
    for a, b, c_, d in itertools.product(range(0, 5), repeat=4):
        if a + b and c_ + d and a * cv + b * tv == W1 and c_ * cv + d * tv == W2 and (a, b) != (c_, d):
            sols.append(((a, b), (c_, d)))
    return sols


def p_balance(pn, c, ws, key):
    wts = sorted([w for w in ws if re.fullmatch(r'\d+', w['t']) and 9.8 < w['s'] < 10.5], key=lambda w: w['x'])
    m = re.match(r'circle = (\d+) g, triangle = (\d+) g', key)
    cv, tv = int(m.group(1)), int(m.group(2))
    W1, W2 = int(wts[0]['t']), int(wts[1]['t'])
    sh = [x for x in c['shapes'] if 11 < x[2] < 13.5 and x[0] < wts[1]['x']]
    isC = lambda x: x[4][2] < 0.5
    pans = []
    for lo, hi in ((0, wts[0]['x']), (wts[0]['x'] + 20, wts[1]['x'])):
        g = [x for x in sh if lo <= x[0] < hi]
        pans.append((sum(1 for x in g if isC(x)), sum(1 for x in g if not isC(x))))
    (a, b), (c_, d) = pans
    if a * cv + b * tv != W1 or c_ * cv + d * tv != W2:
        bad(pn, c['title'], f'scale shapes {pans} {W1} {W2} {cv} {tv}'); return None
    return {'i': 'Both scales are balanced. All circles weigh the same. All triangles weigh the same.',
            'it': [{'f': {'k': 'scale', 'pans': [[a, b, W1], [c_, d, W2]]}, 'q': '{circle} = [_] g\n{triangle} = [_] g', 'a': [str(cv), str(tv)]}]}


def p_angle(pn, c, ws, key):
    ans = keyparts(key)
    import random
    rnd = random.Random(pn)
    items = []
    for a in ans:
        deg = 90 if a == 'right' else rnd.choice([30, 35, 40, 45, 50, 55, 60, 65, 70]) if a == 'acute' else rnd.choice([110, 115, 120, 125, 130, 135, 140, 145, 150])
        items.append({'f': {'k': 'angle', 'deg': deg}, 'q': '[?]', 'o': ['acute', 'right', 'obtuse'], 'a': [a]})
    return {'it': items}


def p_odd(pn, c, ws, key):
    ns = sorted([w for w in ws if re.fullmatch(r'\d+', w['t']) and w['s'] >= 14], key=lambda w: w['x'])
    m = re.match(r'^(\d+)\s*\((.*)\)$', key)
    opts = [w['t'] for w in ns]
    if m.group(1) not in opts: bad(pn, c['title'], 'odd not in opts')
    mm = re.search(r'multiples of (\d+)', m.group(2))
    if mm:
        k_ = int(mm.group(1))
        if not all((int(o) % k_ == 0) == (o != m.group(1)) for o in opts): bad(pn, c['title'], 'odd check ' + key)
    return {'it': [{'q': '[?]', 'o': opts, 'a': [m.group(1)], 'w': m.group(2).capitalize() + '.'}]}


def grid_place(ws, nrow, sol_rows, given_filter):
    """Map given numbers (with x,y) onto an nrow x nrow grid using coordinate clusters."""
    g = [w for w in ws if given_filter(w)]
    def clusters(vals, tol):
        vals = sorted(vals); cl = []
        for v in vals:
            if cl and v - cl[-1][-1] <= tol: cl[-1].append(v)
            else: cl.append([v])
        return [sum(c) / len(c) for c in cl]
    cy = clusters([w['y'] for w in g], 8)
    cx = clusters([w['x'] + 3 * len(w['t']) for w in g], 9)
    return g, cx, cy


def fit_axis(cs, n):
    """Fit n evenly spaced positions to observed cluster centres; returns index function."""
    if len(cs) == n:
        return lambda v: min(range(n), key=lambda i: abs(cs[i] - v))
    # estimate spacing from smallest gap
    gaps = [b - a for a, b in zip(cs, cs[1:])]
    step = min(gaps) if gaps else 25
    for k in range(2, 4):
        if gaps and all(abs(g / step - round(g / step)) < 0.25 for g in gaps):
            break
    best = None
    for off in range(0, n):
        pos = [cs[0] + (i - off) * step for i in range(n)]
        err = sum(min(abs(p - c) for p in pos) for c in cs)
        if all(min(abs(p - c) for p in pos) < step * 0.3 for c in cs) and (best is None or err < best[0]):
            best = (err, pos)
    pos = best[1] if best else [cs[0] + i * step for i in range(n)]
    return lambda v: min(range(n), key=lambda i: abs(pos[i] - v))


def clusters(vals, tol):
    vals = sorted(vals); cl = []
    for v in vals:
        if cl and v - cl[-1][-1] <= tol: cl[-1].append(v)
        else: cl.append([v])
    return [sum(c) / len(c) for c in cl]


def lin_resid(cs, idx):
    if len(cs) < 2: return 0
    n = len(cs); mx = sum(idx) / n; my = sum(cs) / n
    sxx = sum((i - mx) ** 2 for i in idx)
    if sxx == 0: return 1e9
    b = sum((i - mx) * (c - my) for i, c in zip(idx, cs)) / sxx
    if b <= 0: return 1e9
    return sum((my + b * (i - mx) - c) ** 2 for i, c in zip(idx, cs))


def anchored(g, n, rows, cols, check):
    grid = [[None] * n for _ in range(n)]
    for x, y, v in g:
        r_ = min(range(n), key=lambda i: abs(rows[i] - y)); c_ = min(range(n), key=lambda i: abs(cols[i] - x))
        if abs(rows[r_] - y) > 8 or abs(cols[c_] - x) > 9 or grid[r_][c_] is not None: return None
        grid[r_][c_] = v
    return grid if check(grid) else None


def place(g, n, check, xtol=9, ytol=8):
    """g: list of (cx, cy, val). Try all monotone cluster->index mappings, keep those passing check(grid), best linear fit."""
    cx = clusters([p[0] for p in g], xtol); cy = clusters([p[1] for p in g], ytol)
    best = None
    for ix in itertools.combinations(range(n), len(cx)):
        rx = lin_resid(cx, ix)
        for iy in itertools.combinations(range(n), len(cy)):
            grid = [[None] * n for _ in range(n)]
            for x, y, v in g:
                c_ = ix[min(range(len(cx)), key=lambda i: abs(cx[i] - x))]
                r_ = iy[min(range(len(cy)), key=lambda i: abs(cy[i] - y))]
                grid[r_][c_] = v
            if not check(grid): continue
            sc = rx + lin_resid(cy, iy)
            if best is None or sc < best[0]: best = (sc, grid)
    return best[1] if best else None


def p_sudoku(pn, c, ws, key_lines):
    sol = [[int(x) for x in L.split()] for L in key_lines]
    g = [(w['x'] + 3 * len(w['t']), w['y'], int(w['t'])) for w in ws if re.fullmatch(r'[1-4]', w['t']) and w['s'] >= 13]
    head = c['box'][1] + 12
    chk = lambda gr: all(gr[r][c_] in (None, sol[r][c_]) for r in range(4) for c_ in range(4))
    grid = anchored(g, 4, [head + 26 + 22.7 * i for i in range(4)], [57 + 22.6 * i for i in range(4)], chk)
    if not grid: bad(pn, c['title'], 'sudoku place fail'); return None
    blanks = [sol[r][c_] for r in range(4) for c_ in range(4) if grid[r][c_] is None]
    return {'i': 'Write the numbers 1, 2, 3 and 4 so that each one appears once in every row, every column and every 2 × 2 box.',
            'x': 'cells', 'lay': 'sudoku', 'n': 4, 'g': [v for row in grid for v in row], 'a': [str(b) for b in blanks]}


def p_magic(pn, c, ws, key):
    m = re.search(r'Magic sum = (\d+)', alltext(ws))
    S = int(m.group(1))
    vals = [int(x) for x in re.findall(r'\d+', key.split('(')[0])]
    g = [(w['x'] + 3 * len(w['t']), w['y'], int(w['t'])) for w in ws if re.fullmatch(r'\d+', w['t']) and 13 <= w['s'] <= 14 and w['x'] < 135]
    def check(grid):
        if sum(v is None for row in grid for v in row) != len(vals): return False
        it = iter(vals); full = [[v if v is not None else next(it) for v in row] for row in grid]
        L = full + [list(x) for x in zip(*full)] + [[full[i][i] for i in range(3)], [full[i][2 - i] for i in range(3)]]
        return all(sum(x) == S for x in L)
    head = c['box'][1] + 12
    grid = anchored(g, 3, [head + 26 + 28.5 * i for i in range(3)], [57 + 28.5 * i for i in range(3)], check)
    if not grid: bad(pn, c['title'], f'magic fail {g} {vals} S={S}'); return None
    return {'i': f'In a magic square, every row, column and diagonal adds up to the same number. Magic sum = {S}. Fill in the empty squares.',
            'x': 'cells', 'lay': 'magic', 'n': 3, 'g': [v for row in grid for v in row], 'a': [str(v) for v in vals]}


def pyramid_solve(rows_given, rows_blank_vals):
    """rows_given: list (top->bottom) of given values in left->right order; rows_blank_vals: blank values per row (top->bottom).
    Try every placement; return full pyramid satisfying the sum rule."""
    n = len(rows_given)
    options = []
    for r in range(n):
        size = r + 1
        nb = len(rows_blank_vals[r]); ng = len(rows_given[r])
        if nb + ng != size: return None
        opts = []
        for pos in itertools.combinations(range(size), nb):
            row = [None] * size; bi = iter(rows_blank_vals[r]); gi = iter(rows_given[r])
            for i in range(size): row[i] = (next(bi), 'b') if i in pos else (next(gi), 'g')
            opts.append(row)
        options.append(opts)
    sols = []
    for combo in itertools.product(*options):
        ok = all(combo[r][i][0] == combo[r + 1][i][0] + combo[r + 1][i + 1][0] for r in range(n - 1) for i in range(r + 1))
        if ok: sols.append(combo)
    return sols


def p_pyramid(pn, c, ws, key, n=4):
    body = key.split('(')[0]
    rows_b = [[int(x) for x in re.findall(r'\d+', part)] for part in body.split('/')]
    givens = [w for w in ws if re.fullmatch(r'\d+', w['t']) and 11.5 <= w['s'] <= 12.5]
    ys = sorted(set(round(w['y']) for w in givens))
    # row index by y: bottom row has the largest y; rows are evenly spaced
    step = 23.3
    ymax = max(ys)
    grow = [[] for _ in range(n)]
    for w in givens:
        r = n - 1 - round((ymax - w['y']) / step)
        grow[r].append(w)
    rows_given = [[int(w['t']) for w in sorted(g, key=lambda w: w['x'])] for g in grow]
    # blanks listed top-down for rows that have blanks
    rows_blank = []
    bi = iter(rows_b)
    for r in range(n):
        need = (r + 1) - len(rows_given[r])
        rows_blank.append(next(bi) if need > 0 else [])
    sols = pyramid_solve(rows_given, rows_blank)
    if not sols or len(sols) != 1:
        bad(pn, c['title'], f'pyramid sols={0 if not sols else len(sols)} given={rows_given} blanks={rows_blank}')
        if not sols: return None
    sol = sols[0]
    g = [[v if t == 'g' else None for v, t in row] for row in sol]
    a = [str(v) for row in sol for v, t in row if t == 'b']
    return {'x': 'cells', 'lay': 'pyr', 'n': n, 'g': [v for row in g for v in row], 'a': a}


def p_fraction_math(pn, c, ws, key):
    fr, used = fracs(ws)
    ops = sorted([w for w in ws if w['t'] in ('+', '−') and w['s'] >= 15], key=lambda w: w['y'])
    rest = [w for w in ws if id(w) not in used and re.fullmatch(r'\d+', w['t']) and w['s'] >= 15]
    fr.sort(key=lambda f: (round(f['y'] / 12), f['x']))
    ans = keyparts(key); items = []
    rows = {}
    for f in fr: rows.setdefault(round(f['y'] / 12), []).append(f)
    for i, (rk, fs) in enumerate(sorted(rows.items())):
        fs.sort(key=lambda f: f['x'])
        op = min(ops, key=lambda o: abs(o['y'] - fs[0]['y']))['t']
        a, b = fs[0], fs[1]
        wholes = [w for w in ws if w['s'] >= 17 and re.fullmatch(r'\d+', w['t']) and abs(w['y'] - a['y']) < 8]
        def whole_of(f):
            cand = [w for w in wholes if 0 < f['x'] - w['x'] < 25]
            return int(cand[0]['t']) if cand else 0
        wa, wb = whole_of(a), whole_of(b)
        va, vb = wa + Fraction(int(a['n']), int(a['d'])), wb + Fraction(int(b['n']), int(b['d']))
        v = va + vb if op == '+' else va - vb
        if v != num(ans[i]): bad(pn, c['title'], f'{va}{op}{vb}={v} vs {ans[i]}')
        den = ans[i].split('/')[-1] if '/' in ans[i] else a['d']
        M = lambda w_, f: ('{%d %s/%s}' % (w_, f['n'], f['d'])) if w_ else F(f['n'], f['d'])
        q = M(wa, a) + f' {op} ' + M(wb, b) + ' = '
        if ' ' in ans[i]:
            w_, f_ = ans[i].split(' '); q += '[_] ' + F('[_]', den); aa = [w_, f_.split('/')[0]]
        else:
            q += F('[_]', den); aa = [ans[i].split('/')[0]]
        items.append({'q': q, 'a': aa, 'w': f'= {ans[i]}'})
    return {'it': items}


def p_convert(pn, c, ws, key):
    ans = keyparts(key); items = []
    for i, L in enumerate([L for L in lines(ws) if any(w['t'] == '=' for w in L) and L[0]['s'] >= 11.5]):
        left = jt([w for w in L if w['x'] < [x for x in L if x['t'] == '='][0]['x']])
        unit = jt([w for w in L if w['x'] > [x for x in L if x['t'] == '='][0]['x']])
        av, au = ans[i].rsplit(' ', 1)
        if au != unit: bad(pn, c['title'], f'unit {au} vs {unit}')
        items.append({'q': f'{left} = [_] {unit}', 'a': [av]})
    return {'it': items}


def p_multi(pn, c, ws, key, what):
    opts = [w['t'] for w in sorted([w for w in ws if re.fullmatch(r'\d+', w['t']) and w['s'] >= 13], key=lambda w: w['x'])]
    ans = [x.strip() for x in key.split(',')]
    for a in ans:
        if a not in opts: bad(pn, c['title'], f'{a} not in {opts}')
    if what == 'prime':
        isp = lambda n: n > 1 and all(n % d for d in range(2, int(n ** .5) + 1))
        if sorted(ans) != sorted(o for o in opts if isp(int(o))): bad(pn, c['title'], 'prime check')
    else:
        m = re.search(r'factors of (\d+)', alltext(ws)); N = int(m.group(1))
        if sorted(ans) != sorted(o for o in opts if N % int(o) == 0): bad(pn, c['title'], 'factor check')
    return {'x': 'multi', 'o': opts, 'a': ans}


def p_riddle(pn, c, ws, key):
    clues = [jt(L) for L in lines(ws) if L[0]['x'] > c['box'][0] + 30 and L[0]['s'] < 10]
    return {'i': 'Read the clues. Who am I?', 'it': [{'q': '\n'.join('• ' + x for x in clues) + '\nWho am I? [_]', 'a': [key]}]}


def p_frac_group(pn, c, ws, key):
    fr, used = fracs(ws)
    ans = keyparts(key); items = []
    rest = [w for w in ws if id(w) not in used and re.fullmatch(r'[\d,]+', w['t']) and w['s'] >= 15]
    for i, f in enumerate(sorted(fr, key=lambda f: f['y'])):
        n = min(rest, key=lambda w: abs(w['y'] - f['y']))
        v = Fraction(int(f['n']), int(f['d'])) * int(num(n['t']))
        if v != num(ans[i]): bad(pn, c['title'], f'{f} of {n["t"]} = {v} vs {ans[i]}')
        items.append({'q': F(f['n'], f['d']) + f' of {n["t"]} = [_]', 'a': [ans[i]]})
    return {'it': items}


def hm(s):
    h, m = s.split(':'); return int(h) * 60 + int(m)


def fmt_hm(t):
    t %= 720; h, m = divmod(t, 60); return f'{h or 12}:{m:02d}'


def dur_parts(s):
    h = re.search(r'(\d+)\s*h', s); m = re.search(r'(\d+)\s*min', s)
    return (int(h.group(1)) if h else 0) * 60 + (int(m.group(1)) if m else 0)


def p_time(pn, c, ws, key):
    a1, a2 = keyparts(key)
    L = lines(ws)
    txt = [jt(x) for x in L]
    items = []
    full = alltext(ws)
    m1 = re.search(r'(Starts at the clock time\. Lasts .+?\.)', full)
    t1 = m1.group(1) if m1 else None
    if t1:
        m = re.search(r'Lasts (.+?)\s*\.$', t1)
        if not m: bad(pn, c['title'], 'lasts ' + t1); return None
        d = dur_parts(m.group(1).replace('hours', 'h').replace('hour', 'h').replace('minutes', 'min').replace('minute', 'min'))
        start = hm(a1) - d
        items.append({'f': {'k': 'clock', 't': fmt_hm(start)}, 'q': f'Starts at the clock time. Lasts {m.group(1)}.\nEnds at [_]', 'a': [a1]})
    else:
        bad(pn, c['title'], 'no clock line ' + str(txt))
    t2 = next((t for t in txt if t.startswith('From')), None)
    if t2:
        m = re.search(r'From (\d+:\d+) to (\d+:\d+)', t2)
        d = (hm(m.group(2)) - hm(m.group(1))) % 720
        if d != dur_parts(a2): bad(pn, c['title'], f'dur {d} vs {a2}')
        h, mi = divmod(d, 60)
        q = t2 + '\n' + ('[_] h [_] min' if h else '[_] min')
        items.append({'q': q, 'a': [str(h), str(mi)] if h else [str(mi)]})
    else:
        bad(pn, c['title'], 'no From line ' + str(txt))
    return {'i': 'Solve each time problem.', 'it': items}


def p_decimal(pn, c, ws, key):
    fr, used = fracs(ws)
    ans = keyparts(key); items = []
    fr.sort(key=lambda f: f['y'])
    ins = instr(ws, c)
    for i, f in enumerate(fr):
        v = Fraction(int(f['n']), int(f['d']))
        if v != num(ans[i]): bad(pn, c['title'], f'{v} vs {ans[i]}')
        items.append({'q': F(f['n'], f['d']) + ' = [_]', 'a': [ans[i]]})
    if 'compare' in ins:
        ds = sorted([w for w in ws if id(w) not in used and re.fullmatch(r'\d*\.\d+', w['t'])], key=lambda w: w['x'])
        a, b = ds[0]['t'], ds[1]['t']
        exp = '>' if float(a) > float(b) else '<' if float(a) < float(b) else '='
        if exp != ans[1]: bad(pn, c['title'], f'cmp {a} {b} {exp} vs {ans[1]}')
        items.append({'q': f'{a} [?] {b}', 'o': ['>', '<', '='], 'a': [ans[1]]})
    if len(items) != 2: bad(pn, c['title'], f'items {len(items)}')
    return {'i': ins, 'it': items}


def p_builder(pn, c, ws, key):
    L = [jt(x) for x in lines(ws)]
    expr = next((t for t in L if '+' in t), None)
    if expr:
        v = sum(num(x) for x in expr.split('+'))
        if v != num(key): bad(pn, c['title'], f'{expr} {v} vs {key}')
        return {'it': [{'q': expr + ' = [_]', 'a': [key]}]}
    bad(pn, c['title'], 'builder ' + str(L)); return None


def p_story(pn, c, ws, key):
    body = [w for w in ws if abs(w['s'] - 10.1) < 0.3]
    text = ' '.join(jt(L) for L in lines(body))
    m = re.match(r'^([\d,]+)\s*(.*)$', key)
    return {'it': [{'q': text + '\nAnswer: [_] ' + m.group(2), 'a': [m.group(1)]}]}


def p_place(pn, c, ws, key):
    ins = instr(ws, c, sizes=(9.3, 11.3))
    m = re.search(r'digit (\d) in ([\d,]+)', ins)
    if m:
        dgt, n = m.group(1), m.group(2).replace(',', '')
        pos = len(n) - 1 - n.index(dgt)
        if int(dgt) * 10 ** pos != num(key): bad(pn, c['title'], f'{ins} vs {key}')
    else: bad(pn, c['title'], 'place ' + ins)
    return {'i': ins, 'it': [{'q': 'Value = [_]', 'a': [key]}]}


def p_bigger(pn, c, ws, key):
    ns = sorted([w for w in ws if re.fullmatch(r'[\d,]+', w['t']) and w['s'] > 15], key=lambda w: w['x'])
    a, b = ns[0]['t'], ns[1]['t']
    exp = '>' if num(a) > num(b) else '<' if num(a) < num(b) else '='
    if exp != key: bad(pn, c['title'], f'{a} {b} {exp} vs {key}')
    return {'it': [{'q': f'{a} [?] {b}', 'o': ['>', '<', '='], 'a': [key]}]}


def p_missing_angles(pn, c, ws, key):
    known = sorted([w for w in ws if re.fullmatch(r'\d+°', w['t'])], key=lambda w: w['x'])
    ans = [a.replace('°', '') for a in keyparts(key)]
    items = []
    for i, k_ in enumerate(known):
        kv = int(k_['t'][:-1]); av = int(ans[i])
        typ = 'right' if kv + av == 90 else 'straight' if kv + av == 180 else None
        if not typ: bad(pn, c['title'], f'angles {kv} {av}')
        items.append({'f': {'k': 'mangle', 'type': typ, 'known': kv}, 'q': '? = [_]°', 'a': [str(av)]})
    return {'it': items}


PARSERS = {
    'Multiply It!': p_multiply, 'Add & Subtract': p_multiply, 'Divide & Conquer': p_divide,
    'Equal Fractions': p_equal_fr, 'Compare Fractions': p_compare_fr, 'Area & Perimeter': p_area, 'Tricky Shapes': p_tricky,
    'Round It': p_round, 'Pattern Power': p_pattern, 'Balance the Scales': p_balance, 'Angle Hunt': p_angle,
    'Odd One Out': p_odd, 'Magic Square': p_magic, 'Number Pyramid': p_pyramid, 'Fraction Math': p_fraction_math,
    'Convert It!': p_convert, 'Prime Time': lambda *a: p_multi(*a, 'prime'), 'Factor Finder': lambda *a: p_multi(*a, 'factor'),
    'Number Riddle': p_riddle, 'Fraction of a Group': p_frac_group, 'Time Travel': p_time, 'Decimal Detective': p_decimal,
    'Number Builder': p_builder, 'Story Problem': p_story, 'Place Value': p_place, 'Bigger or Smaller?': p_bigger,
    'Missing Angles': p_missing_angles, 'Mini Sudoku': None,
}
INSTR = {  # fixed instructions where the PDF text is positioned around figures
    'Multiply It!': 'Multiply. Show your work in the space.', 'Divide & Conquer': 'Divide. Write the answer on top.',
    'Number Pyramid': 'Each brick is the sum of the two bricks below it. Fill in every empty brick.',
    'Number Riddle': 'Read the clues. Who am I?', 'Story Problem': 'Read the story and solve.',
}

THEMES = [('Robot Workshop', '🤖'), ('Ocean Explorers', '🐠'), ('Space Station', '🚀'), ('Rainforest Trek', '🦜'), ('Pizza Shop', '🍕'),
          ('Dino Dig', '🦖'), ('Sports Day', '⚽'), ('Arctic Adventure', '🐧'), ('Castle Quest', '🏰'), ('Camping Trip', '⛺')]
PTS = {}


def points_of(card_title, pn):
    return None


pages = []
for pn in sorted(D, key=int):
    acts = []
    for c in D[pn]['cards']:
        ws = W(c)
        key = K[pn][str(c['n'])]
        fn = PARSERS.get(c['title'], 0)
        if fn == 0:
            bad(pn, c['title'], 'no parser'); continue
        try:
            res = fn(int(pn), c, ws, key if c['title'] == 'Mini Sudoku' else ' '.join(key)) if c['title'] != 'Mini Sudoku' else p_sudoku(int(pn), c, ws, key)
        except Exception as e:
            import traceback
            bad(pn, c['title'], 'EXC ' + repr(e) + traceback.format_exc().splitlines()[-3]); res = None
        if not res: continue
        res.pop('_check', None)
        act = {'n': c['n'], 't': c['title'], 'p': c['pts'], 'i': res.pop('i', None) or INSTR.get(c['title']) or instr(ws, c)}
        act.update(res)
        acts.append(act)
    pages.append({'n': int(pn), 'acts': acts})

json.dump(pages, open(OUT, 'w'), ensure_ascii=False)
print('pages', len(pages), 'acts', sum(len(p['acts']) for p in pages), 'problems', len(problems))
for p in problems: print(' ', p)

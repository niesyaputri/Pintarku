"""Grade 6 'Math & Logic Fun' (CreanovativeCo) -> PintarKu book JSON."""
import json, re, sys, itertools, math
from fractions import Fraction

CARDS, KEYS, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
D = json.load(open(CARDS)); K = json.load(open(KEYS))
problems = []


def bad(pn, t, msg): problems.append(f'p{pn} {t}: {msg}')


def W(card):
    return [dict(x=w[0], y=w[1], s=w[2], t=w[3], x1=w[4]) for L in card['lines'] for w in L]


def lines(ws, tol=3):
    out = []
    for w in sorted(ws, key=lambda w: (w['y'], w['x'])):
        for L in out:
            if abs(L[0]['y'] - w['y']) <= tol: L.append(w); break
        else: out.append([w])
    for L in out: L.sort(key=lambda w: w['x'])
    return out


def jt(ws):
    s = ' '.join(w['t'] for w in sorted(ws, key=lambda w: w['x']))
    s = re.sub(r'\s+([.,?!;:)])', r'\1', s); s = re.sub(r'\(\s+', '(', s)
    return s


def alltext(ws): return ' '.join(jt(L) for L in lines(ws))


def instr(ws, card):
    """Instruction = the 8.6pt lines at the top of the card."""
    out = []
    for L in lines(ws):
        if all(8.4 <= w['s'] <= 8.8 for w in L) and L[0]['x'] <= card['box'][0] + 45:
            out.append(jt(L))
        else:
            break
    return ' '.join(out).replace(' ,', ',')


def keyitems(key):
    """'a) 4 b) 33 c) 21' -> {'a':'4',...}"""
    parts = re.split(r'\b([a-d])\)\s*', key)
    return {parts[i]: parts[i + 1].strip() for i in range(1, len(parts) - 1, 2)}


def num(s):
    s = s.replace(',', '').replace('−', '-').strip()
    if re.fullmatch(r'-?\d+ \d+/\d+', s):
        w, f = s.split(' '); return int(w) + Fraction(f) * (1 if int(w) >= 0 else -1)
    return Fraction(s)


def labels(ws):
    return [w for w in ws if w['t'] in ('a', 'b', 'c', 'd') and 7.6 <= w['s'] <= 8.2]


def cells(ws, card):
    labs = sorted(labels(ws), key=lambda w: (round(w['y'] / 6), w['x']))
    out = {}
    for L in labs:
        same = sorted([o for o in labs if abs(o['y'] - L['y']) < 6 and o['x'] > L['x']], key=lambda o: o['x'])
        xr = same[0]['x'] - 2 if same else card['box'][2]
        cw = [w for w in ws if w is not L and L['x1'] - 1 <= w['x'] < xr and -16 < w['y'] - L['y'] < 13 and w not in labs]
        out[L['t']] = cw
    return out


def tokens(cw, fr_size=(9.2, 9.6)):
    """Turn cell words into markup tokens with x positions: handles superscripts and stacked fractions."""
    ws = sorted(cw, key=lambda w: w['x'])
    if not ws: return []
    base = max(ws, key=lambda w: w['s'])['s']
    # stacked fractions: small numbers (fraction size) with same centre x and vertical gap
    fr = [w for w in ws if fr_size[0] <= w['s'] <= fr_size[1] and re.fullmatch(r'\d+', w['t'])]
    used = set(); out = []
    for a in sorted(fr, key=lambda w: w['y']):
        if id(a) in used: continue
        for b in fr:
            if b is a or id(b) in used: continue
            ca, cb = (a['x'] + a['x1']) / 2, (b['x'] + b['x1']) / 2
            if 7 < b['y'] - a['y'] < 16 and abs(ca - cb) < 5:
                used.add(id(a)); used.add(id(b))
                out.append({'x': min(a['x'], b['x']), 'x1': max(a['x1'], b['x1']), 'm': '{%s/%s}' % (a['t'], b['t']), 'fr': (a['t'], b['t'])})
                break
    has_fr = bool(out)
    rest = [w for w in ws if id(w) not in used]
    ys = [w['y'] for w in rest if w['s'] >= base - 0.2]
    by = sorted(ys)[len(ys) // 2] if ys else 0
    for w in rest:
        if w['s'] <= 7.3 and re.fullmatch(r'\d+', w['t']) and w['y'] < by:  # exponent
            out.append({'x': w['x'], 'x1': w['x1'], 'm': '{^%s}' % w['t'], 'sup': True})
        else:
            out.append({'x': w['x'], 'x1': w['x1'], 'm': w['t']})
    out.sort(key=lambda t: t['x'])
    # mixed numbers: whole number immediately left of a fraction
    merged = []
    for t in out:
        if 'fr' in t and merged and re.fullmatch(r'\d+', merged[-1]['m']) and t['x'] - merged[-1]['x1'] < 6 and has_fr:
            prev = merged.pop(); t = dict(t, m='{%s %s/%s}' % (prev['m'], t['fr'][0], t['fr'][1]), x=prev['x'])
        merged.append(t)
    # glue superscripts to previous token
    final = []
    for t in merged:
        if t.get('sup') and final: final[-1] = dict(final[-1], m=final[-1]['m'] + t['m'], x1=t['x1'])
        else: final.append(t)
    return final


def with_blank(toks, nblank=1, after=('=', '→')):
    """Insert [_] at the largest gap after the last '=' (or at the end)."""
    idx = max([i for i, t in enumerate(toks) if t['m'] in after], default=None)
    if idx is None: return None
    tail = toks[idx:]
    if len(tail) == 1:
        return ' '.join(t['m'] for t in toks) + ' [_]'
    gaps = [(tail[i + 1]['x'] - tail[i]['x1'], i) for i in range(len(tail) - 1)]
    g, i = max(gaps)
    end_gap = 0
    if g < 14: i = len(tail) - 1  # nothing big: blank at the end
    parts = [t['m'] for t in toks[:idx]] + [t['m'] for t in tail[:i + 1]] + ['[_]'] + [t['m'] for t in tail[i + 1:]]
    return ' '.join(parts)


def tidy(q):
    q = re.sub(r'\s+([,.)])', r'\1', q); q = re.sub(r'\(\s+', '(', q)
    return q


# ---------- evaluation helpers for checking
def ev(expr, env=None):
    e = expr.replace(' of ', ' * ').replace('×', '*').replace('÷', '/').replace('−', '-').replace('[', '(').replace(']', ')')
    e = re.sub(r'\{\^(\d+)\}', r'**\1', e)
    e = re.sub(r'\{(\d+) (\d+)/(\d+)\}', r'(\1+F(\2,\3))', e)
    e = re.sub(r'\{(\d+)/(\d+)\}', r'F(\1,\2)', e)
    e = re.sub(r'\|([^|]+)\|', r'abs(\1)', e)
    e = re.sub(r'(\d)\s*([a-z(])', r'\1*\2', e)
    e = re.sub(r'\)\s*\(', ')*(', e)
    e = re.sub(r'(\d+(?:\.\d+)?)', lambda m: f'F("{m.group(1)}")' if '.' in m.group(1) else m.group(1), e)
    return eval(e, {'F': Fraction, 'abs': abs}, env or {})


def eq_vals(a, exp):
    try:
        return num(a) == Fraction(exp)
    except Exception:
        return False


# ---------------------------------------------------------------- parsers
def p_simple(pn, c, ws, key, check=None):
    ki = keyitems(key); items = []
    for lab, cw in sorted(cells(ws, c).items()):
        toks = tokens(cw)
        q = with_blank(toks)
        if not q or lab not in ki: bad(pn, c['title'], f'cell {lab} {[t["m"] for t in toks]}'); continue
        a = ki[lab]
        if check:
            try:
                v = check(q, a)
                if v is not True: bad(pn, c['title'], f'{lab}: {q} -> {v} vs {a}')
            except Exception as e:
                bad(pn, c['title'], f'{lab}: check err {q} {e!r}')
        items.append({'q': tidy(q), 'a': [a]})
    return {'it': items}


def chk_expr(env=None):
    def f(q, a):
        lhs = q.split('=')[0]
        v = ev(lhs, env)
        return True if eq_vals(a, v) else v
    return f


def chk_factor(q, a):
    m = re.match(r'(GCF|LCM)\((\d+), ?(\d+)\)', q.replace(' ', '').replace(',', ', '))
    x, y = int(m.group(2)), int(m.group(3))
    v = math.gcd(x, y) if m.group(1) == 'GCF' else x * y // math.gcd(x, y)
    return True if str(v) == a else v


def chk_percent(q, a):
    m = re.match(r'(\d+)% of (\d+)', q)
    v = Fraction(int(m.group(1)) * int(m.group(2)), 100)
    return True if eq_vals(a, v) else v


def chk_fdp(q, a):
    lhs, rhs = q.split('=', 1)
    lhs = lhs.strip()
    if lhs.endswith('%'): v = Fraction(lhs[:-1]) / 100
    else: v = ev(lhs)
    if '%' in rhs: v = v * 100
    return True if eq_vals(a, v) else v


def chk_rate(q, a):
    m = re.match(r'(\d+) .*? in (\d+) ', q)
    v = Fraction(int(m.group(1)), int(m.group(2)))
    return True if eq_vals(a, v) else v


def p_mystery(pn, c, ws, key):
    ki = keyitems(key); items = []
    for lab, cw in sorted(cells(ws, c).items()):
        toks = [t['m'] for t in tokens(cw)]
        if len(toks) < 4 or toks[-1] != '=': bad(pn, c['title'], f'{toks}'); continue
        var = toks[-2]; eq = ' '.join(toks[:-2])
        lhs, rhs = eq.split('=')
        try:
            ok = ev(lhs, {var: num(ki[lab])}) == ev(rhs)
        except Exception as e:
            ok = False
        if not ok: bad(pn, c['title'], f'{eq} {var}={ki[lab]}')
        items.append({'q': f'{eq}   →   {var} = [_]', 'a': [ki[lab]]})
    return {'it': items}


def p_ratio_simple(pn, c, ws, key):
    ki = keyitems(key); items = []
    for lab, cw in sorted(cells(ws, c).items()):
        toks = [t['m'] for t in tokens(cw)]
        s = ' '.join(toks)
        m = re.match(r'^(\d+) : (\d+) =', s)
        a = ki[lab]; x, y = a.split(':')
        A, B = int(m.group(1)), int(m.group(2)); g = math.gcd(A, B)
        if (A // g, B // g) != (int(x), int(y)): bad(pn, c['title'], f'{A}:{B} vs {a}')
        items.append({'q': f'{A} : {B} = [_] : [_]', 'a': [x.strip(), y.strip()], 'strict': 1})
    return {'it': items}


def p_equiv(pn, c, ws, key):
    ki = keyitems(key); items = []
    for lab, cw in sorted(cells(ws, c).items()):
        toks = tokens(cw)
        q = with_blank(toks)
        a = ki[lab]
        lhs, rhs = q.split('=')
        # check equivalence numerically at x=y=2.5
        try:
            r = rhs.replace('[_]', '(' + a + ')')
            r = re.sub(r'\)\s*([a-z])', r')*\1', r)
            env = {'x': Fraction(5, 2), 'y': Fraction(7, 3), 'n': Fraction(11, 4), 'a': Fraction(3), 'm': Fraction(13, 5)}
            if ev(lhs, env) != ev(r, env): bad(pn, c['title'], f'{q} a={a}')
        except Exception as e:
            bad(pn, c['title'], f'equiv err {q} {e!r}')
        items.append({'q': tidy(q), 'a': [a]})
    return {'it': items}


def p_fraction(pn, c, ws, key):
    ki = keyitems(key); items = []
    for lab, cw in sorted(cells(ws, c).items()):
        toks = tokens(cw)
        q = with_blank(toks)
        a = ki[lab]
        try:
            v = ev(q.split('=')[0])
            if not eq_vals(a, v): bad(pn, c['title'], f'{q} -> {v} vs {a}')
            # simplest form expected
        except Exception as e:
            bad(pn, c['title'], f'err {q} {e!r}')
        items.append({'q': tidy(q), 'a': [a], 'strict': 1})
    return {'it': items}


def p_integer(pn, c, ws, key):
    ki = keyitems(key); items = []
    for lab, cw in sorted(cells(ws, c).items()):
        toks = tokens(cw); a = ki[lab]
        if a in ('<', '>', '='):
            ns = [t['m'] for t in toks]
            if len(ns) != 2: bad(pn, c['title'], f'cmp {ns}'); continue
            x, y = num(ns[0]), num(ns[1])
            exp = '<' if x < y else '>' if x > y else '='
            if exp != a: bad(pn, c['title'], f'{ns} {exp} vs {a}')
            items.append({'q': f'{ns[0]} [?] {ns[1]}', 'o': ['<', '>', '='], 'a': [a]})
        else:
            q = with_blank(toks)
            s = q.split('=')[0].strip()
            m = re.match(r'opposite of (−?\d+)', s)
            v = -num(m.group(1)) if m else ev(s)
            if not eq_vals(a, v): bad(pn, c['title'], f'{q} {v} vs {a}')
            items.append({'q': tidy(q), 'a': [a]})
    return {'it': items}


def p_ratio_recipe(pn, c, ws, key):
    ki = keyitems(key)
    ins = instr(ws, c)
    rows = [L for L in lines(ws) if any(9.9 <= w['s'] <= 10.3 for w in L)]
    if len(rows) != 2: bad(pn, c['title'], f'rows {len(rows)}'); return None
    labs = [jt([w for w in L if w['s'] < 9]) for L in rows]
    xs = sorted(set(round(w['x'] / 6) for L in rows for w in L if 9.9 <= w['s'] <= 10.3))
    cols = []
    for v in sorted(w['x'] for L in rows for w in L if 9.9 <= w['s'] <= 10.3):
        if not cols or v - cols[-1] > 12: cols.append(v)
    grid = []
    for L in rows:
        row = [None] * len(cols)
        for w in L:
            if 9.9 <= w['s'] <= 10.3:
                row[min(range(len(cols)), key=lambda i: abs(cols[i] - w['x']))] = w['t']
        grid.append(row)
    blanks = [(r, i) for i in range(len(cols)) for r in range(2) if grid[r][i] is None]
    ans = [ki[k_] for k_ in 'abcd' if k_ in ki]
    if len(blanks) != len(ans): bad(pn, c['title'], f'blanks {blanks} ans {ans}'); return None
    # check proportionality
    full = [row[:] for row in grid]
    for (r, i), a in zip(blanks, ans): full[r][i] = a
    k0 = Fraction(int(full[1][0]), int(full[0][0]))
    if any(Fraction(int(full[1][i]), int(full[0][i])) != k0 for i in range(len(cols))): bad(pn, c['title'], f'ratio {full}')
    return {'i': ins, 'x': 'cells', 'lay': 'table', 'rows': labs, 'cols': len(cols), 'g': [v if v is None else int(v) for row in grid for v in row], 'a': ans}


def p_coord(pn, c, ws, key):
    ki = keyitems(key)
    m = re.match(r'\((−?\d+), (−?\d+)\)', ki['a']); sx, sy = num(m.group(1)), num(m.group(2))
    m2 = re.search(r'\((−?\d+), (−?\d+)\)', ki['b']); dx, dy = num(m2.group(1)), num(m2.group(2))
    txt = alltext([w for w in ws if w['x'] > c['box'][0] + 120 and w['s'] > 8])
    ma = re.search(r'a\. (.*?) b\.', txt); mb = re.search(r'b\. (.*)$', txt)
    qa = re.sub(r'\s*\(\s*,\s*\)\s*$', '', ma.group(1)).strip() if ma else 'Write the coordinates of the ★.'
    qb = mb.group(1).strip() if mb else ''
    qa = qa.replace('★', '{star}')
    qb = qb.replace('●', '{dot}')
    # range of the axes from tick labels
    ticks = [abs(num(w['t'])) for w in ws if w['s'] < 6 and re.fullmatch(r'−?\d+', w['t'])]
    R = int(max(ticks)) if ticks else 4
    return {'i': 'Use the coordinate grid. Points are written (x, y).', 'x': 'coord', 'R': R, 'star': [int(sx), int(sy)],
            'it': [{'q': qa + '\n( [_] , [_] )', 'a': [str(int(sx)).replace('-', '−'), str(int(sy)).replace('-', '−')]},
                   {'q': qb, 'pt': [int(dx), int(dy)], 'a': [f'{int(dx)},{int(dy)}']}]}


def p_safe(pn, c, ws, key):
    ki = keyitems(key)
    clues = [jt(L) for L in lines(ws) if L[0]['x'] > c['box'][0] + 25 and all(w['s'] < 8.8 for w in L) and not L[0]['t'].startswith('(')]
    clues = [x for x in clues if not x.startswith('Pattern') and not x.startswith('Safe')]
    label = None
    for L in lines(ws):
        t = jt(L)
        m = re.match(r'^(.*?code:)', t)
        if m: label = m.group(1)
    seq = [w['t'] for w in sorted([w for w in ws if 10.6 < w['s'] < 11.2 and re.fullmatch(r'\d+', w['t'])], key=lambda w: w['x'])]
    code = ki['a'].replace('code', '').strip()
    nxt = [x.strip() for x in ki['b'].split(',')]
    # check code clues roughly: digit sum, prime, between
    full = alltext(ws)
    msum = re.search(r'digits add up to (\d+)', full)
    if msum and sum(int(ch) for ch in code) != int(msum.group(1)): bad(pn, c['title'], f'code {code} digit sum')
    mb = re.search(r'between (\d+) and (\d+)', full)
    if mb and not (int(mb.group(1)) < int(code) < int(mb.group(2))): bad(pn, c['title'], f'code {code} range')
    return {'i': 'Read the clues to find the code, then finish the pattern.',
            'it': [{'q': '\n'.join('• ' + x for x in clues) + f'\n{label or "Code:"} [_]', 'a': [code]},
                   {'q': 'Pattern: what are the next two numbers?\n' + ', '.join(seq) + ', [_], [_]', 'a': nxt}]}


def p_data(pn, c, ws, key):
    ki = keyitems(key)
    head = [jt(L) for L in lines(ws) if L[0]['t'].startswith('Data')]
    data = [w['t'] for w in sorted([w for w in ws if 10.3 <= w['s'] <= 10.7 and re.fullmatch(r'\d+', w['t'])], key=lambda w: w['x'])]
    vals = sorted(int(x) for x in data)
    st = {'median': (Fraction(vals[(len(vals) - 1) // 2] + vals[len(vals) // 2], 2)), 'range': vals[-1] - vals[0], 'mean': Fraction(sum(vals), len(vals)),
          'mode': max(set(vals), key=vals.count)}
    items = []
    for lab in ('a', 'b'):
        name, v = ki[lab].split()
        if st[name] != num(v): bad(pn, c['title'], f'{name} {data} {st[name]} vs {v}')
        items.append({'q': f'{name.capitalize()} = [_]', 'a': [v]})
    return {'i': (head[0] if head else 'Data:') + '\n' + ', '.join(data), 'it': items}


def p_area(pn, c, ws, key):
    ki = keyitems(key)
    dims = [w for w in ws if w['s'] <= 6.5 and re.fullmatch(r'\d+', w['t'])]
    mid = c['box'][0] + 125
    A = sorted([w for w in dims if w['x'] < mid], key=lambda w: w['y']); B = sorted([w for w in dims if w['x'] >= mid], key=lambda w: w['y'])
    items = []
    for lab, ds in (('a', A), ('b', B)):
        v = num(ki[lab].split()[0])
        if len(ds) != 2: bad(pn, c['title'], f'{lab} dims {[d["t"] for d in ds]}'); continue
        x, y = int(ds[0]['t']), int(ds[1]['t'])
        if x * y == v:
            # rectangle: top label = width? first (upper) label is side height for a, top for triangle
            hlab = max(ds, key=lambda d: d['x']); wlab = min(ds, key=lambda d: d['x']) if hlab is not min(ds, key=lambda d: d['x']) else ds[1]
            f = {'k': 'rect', 'w': f'{wlab["t"]} cm', 'h': f'{hlab["t"]} cm'}
        elif Fraction(x * y, 2) == v:
            h_, b_ = ds[0], ds[1]  # upper label = height, lower = base
            f = {'k': 'tri', 'b': f'{b_["t"]} cm', 'h': f'{h_["t"]} cm'}
        else:
            bad(pn, c['title'], f'{lab} {x} {y} vs {v}'); continue
        items.append({'f': f, 'q': 'A = [_] cm²', 'a': [ki[lab].split()[0]]})
    return {'i': 'Find the area of each shape. Include square units (cm²).', 'it': items}


def p_box(pn, c, ws, key):
    ki = keyitems(key)
    dims = sorted([w for w in ws if w['s'] <= 7.3 and re.fullmatch(r'\d+', w['t'])], key=lambda w: w['y'])
    if len(dims) != 3: bad(pn, c['title'], f'dims {[d["t"] for d in dims]}'); return None
    h, d_, l = (int(x['t']) for x in dims)  # left (height), right side (depth), bottom (length)
    V = l * d_ * h; SA = 2 * (l * d_ + l * h + d_ * h)
    if str(V) != ki['a'].split()[0] or str(SA) != ki['b'].split()[0]: bad(pn, c['title'], f'{l}x{d_}x{h} V{V} SA{SA} vs {key}')
    return {'i': 'Find the volume and the surface area of the box.',
            'it': [{'f': {'k': 'box', 'l': f'{l} cm', 'w': f'{d_} cm', 'h': f'{h} cm'}, 'q': 'Volume: V = [_] cm³\nSurface area: SA = [_] cm²', 'a': [ki['a'].split()[0], ki['b'].split()[0]]}]}


SHAPE_COL = {}


def p_shapecode(pn, c, ws, key):
    ki = keyitems(key)
    sh = [s for s in c['shapes'] if 12 < s[2] < 16 and s[0] < c['box'][2] - 20 and s[1] > c['box'][1] + 25]
    rws = []
    for s_ in sorted(sh, key=lambda s: s[1]):
        if rws and abs(rws[-1][0][1] - s_[1]) < 5: rws[-1].append(s_)
        else: rws.append([s_])
    rws = [sorted(v, key=lambda s: s[0]) for v in rws]
    eqs = [L for L in lines(ws) if any(w['t'] == '=' for w in L)]
    # answer row = the one with 3 '='
    ans_row_i = next(i for i, L in enumerate(eqs) if sum(w['t'] == '=' for w in L) == 3)
    col = lambda s: tuple(round(v, 2) for v in s[4])
    names = {}
    for lab, s in zip('abc', rws[ans_row_i]):
        nm, val = ki[lab].split()
        names[col(s)] = (nm, int(val))
    items = []; vals = {nm: v for nm, v in names.values()}
    for i, (L, shapes) in enumerate(zip(eqs, rws)):
        if i == ans_row_i: continue
        ops = [w['t'] for w in L if w['t'] in '+−×']
        rhs = [w['t'] for w in L if re.fullmatch(r'\d+', w['t'])]
        parts = ['{%s}' % names[col(shapes[0])][0]]
        expr = str(names[col(shapes[0])][1])
        for op, s in zip(ops, shapes[1:]):
            parts.append(op); parts.append('{%s}' % names[col(s)][0]); expr += op.replace('−', '-').replace('×', '*') + str(names[col(s)][1])
        if rhs:
            if eval(expr) != int(rhs[0]): bad(pn, c['title'], f'{expr} != {rhs}')
            items.append(('clue', ' '.join(parts) + ' = ' + rhs[0]))
        else:
            last = ki['d'].split()[-1]
            if eval(expr) != int(last): bad(pn, c['title'], f'last {expr} vs {last}')
            items.append(('last', ' '.join(parts) + ' = [_]', last))
    clues = [x[1] for x in items if x[0] == 'clue']
    lastq = [x for x in items if x[0] == 'last']
    order = [names[col(s)][0] for s in rws[ans_row_i]]
    q1 = '\n'.join(clues) + '\n' + '   '.join('{%s} = [_]' % n for n in order)
    out = [{'q': q1, 'a': [str(vals[n]) for n in order]}]
    if lastq: out.append({'q': lastq[0][1], 'a': [lastq[0][2]]})
    return {'i': 'Each shape stands for a number. Crack the code!', 'it': out}


def p_sudoku(pn, c, ws, key):
    rows = re.findall(r'\d{4}', key)
    sol = [[int(ch) for ch in r] for r in rows]
    g = [((w['x'] + w['x1']) / 2, w['y'], int(w['t'])) for w in ws if re.fullmatch(r'[1-4]', w['t']) and 11.5 <= w['s'] <= 12.5]
    def clusters(vals, tol):
        vals = sorted(vals); cl = []
        for v in vals:
            if cl and v - cl[-1][-1] <= tol: cl[-1].append(v)
            else: cl.append([v])
        return [sum(c_) / len(c_) for c_ in cl]
    best = None
    cx = clusters([p[0] for p in g], 8); cy = clusters([p[1] for p in g], 8)
    for ix in itertools.combinations(range(4), len(cx)):
        for iy in itertools.combinations(range(4), len(cy)):
            grid = [[None] * 4 for _ in range(4)]; ok = True
            for x, y, v in g:
                c_ = ix[min(range(len(cx)), key=lambda i: abs(cx[i] - x))]; r_ = iy[min(range(len(cy)), key=lambda i: abs(cy[i] - y))]
                if sol[r_][c_] != v: ok = False; break
                grid[r_][c_] = v
            if not ok: continue
            # spacing consistency (~22.5pt)
            err = sum((cx[i] - cx[0] - (ix[i] - ix[0]) * 22.6) ** 2 for i in range(len(cx))) + sum((cy[i] - cy[0] - (iy[i] - iy[0]) * 22.6) ** 2 for i in range(len(cy)))
            if best is None or err < best[0]: best = (err, grid)
    if not best or best[0] > 60: bad(pn, c['title'], f'sudoku fit {best and best[0]}'); return None
    grid = best[1]
    blanks = [str(sol[r][c_]) for r in range(4) for c_ in range(4) if grid[r][c_] is None]
    return {'i': 'Fill the grid so each row, column and 2×2 box has the numbers 1, 2, 3 and 4 exactly once.',
            'x': 'cells', 'lay': 'sudoku', 'n': 4, 'g': [v for row in grid for v in row], 'a': blanks}


def p_pyramid(pn, c, ws, key):
    body = key.split(':', 1)[1]
    sol = [[int(x) for x in part.split()] for part in body.split('/')]
    n = len(sol)
    for r in range(n - 1):
        for i in range(r + 1):
            if sol[r][i] != sol[r + 1][i] + sol[r + 1][i + 1]: bad(pn, c['title'], 'key pyramid not consistent')
    g = [w for w in ws if 9.9 <= w['s'] <= 10.3 and re.fullmatch(r'\d+', w['t'])]
    ys = sorted(set(round(w['y']) for w in g))
    step = 22.0
    ymax = max(ys)
    grid = [[None] * (r + 1) for r in range(n)]
    for w in g:
        r = n - 1 - round((ymax - w['y']) / step)
        cx = (w['x'] + w['x1']) / 2
        grid[r].append((cx, int(w['t'])))
    # place givens per row: choose positions whose solution values match, ordered by x; brick width ~31pt
    out = []
    for r in range(n):
        gv = sorted([v for v in grid[r] if isinstance(v, tuple)])
        best = None
        for pos in itertools.combinations(range(r + 1), len(gv)):
            if any(sol[r][p] != v for p, (x, v) in zip(pos, gv)): continue
            err = sum(((gv[i][0] - gv[0][0]) - (pos[i] - pos[0]) * 31) ** 2 for i in range(len(gv)))
            if best is None or err < best[0]: best = (err, pos)
        if best is None: bad(pn, c['title'], f'row {r} givens {gv} sol {sol[r]}'); return None
        row = [None] * (r + 1)
        for p, (x, v) in zip(best[1], gv): row[p] = v
        out.append(row)
    blanks = [str(sol[r][i]) for r in range(n) for i in range(r + 1) if out[r][i] is None]
    return {'i': 'Each block is the sum of the two blocks below it. Fill in the empty blocks.',
            'x': 'cells', 'lay': 'pyr', 'n': n, 'g': [v for row in out for v in row], 'a': blanks}


def p_ratio_rate(pn, c, ws, key):
    r = p_simple(pn, c, ws, key, chk_rate)
    for it in r['it']: it['q'] = it['q'].replace('per boxe', 'per box')
    return r


SAFE_TITLES = ('Crack the Safe', 'Unlock the Airlock', 'Open the Treasure Chest', 'Unlock the Temple Door', 'Reboot the Robot',
               'Unlock the Cabin', 'Open the Fossil Vault', 'Open the Trophy Case', 'Unlock the Ice Door')
PARSERS = {
    'Order of Operations': lambda *a: p_simple(*a, chk_expr()), 'Decimal Detectives': lambda *a: p_simple(*a, chk_expr()),
    'Power Up!': lambda *a: p_simple(*a, chk_expr()), 'Factor Finder': lambda *a: p_simple(*a, chk_factor),
    'Percent Power': lambda *a: p_simple(*a, chk_percent), 'Fraction · Decimal · Percent': lambda *a: p_simple(*a, chk_fdp),
    'Rate Race': p_ratio_rate, 'Solve for the Mystery Number': p_mystery, 'Simplest Ratios': p_ratio_simple,
    'Equivalent Expressions': p_equiv, 'Fraction Clues': p_fraction, 'Fraction Division': p_fraction,
    'Integer Investigation': p_integer, 'Ratio Recipe': p_ratio_recipe, 'Coordinate Quest': p_coord, 'Data Detective': p_data,
    'Area Architects': p_area, 'Box Builder': p_box, 'Shape Code': p_shapecode, 'Mini Sudoku': p_sudoku, 'Number Pyramid': p_pyramid,
}
for t in SAFE_TITLES: PARSERS[t] = p_safe


def p_expr_explorer(pn, c, ws, key):
    ins = instr(ws, c)
    m = re.search(r'when (\w) = (−?\d+)', ins)
    env = {m.group(1): num(m.group(2))} if m else {}
    return p_simple(pn, c, ws, key, chk_expr(env))


PARSERS['Expression Explorer'] = p_expr_explorer

pages = []
for pn in sorted(D, key=int):
    acts = []
    for c in D[pn]['cards']:
        ws = W(c); key = ' '.join(K[pn][str(c['n'])])
        fn = PARSERS.get(c['title'])
        if not fn: bad(pn, c['title'], 'no parser'); continue
        try:
            res = fn(int(pn), c, ws, key)
        except Exception as e:
            import traceback
            bad(pn, c['title'], 'EXC ' + repr(e) + ' ' + traceback.format_exc().splitlines()[-3].strip()); res = None
        if not res: continue
        act = {'n': c['n'], 't': c['title'], 'p': c['pts'], 'i': res.pop('i', None) or instr(ws, c)}
        act.update(res)
        acts.append(act)
    pages.append({'n': int(pn), 'acts': acts})
json.dump(pages, open(OUT, 'w'), ensure_ascii=False)
print('pages', len(pages), 'acts', sum(len(p['acts']) for p in pages), 'problems', len(problems))
import collections
print(collections.Counter(p.split(':')[0].split(' ', 1)[1] for p in problems).most_common())
for p in problems[:60]: print(' ', p)

"""Bundle parsed books into PintarKu books.js (and single-book .json files for import)."""
import json, sys
G4_THEMES = [('Robot Workshop', '🤖', 'Pemanasan'), ('Ocean Explorers', '🐠', 'Pemanasan'), ('Space Station', '🚀', 'Pemanasan'), ('Rainforest Trek', '🦜', 'Membangun'),
             ('Pizza Shop', '🍕', 'Membangun'), ('Dino Dig', '🦖', 'Membangun'), ('Sports Day', '⚽', 'Tantangan'), ('Arctic Adventure', '🐧', 'Tantangan'),
             ('Castle Quest', '🏰', 'Super tantangan'), ('Camping Trip', '⛺', 'Super tantangan')]
G6_THEMES = [('Detective Lab', '🕵️'), ('Space Mission', '🚀'), ('Ocean Explorers', '🐠'), ('Jungle Expedition', '🌴'), ('Robot Factory', '🤖'),
             ('Pirate Treasure', '🏴‍☠️'), ('Mountain Camp', '⛰️'), ('Dino Dig', '🦖'), ('Sports Arena', '🏟️'), ('Arctic Adventure', '🐧')]
def lv6(a, b):
    L = lambda n: (n - 1) // 25 + 1
    return f'Level {L(a)}' if L(a) == L(b) else f'Level {L(a)}–{L(b)}'
books = []
g4 = json.load(open('g4.book.json'))
books.append({'kind': 'book', 'id': 'cc-mlf-4', 'title': 'Math & Logic Fun', 'brand': 'CreanovativeCo', 'grade': 4, 'pts': 10, 'icon': '📘', 'color': '#E3D7FF',
              'themes': [{'name': n, 'icon': i, 'from': k * 10 + 1, 'to': k * 10 + 10, 'level': lv} for k, (n, i, lv) in enumerate(G4_THEMES)], 'pages': g4})
g6 = json.load(open('g6.book.json'))
books.append({'kind': 'book', 'id': 'cc-mlf-6', 'title': 'Math & Logic Fun', 'brand': 'CreanovativeCo', 'grade': 6, 'pts': 20, 'icon': '📗', 'color': '#C9F2D9',
              'themes': [{'name': n, 'icon': i, 'from': k * 10 + 1, 'to': k * 10 + 10, 'level': lv6(k * 10 + 1, k * 10 + 10)} for k, (n, i) in enumerate(G6_THEMES)], 'pages': g6})
for b in books:
    assert all(sum(a['p'] for a in p['acts']) == b['pts'] for p in b['pages']), b['id']
    assert [p['n'] for p in b['pages']] == list(range(1, 101))
out = sys.argv[1]
with open(out, 'w') as f:
    f.write('/* Buku latihan bawaan — lembar kerja "Math & Logic Fun" CreanovativeCo (kelas 4 & 6), dibuat dari PDF + kunci jawaban. */\n')
    f.write('window.PK_BOOKS = ' + json.dumps(books, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('wrote', out, sum(len(b['pages']) for b in books), 'pages')

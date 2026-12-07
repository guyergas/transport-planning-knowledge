"""Heuristic gap list: HCM 7 equations/exhibits vs the Israeli HCM 7 guidelines (repo doc).
usage: python3 hcm_gaps.py hcm7_map.jsonl <israeli text.md> <out.jsonl>"""
import sys, re, json
mp, il, out = sys.argv[1:4]
IL = {12: (22, 33), 13: (34, 44), 14: (45, 61), 15: (62, 77), 19: (78, 121), 20: (122, 150), 22: (151, 167)}
pages = {}
cur = None
for line in open(il, encoding='utf-8'):
    m = re.match(r'=== PAGE (\d+) ===', line)
    if m: cur = int(m.group(1)); pages[cur] = ''; continue
    if cur: pages[cur] += line
alltext = ''.join(pages.values())
refs = set(re.findall(r'(?:Exhibit|Equation) \d+-\d+', alltext))
def norm(s): return re.sub(r'[^a-z0-9]', '', s.lower())
NEED = {12, 13, 14, 15, 19, 20, 21, 22, 23, 26, 27, 28, 31, 32, 33, 34}
rows = []
for l in open(mp, encoding='utf-8'):
    r = json.loads(l)
    if r['type'] not in ('equation', 'exhibit') or r['ch'] not in NEED: continue
    g = {'id': r['id'], 'ch': r['ch'], 'pdf_page': r.get('pdf_page'), 'section': r.get('section', '')}
    if r['type'] == 'exhibit': g['title'] = r.get('title', '')
    if r['ch'] not in IL:
        g['status'] = 'chapter_not_in_il'
    elif r['id'] in refs:
        g['status'] = 'referenced_in_il'
    elif r['type'] == 'equation' and r.get('lhs'):
        a, b = IL[r['ch']]
        sym = norm(r['lhs'])
        hit = []
        for p in range(a, b + 1):
            toks = re.findall(r'[A-Za-z][A-Za-z0-9,_ ]{0,8}', pages.get(p, ''))
            if len(sym) >= 2 and any(norm(t).startswith(sym) and len(norm(t)) <= len(sym) + 1 for t in toks):
                hit.append(p)
        g['status'] = 'symbol_in_il' if hit else 'unverified_in_il'
        if hit: g['il_pages'] = hit[:5]
    else:
        g['status'] = 'unverified_in_il'
    g['lhs'] = r.get('lhs', '') if r['type'] == 'equation' else None
    rows.append(g)
with open(out, 'w', encoding='utf-8') as o:
    for g in rows:
        g = {k: v for k, v in g.items() if v not in (None, '')}
        o.write(json.dumps(g, ensure_ascii=False) + '\n')
from collections import Counter
print(Counter((g['ch'], g['status']) for g in rows))

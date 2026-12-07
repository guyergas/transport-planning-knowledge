"""Build HCM 7 index (no copyrighted body text): chapters, sections, equations, exhibits -> location.
usage: python3 hcm_map.py <epub_OEBPS_dir> <pdftotext.txt> <out.jsonl>"""
import sys, re, os, json, glob, html
d, txt, out = sys.argv[1:4]
pages = open(txt, encoding='utf-8').read().split('\f')
cap = {}
for i, p in enumerate(pages, 1):
    for m in re.finditer(r'(Equation|Exhibit) (\d+-\d+[A-Za-z]?):', p):
        cap.setdefault(f'{m.group(1)} {m.group(2)}', []).append(i)
chstart = {}
for i, p in enumerate(pages, 1):
    for m in re.finditer(r'^\s*CHAPTER (\d+)\s*$', p, re.M):
        n = int(m.group(1))
        if i > 60: chstart.setdefault(n, i)
def page_of(key, ch):
    st = chstart.get(ch, 60)
    c = [x for x in cap.get(key, []) if x >= st]
    return c[0] if c else None
def clean(s):
    s = re.sub(r'<[^>]+>', '', s); s = html.unescape(s)
    return re.sub(r'\s+', ' ', s).strip()
def lhs(mathml):
    m = re.search(r'<math[^>]*>(.*?)<mo>=</mo>', mathml, re.S)
    if not m: return ''
    s = re.sub(r'<msub><mi>([^<]+)</mi>(.*?)</msub>', lambda x: x.group(1)+'_'+clean(x.group(2)), m.group(1), flags=re.S)
    return clean(s)[:40]
rows = []
for f in sorted(glob.glob(os.path.join(d, '*_Ch*.xhtml'))):
    fn = os.path.basename(f); ch = int(re.search(r'_Ch(\d+)', fn).group(1))
    s = open(f, encoding='utf-8').read()
    if re.search(r'_Ch\d+\.xhtml$', fn):
        t = re.findall(r'<b>([^<]*)</b>', s)
        rows.append({'type': 'chapter', 'ch': ch, 'id': f'Chapter {ch}', 'title': clean(t[1]) if len(t) > 1 else '', 'file': fn})
    h = {'h1': '', 'h2': '', 'h3': ''}
    toks = re.finditer(r'<p class="(h1|h2a?|h3[1a]?|h31a)"[^>]*>(.*?)</p>|<p class="eqcaption">(.*?)</p>|<p class="figcaption">(.*?)</p>|<div class="equationc[^"]*">(<math.*?</math>)', s, re.S)
    last_eq = None
    for m in toks:
        if m.group(1):
            lvl = 'h1' if m.group(1) == 'h1' else 'h2' if m.group(1).startswith('h2') else 'h3'
            h[lvl] = clean(m.group(2))
            if lvl == 'h1': h['h2'] = h['h3'] = ''
            if lvl == 'h2': h['h3'] = ''
            rows.append({'type': 'section', 'ch': ch, 'level': lvl, 'title': h[lvl], 'file': fn})
        elif m.group(3):
            t3 = clean(m.group(3)); mm3 = re.match(r'Equation (\d+-\d+[A-Za-z]?)', t3)
            if not mm3: continue
            eid = 'Equation ' + mm3.group(1)
            last_eq = {'type': 'equation', 'ch': ch, 'id': eid, 'section': ' > '.join(x for x in h.values() if x), 'file': fn, 'anchor': 'req' + mm3.group(1), 'pdf_page': page_of(eid, ch)}
            rows.append(last_eq)
        elif m.group(4):
            t = clean(m.group(4)); mm = re.match(r'(Exhibit \d+-\d+[A-Za-z]?):?\s*(.*)', t)
            if not mm: continue
            rows.append({'type': 'exhibit', 'ch': ch, 'id': mm.group(1), 'title': mm.group(2), 'section': ' > '.join(x for x in h.values() if x), 'file': fn, 'pdf_page': page_of(mm.group(1), ch)})
        elif m.group(5) and last_eq is not None and 'lhs' not in last_eq:
            last_eq['lhs'] = lhs(m.group(5)); last_eq['table_like'] = '<mtable' in m.group(5)
# section pdf pages: first page containing heading after previous located item - skip; keep file
with open(out, 'w', encoding='utf-8') as o:
    for r in rows: o.write(json.dumps(r, ensure_ascii=False) + '\n')
from collections import Counter
print(Counter(r['type'] for r in rows), 'no page:', sum(1 for r in rows if r['type'] in ('equation','exhibit') and not r.get('pdf_page')))

"""Read HCM 7 equations / exhibits from the PRIVATE copy (never stored in this public repo).
Private copy: Google Drive file HCM7_text_mathml.zip (id 1yHG49Yv5Ihn_LnN6HUQV8dn26cutJvZM, folder מסמכי הגדרות).
Download it in the session (Drive connector download_file_content) to a local path, then:
  python3 tools/hcm7.py <zip> "Equation 20-67" ["Exhibit 20-12" ...]   -> caption, linear formula, where-list / table rows
  python3 tools/hcm7.py <zip> --find "critical headway"              -> map hits (reference/hcm7/map.jsonl)
Outputs go to the conversation or to engine code/project files only; never commit them here."""
import sys, re, json, zipfile, html, os
HERE = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HERE, '..', 'reference', 'hcm7', 'map.jsonl')
def clean(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()
def lin(m):
    """MathML -> linear text."""
    r = m
    for _ in range(12):
        r2 = re.sub(r'<msub>(<m[ino]>[^<]*</m[ino]>|<mrow>(?:(?!<mrow>).)*?</mrow>)((?:<m[ino]>[^<]*</m[ino]>)|<mrow>(?:(?!<mrow>).)*?</mrow>)</msub>', lambda x: f'{clean(x.group(1))}_{{{clean(x.group(2))}}}', r, flags=re.S)
        r2 = re.sub(r'<mfrac>((?:(?!<mfrac>).)*?)</mfrac>', lambda x: _frac(x.group(1)), r2, flags=re.S)
        r2 = re.sub(r'<msup>(<m[ino]>[^<]*</m[ino]>|<mrow>(?:(?!<mrow>).)*?</mrow>)((?:<m[ino]>[^<]*</m[ino]>)|<mrow>(?:(?!<mrow>).)*?</mrow>)</msup>', lambda x: f'({clean(x.group(1))})^({clean(x.group(2))})', r2, flags=re.S)
        r2 = re.sub(r'<msqrt>(.*?)</msqrt>', lambda x: f'sqrt({clean(x.group(1))})', r2, flags=re.S)
        r2 = re.sub(r'<mtr>(.*?)</mtr>', lambda x: ' | '.join(clean(c) for c in re.findall(r'<mtd>(.*?)</mtd>', x.group(1), re.S)) + ' ;; ', r2, flags=re.S)
        if r2 == r: break
        r = r2
    return clean(r)
def _frac(inner):
    parts = re.findall(r'(<mrow>.*?</mrow>|<m[ino]>[^<]*</m[ino]>)', inner, re.S)
    if len(parts) >= 2:
        return f'({clean(parts[0])})/({clean("".join(parts[1:]))})'
    return clean(inner)
def files(z):
    return {n: z.read(n).decode('utf-8') for n in z.namelist() if n.endswith('.xhtml')}
def table_rows(tbl):
    out = []
    for tr in re.findall(r'<tr[^>]*>(.*?)</tr>', tbl, re.S):
        cells = [clean(c) for c in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>', tr, re.S)]
        if any(cells): out.append('\t'.join(cells))
    return out
def get(fs, key):
    kind, num = key.split(' ', 1)
    for n, s in fs.items():
        if kind == 'Equation':
            i = s.find(f'id="req{num}"')
            if i < 0: continue
            seg = s[i:]
            nxt = seg.find('class="eqcaption"', 10)
            seg = seg[: nxt if nxt > 0 else 20000]
            maths = re.findall(r'<math.*?</math>', seg, re.S)
            where = re.search(r'where</p>\s*<div[^>]*>\s*(<table.*?</table>)', seg, re.S)
            res = [f'{key}  [{n}]'] + ['  ' + lin(m) for m in maths]
            if where: res += ['  where:'] + ['    ' + r for r in table_rows(where.group(1))]
            return '\n'.join(res)
        else:
            i = s.find(f'id="rex{num}"')
            if i < 0: continue
            seg = s[i:]
            cap = clean(seg[seg.find('>') + 1: seg.find('</p>')])
            ends = [x for x in (seg.find('class="figcaption"', 10), seg.find('class="eqcaption"', 10), seg.find('class="h1"', 10), seg.find('class="h2', 10)) if x > 0]
            seg = seg[: min(ends) if ends else 60000]
            res = [f'{cap}  [{n}]']
            for t in re.findall(r'<table.*?</table>', seg, re.S):
                res += ['  ' + r for r in table_rows(t)]
            for m in re.findall(r'<math.*?</math>', seg, re.S)[:20]:
                res.append('  ' + lin(m))
            if len(res) == 1: res.append('  (figure image only - see EPUB/PDF page in reference/hcm7/map.jsonl)')
            return '\n'.join(res)
    return f'{key}: not found'
if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[2] == '--find':
        w = sys.argv[3].lower()
        for l in open(MAP, encoding='utf-8'):
            r = json.loads(l)
            if w in json.dumps(r, ensure_ascii=False).lower(): print(l.strip())
        sys.exit()
    z = zipfile.ZipFile(sys.argv[1]); fs = files(z)
    for k in sys.argv[2:]:
        print(get(fs, k)); print()

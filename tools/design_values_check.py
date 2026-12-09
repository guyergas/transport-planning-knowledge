"""Check reference/design/values.json and treatments.json against the repo.
For every source: the document exists, is not superseded (index.jsonl edition_status 'older' / newer_in_record), the page
exists and the quote is on it. Exit 1 with one line per problem. Run after any change to these files and in the index job."""
import json, os, re, sys

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDX = {}
for l in open(os.path.join(R, 'index.jsonl'), encoding='utf8'):
    d = json.loads(l); IDX[d['id']] = d


def page_text(doc, page):
    t = open(os.path.join(R, 'docs', doc, 'text.md'), encoding='utf8').read()
    m = re.search(r'=== PAGE %d ===(.*?)(?:=== PAGE \d+ ===|\Z)' % page, t, re.S)
    return m.group(1) if m else None


def norm(s):
    return re.sub(r'[\s"״\']+', '', s)


def check(src, where):
    out = []
    if 'decision' in src: return out
    doc, page = src['doc'], src['page']
    d = IDX.get(doc)
    if not d: return [f'{where}: document {doc} not in index.jsonl']
    if d.get('edition_status') == 'older':   # newer_in_record alone may be another chapter of the same record: not a new edition
        out.append(f'{where}: document {doc} is an older edition – re-verify the value on the newer one')
    pt = page_text(doc, page)
    if pt is None: return out + [f'{where}: {doc} has no page {page}']
    q = src.get('quote')
    if q and norm(q) not in norm(pt):
        out.append(f'{where}: quote "{q}" not found on {doc} p{page}')
    return out


def main():
    V = json.load(open(os.path.join(R, 'reference/design/values.json'), encoding='utf8'))
    T = json.load(open(os.path.join(R, 'reference/design/treatments.json'), encoding='utf8'))
    err = []
    for k, v in V['values'].items():
        err += check(v['source'], k)
        if 'doc' in v['source'] and v.get('verified') not in ('image', 'text'): err.append(f'{k}: not verified')
    for t in T['treatments']:
        for i, s in enumerate(t.get('when', [])): err += check(s, f"treatment {t['id']} when[{i}]")
        for n in t.get('needs', []):
            if n not in V['values']: err.append(f"treatment {t['id']}: needs unknown value {n}")
    print('\n'.join(err) or f"ok: {len(V['values'])} values, {len(T['treatments'])} treatments")
    sys.exit(1 if err else 0)


if __name__ == '__main__':
    main()

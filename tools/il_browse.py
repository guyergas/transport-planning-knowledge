"""Israel-only web sources through the VPN, with a real browser (Chromium): JSON/HTML by URL and map screenshots.
Request il-browse/requests/<name>.json: {"tasks": [
  {"type": "get", "url": "...", "origin": "https://site/ (opened first, for cookies / WAF)", "name": "plans"},
  {"type": "shot", "url": "...", "wait": 12, "name": "ortho", "clip": [x, y, w, h]} ]}
Output out/<name>/<task name>.(json|txt|png) + index.json (status per task). No credentials are used or written."""
import json, os, sys, time
from playwright.sync_api import sync_playwright
req = sys.argv[1]; name = os.path.splitext(os.path.basename(req))[0]; R = json.load(open(req))
out = f'out/{name}'; os.makedirs(out, exist_ok=True); idx = []
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(locale='he-IL', viewport={'width': 1600, 'height': 1000},
                                                user_agent='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36')
    pg = ctx.new_page(); seen = set()
    for i, t in enumerate(R.get('tasks', [])):
        nm = t.get('name') or f't{i + 1:02d}'; rec = {'name': nm, 'type': t['type'], 'url': t['url']}
        try:
            if t['type'] == 'get':
                o = t.get('origin')
                if o and o not in seen:
                    pg.goto(o, wait_until='domcontentloaded', timeout=90000); time.sleep(4); seen.add(o)
                r = ctx.request.get(t['url'], timeout=90000)
                body = r.body(); ct = r.headers.get('content-type', '')
                if b'<title>' in body[:2000] and 'json' in t['url'] and o:   # WAF page: load it in the page instead
                    pg.goto(t['url'], wait_until='networkidle', timeout=90000); body = pg.inner_text('body').encode(); ct = 'text/from-page'
                ext = 'json' if body[:1] in (b'{', b'[') else 'txt'
                open(f'{out}/{nm}.{ext}', 'wb').write(body); rec.update(status=r.status, bytes=len(body), content_type=ct, file=f'{nm}.{ext}')
            elif t['type'] == 'shot':
                reqs = []
                if t.get('net'): pg.on('request', lambda r: reqs.append(r.url) if r.resource_type in ('image', 'fetch', 'xhr') else None)
                pg.goto(t['url'], wait_until='domcontentloaded', timeout=90000); time.sleep(t.get('wait', 12))
                if t.get('net'): json.dump(reqs[:3000], open(f'{out}/{nm}_requests.json', 'w'))
                if t.get('eval'):
                    try: rec['eval'] = pg.evaluate(t['eval'])
                    except Exception as e: rec['eval'] = 'error: ' + str(e)[:300]
                c = t.get('clip'); f = f'{nm}.png'
                pg.screenshot(path=f'{out}/{f}', clip=dict(zip(('x', 'y', 'width', 'height'), c)) if c else None); rec.update(status='ok', file=f)
        except Exception as e:
            rec.update(status='error', error=str(e)[:300])
        idx.append(rec); print(rec, flush=True)
    b.close()
json.dump(idx, open(f'{out}/index.json', 'w'), ensure_ascii=False, indent=1)

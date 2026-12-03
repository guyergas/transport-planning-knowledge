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
    b = p.chromium.launch(); ctx = b.new_context(locale='he-IL', service_workers='block', viewport={'width': 1600, 'height': 1000}, device_scale_factor=R.get('dpr', 1),
                                                user_agent='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36')
    pg = ctx.new_page(); seen = set()
    for i, t in enumerate(R.get('tasks', [])):
        nm = t.get('name') or f't{i + 1:02d}'; rec = {'name': nm, 'type': t['type'], 'url': t.get('url', t.get('numb', ''))}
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
                if t.get('eval'):
                    try: rec['eval'] = pg.evaluate(t['eval'])
                    except Exception as e: rec['eval'] = 'error: ' + str(e)[:300]
                    time.sleep(t.get('after', 0))
                if t.get('net'): json.dump(reqs[:3000], open(f'{out}/{nm}_requests.json', 'w'))
                c = t.get('clip'); f = f'{nm}.png'
                pg.screenshot(path=f'{out}/{f}', clip=dict(zip(('x', 'y', 'width', 'height'), c)) if c else None); rec.update(status='ok', file=f)
            elif t['type'] == 'download':   # open a page, click an element by its text, save the file it downloads (e.g. mavat plan instructions)
                reqs = []; got = []; pat = t.get('save_json')   # also keep the JSON replies whose URL matches save_json and every PDF the page receives
                def _resp(r):
                    if r.request.resource_type in ('fetch', 'xhr', 'document'): reqs.append([r.status, r.url])
                    try:
                        ct = r.headers.get('content-type', '')
                        if 'pdf' in ct: f_ = f'{nm}_pdf{len(got) + 1}.pdf'; open(f'{out}/{f_}', 'wb').write(r.body()); got.append(f_)
                        elif pat and pat in r.url and 'json' in ct: f_ = f'{nm}_json{len(got) + 1}.json'; open(f'{out}/{f_}', 'wb').write(r.body()); got.append(f_)
                    except Exception: pass
                pg.on('response', _resp); ctx.on('page', lambda np: np.on('response', _resp))
                pg.goto(t['url'], wait_until='domcontentloaded', timeout=90000); time.sleep(t.get('wait', 20))
                files = []
                if t.get('click_visible'):   # click the first VISIBLE element whose own text is exactly this (tiles hidden twins)
                    try:
                        with pg.expect_download(timeout=t.get('dl_timeout', 40) * 1000) as dl:
                            rec['clicked'] = pg.evaluate('''(txt) => { const els = [...document.querySelectorAll('*')].filter(e => e.offsetParent !== null && (e.innerText || '').replace(/\s+/g, ' ').trim() === txt);
                                const e = els[els.length - 1]; if (!e) return 'none'; (e.closest('a,button,[role=button],div') || e).click(); return e.tagName + ':' + els.length }''', t['click_visible'])
                        d = dl.value; f = f"{nm}_v_{d.suggested_filename}"; d.save_as(f'{out}/{f}'); files.append(f)
                    except Exception as e1: time.sleep(15); files.append('no download event: ' + str(e1)[:120])
                for k, txt in enumerate(t.get('click', []) if isinstance(t.get('click', []), list) else [t['click']]):
                    try:
                        el = pg.get_by_text(txt, exact=False).first
                        try:
                            with pg.expect_download(timeout=t.get('dl_timeout', 40) * 1000) as dl:
                                el.click(force=True, timeout=15000)
                            d = dl.value; f = f"{nm}_{k + 1}_{d.suggested_filename}"; d.save_as(f'{out}/{f}'); files.append(f)
                        except Exception as e1:
                            time.sleep(10); files.append('no download event: ' + str(e1)[:120])   # PDFs opened in a tab are kept by _resp
                    except Exception as e: files.append('error: ' + str(e)[:200])
                json.dump(reqs[:500], open(f'{out}/{nm}_responses.json', 'w')); pg.screenshot(path=f'{out}/{nm}.png')
                files += got; rec.update(status='ok' if got or any(not x.startswith(('error', 'no download')) for x in files) else 'error', files=files)
            elif t['type'] == 'mavat_plan':   # planning site (mavat): find a plan by its number, keep its data (status, dates, documents) and its instructions PDF
                import re, urllib.parse as up
                norm = lambda x: re.sub(r'\s+', '', x or '')
                ctx.close(); ctx = b.new_context(locale='he-IL', service_workers='block', viewport={'width': 1600, 'height': 1000},
                                                user_agent='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36')   # a clean session per plan
                pg = ctx.new_page(); link = None; rows = []
                qs = t.get('queries') or [t.get('query') or t['numb']]
                for q in qs:   # several search texts: mavat's free-text search is not exact
                    sp = ctx.new_page()
                    sp.goto('https://mavat.iplan.gov.il/SV3?text=' + up.quote(q), wait_until='domcontentloaded', timeout=90000)
                    last, same = -1, 0
                    for _ in range(15):
                        time.sleep(4); n_ = sp.evaluate("() => document.querySelectorAll('tr a[href*=\"/SV4/\"]').length")
                        same = same + 1 if n_ == last and n_ > 0 else 0; last = n_
                        if same >= 2: break
                    rows = sp.evaluate('''() => [...document.querySelectorAll('tr')].map(r => ({t: (r.innerText || '').replace(/\\s+/g, ' '), h: [...r.querySelectorAll('a')].map(a => a.href)}))''')
                    link = next((h for r in rows for h in r['h'] if '/SV4/1/' in h and re.match(re.escape(norm(t['numb'])) + r'(?![\d/])', norm(r['t']))), None)
                    sp.close(); rec.setdefault('tried', []).append([q, len(rows)])
                    if link: break
                if not link: rec.update(status='not found', rows=len(rows))
                else:
                    js = []; np = ctx.new_page()
                    try:
                        with np.expect_response(lambda r: 'rest/api/SV4/1' in r.url, timeout=90000) as ri:
                            np.goto(link, wait_until='domcontentloaded', timeout=90000)
                        js.append(json.loads(ri.value.body().decode('utf-8-sig'))); time.sleep(6)
                    except Exception as e_: rec['json_error'] = str(e_)[:150]
                    pg_plan = np
                    d = js[-1] if js else {}; base = nm
                    json.dump(d, open(f'{out}/{base}.json', 'w'), ensure_ascii=False); rec.update(status='ok', link=link, file=f'{base}.json', docs=len(d.get('rsPlanDocs') or []))
                    if any('הוראות' in (x.get('RUB_DESC') or '') for x in d.get('rsPlanDocs') or []):
                        try:
                            with pg_plan.expect_download(timeout=60000) as dl:
                                pg_plan.evaluate('''(txt) => { const els = [...document.querySelectorAll('*')].filter(e => e.offsetParent !== null && (e.innerText || '').replace(/\\s+/g, ' ').trim() === txt);
                                    const e = els[els.length - 1]; if (e) (e.closest('a,button,[role=button],div') || e).click(); }''', 'הוראות התכנית')
                            dl.value.save_as(f'{out}/{base}.pdf'); rec['pdf'] = f'{base}.pdf'
                        except Exception as e1: rec['pdf_error'] = str(e1)[:150]
                    pg_plan.close()
            elif t['type'] == 'olgrab':   # OpenLayers map page (GovMap): georeferenced shots at a set resolution
                pg.goto(t['url'], wait_until='domcontentloaded', timeout=90000); time.sleep(t.get('wait', 20))
                shots = []
                for x, y, pn in t['points']:
                    info = pg.evaluate('''([x, y, r]) => { const m = window.__olMap, v = m.getView(); v.setCenter([x, y]); if (r) v.setResolution(r);
                        return {crs: v.getProjection().getCode()} }''', [x, y, t.get('res')])
                    time.sleep(t.get('settle', 10))
                    geo = pg.evaluate('''() => { const m = window.__olMap, el = m.getTargetElement(), b = el.getBoundingClientRect(), s = m.getSize();
                        return {rect: [b.left, b.top, b.width, b.height], size: s, tl: m.getCoordinateFromPixel([0, 0]), br: m.getCoordinateFromPixel([s[0], s[1]]),
                                res: m.getView().getResolution(), crs: m.getView().getProjection().getCode()} }''')
                    f = f"{nm}_{pn}.png"; r_ = geo['rect']
                    pg.screenshot(path=f'{out}/{f}', clip={'x': r_[0], 'y': r_[1], 'width': r_[2], 'height': r_[3]})
                    shots.append({'file': f, 'point': pn, **geo})
                json.dump(shots, open(f'{out}/{nm}.json', 'w'), indent=1); rec.update(status='ok', shots=len(shots))
        except Exception as e:
            rec.update(status='error', error=str(e)[:300])
        idx.append(rec); print(rec, flush=True)
    b.close()
json.dump(idx, open(f'{out}/index.json', 'w'), ensure_ascii=False, indent=1)

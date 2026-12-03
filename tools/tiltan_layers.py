"""Tiltan layer probe for an area: every leaf of the layer tree is switched on through the app's own tree (check_node),
alone, with the map fitted to the area (ITM bbox). Per layer: map screenshot (with legend), the app's message if any, the
Caliper layer status, and every JSON/text reply the app received while loading it (bodies saved, so the data itself can be read).
Input: tiltan/requests/<name>.json {"xmin","ymin","xmax","ymax","layers_probe":"all" | [layer names], "max_minutes":80}
Output: out/<name>/tree.json, index.json, NN.png, NN/<k>.json|txt (replies)"""
import json, sys, os, time
from pyproj import Transformer
from playwright.sync_api import sync_playwright
T0 = time.time(); req = sys.argv[1]; name = os.path.splitext(os.path.basename(req))[0]; R = json.load(open(req))
out = f'out/{name}'; os.makedirs(out, exist_ok=True); idx = []
back = Transformer.from_crs(2039, 4326, always_xy=True)
lo0, la0 = back.transform(R['xmin'], R['ymin']); lo1, la1 = back.transform(R['xmax'], R['ymax'])
BB = [[la0, lo0], [la1, lo1]]
USER = [os.environ.get('TILTAN_USER', '').strip(), os.environ.get('TILTAN_USER', '').strip().split('@')[0]]  # never saved (public release)
SKIP = ('.png', '.jpg', '.jpeg', '.gif', '.svg', '.css', '.woff', '.woff2', '.ttf', '.js')
log = []  # replies of the current layer

def on_resp(r):
    u = r.url.split('?')[0].lower()
    if u.endswith(SKIP) or 'tile' in u: return
    try:
        ct = r.headers.get('content-type', '')
        if not any(t in ct for t in ('json', 'text', 'xml')) and not u.endswith(('.json', '.ashx', '.aspx')): return
        log.append({'t': time.time(), 'url': r.url, 'status': r.status, 'ctype': ct, 'body': r.body()})
    except Exception as e:
        log.append({'t': time.time(), 'url': r.url, 'error': str(e)[:200]})

def settle(pg, quiet=4, cap=45):
    t = time.time()
    while time.time() - t < cap:
        last = max([x['t'] for x in log], default=t)
        if time.time() - last > quiet and time.time() - t > quiet: break
        time.sleep(1)

UNCHECK = "(i)=>{ try { $('#tree_container').jstree(true).uncheck_node(i); return null } catch(e) { return String(e) } }"
CHECK = "([i,nm,src])=>{ try { $('#tree_container').jstree(true).check_node(i); return null } catch(e) { return String(e) } }"
DIRECT = """([i,nm,src])=>{ try { if (src==1) toolkit.pgl_map.show_layer([nm],'On'); else loadPostgresLayerByName(nm); return null }
    catch(e) { return String(e) } }"""
DIALOGS = """()=>{ const out=[]; for (const e of document.querySelectorAll('body *')) {
    if (e.children.length===0 && e.textContent.trim()==='הודעה' && e.offsetParent) {
      let box=e; for (let i=0;i<4 && box.parentElement;i++){ box=box.parentElement; if (box.textContent.trim().length>8) break; }
      out.push(box.textContent.replace(/\\s+/g,' ').trim().slice(0,300)); box.style.display='none'; } }
  return out; }"""

ON = {  # tried in order until one works without an error or a "no layer" message
  'tree': "(i)=>{ const t=$('#tree_container').jstree(true); t.check_node(i.id); return null }",
  'show_layer': "(i)=>{ toolkit.pgl_map.show_layer([i.name],'On'); return null }",
  'postgres': "(i)=>{ return loadPostgresLayerByName(i.name)===null ? 'not in dictionary' : null }",
  'tree_text': "(i)=>{ toolkit.pgl_map.show_layer([i.text],'On'); return null }"}
OFF = ["(i)=>{ $('#tree_container').jstree(true).uncheck_node(i.id) }", "(i)=>{ toolkit.pgl_map.show_layer([i.name],'Off') }",
       "(i)=>{ toolkit.pgl_map.show_layer([i.text],'Off') }"]

def switch(pg, n, mode):
    if mode == 'off':
        for js in OFF:
            try: pg.evaluate(js, n); return
            except Exception: pass
        return
    order = ['tree'] + (['postgres', 'show_layer'] if n.get('source') not in (1, '1') else ['show_layer', 'postgres']) + ['tree_text']
    tries = []
    for m in order:
        for attempt in (1, 2):  # same method twice: the app sometimes fails on the first call (map not ready)
            pg.evaluate(DIALOGS); log.clear()
            try:
                err = pg.evaluate(ON[m], n); settle(pg, 3, 30)
                msgs = pg.evaluate(DIALOGS)
                bad = [x for x in msgs if 'does not contain' in x or 'error' in x.lower() or 'שגיאה' in x]
                if not err and not bad: return m, tries
                tries.append(f'{m}#{attempt}: {err or bad}')
            except Exception as e:
                tries.append(f'{m}#{attempt}: {str(e)[:160]}'); time.sleep(3)
    return None, tries

def download_phase(pg):
    """Every file the app offers for download (application/download.json -> /TiltanFiles/Download/<id>/<file>):
    size, type, schema; spatial files clipped to the area (GeoJSON, WGS84). Full national files are not kept."""
    os.makedirs(f'{out}/downloads', exist_ok=True); res = []
    try: dl = pg.evaluate("()=>fetch('application/download.json',{cache:'no-store'}).then(r=>r.json())")
    except Exception as e: dl = {}; res.append({'error': f'download.json: {e}'})
    json.dump(dl, open(f'{out}/downloads/download.json', 'w'), ensure_ascii=False, indent=1)
    for lid, files in (dl or {}).items():
        for typ, fn in (files or {}).items():
            r = {'layer_id': lid, 'type': typ, 'file': fn}
            for attempt in (1, 2, 3):
                try:
                    resp = pg.request.get(f'https://tiltan.ayalonhw.co.il/TiltanFiles/Download/{lid}/{fn}', timeout=600000)
                    body = resp.body(); r.update(status=resp.status, ctype=resp.headers.get('content-type'), bytes=len(body))
                    if resp.status == 200 and body: break
                except Exception as e:
                    r['error'] = str(e)[:200]
                time.sleep(10 * attempt)
            else:
                res.append(r); print('download failed', r, flush=True); continue
            local = f'/tmp/dl_{lid}_{fn}'; open(local, 'wb').write(body)
            try: r.update(clip(local, f'{out}/downloads/{lid}_{typ}'))
            except Exception as e: r['clip_error'] = str(e)[:300]
            os.remove(local); res.append(r); print('download', r, flush=True)
            json.dump(res, open(f'{out}/downloads/index.json', 'w'), ensure_ascii=False, indent=1)

def clip(path, stem):
    import zipfile, geopandas as gpd, pandas as pd
    from shapely.geometry import box
    info = {}; low = path.lower()
    if zipfile.is_zipfile(path):
        names = zipfile.ZipFile(path).namelist(); info['zip'] = names[:50]
        shp = [x for x in names if x.lower().endswith(('.shp', '.geojson', '.gpkg', '.kml'))]
        tab = [x for x in names if x.lower().endswith(('.csv', '.xlsx', '.xls', '.dbf')) and not shp]
        if shp: src = f'zip://{path}!{shp[0]}'
        elif tab:
            d = '/tmp/unz'; zipfile.ZipFile(path).extract(tab[0], d); return {**info, **table(f'{d}/{tab[0]}', stem)}
        else: return info
    elif low.endswith(('.csv', '.xlsx', '.xls')): return table(path, stem)
    else: src = path
    g = gpd.read_file(src); info.update(features=len(g), crs=str(g.crs), columns=list(g.columns)[:80], geom=sorted(set(g.geom_type.dropna())))
    if g.crs is None: g = g.set_crs(2039 if g.total_bounds[0] > 1000 else 4326)
    a = g.to_crs(2039); a = a[a.intersects(box(R['xmin'], R['ymin'], R['xmax'], R['ymax']))]
    info['in_area'] = len(a)
    if len(a): a.to_crs(4326).to_file(f'{stem}.geojson', driver='GeoJSON'); info['area_file'] = os.path.basename(stem) + '.geojson'
    return info

def table(path, stem):
    import pandas as pd
    t = pd.read_csv(path, encoding_errors='replace', low_memory=False) if path.lower().endswith('.csv') else pd.read_excel(path, sheet_name=0)
    info = {'rows': len(t), 'columns': [str(c) for c in t.columns][:80]}
    xs = [c for c in t.columns if str(c).lower() in ('x', 'itm_x', 'east', 'easting', 'lon', 'long', 'longitude', 'x_itm', 'coord_x')]
    ys = [c for c in t.columns if str(c).lower() in ('y', 'itm_y', 'north', 'northing', 'lat', 'latitude', 'y_itm', 'coord_y')]
    if xs and ys:
        x = pd.to_numeric(t[xs[0]], errors='coerce'); y = pd.to_numeric(t[ys[0]], errors='coerce')
        if x.median() < 1000:
            tx = Transformer.from_crs(4326, 2039, always_xy=True); x, y = tx.transform(x.values, y.values); x = pd.Series(x); y = pd.Series(y)
        m = (x >= R['xmin']) & (x <= R['xmax']) & (y >= R['ymin']) & (y <= R['ymax'])
        info['in_area'] = int(m.sum())
        if m.any(): t[m.values].to_csv(f'{stem}.csv', index=False); info['area_file'] = os.path.basename(stem) + '.csv'
    else:
        t.head(20).to_csv(f'{stem}_head.csv', index=False); info['head_file'] = os.path.basename(stem) + '_head.csv'
    return info

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='he-IL', viewport={'width': 1600, 'height': 1000})
    pg.on('response', on_resp)
    pg.goto('https://tiltan.ayalonhw.co.il/', wait_until='networkidle', timeout=90000)
    pg.fill('#emailTextBox', os.environ['TILTAN_USER'].strip()); pg.fill('#passwordTextBox', os.environ['TILTAN_PASS'].strip())
    pg.click('#submitButton'); time.sleep(5); pg.wait_for_load_state('domcontentloaded', timeout=60000)
    pg.wait_for_function("typeof leafletUtil!=='undefined' && typeof toolkit!=='undefined' && $('#tree_container').jstree(true)", timeout=120000)
    settle(pg, 6, 90); log.clear()
    tree = pg.evaluate("""()=>{ const t=$('#tree_container').jstree(true); return t.get_json('#',{flat:true}).map(n=>{ const m=t.get_node(n.id);
        return {id:m.id, name:(m.a_attr&&m.a_attr.showname)||m.text, text:$('<div>').html(m.text).text().trim(), source:m.a_attr&&m.a_attr.source,
                level:m.a_attr&&m.a_attr.level, leaf:!m.children.length, checked:t.is_checked(m), path:t.get_path(m,' / ',false)}; }) }""")
    for n in tree: n['path'] = ' / '.join(x for x in (n['path'] or '').split(' / ')) if isinstance(n['path'], str) else n['path']
    json.dump(tree, open(f'{out}/tree.json', 'w'), ensure_ascii=False, indent=0)
    want = R.get('layers_probe', 'all')
    leaves = [n for n in tree if n['leaf'] and (want == 'all' or n['name'] in want or n['text'] in want)]
    # start clean: uncheck whatever the app shows by default
    for n0 in tree:
        if n0['checked']: pg.evaluate(UNCHECK, n0['id'])
    settle(pg); pg.evaluate(DIALOGS); log.clear()
    print('layers:', len(leaves), flush=True); prev = None
    for k, n in enumerate(leaves):
        rec = {'id': n['id'], 'layer': n['name'], 'text': n['text'], 'path': n['path'], 'source': n['source']}
        if time.time() - T0 > R.get('max_minutes', 80) * 60:
            rec['error'] = 'not reached (time limit)'; idx.append(rec); continue
        try:
            if prev: pg.evaluate(UNCHECK, prev); settle(pg, 3, 20)
            pg.evaluate(DIALOGS); log.clear(); prev = n['id']; tries = []
            # 1: the app's tree (as a user click); 2: direct show_layer / Postgres loader; 3: tree again after a pause
            for how in ('tree', 'direct', 'tree'):
                err = pg.evaluate(CHECK if how == 'tree' else DIRECT, [n['id'], n['name'], n['source']])
                settle(pg); msg = pg.evaluate(DIALOGS)
                tries.append({'how': how, 'js_error': err, 'messages': msg, 'replies': len(log)})
                if not err and not any('does not contain' in m for m in msg): break
                time.sleep(8)
            rec['tries'] = tries
            ok = [t for t in tries if not t['js_error'] and not any('does not contain' in m for m in t['messages'])]
            rec['method'] = ok[0]['how'] if ok else None
            pg.evaluate("(bb)=>leafletUtil.map.fitBounds(bb,{paddingBottomRight:[470,0]})", BB)
            pg.mouse.move(600, 500); pg.mouse.down(); pg.mouse.move(606, 503, steps=4); pg.mouse.up()
            settle(pg)
            rec['messages'] = sum((t['messages'] for t in tries), []) + pg.evaluate(DIALOGS)
            rec['status'] = pg.evaluate("""(nm)=>{ try { const s=caliper_map_response.LayerStatus; return s ? (s[nm]||null) : null } catch(e){ return null } }""", n['name'])
            f = f'{k:02d}.png'; pg.screenshot(path=f'{out}/{f}', clip={'x': 80, 'y': 62, 'width': 1040, 'height': 900}); rec['image'] = f
            reps = []; os.makedirs(f'{out}/{k:02d}', exist_ok=True)
            for j, x in enumerate(log):
                r = {kk: x.get(kk) for kk in ('url', 'status', 'ctype', 'error')}
                body = x.get('body')
                if body is not None and any(u and u.encode() in body for u in USER):
                    r['dropped'] = 'contains account details'; body = None
                if body is not None:
                    r['bytes'] = len(body)
                    if len(body) <= 5_000_000:
                        ext = 'json' if 'json' in (x.get('ctype') or '') or body[:1] in (b'{', b'[') else 'txt'
                        r['file'] = f'{k:02d}/{j}.{ext}'; open(f"{out}/{r['file']}", 'wb').write(body)
                reps.append(r)
            rec['replies'] = reps
        except Exception as e:
            rec['error'] = str(e)[:300]
        idx.append(rec); print(k, n['text'], len(rec.get('replies', [])), [(t['how'], t['js_error']) for t in rec.get('tries', [])], rec.get('messages'), rec.get('error', ''), flush=True)
        json.dump(idx, open(f'{out}/index.json', 'w'), ensure_ascii=False)
    # second pass: layers that failed get a fresh page state (reload) and are tried again
    failed = [i for i, r in enumerate(idx) if not r.get('method') or r.get('error')]
    if failed and time.time() - T0 < R.get('max_minutes', 80) * 60:
        try:
            pg.reload(wait_until='domcontentloaded', timeout=120000); time.sleep(5)
            pg.wait_for_function("typeof leafletUtil!=='undefined' && $('#tree_container').jstree(true)", timeout=120000); settle(pg, 6, 90)
        except Exception: pass
        for i in failed:
            n = next(x for x in leaves if x['id'] == idx[i]['id']); rec = idx[i]
            try:
                m, tries = switch(pg, n, 'on'); rec['retry'] = {'method': m, 'tries': tries}
                if m:
                    settle(pg); pg.evaluate("(bb)=>leafletUtil.map.fitBounds(bb,{paddingBottomRight:[470,0]})", BB); settle(pg)
                    f = f'{i:02d}_retry.png'; pg.screenshot(path=f'{out}/{f}', clip={'x': 80, 'y': 62, 'width': 1040, 'height': 900}); rec['retry']['image'] = f
                    switch(pg, n, 'off'); settle(pg, 3, 20)
            except Exception as e:
                rec['retry'] = {'error': str(e)[:300]}
            print('retry', i, n['text'], rec['retry'], flush=True)
    json.dump(idx, open(f'{out}/index.json', 'w'), ensure_ascii=False)
    try: download_phase(pg)
    except Exception as e: print('download phase failed', e, flush=True)
    b.close()
json.dump({'request': {k: R[k] for k in ('xmin', 'ymin', 'xmax', 'ymax')}, 'layers': idx}, open(f'{out}/index.json', 'w'), ensure_ascii=False)

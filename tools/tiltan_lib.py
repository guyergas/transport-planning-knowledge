"""Tiltan helpers for an area pull (used by tiltan_area.py), all generic (no project data):
- layer_images: every leaf of the map's layer tree is switched on alone through the app's tree (fallbacks: show_layer,
  Postgres loader, display name; each tried twice; failed layers retried after a page reload). A map image (with legend) is kept
  only when the layer draws something in the area (compared with the empty map).
- downloads: every file the app offers (application/download.json -> /TiltanFiles/Download/<layer id>/<file>), 3 tries each;
  one spatial format per layer clipped to the area (GeoJSON, WGS84) + the layer's field dictionary (metadata xlsx).
  Full national files are never kept (the release is public).
- count_files: the count files listed for the traffic-count stations in the area (file paths from GetStationInfo).
Output under out/<name>/: tree.json, layers/index.json + layers/<id>.png, downloads/index.json + <id>.geojson|csv + <id>_metadata.xlsx,
counts/<file>."""
import json, os, time, re, urllib.parse
from pyproj import Transformer

BASE = 'https://tiltan.ayalonhw.co.il/'
log = []  # app replies (time only) to know when the map has finished loading


def watch(pg):
    pg.on('response', lambda r: log.append(time.time()))


def settle(quiet=4, cap=45):
    t = time.time()
    while time.time() - t < cap:
        last = max(log[-1:] or [t])
        if time.time() - last > quiet and time.time() - t > quiet: break
        time.sleep(1)


DIALOGS = """()=>{ const out=[]; for (const e of document.querySelectorAll('body *')) {
    if (e.children.length===0 && e.textContent.trim()==='הודעה' && e.offsetParent) {
      let box=e; for (let i=0;i<4 && box.parentElement;i++){ box=box.parentElement; if (box.textContent.trim().length>8) break; }
      out.push(box.textContent.replace(/\\s+/g,' ').trim().slice(0,300)); box.style.display='none'; } }
  return out; }"""
ON = {'tree': "(i)=>{ $('#tree_container').jstree(true).check_node(i.id); return null }",
      'show_layer': "(i)=>{ toolkit.pgl_map.show_layer([i.name],'On'); return null }",
      'postgres': "(i)=>{ return loadPostgresLayerByName(i.name)===null ? 'not in dictionary' : null }",
      'text': "(i)=>{ toolkit.pgl_map.show_layer([i.text],'On'); return null }"}
OFF = ["(i)=>{ $('#tree_container').jstree(true).uncheck_node(i.id) }", "(i)=>{ toolkit.pgl_map.show_layer([i.name],'Off') }",
       "(i)=>{ toolkit.pgl_map.show_layer([i.text],'Off') }"]
TREE = """()=>{ const t=$('#tree_container').jstree(true); return t.get_json('#',{flat:true}).map(n=>{ const m=t.get_node(n.id);
    return {id:m.id, name:(m.a_attr&&m.a_attr.showname)||m.text, text:$('<div>').html(m.text).text().trim(), source:m.a_attr&&m.a_attr.source,
            leaf:!m.children.length, checked:t.is_checked(m), parent:m.parent}; }) }"""


def bbox_ll(R):
    b = Transformer.from_crs(2039, 4326, always_xy=True)
    lo0, la0 = b.transform(R['xmin'], R['ymin']); lo1, la1 = b.transform(R['xmax'], R['ymax'])
    return [[la0, lo0], [la1, lo1]]


def switch(pg, n, on=True):
    if not on:
        for js in OFF:
            try: pg.evaluate(js, n); return
            except Exception: pass
        return
    order = ['tree'] + (['show_layer', 'postgres'] if str(n.get('source')) == '1' else ['postgres', 'show_layer']) + ['text']
    tries = []
    for m in order:
        for k in (1, 2):
            pg.evaluate(DIALOGS)
            try:
                err = pg.evaluate(ON[m], n); settle(3, 30)
                bad = [x for x in pg.evaluate(DIALOGS) if 'does not contain' in x or 'שגיאה' in x]
                if not err and not bad: return m, tries
                tries.append(f'{m}#{k}: {err or bad}')
            except Exception as e:
                tries.append(f'{m}#{k}: {str(e)[:160]}'); time.sleep(3)
    return None, tries


def tree(pg, out):
    t = pg.evaluate(TREE); byid = {n['id']: n for n in t}
    for n in t:  # path of display names
        p, q = [], n
        while q: p.append(q['text']); q = byid.get(q['parent'])
        n['path'] = ' / '.join(reversed(p))
    json.dump(t, open(f'{out}/tree.json', 'w'), ensure_ascii=False, indent=0)
    return t


def _shot(pg, path):
    pg.screenshot(path=path, clip={'x': 80, 'y': 62, 'width': 1040, 'height': 900})


def _drawn(base, path):
    """Share (%) of map pixels that differ from the empty map, legend corner left out."""
    import numpy as np
    from PIL import Image
    a = np.asarray(Image.open(base).convert('L'), dtype=np.int16); b = np.asarray(Image.open(path).convert('L'), dtype=np.int16)
    m = np.ones(a.shape, bool); m[-330:, -260:] = False; m[-40:, :] = False
    return float((np.abs(a - b)[m] > 25).mean() * 100)


def layer_images(pg, out, R, max_minutes=120, min_drawn=0.3):
    T0 = time.time(); os.makedirs(f'{out}/layers', exist_ok=True); BB = bbox_ll(R)
    t = tree(pg, out); leaves = [n for n in t if n['leaf']]
    default_on = {n['id'] for n in t if n['checked']}   # shown by the app at start: their image is kept even if the base still shows them
    for n in t:
        if n['checked']: switch(pg, n, False)
    settle(); pg.evaluate(DIALOGS)
    fit = lambda: (pg.evaluate("(bb)=>leafletUtil.map.fitBounds(bb,{paddingBottomRight:[470,0]})", BB), settle(),
                   pg.mouse.move(600, 500), pg.mouse.down(), pg.mouse.move(606, 503, steps=4), pg.mouse.up(), settle())
    fit(); base = f'{out}/layers/_empty.png'; _shot(pg, base)
    idx = []; prev = None

    def one(n, rec):
        m, tries = switch(pg, n, True); rec['method'] = m; rec['tries'] = tries
        if not m: return
        fit(); rec['messages'] = pg.evaluate(DIALOGS)
        p = f"{out}/layers/{n['id']}.png"; _shot(pg, p); rec['drawn_pct'] = round(_drawn(base, p), 2)
        if rec['drawn_pct'] >= min_drawn or n['id'] in default_on: rec['image'] = os.path.basename(p)
        else: os.remove(p)
        switch(pg, n, False); settle(3, 20)

    for n in leaves:
        rec = {k: n[k] for k in ('id', 'name', 'text', 'path', 'source')}
        if time.time() - T0 > max_minutes * 60: rec['error'] = 'not reached (time limit)'; idx.append(rec); continue
        try: one(n, rec)
        except Exception as e: rec['error'] = str(e)[:300]
        idx.append(rec); print('layer', n['text'], rec.get('method'), rec.get('drawn_pct'), rec.get('error', ''), flush=True)
        json.dump(idx, open(f'{out}/layers/index.json', 'w'), ensure_ascii=False)
    failed = [r for r in idx if not r.get('method') or r.get('error')]
    if failed:  # second pass after a reload
        try:
            pg.reload(wait_until='domcontentloaded', timeout=120000)
            pg.wait_for_function("typeof leafletUtil!=='undefined' && $('#tree_container').jstree(true)", timeout=120000); settle(6, 90)
        except Exception as e: print('reload', e, flush=True)
        for rec in failed:
            n = next(x for x in leaves if x['id'] == rec['id']); rec.pop('error', None); rec['retried'] = True
            try: one(n, rec)
            except Exception as e: rec['error'] = str(e)[:300]
            print('retry', n['text'], rec.get('method'), rec.get('drawn_pct'), rec.get('error', ''), flush=True)
    json.dump(idx, open(f'{out}/layers/index.json', 'w'), ensure_ascii=False)
    return idx


def _get(pg, url, tries=3):
    r = None
    for k in range(tries):
        try:
            resp = pg.request.get(url, timeout=600000); body = resp.body()
            r = (resp.status, resp.headers.get('content-type'), body)
            if resp.status == 200 and body: return r
            if resp.status == 404: return r
        except Exception as e:
            r = (None, str(e)[:200], b'')
        time.sleep(10 * (k + 1))
    return r


SPATIAL = ('shape', 'kml', 'transcad', 'xls')  # order of preference for the area clip


def downloads(pg, out, R, t=None):
    os.makedirs(f'{out}/downloads', exist_ok=True); res = []
    names = {n['id']: n['text'] for n in (t or [])}
    try: dl = pg.evaluate("()=>fetch('application/download.json',{cache:'no-store'}).then(r=>r.json())")
    except Exception as e: dl = {}; res.append({'error': f'download.json: {e}'})
    json.dump(dl, open(f'{out}/downloads/download.json', 'w'), ensure_ascii=False, indent=1)
    for lid, files in (dl or {}).items():
        rec = {'layer_id': lid, 'name': names.get(lid), 'files': files, 'tries': []}
        for typ in [x for x in SPATIAL if x in files] + [x for x in files if x not in SPATIAL and x != 'metadata']:
            st, ct, body = _get(pg, BASE + f'TiltanFiles/Download/{lid}/' + urllib.parse.quote(files[typ]))
            rec['tries'].append({'type': typ, 'status': st, 'bytes': len(body)})
            if st != 200 or not body: continue
            local = f'/tmp/dl_{lid}_{re.sub(r"[^A-Za-z0-9_.]", "_", files[typ])}'; open(local, 'wb').write(body)
            try:
                info = clip(local, f'{out}/downloads/{lid}', R); os.remove(local)
                if info.get('features') is not None or info.get('rows') is not None:
                    rec.update(info, type=typ, file=files[typ], bytes=len(body)); break
            except Exception as e:
                rec['tries'][-1]['clip_error'] = str(e)[:300]; os.remove(local)
        if 'metadata' in files:
            st, ct, body = _get(pg, BASE + f'TiltanFiles/Download/{lid}/' + urllib.parse.quote(files['metadata']))
            if st == 200 and body: open(f'{out}/downloads/{lid}_metadata.xlsx', 'wb').write(body); rec['metadata'] = f'{lid}_metadata.xlsx'
        res.append(rec); print('download', lid, rec.get('name'), rec.get('type'), rec.get('features', rec.get('rows')), rec.get('in_area'), flush=True)
        json.dump(res, open(f'{out}/downloads/index.json', 'w'), ensure_ascii=False, indent=1)
    return res


def clip(path, stem, R):
    import zipfile, geopandas as gpd
    from shapely.geometry import box
    info = {}
    if path.lower().endswith(('.csv', '.xlsx', '.xls')): return table(path, stem, R)
    if zipfile.is_zipfile(path):
        names = zipfile.ZipFile(path).namelist(); info['zip'] = names[:30]
        shp = [x for x in names if x.lower().endswith(('.shp', '.geojson', '.gpkg', '.kml'))]
        tab = [x for x in names if x.lower().endswith(('.csv', '.xlsx', '.xls'))]
        if shp: src = f'zip://{path}!{shp[0]}'
        elif tab:
            d = '/tmp/unz'; zipfile.ZipFile(path).extract(tab[0], d); return {**info, **table(f'{d}/{tab[0]}', stem, R)}
        else: return info
    else: src = path
    g = gpd.read_file(src); info.update(features=len(g), crs=str(g.crs), columns=[str(c) for c in g.columns][:80], geom=sorted(set(g.geom_type.dropna())))
    if g.crs is None: g = g.set_crs(2039 if abs(g.total_bounds[0]) > 1000 else 4326)
    a = g.to_crs(2039); a = a[a.intersects(box(R['xmin'], R['ymin'], R['xmax'], R['ymax']))]
    info['in_area'] = len(a)
    if len(a): a.to_crs(4326).to_file(f'{stem}.geojson', driver='GeoJSON'); info['area_file'] = os.path.basename(stem) + '.geojson'
    return info


def table(path, stem, R):
    import pandas as pd
    t = pd.read_csv(path, encoding_errors='replace', low_memory=False) if path.lower().endswith('.csv') else pd.read_excel(path, sheet_name=0)
    info = {'rows': len(t), 'columns': [str(c) for c in t.columns][:80]}
    low = {str(c).lower(): c for c in t.columns}
    xs = [low[c] for c in ('x', 'itm_x', 'x_itm', 'coord_x', 'east', 'lon', 'long', 'longitude') if c in low]
    ys = [low[c] for c in ('y', 'itm_y', 'y_itm', 'coord_y', 'north', 'lat', 'latitude') if c in low]
    if xs and ys:
        x = pd.to_numeric(t[xs[0]], errors='coerce'); y = pd.to_numeric(t[ys[0]], errors='coerce')
        if x.median() < 1000:
            x, y = Transformer.from_crs(4326, 2039, always_xy=True).transform(x.values, y.values); x, y = pd.Series(x), pd.Series(y)
        m = ((x >= R['xmin']) & (x <= R['xmax']) & (y >= R['ymin']) & (y <= R['ymax'])).values
        info['in_area'] = int(m.sum())
        if m.any(): t[m].to_csv(f'{stem}.csv', index=False); info['area_file'] = os.path.basename(stem) + '.csv'
    return info


def count_files(pg, out, stations):
    """Download the count files of the stations in the area (paths under the site's wwwroot, as the counts app does)."""
    os.makedirs(f'{out}/counts', exist_ok=True)
    for s in stations:
        for c in s.get('counts', []):
            p = (c.get('path') or '').replace('\\', '/')
            if 'wwwroot' not in p: c['download'] = 'no path'; continue
            url = BASE + urllib.parse.quote(p.split('wwwroot', 1)[1].lstrip('/'))
            st, ct, body = _get(pg, url)
            c['download'] = st
            if st == 200 and body:
                fn = f"{c['count_id']}_{os.path.basename(p)}"; open(f'{out}/counts/{fn}', 'wb').write(body); c['local'] = fn
            print('count file', c['count_id'], st, flush=True)

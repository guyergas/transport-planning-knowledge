"""Tiltan area pull: per-stop validations (boardings, residence distribution by city / neighbourhood / statistical area)
for every public-transport stop inside a study area (ITM bbox). Runs behind the Israeli VPN; login from env TILTAN_USER/PASS.
Stops: national GTFS (Release data-gtfs, stops.txt stop_code = Tiltan ID_SEKER). Endpoint: StationValidations.ashx (as the
Tiltan map uses it); traffic-count stations with their counts (counts app). Input: tiltan/requests/<name>.json {"xmin","ymin","xmax","ymax"}. Output: out/<name>/tiltan_stations.json
+ count files of the stations, every downloadable layer clipped to the area and a map image of every layer that draws
in the area (tools/tiltan_lib.py). Optional request keys: "layers": false / "downloads": false to skip those parts."""
import json, sys, os, io, zipfile, csv, time, urllib.request, urllib.parse
from pyproj import Transformer
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import tiltan_lib as TL
req = sys.argv[1]; name = os.path.splitext(os.path.basename(req))[0]; R = json.load(open(req))
out = f'out/{name}'; os.makedirs(out, exist_ok=True)
gt = json.load(open('data/gtfs/meta.json'))
z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(gt['asset']).read()))
tr = Transformer.from_crs(4326, 2039, always_xy=True)
stops = []
for r in csv.DictReader(io.TextIOWrapper(z.open('stops.txt'), encoding='utf-8-sig')):
    x, y = tr.transform(float(r['stop_lon']), float(r['stop_lat']))
    if R['xmin'] <= x <= R['xmax'] and R['ymin'] <= y <= R['ymax'] and r.get('stop_code'):
        stops.append({'stop_code': r['stop_code'], 'stop_name': r['stop_name'], 'x': round(x), 'y': round(y)})
print('stops in area:', len(stops))
res = {'source': 'Tiltan (tiltan.ayalonhw.co.il) StationValidations', 'request': {k: R[k] for k in ('xmin', 'ymin', 'xmax', 'ymax')}, 'gtfs_version': {k: gt.get(k) for k in ('checked', 'sha256')},
       'pulled': time.strftime('%FT%TZ', time.gmtime()), 'stations': []}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='he-IL'); TL.watch(pg)
    pg.goto('https://tiltan.ayalonhw.co.il/', wait_until='networkidle', timeout=90000)
    pg.fill('#emailTextBox', os.environ['TILTAN_USER'].strip()); pg.fill('#passwordTextBox', os.environ['TILTAN_PASS'].strip())
    pg.click('#submitButton'); time.sleep(5); pg.wait_for_load_state('domcontentloaded', timeout=60000); time.sleep(10)
    if pg.is_visible('#passwordTextBox'): raise SystemExit('login failed')
    for s in stops:
        q = [('idSeker', s['stop_code']), ('stationId', str(int(s['stop_code']))), ('validationsStationIdField', 'StationId'),
             ('layerIdSekerField', 'ID_SEKER'), ('schema', 'validations'), ('table', 'station_v1'), ('distributionField', 'DistributionType')]
        q += [('distributionValue', v) for v in ('עיר', 'שכונה', 'אזור סטטיסטי')]
        try:
            r = pg.request.get('https://tiltan.ayalonhw.co.il/StationValidations.ashx?' + urllib.parse.urlencode(q), timeout=60000)
            data = r.json() if r.ok else {'http': r.status}
        except Exception as e:
            data = {'error': str(e)[:200]}
        res['stations'].append({**s, 'tiltan': data}); time.sleep(1)
    # traffic-count stations inside the area (Tiltan counts app): the map is fitted to each cell of the area, the station
    # markers are found on the screen and every marker is asked for its station info (name, location, counts and files)
    from PIL import Image
    pg.set_viewport_size({'width': 1600, 'height': 1000}); time.sleep(10)
    try: pg.wait_for_function("typeof ClassesObjArr!=='undefined' && ClassesObjArr.length>0 && typeof leafletUtil!=='undefined'", timeout=90000)
    except Exception as e: print('apps not ready', e)
    res['scan'] = []
    app = pg.evaluate("""() => { for (const [ci,c] of (ClassesObjArr||[]).entries()) for (const [ai,a] of (c.AppsObjArr||[]).entries())
        for (const [gi,g] of (a.GroupsObjArr||[]).entries()) for (const [li,bs] of (g.targetButtons||[]).entries())
        for (const [bi,b] of (bs||[]).entries()) if (b && b.countstable) return [ci,ai,gi,li,bi]; return null; }""")
    back = Transformer.from_crs(2039, 4326, always_xy=True); stations = {}
    if app:
        CELL = 3000
        xs = list(range(int(R['xmin']), int(R['xmax']), CELL)); ys = list(range(int(R['ymin']), int(R['ymax']), CELL))
        for cx0 in xs:
            for cy0 in ys:
                cx1, cy1 = min(cx0 + CELL, R['xmax']), min(cy0 + CELL, R['ymax'])
                lo0, la0 = back.transform(cx0, cy0); lo1, la1 = back.transform(cx1, cy1)
                pg.evaluate("""([a,bb])=>{CurrentClass=a[0];CurrentApp=a[1];CurrentGroup=a[2];CurrentLayer=a[3];
                    const g=ClassesObjArr[a[0]].AppsObjArr[a[1]].GroupsObjArr[a[2]]; try{toolkit.pgl_map.show_layer([g.targetLayer[a[3]]],"On");}catch(e){}
                    leafletUtil.map.fitBounds(bb,{paddingBottomRight:[470,0]});}""", [app, [[la0, lo0], [la1, lo1]]])
                time.sleep(6); pg.mouse.move(600, 500); pg.mouse.down(); pg.mouse.move(606, 503, steps=4); pg.mouse.up(); time.sleep(12)
                rect = pg.evaluate("() => { const r = leafletUtil.map.getContainer().getBoundingClientRect(); return [r.x, r.y]; }")
                pg.screenshot(path='/tmp/cell.png'); im = Image.open('/tmp/cell.png').convert('RGB'); px = im.load(); W, H = im.size; seen = []
                for y in range(70, min(H, 960), 2):
                    for x in range(80, 1120, 2):
                        r_, g_, b_ = px[x, y]
                        if r_ > 200 and g_ < 40 and b_ < 40 and all(abs(x - sx) > 8 or abs(y - sy) > 8 for sx, sy in seen): seen.append((x, y))
                for (x, y) in seen:
                    for attempt in range(4 if res.get('bad_streak', 0) < 5 else 1):   # the Caliper server answers 'Timeout - Server Exception' when busy: wait and ask again
                        r = pg.evaluate("""async ([a,cx,cy])=>{ const g=ClassesObjArr[a[0]].AppsObjArr[a[1]].GroupsObjArr[a[2]];
                      const req=caliper.map.getRequest(); req.UI=toolkit.regions.World.app_name; req.click_x=cx; req.click_y=cy;
                      req.layerName=g.targetLayer[a[3]]; req.filedsArr=g.targetButtons[a[3]][a[4]].countstable.filedsArr; req.DataStatus="all";
                      return await new Promise(ok=>{ const t=setTimeout(()=>ok(null),40000);
                        caliper.map.RunMacro('StationCountsClass.GetStationInfo', req, "MapService.config", "MapControl",
                          resp=>{clearTimeout(t); try{ ok(fromJsonString(decodeUtf8(caliper.get_json_string(resp)))); }catch(e){ ok(null); }}, 'transparent'); }); }""",
                        [app, x - rect[0], y - rect[1]])
                        if isinstance(r, dict) and r.get('Error') in ('True', True):
                            res.setdefault('marker_errors', []).append(str(r.get('Message'))[:120]); time.sleep(20 * (attempt + 1)); continue
                        break
                    res['bad_streak'] = res.get('bad_streak', 0) + 1 if isinstance(r, dict) and r.get('Error') in ('True', True) else 0
                    if len(res['scan']) == 0 and len(stations) < 1: print('marker reply', x, y, ({k: str(r.get(k))[:300] for k in ('Error', 'Exception', 'Message', 'GISDK Macro', 'Handler')} if isinstance(r, dict) else r), flush=True)
                    if not r or not r.get('StationName') or not r.get('longlat'): continue
                    lon, lat = r['longlat'][0] / 1e6, r['longlat'][1] / 1e6
                    X, Y = Transformer.from_crs(4326, 2039, always_xy=True).transform(lon, lat)
                    if not (R['xmin'] <= X <= R['xmax'] and R['ymin'] <= Y <= R['ymax']): continue
                    stations[r.get('UserId')] = {'station_id': r.get('UserId'), 'name': r['StationName'].strip(), 'x': round(X), 'y': round(Y),
                        'counts': [{'count_id': c[0], 'date': c[2], 'from': c[3], 'to': c[4], 'vehicles': c[8], 'file': (c[9] or '').split('\\')[-1], 'path': c[9] or ''} for c in (r.get('Counts') or [])]}
                print('cell', cx0, cy0, 'markers', len(seen), 'stations', len(stations)); res['scan'].append([cx0, cy0, len(seen), len(stations)])
    res['count_stations'] = list(stations.values()); res['counts_app'] = app
    # methodology of the validations data (Tiltan library), kept with the pull as the source document
    try:
        r = pg.request.get('https://tiltan.ayalonhw.co.il/TiltanFiles/Library/Public/' + urllib.parse.quote('דוחות/מתודולוגיה/התפלגות תיקופים לפי תחנה ותקופה - מסמך מתודולוגיה.pdf'))
        if r.ok and r.body()[:4] == b'%PDF': open(f'{out}/validations_methodology.pdf', 'wb').write(r.body()); res['methodology'] = 'validations_methodology.pdf'
        else: res['methodology'] = f'http {r.status}'
    except Exception as e: res['methodology'] = str(e)[:200]
    for part, fn in (('count_files', lambda: TL.count_files(pg, out, res['count_stations'])),
                     ('downloads', lambda: TL.downloads(pg, out, R, TL.tree(pg, out))),
                     ('layers', lambda: TL.layer_images(pg, out, R))):
        if R.get(part if part != 'count_files' else 'counts', True) is False: continue
        try: fn()
        except Exception as e: res.setdefault('errors', {})[part] = str(e)[:300]; print(part, 'failed', e, flush=True)
    for s_ in res['count_stations']:
        for c in s_['counts']: c.pop('path', None)   # server paths are not kept
    b.close()
json.dump(res, open(f'{out}/tiltan_stations.json', 'w'), ensure_ascii=False)
ok = sum(1 for s in res['stations'] if isinstance(s['tiltan'], dict) and s['tiltan'].get('records'))
print('stations with records:', ok)

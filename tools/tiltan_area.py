"""Tiltan area pull: per-stop validations (boardings, residence distribution by city / neighbourhood / statistical area)
for every public-transport stop inside a study area (ITM bbox). Runs behind the Israeli VPN; login from env TILTAN_USER/PASS.
Stops: national GTFS (Release data-gtfs, stops.txt stop_code = Tiltan ID_SEKER). Endpoint: StationValidations.ashx (as the
Tiltan map uses it). Input: tiltan/requests/<name>.json {"xmin","ymin","xmax","ymax"}. Output: out/<name>/tiltan_stations.json"""
import json, sys, os, io, zipfile, csv, time, urllib.request, urllib.parse
from pyproj import Transformer
from playwright.sync_api import sync_playwright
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
res = {'source': 'Tiltan (tiltan.ayalonhw.co.il) StationValidations', 'gtfs_version': {k: gt.get(k) for k in ('checked', 'sha256')},
       'pulled': time.strftime('%FT%TZ', time.gmtime()), 'stations': []}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='he-IL')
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
    b.close()
json.dump(res, open(f'{out}/tiltan_stations.json', 'w'), ensure_ascii=False)
ok = sum(1 for s in res['stations'] if isinstance(s['tiltan'], dict) and s['tiltan'].get('records'))
print('stations with records:', ok)

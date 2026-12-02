"""Download the full traffic-count files (Hatzav layer SFIROT) inside a study area (ITM bbox).
Runs behind the Israeli VPN. Station list from the national dataset hatzav_sfirot (Release asset), files from
https://geo.mot.gov.il/downloadFiles/<FILE_NAME>. Output: out/<name>/counts/<FILE_NAME> + counts.json (attributes)."""
import json, sys, os, io, zipfile, urllib.request, subprocess
import shapefile
req = sys.argv[1]; name = os.path.splitext(os.path.basename(req))[0]; R = json.load(open(req))
out = f'out/{name}/counts'; os.makedirs(out, exist_ok=True)
meta = json.load(open('data/hatzav_sfirot/meta.json'))
z = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(meta.get('asset') or meta['url']).read()))
base = [n for n in z.namelist() if n.lower().endswith('.shp')][0][:-4]
r = shapefile.Reader(shp=io.BytesIO(z.read(base + '.shp')), dbf=io.BytesIO(z.read(base + '.dbf')), encoding='utf-8')
rows = []
for s, rec in zip(r.shapes(), r.records()):
    if not s.points: continue
    x, y = s.points[0]
    if R['xmin'] <= x <= R['xmax'] and R['ymin'] <= y <= R['ymax']:
        d = rec.as_dict(); fn = d.get('FILE_NAME') or ''
        if fn:
            code = subprocess.run(['curl', '-s', '-L', '--max-time', '60', '-A', 'Mozilla/5.0', '-o', f'{out}/{fn}', '-w', '%{http_code}',
                                   f'https://geo.mot.gov.il/downloadFiles/{fn}'], capture_output=True, text=True).stdout
            d['download'] = code
            if code != '200' and os.path.exists(f'{out}/{fn}'): os.remove(f'{out}/{fn}')
        rows.append(d); print(d.get('COUNT_ID'), d.get('COUNT_NAME'), d.get('START_DATE'), fn, d.get('download'))
json.dump({'source': 'geo.mot.gov.il layer SFIROT', 'dataset_version': {k: meta.get(k) for k in ('checked', 'sha256')}, 'counts': rows},
          open(f'{out}/counts.json', 'w'), ensure_ascii=False, indent=1, default=str)

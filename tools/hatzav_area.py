"""Hatzav (geo.mot.gov.il) area pull: for one study area (ITM bbox) open the portal in headless Chromium
(must run behind an Israeli exit), and for every portal layer: show it alone, save a map image, and list the
features inside the area (govmap.intersectFeatures with the portal's own identify fields).
Input: hatzav/requests/<name>.json {"xmin","ymin","xmax","ymax"} (ITM, EPSG:2039) [, "layers": [eng names]] [, "counts_only": true]
Output dir: out/<name>/ : <layer>.jpg (only layers with features or a visible change), <layer>.json, index.json
Generic: no project data here; the bbox comes from the request file written by component A."""
import json, sys, os, time
from playwright.sync_api import sync_playwright

req_path = sys.argv[1]; name = os.path.splitext(os.path.basename(req_path))[0]
R = json.load(open(req_path)); out = f'out/{name}'; os.makedirs(out, exist_ok=True)
x0, y0, x1, y1 = R['xmin'], R['ymin'], R['xmax'], R['ymax']
poly = f'POLYGON(({x0} {y0},{x1} {y0},{x1} {y1},{x0} {y1},{x0} {y0}))'
if R.get('counts_only'):
    sys.exit(0)
index = {'request': R, 'started': time.strftime('%FT%TZ', time.gmtime()), 'layers': []}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1600, 'height': 1100}, locale='he-IL')
    pg.goto('https://geo.mot.gov.il/', wait_until='domcontentloaded', timeout=120000)
    pg.wait_for_function("typeof govmap!=='undefined' && typeof layerEngHeb!=='undefined'", timeout=120000)
    time.sleep(8)
    # hide disclaimer / side panels so the map is clear
    pg.evaluate("""()=>{for(const s of ['#Disclaimer','#DisclaimerMobile','.modal','.modal-backdrop'])document.querySelectorAll(s).forEach(e=>e.style.display='none');}""")
    names = R.get('layers') or pg.evaluate("Object.keys(layerEngHeb)")
    heb = pg.evaluate("(n)=>Object.fromEntries(n.map(k=>[k,(layerEngHeb[k]||[k])[0]]))", names)
    pg.evaluate(f"()=>govmap.zoomToExtent({{xmin:{x0},ymin:{y0},xmax:{x1},ymax:{y1}}})"); time.sleep(6)
    prev = []
    for k in names:
        rec = {'layer': k, 'heb': heb.get(k)}
        try:
            pg.evaluate("([on,off])=>govmap.setVisibleLayers(on,off)", [[k], prev]); prev = [k]
            time.sleep(5)
            def q(bx):
                g = f'POLYGON(({bx[0]} {bx[1]},{bx[2]} {bx[1]},{bx[2]} {bx[3]},{bx[0]} {bx[3]},{bx[0]} {bx[1]}))'
                return pg.evaluate("""async ([g,k])=>{try{const f=(typeof identifyFields!=='undefined'&&identifyFields[k])||undefined;
                    const r=await govmap.intersectFeatures({geometry:g,layerName:k,fields:f,getShapes:false});
                    const meta={}; for(const kk of Object.keys(r||{})) if(kk!=='data') meta[kk]=r[kk];
                    return {n:(r&&r.data)?r.data.length:0,data:(r&&r.data)||[],meta,fields:f||null}}catch(e){return {error:String(e)}}}""", [g, k])
            # a reply of 500 features is the service cap: split the area into quarters (up to 3 levels) and merge by ObjectId
            def pull(bx, depth=0):
                r = q(bx)
                if r.get('error') or r.get('n', 0) < 500 or depth >= 3: return r
                mx, my = (bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2; acc = {}
                for sb in ((bx[0], bx[1], mx, my), (mx, bx[1], bx[2], my), (bx[0], my, mx, bx[3]), (mx, my, bx[2], bx[3])):
                    rr = pull(sb, depth + 1)
                    for d in rr.get('data', []): acc[d.get('ObjectId')] = d
                return {**r, 'n': len(acc), 'data': list(acc.values()), 'split': True}
            res = pull((x0, y0, x1, y1))
            if res.get('n'): rec['fields'] = res.get('fields'); rec['meta'] = res.get('meta')
            rec.update(n=res.get('n', 0), error=res.get('error'))
            if res.get('n'):
                json.dump(res['data'], open(f'{out}/{k}.json', 'w'), ensure_ascii=False)
            el = pg.query_selector('#map_div')
            (el or pg).screenshot(path=f'{out}/{k}.jpg', type='jpeg', quality=70)
            rec['image'] = f'{k}.jpg'
        except Exception as e:
            rec['error'] = str(e)[:300]
        index['layers'].append(rec); print(k, rec.get('n'), rec.get('error') or '')
    b.close()
index['finished'] = time.strftime('%FT%TZ', time.gmtime())
json.dump(index, open(f'{out}/index.json', 'w'), ensure_ascii=False, indent=1)

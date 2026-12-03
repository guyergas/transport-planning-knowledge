"""Tiltan layer coverage probe for an area: for each named map layer, only that layer is shown, the map is fitted to the
area (ITM bbox) and a map-only screenshot is saved, so a session can see which Tiltan layers hold data in the area.
Input: tiltan/requests/<name>.json {"xmin","ymin","xmax","ymax","layers_probe":[layer names] or "all"}. Output: out/<name>/*.png + index.json"""
import json, sys, os, time, re
from pyproj import Transformer
from playwright.sync_api import sync_playwright
T0 = time.time(); req = sys.argv[1]; name = os.path.splitext(os.path.basename(req))[0]; R = json.load(open(req))
out = f'out/{name}'; os.makedirs(out, exist_ok=True); idx = []
back = Transformer.from_crs(2039, 4326, always_xy=True)
lo0, la0 = back.transform(R['xmin'], R['ymin']); lo1, la1 = back.transform(R['xmax'], R['ymax'])
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='he-IL', viewport={'width': 1600, 'height': 1000})
    pg.goto('https://tiltan.ayalonhw.co.il/', wait_until='networkidle', timeout=90000)
    pg.fill('#emailTextBox', os.environ['TILTAN_USER'].strip()); pg.fill('#passwordTextBox', os.environ['TILTAN_PASS'].strip())
    pg.click('#submitButton'); time.sleep(5); pg.wait_for_load_state('domcontentloaded', timeout=60000)
    pg.wait_for_function("typeof leafletUtil!=='undefined' && typeof toolkit!=='undefined'", timeout=120000); time.sleep(15)
    names = R['layers_probe']
    if names == 'all':  # every leaf of the layer tree (showname), with its path for the report
        tree = pg.evaluate("""()=>{ const t=$('#tree_container').jstree(true); return t.get_json('#',{flat:true}).map(n=>{ const m=t.get_node(n.id);
            return {name:(m.a_attr&&m.a_attr.showname)||m.text, leaf:!m.children.length, path:t.get_path(m,' / ')}; }) }""")
        json.dump(tree, open(f'{out}/tree.json', 'w'), ensure_ascii=False)
        names = [n['name'] for n in tree if n['leaf'] and n['name']]
        names = list(dict.fromkeys(names))
    shown = []
    print('layers:', len(names), flush=True)
    for k, lyr in enumerate(names):
        if time.time() - T0 > R.get('max_minutes', 70) * 60:
            idx.append({'layer': lyr, 'error': 'not reached (time limit)'}); continue
        rec = {'layer': lyr}
        try:
            r = pg.evaluate("""([on,off,bb])=>{ let err=null; try{ if(off.length) toolkit.pgl_map.show_layer(off,"Off"); toolkit.pgl_map.show_layer([on],"On"); }catch(e){err=String(e)}
                leafletUtil.map.fitBounds(bb,{paddingBottomRight:[470,0]}); return err; }""", [lyr, shown, [[la0, lo0], [la1, lo1]]])
            shown = [lyr]; rec['error'] = r
            time.sleep(6); pg.mouse.move(600, 500); pg.mouse.down(); pg.mouse.move(606, 503, steps=4); pg.mouse.up(); time.sleep(10)
            f = f'{k:02d}.png'; pg.screenshot(path=f'{out}/{f}', clip={'x': 80, 'y': 62, 'width': 1040, 'height': 900}); rec['image'] = f
        except Exception as e:
            rec['error'] = str(e)[:300]
        idx.append(rec); print(k, rec, flush=True)
        json.dump(idx, open(f'{out}/index_partial.json', 'w'), ensure_ascii=False)
    b.close()
json.dump({'request': {k: R[k] for k in ('xmin', 'ymin', 'xmax', 'ymax')}, 'layers': idx}, open(f'{out}/index.json', 'w'), ensure_ascii=False)

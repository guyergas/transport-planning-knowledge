"""Exploratory: inside the logged-in Tiltan app, list apps/layers (ClassesObjArr) and ask the counts app
(StationCountsClass.GetStationInfo) for count stations on a click grid over a bbox. Output: tiltan/counts_probe.txt"""
import os, sys, json, time, traceback
from playwright.sync_api import sync_playwright
from pyproj import Transformer
R = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {"xmin": 198586, "ymin": 667059, "xmax": 204592, "ymax": 670624}
out = []
def log(s): out.append(s); print(s)
JS_APPS = """() => { const r=[]; (window.ClassesObjArr||[]).forEach((c,ci)=>(c.AppsObjArr||[]).forEach((a,ai)=>(a.GroupsObjArr||[]).forEach((g,gi)=>{
  r.push({ci,ai,gi,cls:c.name,app:a.name,group:g.name,targetLayer:g.targetLayer,
          counts:(g.targetButtons||[]).map(bs=>(bs||[]).map(b=>b&&b.countstable?b.countstable.filedsArr:null))});})));
  return r; }"""
JS_QUERY = """async ([ci,ai,gi,li,bi,pts]) => {
  CurrentClass=ci; CurrentApp=ai; CurrentGroup=gi; CurrentLayer=li;
  const g=ClassesObjArr[ci].AppsObjArr[ai].GroupsObjArr[gi]; const layer=g.targetLayer[li];
  try { toolkit.pgl_map.show_layer([layer],"On"); } catch(e) {}
  await new Promise(r=>setTimeout(r,4000));
  const res=[];
  for (const p of pts) {
    leafletUtil.map.setView([p[1],p[0]],15,{animate:false}); await new Promise(r=>setTimeout(r,2500));
    const cp=leafletUtil.map.latLngToContainerPoint([p[1],p[0]]);
    const req=caliper.map.getRequest(); req.UI=toolkit.regions.World.app_name; req.click_x=cp.x; req.click_y=cp.y;
    req.layerName=layer; req.filedsArr=g.targetButtons[li][bi].countstable.filedsArr; req.DataStatus="all";
    const r = await new Promise(ok=>{ const t=setTimeout(()=>ok({timeout:1}),40000);
      caliper.map.RunMacro('StationCountsClass.GetStationInfo', req, "MapService.config", "MapControl",
        resp=>{clearTimeout(t); try{ ok(fromJsonString(decodeUtf8(caliper.get_json_string(resp)))); }catch(e){ ok({raw:String(caliper.get_json_string(resp)).slice(0,3000)}); }}, 'transparent'); });
    res.push({p, r});
  }
  return res; }"""
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page(locale='he-IL', viewport={'width': 1600, 'height': 1000})
        pg.goto('https://tiltan.ayalonhw.co.il/', wait_until='networkidle', timeout=90000)
        pg.fill('#emailTextBox', os.environ['TILTAN_USER'].strip()); pg.fill('#passwordTextBox', os.environ['TILTAN_PASS'].strip())
        pg.click('#submitButton'); time.sleep(5); pg.wait_for_load_state('domcontentloaded', timeout=60000); time.sleep(25)
        log('login: ' + ('FAILED' if pg.is_visible('#passwordTextBox') else 'ok'))
        apps = pg.evaluate(JS_APPS)
        for a in apps: log('app: ' + json.dumps({k: a[k] for k in ('ci', 'ai', 'gi', 'cls', 'app', 'group', 'targetLayer')}, ensure_ascii=False))
        hit = [(a, li, bi) for a in apps for li, bs in enumerate(a['counts'] or []) for bi, f in enumerate(bs or []) if f]
        log('count buttons: ' + json.dumps([(a['app'], a['group'], a['targetLayer'][li] if a['targetLayer'] else None, li, bi) for a, li, bi in hit], ensure_ascii=False))
        if hit:
            a, li, bi = hit[0]
            tr = Transformer.from_crs(2039, 4326, always_xy=True); pts = []
            for i in range(7):
                for j in range(5):
                    x = R['xmin'] + (R['xmax'] - R['xmin']) * i / 6; y = R['ymin'] + (R['ymax'] - R['ymin']) * j / 4
                    pts.append(list(tr.transform(x, y)))
            res = pg.evaluate(JS_QUERY, [a['ci'], a['ai'], a['gi'], li, bi, pts[:1]])
            for r in res: log('q: ' + json.dumps(r, ensure_ascii=False)[:1500])
        # visual check: count stations and land-use layers over the area and over Jerusalem (control)
        os.makedirs('tiltan/shots', exist_ok=True)
        tr = Transformer.from_crs(2039, 4326, always_xy=True)
        cx, cy = tr.transform((R['xmin'] + R['xmax']) / 2, (R['ymin'] + R['ymax']) / 2)
        lo0, la0 = tr.transform(R['xmin'], R['ymin']); lo1, la1 = tr.transform(R['xmax'], R['ymax'])
        for lyr in ['תחנות ספירה', 'ייעודי קרקע', 'תשתית רכיבה קיימת', 'מגרשי חניה']:
            for tag, bb in {'area': [[la0, lo0], [la1, lo1]], 'jlm': [[31.74, 35.17], [31.80, 35.25]]}.items():
                try:
                    pg.evaluate("""([l,bb])=>{ try{toolkit.pgl_map.show_layer([l],"On");}catch(e){}; leafletUtil.map.fitBounds(bb); }""", [lyr, bb])
                    time.sleep(15)
                    pg.screenshot(path=f'tiltan/shots/{lyr.replace(" ", "_")}_{tag}.png', clip={'x': 80, 'y': 62, 'width': 1065, 'height': 900})
                    log(f'shot {lyr} {tag} ok')
                except Exception as e: log(f'shot {lyr} {tag}: {str(e)[:200]}')
                try: pg.evaluate("(l)=>{try{toolkit.pgl_map.show_layer([l],'Off');}catch(e){}}", lyr)
                except Exception: pass
        b.close()
except Exception:
    log('ERROR: ' + traceback.format_exc()[-1500:])
open('tiltan/counts_probe.txt', 'w').write('\n'.join(out) + '\n')

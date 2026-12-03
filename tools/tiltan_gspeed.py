"""Tiltan Google link speeds for an area (probe + pull): finds the app group that carries the Google speed layer
(appButtons[*].speedLayerName), records its periods and hours, draws the speed map for each requested hour band with link
labels (RSClass.GoogleLinkSpeedMap, as the app does), fits the area and saves a map-only image, and keeps every app reply
of the draw (to learn whether link values come back as data). Input: tiltan/requests/<name>.json
{"xmin","ymin","xmax","ymax","gspeed": {"bands": {"am": [7, 9], "pm": [16, 18]}}}. Output: out/<name>/gspeed.json + gspeed_<band>.png"""
import json, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
import tiltan_lib as TL
req = sys.argv[1]; name = os.path.splitext(os.path.basename(req))[0]; R = json.load(open(req))
out = f'out/{name}'; os.makedirs(out, exist_ok=True)
USER = [os.environ.get('TILTAN_USER', '').strip(), os.environ.get('TILTAN_USER', '').strip().split('@')[0]]
GEOSEL = """async ([ci, ai, gi]) => {
  CurrentClass = ci; CurrentApp = ai; CurrentGroup = gi;
  const G = ClassesObjArr[ci].AppsObjArr[ai].GroupsObjArr[gi];
  G.geoSet = G.geoSet || {}; for (const k of ['active','recordsFound','scope','bootstrapTableIDs','bootstrapTableScopeIDs','tableValues']) G.geoSet[k] = G.geoSet[k] || [];
  const tl = [].concat(G.targetLayer || []); const res = {targetLayer: tl, infoTable: G.infoTable, layers: []};
  for (let li = 0; li < tl.length; li++) {
    CurrentLayer = li;
    const r = await new Promise(done => { try {
      const request = caliper.map.getRequest(); const size = caliper.map.get_size();
      const W = Math.round(size.width), H = Math.round(size.height);
      request.ImageWidth = W; request.ImageHeight = H;
      request.MapScope = (typeof caliper_map_response["MapScope"] == "string") ? caliper_map_response["MapScope"] : caliper.map.map_scope;
      request.ActiveLayer = tl[li]; request.LassoPoints = [0,0,W,0,W,H,0,H,0,0].join('|');
      request.minPoint = {x: 0, y: 0}; request.maxPoint = {x: W, y: H}; request.centerPoint = {x: Math.round(W/2), y: Math.round(H/2)};
      request.Command = 'select_by_lasso'; request.SelectingAction = 'Add'; request.SelectionMethod = 'Intersecting'; request.SelectionName = null;
      request.CountRecordsFound = 0; request.selScope = null; request.RecordsFound = null; request.OnlyGetValues = true;
      request.UI = toolkit.regions.World.app_name; request.Factor = 1.25; request.offset = 0.0; request.setZoom = false; request.is_crs = leafletUtil.crs;
      try { request.selFields = G.infoTable[li].fields } catch (e) {}
      const t = setTimeout(() => done({error: 'timeout'}), 120000);
      caliper.map.RunMacro('SelectClass.MakeGeoSelect', request, 'MapService.config', 'MapControl', resp => { clearTimeout(t);
        try { const j = fromJsonString(decodeUtf8(caliper.get_json_string(resp)));
          done({RecordsFound: resp.RecordsFound, keys: Object.keys(j || {}), dataFields: j && j.dataFields, recordScopes: j && j.recordScopes, selFields: request.selFields}) }
        catch (e) { done({error: String(e)}) } });
    } catch (e) { done({error: String(e)}) } });
    res.layers.push({layer: tl[li], ...r});
  }
  return res; }"""
res = {'request': {k: R[k] for k in ('xmin', 'ymin', 'xmax', 'ymax')}, 'bands': {}}
replies = []

def on_resp(r):
    if 'MapServer' in r.url or r.url.endswith('.ashx'):
        try:
            b = r.body()
            if not any(u and u.encode() in b for u in USER): replies.append({'url': r.url.split('?')[0], 'body': b.decode('utf-8', 'replace')[:200000]})
        except Exception: pass

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='he-IL', viewport={'width': 1600, 'height': 1000})
    TL.watch(pg); pg.on('response', on_resp)
    pg.goto('https://tiltan.ayalonhw.co.il/', wait_until='networkidle', timeout=90000)
    pg.fill('#emailTextBox', os.environ['TILTAN_USER'].strip()); pg.fill('#passwordTextBox', os.environ['TILTAN_PASS'].strip())
    pg.click('#submitButton'); time.sleep(5); pg.wait_for_load_state('domcontentloaded', timeout=60000)
    pg.wait_for_function("typeof ClassesObjArr!=='undefined' && ClassesObjArr.length>0 && typeof leafletUtil!=='undefined'", timeout=120000); TL.settle(6, 90)
    grp = pg.evaluate("""async () => {
      const m = await (await fetch(relative_url + 'application/main.json?v=' + Date.now())).json();
      const found = [];
      const walk = (o, path) => { if (!o || typeof o !== 'object') return;
        if (o.speedLayerName || o.start === 'GoogleSpeedsStart' || JSON.stringify(o).length < 4000 && /GoogleSpeed/.test(JSON.stringify(o)) && o.periods)
          found.push({path, o});
        for (const k in o) walk(o[k], path + '/' + k); };
      walk(m, '');
      let live = null;
      for (const [ci,c] of (ClassesObjArr||[]).entries()) for (const [ai,a] of ((c||{}).AppsObjArr||[]).entries())
        for (const [gi,g] of ((a||{}).GroupsObjArr||[]).entries()) for (const [bi,bt] of ((g||{}).appButtons||[]).entries())
          if (bt && bt.speedLayerName) live = live || {ci,ai,gi,bi};
      const btns = [];
      for (const [ci,c] of (ClassesObjArr||[]).entries()) for (const [ai,a] of ((c||{}).AppsObjArr||[]).entries())
        for (const [gi,g] of ((a||{}).GroupsObjArr||[]).entries()) {
          btns.push({ci,ai,gi, group: g && (g.name||g.text), start: g && g.start, gkeys: g ? Object.keys(g) : []});
          for (const [bi,bt] of ((g||{}).appButtons||[]).entries()) if (bt) btns.push({ci,ai,gi,bi, name: bt.name||bt.text||bt.title,
            keys: Object.keys(bt), speedLayerName: bt.speedLayerName, periods: bt.periods, hours: bt.hours, start: bt.start}); }
      const mtxt = JSON.stringify(m); const gb = btns.find(b => /גוגל/.test(String(b.speedLayerName || '')));
      const gi = mtxt.search(/oogle/);
      return {btns, main_keys: Object.keys(m), main_len: mtxt.length, main_google: gi >= 0 ? mtxt.slice(Math.max(0, gi-1500), gi+1500) : null, user_level: typeof user_level !== 'undefined' ? user_level : null, live,
              found: found.map(f => ({path: f.path, keys: Object.keys(f.o), level: f.o.level, layer: f.o.speedLayerName, name: f.o.name || f.o.text})),
              layer: gb && gb.speedLayerName, periods: gb && gb.periods, hours: gb && gb.hours,
              ci: gb && gb.ci, ai: gb && gb.ai, gi: gb && gb.gi}; }""")
    res['main'] = grp
    if grp and not grp.get('layer'): grp = None
    res['group'] = grp; print('group', json.dumps(grp, ensure_ascii=False)[:2000], flush=True)
    if grp:
        BB = TL.bbox_ll(R)
        for band, (h0, h1) in (R.get('gspeed', {}).get('bands') or {'am': [7, 9], 'pm': [16, 18]}).items():
            replies.clear()
            try:
                hours = grp['hours'] or []
                ids = [j + 1 for j, h in enumerate(hours) if any(str(x).zfill(2) in str(h)[:2] for x in range(h0, h1))] or list(range(h0 + 1, h1 + 1))
                err = pg.evaluate("""([g, ids]) => { try {
                    if (g.ci != null) { CurrentClass=g.ci; CurrentApp=g.ai; CurrentGroup=g.gi; }
                    displayGoogleLinkSpeed.layerName = g.layer; displayGoogleLinkSpeed.basePeriod = g.periods[0][0];
                    displayGoogleLinkSpeed.period = ids; displayGoogleLinkSpeed.fromPeriod = ids[0]; displayGoogleLinkSpeed.toPeriod = ids[ids.length-1];
                    displayGoogleLinkSpeed.tab_id = 1; displayGoogleLinkSpeed.type_1 = 1; displayGoogleLinkSpeed.label_1 = 1; displayGoogleLinkSpeed.is_change = true;
                    createGoogleLinkSpeedMapCallback(); return null } catch(e) { return String(e) } }""", [grp, ids])
                TL.settle(5, 90)
                pg.evaluate("(bb)=>leafletUtil.map.fitBounds(bb,{paddingBottomRight:[470,0]})", BB); TL.settle(4, 60)
                pg.mouse.move(600, 500); pg.mouse.down(); pg.mouse.move(606, 503, steps=4); pg.mouse.up(); TL.settle(4, 60)
                f = f'gspeed_{band}.png'; pg.screenshot(path=f'{out}/{f}', clip={'x': 80, 'y': 62, 'width': 1040, 'height': 900})
                try: sel = pg.evaluate(GEOSEL, [grp['ci'], grp['ai'], grp['gi']])
                except Exception as e: sel = {'error': str(e)[:300]}
                json.dump(sel, open(f'{out}/select_{band}.json', 'w'), ensure_ascii=False)
                zs = []
                for z in (R.get('gspeed', {}).get('zooms') or []):
                    x, y, hs, nm = z
                    pg.evaluate("(bb)=>leafletUtil.map.fitBounds(bb,{paddingBottomRight:[470,0]})", TL.bbox_ll({'xmin': x - hs, 'ymin': y - hs, 'xmax': x + hs, 'ymax': y + hs})); TL.settle(4, 60)
                    pg.mouse.move(600, 500); pg.mouse.down(); pg.mouse.move(606, 503, steps=4); pg.mouse.up(); TL.settle(4, 60)
                    fz = f'gspeed_{band}_{nm}.png'; pg.screenshot(path=f'{out}/{fz}', clip={'x': 80, 'y': 62, 'width': 1040, 'height': 900}); zs.append(fz)
                res['bands'][band] = {'zooms': zs, 'select': {k: (v if k != 'layers' else [{kk: vv for kk, vv in l.items() if kk not in ('dataFields', 'recordScopes')} for l in v]) for k, v in sel.items() if k != 'infoTable'} if isinstance(sel, dict) else None,'hours': [h0, h1], 'ids': ids, 'error': err, 'image': f, 'period': grp['periods'][0],
                                      'replies': len(replies)}
                json.dump(replies, open(f'{out}/replies_{band}.json', 'w'), ensure_ascii=False)
            except Exception as e:
                try: sel = pg.evaluate(GEOSEL, [grp['ci'], grp['ai'], grp['gi']])
                except Exception as e: sel = {'error': str(e)[:300]}
                json.dump(sel, open(f'{out}/select_{band}.json', 'w'), ensure_ascii=False)
                zs = []
                for z in (R.get('gspeed', {}).get('zooms') or []):
                    x, y, hs, nm = z
                    pg.evaluate("(bb)=>leafletUtil.map.fitBounds(bb,{paddingBottomRight:[470,0]})", TL.bbox_ll({'xmin': x - hs, 'ymin': y - hs, 'xmax': x + hs, 'ymax': y + hs})); TL.settle(4, 60)
                    pg.mouse.move(600, 500); pg.mouse.down(); pg.mouse.move(606, 503, steps=4); pg.mouse.up(); TL.settle(4, 60)
                    fz = f'gspeed_{band}_{nm}.png'; pg.screenshot(path=f'{out}/{fz}', clip={'x': 80, 'y': 62, 'width': 1040, 'height': 900}); zs.append(fz)
                res['bands'][band] = {'zooms': zs, 'select': {k: (v if k != 'layers' else [{kk: vv for kk, vv in l.items() if kk not in ('dataFields', 'recordScopes')} for l in v]) for k, v in sel.items() if k != 'infoTable'} if isinstance(sel, dict) else None,'error': str(e)[:300]}
            print(band, res['bands'][band], flush=True)
    try:
        bus = pg.evaluate("""() => { for (const [ci,c] of ClassesObjArr.entries()) for (const [ai,a] of ((c||{}).AppsObjArr||[]).entries())
          for (const [gi,g] of ((a||{}).GroupsObjArr||[]).entries()) if ((g.appButtons||[]).some(b => b && b.passLayerName)) return [ci,ai,gi]; return null }""")
        if bus:
            sel = pg.evaluate(GEOSEL, bus); json.dump(sel, open(f'{out}/select_bus.json', 'w'), ensure_ascii=False)
            res['bus'] = {'group': bus, 'layers': [{kk: vv for kk, vv in l.items() if kk not in ('dataFields', 'recordScopes')} for l in sel.get('layers', [])]}
    except Exception as e: res['bus'] = {'error': str(e)[:300]}
    b.close()
json.dump(res, open(f'{out}/gspeed.json', 'w'), ensure_ascii=False, indent=1)

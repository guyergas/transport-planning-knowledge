"""Tiltan speeds and bus volumes for an area, as screenshots (the app returns map images, not link values).
Per hour band: Google link speeds (newest period, link labels in km/h per direction; "ref" band 20–22 = reference for the peak ratio, area map only) and, with "busvol": true, bus volumes (buses per link and
hour, labels), each as one map of the whole area plus zoomed maps per point at two scales. Every image has its geographic
bounds (WGS84 of the image corners) so code can lay it over its own base map.
Input: tiltan/requests/<name>.json {"xmin","ymin","xmax","ymax","gspeed": {"bands": {"am": [7, 9], "pm": [16, 18]},
"zooms": [[x, y, half_size_m, name], ...]}} (ITM). Output: out/<name>/gspeed.json + <kind>_<band>[_<name>[_w]].png"""
import json, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
import tiltan_lib as TL
req = sys.argv[1]; name = os.path.splitext(os.path.basename(req))[0]; R = json.load(open(req))
G = R.get('gspeed') or {}
out = f'out/{name}'; os.makedirs(out, exist_ok=True)
CLIP = {'x': 80, 'y': 62, 'width': 1040, 'height': 900}
res = {'request': {k: R[k] for k in ('xmin', 'ymin', 'xmax', 'ymax')}, 'images': [], 'errors': []}

FIND = """() => { const r = {};
  for (const [ci,c] of (ClassesObjArr||[]).entries()) for (const [ai,a] of ((c||{}).AppsObjArr||[]).entries())
    for (const [gi,g] of ((a||{}).GroupsObjArr||[]).entries()) for (const [bi,bt] of ((g||{}).appButtons||[]).entries()) {
      if (!bt) continue;
      if (/גוגל/.test(String(bt.speedLayerName||''))) r.google = {ci,ai,gi,bi, layer: bt.speedLayerName, periods: bt.periods, hours: bt.hours};
      if (bt.prop && bt.prop.streetsLayerName && (bt.periods||[]).length) r.bus = {ci,ai,gi,bi, prop: bt.prop, periods: bt.periods};
    }
  return r; }"""

GOOGLE = """([g, ids]) => { CurrentClass=g.ci; CurrentApp=g.ai; CurrentGroup=g.gi;
  try {   // as the app's own control does: open it, pick the period and the hours in its lists, then draw
    if (displayGoogleLinkSpeed.is_firstTime) GoogleSpeedsStart([]);
    $('#googleSpeed_basePeriod_list').val(g.periods[0][0]).trigger('change'); displayGoogleLinkSpeed.basePeriod = g.periods[0][0];
    const L = $('#googleLinkSpeed_periods_list'); L.val(ids.map(String)).trigger('change'); selectGoogleLinkSpeedPeriod.call(L[0]);
  } catch (e) { window.__gs_ui_err = String(e) }
  displayGoogleLinkSpeed.layerName = g.layer; displayGoogleLinkSpeed.basePeriod = g.periods[0][0];
  displayGoogleLinkSpeed.period = ids; displayGoogleLinkSpeed.fromPeriod = ids[0]; displayGoogleLinkSpeed.toPeriod = ids[ids.length-1];
  displayGoogleLinkSpeed.tab_id = 1; displayGoogleLinkSpeed.type = 1; displayGoogleLinkSpeed.type_1 = 1; displayGoogleLinkSpeed.label_1 = 1; displayGoogleLinkSpeed.is_change = true;
  createGoogleLinkSpeedMapCallback();
  return {ui_err: window.__gs_ui_err || null, state: JSON.parse(JSON.stringify(displayGoogleLinkSpeed))}; }"""

BUS = """([b, hours]) => { CurrentClass=b.ci; CurrentApp=b.ai; CurrentGroup=b.gi;
  try { deleteGoogleLinkSpeedMap() } catch (e) {}
  displayLinkFlow.prop = b.prop; displayLinkFlow.DepRangeFields = b.periods.map(p => p[1][0]); displayLinkFlow.RangeVal = b.periods.map(p => p[1][1]);
  displayLinkFlow.Days = [3]; displayLinkFlow.Hours = hours; displayLinkFlow.Range = []; displayLinkFlow.Analysis = 1; displayLinkFlow.Labels = 1;
  displayLinkFlow.minvol = 0; displayLinkFlow.is_change = true; displayLinkFlow.onlyChangeLinkFlowLable = false;
  createLinkFlowMapCallback(); }"""

CLEAR_BUS = "() => { try { deleteLinkFlowMap() } catch (e) {} }"

BOUNDS = """(c) => { const r = leafletUtil.map.getContainer().getBoundingClientRect();
  const p = (x, y) => leafletUtil.map.containerPointToLatLng([x - r.left, y - r.top]);
  const a = p(c.x, c.y), b = p(c.x + c.width, c.y + c.height); return [[b.lat, a.lng], [a.lat, b.lng]]; }"""


def nudge(pg):
    pg.mouse.move(600, 500); pg.mouse.down(); pg.mouse.move(606, 503, steps=4); pg.mouse.up(); TL.settle(4, 60)


def shot(pg, bb, fname, meta):
    pg.evaluate("(bb)=>leafletUtil.map.fitBounds(bb,{paddingBottomRight:[470,0]})", bb); TL.settle(4, 60); nudge(pg)
    pg.screenshot(path=f'{out}/{fname}', clip=CLIP)
    res['images'].append({'file': fname, 'bounds_latlng': pg.evaluate(BOUNDS, CLIP), **meta})


def shots(pg, kind, band, meta):
    shot(pg, TL.bbox_ll(R), f'{kind}_{band}.png', {'kind': kind, 'band': band, 'where': 'area', **meta})
    for x, y, hs, nm in (G.get('zooms') or []) if band in ('am', 'pm') else []:
        for sfx, h in (('', hs), ('_w', hs * 2)):
            shot(pg, TL.bbox_ll({'xmin': x - h, 'ymin': y - h, 'xmax': x + h, 'ymax': y + h}), f'{kind}_{band}_{nm}{sfx}.png',
                 {'kind': kind, 'band': band, 'where': nm, 'half_size_m': h, **meta})


with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='he-IL', viewport={'width': 1600, 'height': 1000})
    TL.watch(pg)
    pg.goto('https://tiltan.ayalonhw.co.il/', wait_until='networkidle', timeout=90000)
    pg.fill('#emailTextBox', os.environ['TILTAN_USER'].strip()); pg.fill('#passwordTextBox', os.environ['TILTAN_PASS'].strip())
    pg.click('#submitButton'); time.sleep(5); pg.wait_for_load_state('domcontentloaded', timeout=60000)
    pg.wait_for_function("typeof ClassesObjArr!=='undefined' && ClassesObjArr.length>0 && typeof leafletUtil!=='undefined'", timeout=120000); TL.settle(6, 90)
    F = pg.evaluate(FIND); gg, bus = F.get('google'), F.get('bus')
    res['google'] = gg and {'layer': gg['layer'], 'period': gg['periods'][0], 'periods': gg['periods'], 'hours': gg['hours']}
    res['bus'] = bus and {'periods': bus['periods'], 'prop': bus['prop']}
    for band, (h0, h1) in (G.get('bands') or {'am': [7, 9], 'pm': [16, 18], 'ref': [20, 22]}).items():
        hrs = list(range(h0, h1))
        if gg:
            try:
                ids = [j + 1 for j, h in enumerate(gg['hours'] or []) if int(str(h)[:2]) in hrs]
                pg.evaluate(CLEAR_BUS); st = pg.evaluate(GOOGLE, [gg, ids]); TL.settle(5, 90); res.setdefault('state', {})[band] = st
                shots(pg, 'gspeed', band, {'hours': [h0, h1], 'period': gg['periods'][0][1], 'unit': 'km/h'})
            except Exception as e: res['errors'].append(f'gspeed {band}: {str(e)[:300]}')
        if bus and G.get('busvol'):
            try:
                pg.evaluate(BUS, [bus, hrs]); TL.settle(5, 90)
                shots(pg, 'busvol', band, {'hours': [h0, h1], 'unit': 'buses per link (weekday, selected hours)'})
            except Exception as e: res['errors'].append(f'busvol {band}: {str(e)[:300]}')
        print(band, len(res['images']), res['errors'][-2:], flush=True)
    b.close()
json.dump(res, open(f'{out}/gspeed.json', 'w'), ensure_ascii=False, indent=1)

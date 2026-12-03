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
        rec = {'layer': n['name'], 'text': n['text'], 'path': n['path'], 'source': n['source']}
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
    b.close()
json.dump({'request': {k: R[k] for k in ('xmin', 'ymin', 'xmax', 'ymax')}, 'layers': idx}, open(f'{out}/index.json', 'w'), ensure_ascii=False)

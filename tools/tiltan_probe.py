"""Tiltan (tiltan.ayalonhw.co.il) login + app-code dump for mapping reports. Runs behind the Israeli VPN.
Credentials from env TILTAN_USER / TILTAN_PASS. Writes tiltan/probe.txt and tiltan/js/* (application JavaScript only,
no page HTML, no credentials, no personal data)."""
import os, re, time, traceback
from playwright.sync_api import sync_playwright
out = []; os.makedirs('tiltan/js', exist_ok=True)
def log(s): out.append(s); print(s)
def main():
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(locale='he-IL', viewport={'width': 1600, 'height': 1000})
        reqs = []
        pg.on('request', lambda r: reqs.append(r.method + ' ' + r.url.split('?')[0]) if r.resource_type in ('xhr', 'fetch') else None)
        pg.goto('https://tiltan.ayalonhw.co.il/', wait_until='networkidle', timeout=90000)
        pg.fill('#emailTextBox', os.environ['TILTAN_USER'].strip()); pg.fill('#passwordTextBox', os.environ['TILTAN_PASS'].strip())
        pg.click('#submitButton'); time.sleep(5); pg.wait_for_load_state('domcontentloaded', timeout=60000); time.sleep(15)
        log('login: ' + ('FAILED' if pg.is_visible('#passwordTextBox') else 'ok') + ' ' + pg.url.split('?')[0])
        srcs = pg.eval_on_selector_all('script[src]', 'e=>e.map(x=>x.src)')
        for s in srcs:
            if 'tiltan.ayalonhw.co.il' not in s: continue
            name = re.sub(r'[^A-Za-z0-9._-]', '_', s.split('tiltan.ayalonhw.co.il/')[1].split('?')[0])[-80:]
            try:
                body = pg.request.get(s).text(); open(f'tiltan/js/{name}', 'w').write(body); log(f'js: {name} {len(body)}')
            except Exception as e: log(f'js fail {name}: {e}')
        inline = pg.eval_on_selector_all('script:not([src])', 'e=>e.map(x=>x.textContent)')
        js = '\n/*----*/\n'.join(inline)
        js = re.sub(r'[\w.+-]+@[\w-]+\.[\w.]+', '<email>', js)
        open('tiltan/js/_inline.js', 'w').write(js); log(f'inline js: {len(js)}')
        # labels of report-related controls (ids + visible label text near them)
        rows = pg.eval_on_selector_all('input,select,button', """e=>e.filter(x=>x.id).map(x=>{const l=document.querySelector('label[for="'+x.id+'"]');
            return x.tagName+' '+x.id+' | '+(l?l.textContent.trim():'')+' | '+(x.value||'').slice(0,40)+' | '+(x.getAttribute('onclick')||x.getAttribute('onchange')||'').slice(0,120)})""")
        for r in rows: log('ctl: ' + re.sub(r'\s+', ' ', r))
        for u in dict.fromkeys(reqs): log('xhr: ' + u)
        b.close()
try: main()
except Exception: log('ERROR: ' + traceback.format_exc()[-1200:])
open('tiltan/probe.txt', 'w').write('\n'.join(out) + '\n')

"""Tiltan (tiltan.ayalonhw.co.il) login check + structure map. Runs behind the Israeli VPN.
Credentials from env TILTAN_USER / TILTAN_PASS (environment Env secrets). Writes tiltan/probe.txt with no
credentials and no personal data: login result, page titles, menu/link texts and URLs, form field ids, frames."""
import os, re, time
from playwright.sync_api import sync_playwright
out = []
def log(s): out.append(s); print(s)
def main():
  with sync_playwright() as p:
      b = p.chromium.launch(); pg = b.new_page(locale='he-IL', viewport={'width': 1600, 'height': 1000})
      pg.goto('https://tiltan.ayalonhw.co.il/', wait_until='networkidle', timeout=90000)
      pg.fill('#emailTextBox', os.environ['TILTAN_USER'].strip()); pg.fill('#passwordTextBox', os.environ['TILTAN_PASS'].strip())
      pg.click('#submitButton'); time.sleep(5); pg.wait_for_load_state('domcontentloaded', timeout=60000); time.sleep(15)
      still = pg.query_selector('#passwordTextBox') is not None and pg.is_visible('#passwordTextBox')
      log(f'login: {"FAILED (login form still shown)" if still else "ok"}')
      log(f'url: {pg.url.split("?")[0]}  title: {pg.title().strip()}')
      msgs = [t.strip() for t in pg.locator('.errormesg, .error, [id*=rror]').all_inner_texts() if t.strip()]
      if msgs: log('messages: ' + ' | '.join(msgs)[:300])
      for f in pg.frames:
          log(f'frame: {f.url.split("?")[0]}')
      reqs = []
      pg.on('request', lambda r: reqs.append(r.method + ' ' + r.url.split('?')[0]) if r.resource_type in ('xhr', 'fetch') else None)
      for label in ['דוחות', 'שכבות', 'תח"צ', 'תחנות', 'קווים', 'קבצי מקור']:
          try:
              pg.get_by_text(label, exact=True).first.click(timeout=5000); time.sleep(4)
              txt = re.sub(r'\s+', ' ', pg.inner_text('body'))
              log(f'after click {label}: ' + txt[:600])
          except Exception as e:
              log(f'click {label}: {str(e)[:80]}')
      for u in dict.fromkeys(reqs): log('xhr: ' + u)
      seen = set()
      for a in pg.query_selector_all('a, [onclick], button, li'):
          t = re.sub(r'\s+', ' ', ((a.text_content() or ''))).strip()[:60]; h = (a.get_attribute('href') or a.get_attribute('onclick') or '')[:120]
          if t and (t, h) not in seen and 'openProfileMenu' not in h and not re.search(r'@|\d{9,}', t): seen.add((t, h)); log(f'item: {t} -> {h}')
      ids = sorted({e.get_attribute('id') for e in pg.query_selector_all('input, select') if e.get_attribute('id')})
      log('fields: ' + ', '.join(ids)[:800])
      b.close()
try:
    main()
except Exception as e:
    import traceback; log('ERROR: ' + traceback.format_exc()[-1500:])
os.makedirs('tiltan', exist_ok=True); open('tiltan/probe.txt', 'w').write('\n'.join(out) + '\n')

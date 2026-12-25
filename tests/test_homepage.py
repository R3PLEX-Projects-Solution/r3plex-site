"""Homepage smoke test. Run with Python Playwright and its Chromium browser installed:
    python tests/test_homepage.py
Checks: no console errors or failed requests, no horizontal overflow, every
in-page anchor resolves, mobile menu opens and closes on Escape, content is
visible without JavaScript."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
failures = []
def check(name, ok, detail=''):
    print(('PASS' if ok else 'FAIL') + ': ' + name + (f' {detail}' if detail else ''), flush=True)
    if not ok: failures.append(name)

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (390, 834, 1440):
        page = browser.new_page(viewport={'width': width, 'height': 900}, is_mobile=width < 500, has_touch=width < 500)
        errors, failed = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('requestfailed', lambda r: failed.append(r.url))
        page.goto(url, wait_until='networkidle')
        check(f'{width} no console errors', not errors, errors[:3])
        check(f'{width} no failed requests', not failed, failed[:3])
        check(f'{width} no horizontal overflow', page.evaluate('document.documentElement.scrollWidth') <= width)
        missing = page.evaluate("()=>{const ids=new Set([...document.querySelectorAll('[id]')].map(e=>e.id));return [...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href')).filter(h=>h.length>1&&!ids.has(h.slice(1)))}")
        check(f'{width} in-page anchors resolve', not missing, missing)
        if width == 390:
            btn = page.locator('.menu-toggle')
            btn.click(); page.wait_for_timeout(300)
            check('390 menu opens', btn.get_attribute('aria-expanded') == 'true')
            edges = page.evaluate("()=>{const x=document.querySelector('.eco-brand').getBoundingClientRect().left;return [...document.querySelectorAll('.nav-list a')].map(e=>e.getBoundingClientRect()).filter(r=>Math.abs(r.left-x)>1||Math.abs(innerWidth-r.right-x)>1).length}")
            check('390 menu items line up with the logo and page margins', edges == 0, edges)
            page.keyboard.press('Escape'); page.wait_for_timeout(300)
            check('390 menu closes on Escape', btn.get_attribute('aria-expanded') == 'false')
        if width == 1440 and page.locator('[data-plan-demo]').count():
            demo = page.locator('[data-plan-demo]')
            if demo.locator('[data-act=scale]').count():
                check('demo blocks quantities until scale is confirmed', 'not confirmed' in demo.locator('[data-out=qty]').inner_text().lower())
                demo.locator('[data-act=scale]').click()
            demo.locator('.room[data-id="of"]').click()
            demo.locator('[data-act=approve]').click()
            check('demo approves a room', '1 of 6' in demo.locator('[data-out=progress]').inner_text())
        if width == 1440 and page.locator('.demo .rm').count():
            page.locator('.demo .rm').nth(2).click()
            check('R3QBOT card demo recalculates', page.locator('#ro-q').inner_text() == '14.08 m²')
        if width == 1440 and page.locator('[data-twin]').count():
            page.locator('[data-mode-btn=wellness]').first.click()
            check('Homiejee card switches mode', page.locator('[data-twin]').first.get_attribute('data-mode') == 'wellness')
        if width == 1440:
            check('positioning statement present', 'R3QBOT transforms construction drawings into a connected, reviewable and auditable quantity knowledge base.' in page.inner_text('body'))
        page.close()
    page = browser.new_page(viewport={'width': 320, 'height': 700}, is_mobile=True, has_touch=True)
    response = page.goto(url + 'privacy.html', wait_until='networkidle')
    check('privacy notice loads', response.ok and page.locator('#bm').count() == 1)
    check('320 privacy notice no horizontal overflow', page.evaluate('document.documentElement.scrollWidth') <= 320)
    dead = page.evaluate("async()=>{const out=[];for(const a of document.querySelectorAll('a[href]')){const u=new URL(a.href);if(u.origin!==location.origin)continue;const r=await fetch(u.pathname);if(!r.ok){out.push(a.href);continue}if(u.hash&&!new DOMParser().parseFromString(await r.text(),'text/html').getElementById(u.hash.slice(1)))out.push(a.href)}return out}")
    check('privacy notice internal links resolve', not dead, dead)
    page.goto(url, wait_until='networkidle')
    lines = page.evaluate("()=>[...document.querySelectorAll('.spec th,.spec td')].filter(e=>getComputedStyle(e).borderTopWidth!=='0px').length")
    check('320 principles table has no stray lines', lines == 0, lines)
    check('contact section mentions QS services', 'QS services' in page.locator('#partner').inner_text())
    page.close()
    ctx = browser.new_context(java_script_enabled=False)
    page = ctx.new_page(); page.goto(url)
    hidden = page.evaluate("()=>[...document.querySelectorAll('h1,h2,h3,p')].filter(e=>getComputedStyle(e).opacity==='0').length")
    check('content visible without JavaScript', hidden == 0, hidden)
print('Failures:', failures)
raise SystemExit(1 if failures else 0)

"""Keep one test browser open so checks take seconds. Start in the background:  python tools/drzi.py <port>
   then:  python tools/drzi.py <port> <novo|staro> <file.js> [shot.png]     and:  python tools/drzi.py stop"""
import asyncio, sys, json, os
from playwright.async_api import async_playwright
CDP = 9333
async def serve(port):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', f'--remote-debugging-port={CDP}'])
        c = await b.new_context(viewport={'width': 1280, 'height': 720})
        for n, q in [x for x in (('novo', ''), ('staro', '&stari')) if not os.environ.get('SAMO') or os.environ['SAMO'] == x[0]]:  # SAMO=novo opens just one
            pg = await c.new_page(); pg.on('pageerror', lambda e: print('PAGEERROR', str(e)[:300], flush=True)); await pg.goto(f'http://localhost:{port}/index.html?dev{q}#{n}'); await pg.evaluate("Promise.race([devReady(),new Promise(r=>setTimeout(r,90000))])"); print('spremno', n, flush=True)
        await b.wait_for_event('disconnected', timeout=0) if hasattr(b, 'wait_for_event') else await asyncio.sleep(3600)
async def ask(name, f, shot):
    async with async_playwright() as p:
        b = await p.chromium.connect_over_cdp(f'http://127.0.0.1:{CDP}')
        pg = next(g for g in b.contexts[0].pages if g.url.endswith('#' + name)); await pg.bring_to_front()
        print(name, json.dumps(await pg.evaluate('async()=>{' + open(f, encoding='utf-8').read() + '}'))[:3000])
        if shot: await pg.screenshot(path=shot)
async def stop():
    async with async_playwright() as p:
        b = await p.chromium.connect_over_cdp(f'http://127.0.0.1:{CDP}'); s = await b.new_browser_cdp_session(); await s.send('Browser.close')
a = sys.argv[1:]
asyncio.run(stop() if a[0] == 'stop' else serve(a[0]) if len(a) == 1 else ask(a[1], a[2], a[3] if len(a) > 3 else None))

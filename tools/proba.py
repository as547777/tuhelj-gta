"""Run a JS file inside the loaded game and print the result: python tools/proba.py <port> <file.js> [out dir] [?query]"""
import asyncio, sys, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']); pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        pg.on('console', lambda m: print('JS', m.type, m.text[:900], flush=True) if m.type == 'error' or 'THREE' in m.text else None); pg.on('pageerror', lambda e: print('PAGEERROR', str(e)[:600], flush=True))
        await pg.goto(f'http://localhost:{sys.argv[1]}/index.html?dev' + (sys.argv[4] if len(sys.argv) > 4 else '')); await pg.evaluate("Promise.race([devReady(),new Promise(r=>setTimeout(r,60000))])")
        r = await pg.evaluate('async()=>{' + open(sys.argv[2], encoding='utf-8').read() + '}'); print(json.dumps(r, indent=0)[:3500])
        if len(sys.argv) > 3 and sys.argv[3]: await pg.screenshot(path=sys.argv[3])
        await b.close()
asyncio.run(main())

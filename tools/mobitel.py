"""Phone check: touch page at iPhone size, start the game, report errors, memory and texture count. python tools/mobitel.py <port> <png>"""
import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--enable-precise-memory-info'])
        c = await b.new_context(viewport={'width': 844, 'height': 390}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = await c.new_page()
        pg.on('console', lambda m: print('JS', m.type, m.text[:300], flush=True) if m.type == 'error' else None); pg.on('pageerror', lambda e: print('PAGEERROR', str(e)[:400], flush=True))
        await pg.goto(f'http://localhost:{sys.argv[1]}/index.html?dev'); await pg.evaluate("Promise.race([devReady(),new Promise(r=>setTimeout(r,50000))])")
        print(await pg.evaluate("""async()=>{ devStart(); document.getElementById('start').style.display='none'; teleport(-345,-32,-300,-2); await new Promise(r=>setTimeout(r,6000)); const i=GAME.renderer.info; return {touch:GAME.touch,q:GAME.q,nature:NAT.ok,textures:i.memory.textures,heapMB:Math.round(performance.memory.usedJSHeapSize/1e6),frameMs:Math.round(GAME.perf.ema),grass:VEG.grass.geometry.instanceCount}; }"""))
        await pg.screenshot(path=sys.argv[2]); await b.close()
asyncio.run(main())

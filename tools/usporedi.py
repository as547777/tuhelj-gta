"""Before/after pictures and frame times on the real graphics chip.
  python tools/usporedi.py <port> <out dir> <name> [?query]   (serve test/ first: launch config "tuhelj-test")"""
import asyncio, sys, os, time
from playwright.async_api import async_playwright
port, out, name = sys.argv[1:4]; q = sys.argv[4] if len(sys.argv) > 4 else ''; ONLY = os.environ.get('MJESTA', '').split()  # e.g. MJESTA='kuca livada'
os.makedirs(out, exist_ok=True)
SH = {  # name: camera x, height, z, look x, look height, look z (heights above ground)
 'kuca': "[PHOTO.lamp[0]-7,1.7,PHOTO.lamp[1]+4,-300,8,-2]",
 'livada': "[-400,1.7,-60,-300,10,-2]",
 'crkva': "[-345,1.7,-32,-300,9,-2]",
 'trg': "[-262,1.7,-28,-240,4,-62]",
 'suma': "[-330,1.7,60,-280,14,190]",
 'lampa': "[PHOTO.lamp[0]+5,1.7,PHOTO.lamp[1]+5,PHOTO.lamp[0]-6,1.6,PHOTO.lamp[1]-10]",
 'zrak': "[-470,55,-190,-280,0,-10]"}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--disable-gpu-vsync', '--disable-frame-rate-limit'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        pg.on('console', lambda m: print('JS', m.type, m.text[:400], flush=True) if m.type in ('error', 'warning') and 'favicon' not in m.text else None)
        pg.on('pageerror', lambda e: print('PAGEERROR', str(e)[:600], flush=True))
        t = time.time(); await pg.goto(f'http://localhost:{port}/index.html?dev{q}')
        await pg.evaluate("Promise.race([devReady(),new Promise(r=>setTimeout(r,70000))])")
        print(name, 'loaded', round(time.time() - t, 1), 's', await pg.evaluate("GAME.renderer.getContext().getParameter(37446)+' q='+GAME.q+' nature='+(typeof NAT!=='undefined'&&NAT.ok)+' trees='+TREES.n"), flush=True)
        await pg.evaluate("()=>{ const s=document.getElementById('start'); if(s) s.style.display='none'; document.querySelectorAll('body>*').forEach(e=>{ if(e.id!=='view') e.style.visibility='hidden'; }); GAME.started=true; GAME.paused=false; PLAYER.enabled=false; }")
        for k, v in SH.items():
            if ONLY and k not in ONLY: continue
            r = await pg.evaluate("""async(v)=>{ const c=eval(v); teleport(c[0],c[2],c[3],c[5]); CAMG(...c); const w=()=>new Promise(r=>requestAnimationFrame(r)); GAME.renderer.shadowMap.needsUpdate=true; for(let i=0;i<14;i++) await w();
              const gl=GAME.renderer.getContext(), px=new Uint8Array(4); gl.finish(); const t=performance.now(); let n=0; while(performance.now()-t<900){ await w(); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px); n++; } const ms=(performance.now()-t)/n; const i=GAME.renderer.info.render; return ms.toFixed(1)+' ms'; }""", v)
            await pg.screenshot(path=os.path.join(out, f'{k}_{name}.jpg'), quality=88, type='jpeg'); print(' ', k, r, flush=True)
        await b.close()
asyncio.run(main())

"""Kuće u data.json po službenom katastru (DGU, k.o. Tuhelj 313734) i zračnoj snimci DGU 2022/23.
   python -X utf8 tools/katastar.py <kat.json> <stari data.json> <ceste.json> <novi data.json>
   kat.json: {b:[{u:namjena,P:[[x,z],..]}], ko:[[x,z],..]} već u koordinatama igre. Unutar k.o. nagađane kuće nestaju,
   ostaju stvarne iz OSM-a i posebne zgrade; izvan k.o. (istok: Terme, Lipnica...) sve ostaje kako je bilo."""
import json, math, sys, collections
kat, old, cst, out = sys.argv[1:5]
K = json.load(open(kat, encoding='utf-8')); D = json.load(open(old, encoding='utf-8')); R = json.load(open(cst, encoding='utf-8'))['roads']; M = D['meta']
area = lambda P: abs(sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(len(P))))/2
cen = lambda P: (sum(p[0] for p in P)/len(P), sum(p[1] for p in P)/len(P))
def inside(x, z, P):
    c = False
    for i in range(len(P)):
        a, b = P[i-1], P[i]
        if (a[1] > z) != (b[1] > z) and x < (b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]: c = not c
    return c
def rects(P):
    """tlocrt -> glavni pravokutnik + najviše jedno krilo, [x,z,kut,duljina,širina]"""
    best = max(range(len(P)), key=lambda i: math.dist(P[i-1], P[i])); a, b = P[best-1], P[best]; t = math.atan2(b[1]-a[1], b[0]-a[0]); c, s = math.cos(t), math.sin(t)
    Q = [(p[0]*c+p[1]*s, -p[0]*s+p[1]*c) for p in P]; x0 = min(q[0] for q in Q); x1 = max(q[0] for q in Q); y0 = min(q[1] for q in Q); y1 = max(q[1] for q in Q); st = .5
    nx = max(1, round((x1-x0)/st)); ny = max(1, round((y1-y0)/st)); G = [[inside(x0+(i+.5)*(x1-x0)/nx, y0+(j+.5)*(y1-y0)/ny, Q) for i in range(nx)] for j in range(ny)]; A = area(P); res = []
    if A/((x1-x0)*(y1-y0)) > .86: res = [(0, 0, nx, ny)]
    else:
        for k in range(2):
            h = [0]*nx; bst = (0,)
            for j in range(ny):
                for i in range(nx): h[i] = h[i]+1 if G[j][i] else 0
                for i in range(nx):
                    m = 1e9
                    for e in range(i, nx):
                        m = min(m, h[e])
                        if not m: break
                        if m*(e-i+1) > bst[0]: bst = (m*(e-i+1), i, j-m+1, e+1, j+1)
            if not bst[0]: break
            _, i0, j0, i1, j1 = bst; w, d = (i1-i0)*(x1-x0)/nx, (j1-j0)*(y1-y0)/ny
            if k and (min(w, d) < 2.4 or w*d < 12): break
            res.append((i0, j0, i1, j1))
            for j in range(j0, j1):
                for i in range(i0, i1): G[j][i] = False
    o = []
    for i0, j0, i1, j1 in res:
        u = x0+(i0+i1)/2*(x1-x0)/nx; v = y0+(j0+j1)/2*(y1-y0)/ny; L = (i1-i0)*(x1-x0)/nx; W = (j1-j0)*(y1-y0)/ny; an = t
        if W > L: L, W = W, L; an += math.pi/2
        o.append([u*c-v*s, u*s+v*c, an, L, W])
    return o
RD = [(r['t'], r['w'], r['P']) for r in R]
def road(x, z, use=lambda t: True):
    b = (1e9, 0, 0, 0)
    for t, w, P in RD:
        if not use(t): continue
        for i in range(len(P)-1):
            a, e = P[i], P[i+1]; dx, dz = e[0]-a[0], e[1]-a[1]; q = max(0, min(1, ((x-a[0])*dx+(z-a[1])*dz)/((dx*dx+dz*dz) or 1e-9))); px, pz = a[0]+dx*q, a[1]+dz*q; d = math.hypot(x-px, z-pz)
            if d < b[0]: b = (d, px, pz, w)
    return b
def corners(r, g=0):
    c, s = math.cos(r[2]), math.sin(r[2]); return [(r[0]+c*u*(r[3]/2+g)-s*v*(r[4]/2+g), r[1]+s*u*(r[3]/2+g)+c*v*(r[4]/2+g)) for u, v in ((1, 1), (1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (0, 0))]
moved = []
def clear(rs, tag=''):
    """karta cesta je metar-dva netočna: kuća koja bi stršala na asfalt pomakne se koliko treba"""
    s = [0, 0]
    for _ in range(14):
        w = (0, 0, 0)
        for r in rs:
            for x, z in corners(r):
                d, px, pz, rw = road(x, z); n = rw/2+1.0-d
                if n > w[0]: cx, cz = r[0]-px, r[1]-pz; l = math.hypot(cx, cz) or 1; w = (n, cx/l, cz/l)
        if w[0] <= .02: break
        m = min(w[0], 1.0)+.05; s[0] += w[1]*m; s[1] += w[2]*m
        for r in rs: r[0] += w[1]*m; r[1] += w[2]*m
    d = math.hypot(*s)
    if d > .3: moved.append((round(d, 1), tag or [round(v) for v in rs[0][:2]]))
    return d
def finish(b):
    r = b['r'][0]; d, px, pz, w = road(r[0], r[1], lambda t: t not in ('track', 'path', 'footway')); c, s = math.cos(r[2]), math.sin(r[2]); ux, uz = px-r[0], pz-r[1]
    if 'f' not in b: b['f'] = max(range(4), key=lambda i: (lambda n: (c*n[0]-s*n[1])*ux+(s*n[0]+c*n[1])*uz)(((1, 0), (-1, 0), (0, 1), (0, -1))[i]))
    if d < 60: b['dw'] = [round(px, 1), round(pz, 1)]
    else: b.pop('dw', None)
    b['r'] = [[round(v, 1) if i != 2 else round(v, 4) for i, v in enumerate(q[:5])]+[15] for q in b['r']]; return b
# --- katastarske zgrade koje se ne crtaju kao obična kuća: posebne su zgrade ili ih na snimci više nema
SKIP = {165, 283, 144, 179, 622, 839, 431, 314, 819, 801, 395, 412, 749, 576, 75, 473, 479, 519,
        163, 523, 166, 222, 588}   # 163 na snimci 2024. nema; ostale četiri crtaju se kao kuće s pravim pročeljem (PLACE)
FIX = {42: [-308.2, 53.5, .21, 15.5, 11.5]}   # tlocrt po snimci (katastar star)
TYPE = {582: 'barn'}
EXTRA = [  # na snimci postoje, u katastru ih (još) nema
 ('house', -421.7, -156.7, .1, 10.5, 9), ('shed', -482.5, -141.9, .5, 6, 5.5), ('shed', -382.6, -147.3, 0, 9, 5), ('house', -222.2, -167, .1, 11, 10), ('barn', -195.3, -149.7, .03, 12, 9),
 ('shed', -206.8, -160.7, .05, 6, 5), ('house', -287.8, -280.3, .1, 13, 11), ('house', -29.9, -46.3, 1.5, 12, 8), ('shed', -93.8, 38.6, .5, 5, 5), # DGU ortofoto 2024: hala iza vatrogasnog doma, kuća i gospodarska zgrada kod groblja, krilo kuće istočno od brtije
 ('garage', -116.5, -71.7, 1.62, 20, 10), ('house', 72, .6, .1, 12, 10), ('barn', 38.6, -8.9, .1, 13, 7), ('garage', -190.2, -45.3, .03, 8, 5.5), ('barn', -396.1, 62.3, 1.57, 17, 8), ('shed', -387.9, 67.3, 1.57, 7, 5)]
# --- posebne zgrade na pravim mjestima (snimka + katastar)
PLACE = {'Trgovina PZ': [-270.6, -46.4, .38, 16, 14], 'Strahinj': [-167.4, 14.5, .08, 15, 13], 'Župni dvor': [-351.8, 60.6, math.pi/2, 31, 10], 'Slavi': [-455, -136, .26, 12, 10],
         'whiteGarage': [-260.4, -73.4, .28, 12, 11], 'salmon': [-183.5, -50.5, 1.6, 19.5, 8], 'yellow': [-375.5, 25, -.32, 16, 10]}
ko = K['ko']; new = []; stat = collections.Counter(); B = []
for i, b in enumerate(K['b']):
    x, z = cen(b['P'])
    if i in SKIP or not (M['XMIN']+12 < x < M['XMAX']-12 and M['ZMIN']+12 < z < M['ZMAX']-12) or b['u'] in ('TERASA', 'PODZEMNA ZGRADA (OPĆE)') or area(b['P']) < 7: continue
    B.append((i, b['u'], [FIX[i][:]] if i in FIX else rects(b['P'])))
keep = []
for b in D['bld']:
    r = b['r'][0]; ink = inside(r[0], r[1], ko)
    if math.hypot(r[0]+203.9, r[1]+76.5) < 3: b['k'] = 'apt'; b['n'] = 'Studio apartman Kod Ruže'   # 31_photo.js ga smjesti u dvorište brtije
    if not ink or b.get('n') or b['k'] not in ('house', 'shed', 'garage', 'barn') or b.get('st'):
        for k, v in PLACE.items():
            if k in b.get('n', '') or k == b.get('st'): b['r'] = [v+[15]]; b['moved'] = 1; b.pop('f', None) if k == b.get('st') else 0; clear(b['r'], k) if k == b.get('st') else 0; finish(b)
        keep.append(b); stat['ostaje'] += 1; continue
    if b.get('o') and all(math.hypot(w[0]-r[0], w[1]-r[1]) > 15 for _, _, q in B for w in q) and all(math.hypot(e[1]-r[0], e[2]-r[1]) > 15 for e in EXTRA): b['r'] = [q[:5] for q in b['r']]; clear(b['r']); keep.append(finish(b)); stat['osm'] += 1; print('osm', b['k'], b['r'][0][:2]); continue
    stat['maknuto'] += 1
sz = {i: q[0][3]*q[0][4] for i, _, q in B}
for i, u, q in B:
    r = q[0]; a = sz[i]; big = any(j != i and sz[j] > a*1.25 and sz[j] > 55 and math.hypot(p[0][0]-r[0], p[0][1]-r[1]) < 26 for j, _, p in B)
    k = TYPE.get(i) or ('shed' if u in ('SPREMIŠTE', 'NADSTREŠNICA', 'DRVARNICA') or a < 24 else 'garage' if u == 'GARAŽA' else 'house' if u in ('KUĆA', 'STAMBENA ZGRADA', 'KUĆA ZA ODMOR') and a > 28 else 'barn' if u == 'GOSPODARSKA ZGRADA' else ('garage' if a < 42 else 'barn' if a < 130 else 'house') if big else 'house' if a > 38 else 'shed')
    if k in ('garage', 'shed') and a > 55: k = 'barn'
    clear(q); h = (i*2654435761) % 1000/1000
    b = {'k': k, 'r': [r], 'lv': (2 if a > 95 or (a > 62 and h < .6) else 1) if k == 'house' else 1}
    if k == 'house' and b['lv'] == 1: b['att'] = 1
    new.append(finish(b)); stat[k] += 1
    if len(q) > 1:
        w = q[1]; aw = w[3]*w[4]; b2 = {'k': 'house' if k == 'house' and aw > 45 else 'shed' if aw < 24 else 'garage' if k in ('house', 'garage') and aw < 50 else 'barn' if k == 'barn' else 'house' if aw > 45 else 'garage', 'r': [w], 'lv': b['lv'] if aw > 45 else 1}; new.append(finish(b2)); stat['krilo'] += 1
for k, x, z, an, L, W in EXTRA: q = [[x, z, an, L, W]]; clear(q, k); new.append(finish({'k': k, 'r': q, 'lv': 2 if L*W > 95 else 1})); stat['snimka'] += 1
for q in new:  # preklapanja: manja nestaje u većoj samo ako joj je središte unutra
    for p in new:
        if p is q or p.get('x') or q.get('x'): continue
        a, b = p['r'][0], q['r'][0]
        if a[3]*a[4] >= b[3]*b[4] and inside(b[0], b[1], [corners(a, -1)[i] for i in (0, 2, 4, 6)]): q['x'] = 1
stat['preklop'] = sum(1 for q in new if q.get('x')); D['bld'] = keep+[q for q in new if not q.get('x')]
json.dump(D, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(dict(stat), 'ukupno', len(D['bld'])); moved.sort(key=lambda m: -m[0]); print('pomaknuto s ceste', len(moved), moved[:14])

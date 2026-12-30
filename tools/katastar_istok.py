"""Kuće izvan k.o. Tuhelj (istok, jug): katastar DGU k.o. Črešnjevec 313629 (c) i Sveti Križ 313653 (k), stvarni tlocrti iz OSM-a i krovovi sa zračne snimke DGU 2024 (s).
   python -X utf8 tools/katastar_istok.py <kat_c.json> <kat_k.json> <kat_tuhelj.json> <krovovi.json> <ocjena.json> <data.json> <novi data.json> [oznake.json]
   Nagađane kuće izvan k.o. Tuhelj nestaju. Katastarska zgrada ostaje samo ako se na snimci vidi krov (ocjena >= MIN). KEEP/DROP/ADD: pregledano okom."""
import sys, os, json, math, collections
kc, kk, kt, kr, oc, old, out = sys.argv[1:8]; tag = sys.argv[8] if len(sys.argv) > 8 else None
D0 = json.load(open(old, encoding='utf-8')); tmp = out+'.ceste'; json.dump({'roads': [{'t': r['t'], 'w': r['w'], 'P': [r['p'][i:i+2] for i in range(0, len(r['p']), 2)]} for r in D0['roads']]}, open(tmp, 'w'))
argv = sys.argv; sys.argv = ['', kt, old, tmp, out]; src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'katastar.py'), encoding='utf-8').read().split('# --- katastarske zgrade')[0]; exec(src); os.remove(tmp)
MIN = .5
# pregledano okom na snimci DGU 2024: točka u zgradi koja ostaje / koje nema / zgrade kojih u katastru nema [vrsta, x, z, kut, duljina, širina]
KEEP = [
    [1520.5, 923.2], [1543.5, 952.0], [1602.5, 980.2], [1621.8, 1003.0], [1647.2, 954.5], [1342.2, 1060.0], [1398.8, 1088.2], [1506.2, 1084.5],
    [1485.5, 1109.0], [1337.5, 346.0], [1381.2, 401.8], [1365.8, 447.5], [1350.5, 518.5], [1336.2, 431.0], [1668.8, 424.0], [1647.0, 466.0],
    [1600.0, 473.5], [1654.2, 556.8], [142.8, 1065.5], [1288.2, 974.0], [1260.0, 978.5], [1285.8, 985.8], [671.0, -824.8], [667.2, -793.5],
    [1237.0, 393.0], [1249.0, 393.8], [1259.8, 393.0], [1271.8, 392.0], [1294.0, 392.0], [1335.0, 430.0], [1167.0, 221.2], [1203.2, 408.8],
    [441.5, 345.5], [217.5, 449.2], [194.2, 473.8], [1846.0, 568.0], [1864.2, 664.5], [-131.5, -881.2], [-85.8, -873.8], [-117.5, -675.8],
    [-157.8, -799.2], [493.2, -309.2], [430.8, -203.5], [421.2, -191.2], [438.0, -211.0], [-46.8, 1075.8], [521.8, -996.0], [516.8, -1013.2],
    [555.5, -1107.8], [206.8, 210.5], [516.2, 1026.0], [536.0, 1076.0], [536.5, -689.8], [657.2, -625.0], [490.2, -594.0], [500.2, -587.0],
    [445.5, 712.0], [668.3, 379.9], [579.9, 361.9], [1389.2, 17.2], [1402.4, 6.5], [233.8, -1060.1], [-1699.9, 1085.9], [-1704.4, 1111.0],
    [908.5, -932.9], [1567.9, -202.8],
]
DROP = [
    [1605.0, 467.2], [1670.0, 482.2], [327.2, 962.5], [79.2, 889.2], [1261.2, 973.0], [989.8, 1029.0], [995.0, 1054.0], [385.2, -850.2],
    [1172.5, 250.0], [1267.5, 405.8], [1231.8, 404.2], [271.8, 411.8], [-122.0, -752.0], [556.5, -244.8], [551.5, -267.8], [1638.2, -458.5],
    [1651.5, -463.0], [1675.2, -425.8], [222.0, 167.0], [370.5, 241.8], [1723.2, -909.2], [784.8, -756.5], [39.0, 567.0], [1350.1, -205.8],
    [1388.2, -429.9],
]
ADD = [
    ["house", 1543.0, 931.2, 0.4, 12.0, 10.0], ["barn", 1334.2, 931.2, 0.1, 14.0, 9.0], ["house", 1553.0, 973.2, 0.35, 12.0, 9.0], ["barn", 1640.5, 959.0, 1.65, 12.0, 7.0],
    ["shed", 1475.5, 1088.2, 0.4, 5.0, 4.0], ["shed", 1598.0, 999.5, 0.4, 5.0, 4.0], ["barn", 1406.8, 342.2, 0.1, 8.0, 8.0], ["house", 1395.0, 463.5, 0.1, 12.0, 9.0],
    ["barn", 1628.8, 447.5, 0.1, 11.0, 6.0], ["house", 1616.2, 471.0, 0.05, 14.0, 12.0], ["house", 1668.8, 489.0, 0.05, 12.0, 11.0], ["barn", 1630.0, 542.2, 0.7, 10.0, 9.0],
    ["shed", 1620.0, 557.2, -0.9, 10.0, 4.0], ["shed", 1645.8, 486.0, 0.3, 8.0, 6.0], ["shed", 1665.0, 434.2, 0.7, 6.0, 6.0], ["house", 116.0, 917.0, -0.6, 10.0, 9.0],
    ["shed", 136.8, 912.5, 0.4, 6.0, 6.0], ["house", 323.0, 958.0, 0.75, 12.0, 10.0], ["house", 405.5, 860.0, 0.1, 14.0, 10.0], ["shed", 276.8, 1031.2, -0.7, 7.0, 6.0],
    ["shed", 294.2, 978.0, -0.7, 6.0, 5.0], ["shed", 228.0, 1077.0, 0.6, 6.0, 6.0], ["shed", 818.5, 724.8, 0.1, 7.0, 6.0], ["barn", 725.5, 814.2, 0.35, 10.0, 8.0],
    ["shed", 876.8, 671.8, 0.3, 9.0, 7.0], ["barn", 960.5, 682.2, 0.4, 10.0, 7.0], ["barn", 1254.5, 921.5, 1.62, 20.0, 10.0], ["barn", 1270.0, 976.5, 1.57, 13.0, 9.0],
    ["house", 1153.8, 971.5, -0.95, 13.0, 8.0], ["shed", 1178.8, 867.0, 0.2, 6.0, 4.0], ["shed", 996.2, 1069.5, 0.5, 5.0, 5.0], ["house", 381.0, -879.0, 1.5, 9.0, 7.0],
    ["house", 384.0, -855.5, 0.1, 12.0, 9.0], ["barn", 362.8, -927.2, 0.0, 8.0, 7.0], ["house", 523.0, -880.5, 0.1, 11.0, 8.0], ["house", 535.0, -844.8, 1.5, 15.0, 11.0],
    ["barn", 572.2, -899.0, 0.0, 8.0, 6.0], ["house", 574.2, -778.5, 0.0, 9.0, 8.0], ["shed", 619.8, -908.5, 1.2, 6.0, 4.0], ["barn", 650.2, -937.2, 1.0, 11.0, 8.0],
    ["barn", 652.2, -844.8, 0.5, 8.0, 7.0], ["house", 1332.0, 204.5, 0.1, 8.0, 7.0], ["shed", 1349.5, 205.5, 0.5, 7.0, 6.0], ["shed", 1320.0, 236.8, 0.1, 7.0, 6.0],
    ["shed", 1280.8, 262.5, 0.6, 7.0, 7.0], ["shed", 1330.2, 340.0, 0.6, 6.0, 6.0], ["shed", 1287.5, 281.2, 1.3, 7.0, 4.0], ["house", 363.5, 261.8, 1.1, 12.0, 9.0],
    ["barn", 377.5, 256.0, -0.6, 13.0, 7.0], ["house", 414.2, 311.0, 0.2, 16.0, 7.0], ["barn", 294.8, 343.0, 1.5, 11.0, 7.0], ["shed", 316.8, 324.2, 0.8, 7.0, 6.0],
    ["house", 355.5, 349.2, -0.6, 12.0, 10.0], ["house", 234.8, 393.0, 0.9, 15.0, 12.0], ["house", 196.8, 405.5, -0.6, 16.0, 10.0], ["barn", 220.0, 405.5, 0.95, 14.0, 8.0],
    ["house", 286.8, 389.2, 1.1, 11.0, 7.0], ["barn", 268.0, 398.5, -0.4, 9.0, 7.0], ["house", 271.8, 414.2, -1.2, 13.0, 9.0], ["shed", 512.5, 403.5, 0.0, 6.0, 6.0],
    ["shed", 505.5, 418.0, 0.0, 6.0, 5.0], ["shed", 282.5, 348.0, 0.8, 5.0, 5.0], ["barn", 1952.5, 661.2, 0.2, 11.0, 9.0], ["shed", 1838.0, 575.5, 0.1, 4.0, 4.0],
    ["shed", 1815.5, 633.0, 0.4, 5.0, 5.0], ["shed", 1908.0, 642.5, 0.6, 7.0, 6.0], ["shed", 1918.0, 724.2, 0.8, 5.0, 5.0], ["barn", -167.0, -815.5, 1.55, 19.0, 9.0],
    ["house", -150.2, -780.5, 0.0, 13.0, 14.0], ["house", -143.8, -760.0, 1.4, 15.0, 8.0], ["barn", -152.2, -751.2, 1.4, 14.0, 6.0], ["house", -117.0, -751.5, -0.2, 14.0, 12.0],
    ["shed", -78.2, -810.0, 0.0, 6.0, 6.0], ["shed", -142.8, -726.2, 0.2, 5.0, 5.0], ["barn", 499.5, -284.0, -0.3, 38.0, 10.0], ["house", 555.0, -269.2, -0.25, 15.0, 15.0],
    ["house", 465.8, -236.0, 0.6, 15.0, 12.0], ["barn", 454.0, -206.5, 0.6, 12.0, 11.0], ["shed", 521.2, -292.8, 1.3, 6.0, 5.0], ["barn", 546.2, -292.2, 1.3, 10.0, 7.0],
    ["shed", 487.5, -307.0, 1.3, 6.0, 5.0], ["shed", 514.5, -299.8, 0.3, 5.0, 5.0], ["shed", 540.8, -364.0, -0.1, 6.0, 5.0], ["house", 615.8, -381.0, 0.4, 10.0, 8.0],
    ["house", 1660.8, -474.8, 0.5, 16.0, 14.0], ["barn", 1689.0, -324.8, 0.6, 8.0, 7.0], ["shed", 1705.8, -319.0, 0.6, 6.0, 5.0], ["house", -236.5, 926.8, 0.1, 8.0, 8.0],
    ["shed", -204.8, 961.0, 0.1, 6.0, 5.0], ["house", -238.5, 1064.8, 1.2, 12.0, 9.0], ["house", -254.2, 1084.8, 1.5, 11.0, 8.0], ["house", -254.8, 1097.2, 0.05, 14.0, 11.0],
    ["shed", -131.0, 1042.2, 0.6, 7.0, 5.0], ["house", 613.5, -974.0, 1.5, 20.0, 10.0], ["barn", 650.5, -941.5, 0.0, 9.0, 9.0], ["shed", 661.2, -1066.0, 0.5, 6.0, 6.0],
    ["shed", 777.2, -936.5, 0.0, 5.0, 5.0], ["shed", 614.2, -1001.5, 0.0, 5.0, 4.0], ["shed", 619.8, -1037.0, 1.3, 6.0, 6.0], ["shed", 619.2, -909.5, 1.4, 6.0, 4.0],
    ["barn", 229.2, 170.0, 0.9, 22.0, 9.0], ["barn", 222.5, 138.0, -0.9, 14.0, 9.0], ["house", 161.2, 230.8, -0.1, 12.0, 10.0], ["house", 363.0, 157.5, 0.6, 9.0, 8.0],
    ["shed", 385.5, 226.8, 0.5, 8.0, 7.0], ["shed", 358.5, 241.2, 0.4, 6.0, 5.0], ["house", 372.5, 238.8, -0.5, 13.0, 11.0], ["shed", 218.0, 126.5, 0.0, 4.0, 4.0],
    ["shed", 540.0, 1027.2, -0.6, 6.0, 5.0], ["shed", 571.0, 1061.5, 0.0, 5.0, 5.0], ["house", 486.8, 1094.8, 0.0, 10.0, 8.0], ["shed", 497.5, 1095.2, 0.0, 9.0, 5.0],
    ["shed", 668.8, 942.2, 0.3, 5.0, 5.0], ["barn", 1721.5, -983.8, 1.5, 8.0, 6.0], ["house", 1708.8, -920.5, 0.0, 12.0, 10.0], ["house", 1724.5, -913.0, 1.2, 15.0, 10.0],
    ["shed", 1714.5, -899.2, 0.2, 6.0, 6.0], ["shed", 1525.0, -1080.5, -0.7, 8.0, 5.0], ["house", 506.5, -653.2, 1.5, 12.0, 7.0], ["barn", 520.8, -654.5, 0.1, 7.0, 6.0],
    ["house", 705.8, -689.5, 1.4, 14.0, 12.0], ["barn", 765.8, -654.0, -0.3, 11.0, 9.0], ["shed", 520.8, -608.2, -0.7, 8.0, 5.0], ["shed", 514.0, -599.0, 0.6, 5.0, 5.0],
    ["barn", 786.5, -753.2, 1.4, 18.0, 10.0], ["barn", 733.2, -775.8, 1.7, 10.0, 8.0], ["barn", -4.0, 555.2, 0.2, 7.0, 6.0], ["shed", -2.2, 566.5, 0.1, 9.0, 4.0],
    ["house", 39.5, 566.5, 0.2, 12.0, 11.0], ["shed", 37.8, 615.2, 1.55, 12.0, 5.0], ["house", 453.5, 673.5, 1.5, 9.0, 7.0], ["shed", 447.2, 695.2, 0.0, 5.0, 5.0],
    ["shed", 497.2, 693.5, 0.0, 5.0, 5.0], ["barn", 444.0, 738.2, 0.0, 8.0, 7.0], ["barn", 422.0, 777.8, 0.2, 8.0, 7.0], ["barn", 409.0, 849.0, 1.5, 9.0, 8.0],
    ["shed", 418.5, 742.8, 0.2, 6.0, 5.0], ["shed", 354.0, 617.8, 0.2, 5.0, 5.0], ["house", 1749, -235, 0.4, 10, 9], ["barn", 1653.6, -140, 0.3, 10, 8],
    ["shed", 1657.6, -171, 0.3, 8, 6], ["house", 604.3, 356.7, 0, 10, 9], ["barn", 659, 372, 0.4, 10, 8], ["shed", 683.6, 383.3, 0.5, 8, 6],
    ["house", 597.3, 441.4, 1.4, 11, 8], ["shed", 606.5, 368, 0, 5, 5], ["shed", 830.8, 464.4, 0.4, 5, 5], ["shed", 1312.7, 105.9, 1.3, 7, 5],
    ["shed", 1478.6, -70.6, 0.3, 5, 4], ["shed", 217, -1064.7, 1.4, 9, 4], ["shed", 1831.8, 346, 0.3, 6, 5], ["house", -1804, 977.9, 1.5, 10, 8],
    ["barn", -1774.8, 1017.7, 0.2, 8, 7], ["shed", 218.7, -4.3, 1.2, 9, 5], ["house", 1356, -205.2, 1.6, 12, 11], ["house", 1364.5, -187.5, 0.2, 12, 11],
    ["barn", 1346.7, -143, 0, 8, 7], ["house", 1422.8, -767, 1.2, 10, 6], ["barn", 1433.8, -765.6, 0.5, 7, 6], ["house", -248.7, 726, 1.5, 11, 7],
    ["barn", 1390.7, -440, 0, 9, 8], ["shed", 1387, -475.8, 1.4, 6, 4], ["barn", 1661.6, -513, 1.2, 8, 6], ["shed", 1689, -500.5, 0.4, 5, 5],
]
poly = lambda r, g=0: [corners(r, g)[i] for i in (0, 2, 4, 6)]
score = json.load(open(oc)); ko = K['ko']; keep = []; L = []; st = collections.Counter()
def common(p, q):
    """površina preklapanja, uzorkovano na 0,7 m"""
    x0, x1 = max(min(a[0] for a in p), min(a[0] for a in q)), min(max(a[0] for a in p), max(a[0] for a in q)); z0, z1 = max(min(a[1] for a in p), min(a[1] for a in q)), min(max(a[1] for a in p), max(a[1] for a in q))
    if x0 >= x1 or z0 >= z1: return 0
    nx, nz = int((x1-x0)/.7)+1, int((z1-z0)/.7)+1; dx, dz = (x1-x0)/nx, (z1-z0)/nz
    return sum(inside(x0+(i+.5)*dx, z0+(j+.5)*dz, p) and inside(x0+(i+.5)*dx, z0+(j+.5)*dz, q) for i in range(nx) for j in range(nz))*dx*dz
def hits(p, share=.2): return any(common(p, q['g']) > share*min(area(p), area(q['g'])) for q in L)
at = lambda P, l: any(inside(q[0], q[1], P) for q in l)
inmap = lambda x, z: M['XMIN']+12 < x < M['XMAX']-12 and M['ZMIN']+12 < z < M['ZMAX']-12
for i, b in enumerate(D['bld']):
    r = b['r'][0]
    if inside(r[0], r[1], ko): keep.append(b); continue
    if b.get('o') and not at(poly(r, .3), DROP): L.append({'id': 'o%d' % i, 'g': poly(r), 'r': [r[:5]], 'u': '', 'b': b}); st['osm'] += 1
    else: st['maknuto'] += 1
for i, (k, x, z, a, l, w) in enumerate(ADD):
    if hits(poly([x, z, a, l, w]), .25): st['rucno preskoceno'] += 1; print('preskoceno', k, x, z); continue
    L.append({'id': 'a%d' % i, 'g': poly([x, z, a, l, w]), 'r': [[x, z, a, l, w]], 'u': '', 'k': k}); st['rucno'] += 1
for n, f in (('c', kc), ('k', kk)):
    for i, b in enumerate(json.load(open(f, encoding='utf-8'))['b']):
        x, z = cen(b['P']); id = n+str(i)
        if not inmap(x, z) or inside(x, z, ko) or b['u'] in ('TERASA', 'PODZEMNA ZGRADA (OPĆE)', 'BAZEN') or area(b['P']) < 9 or at(b['P'], DROP): continue
        if score.get(id, 0) < MIN and not at(b['P'], KEEP): st['nema na snimci'] += 1; continue
        p = b['P']
        if hits(p): st['dvostruko'] += 1; continue
        L.append({'id': id, 'g': p, 'r': rects(b['P']), 'u': b['u']}); st['katastar'] += 1
for i, (k, x, z, a, l, w, f) in enumerate(json.load(open(kr))):
    id = 's%d' % i
    p = poly([x, z, a, l, w])
    if (k == 'grey' and not at(p, KEEP)) or at(p, DROP) or not inmap(x, z): continue
    if hits(p, .12): continue
    L.append({'id': id, 'g': p, 'r': [[x, z, a, l, w]], 'u': ''}); st['snimka'] += 1
if tag: json.dump([[q['id'], [r[:5] for r in q['r']]] for q in L], open(tag, 'w'))
new = []; big = [(q['r'][0], q['r'][0][3]*q['r'][0][4]) for q in L]
for j, q in enumerate(L):
    if q.get('b'): q['b']['r'] = [r[:5] for r in q['b']['r']]; clear(q['b']['r']); new.append(finish(q['b'])); continue
    R0 = q['r']; r = R0[0]; a = r[3]*r[4]; u = q['u']; near = any(i != j and ar > a*1.25 and ar > 55 and math.hypot(p[0]-r[0], p[1]-r[1]) < 26 for i, (p, ar) in enumerate(big))
    k = q.get('k') or ('shed' if u in ('SPREMIŠTE', 'NADSTREŠNICA', 'DRVARNICA', 'TRAFOSTANICA', 'SPREMNIK') or a < 24 else 'garage' if u == 'GARAŽA' else 'house' if u in ('KUĆA', 'STAMBENA ZGRADA', 'KUĆA ZA ODMOR', 'VINOGRADARSKA KUĆA') and a > 28 else 'barn' if u == 'GOSPODARSKA ZGRADA' else ('garage' if a < 42 else 'barn' if a < 130 else 'house') if near else 'house' if a > 38 else 'shed')
    if k in ('garage', 'shed') and a > 55: k = 'barn'
    clear(R0); h = (j*2654435761) % 1000/1000; b = {'k': k, 'r': [r], 'lv': (2 if a > 95 or (a > 62 and h < .6) else 1) if k == 'house' else 1}
    if k == 'house' and b['lv'] == 1: b['att'] = 1
    new.append(finish(b)); st[k] += 1
    if len(R0) > 1:
        w = R0[1]; aw = w[3]*w[4]; new.append(finish({'k': 'house' if k == 'house' and aw > 45 else 'shed' if aw < 24 else 'garage' if k in ('house', 'garage') and aw < 50 else 'barn' if k == 'barn' else 'house' if aw > 45 else 'garage', 'r': [w], 'lv': b['lv'] if aw > 45 else 1})); st['krilo'] += 1
D['bld'] = keep+new; json.dump(D, open(out+'.tmp', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); json.load(open(out+'.tmp', encoding='utf-8')); os.replace(out+'.tmp', out)
print(dict(st), 'zadrzano u k.o. Tuhelj', len(keep), 'ukupno', len(D['bld'])); moved.sort(key=lambda m: -m[0]); print('pomaknuto s ceste', len(moved), moved[:14])

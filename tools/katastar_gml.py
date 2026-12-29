# katastar (ko-313734.zip, HTRS96/TM, EPSG:3765) -> koordinate igre:  python -I -X utf8 tools/katastar_gml.py <zip> data.json <kat.json>
import zipfile,sys,re,json,math,collections
zp,data,out=sys.argv[1:4]
M=json.load(open(data,encoding='utf-8'))['meta']
a=6378137.0; f=1/298.257222101; e2=f*(2-f); ep=e2/(1-e2); k0=.9999; L0=math.radians(16.5)
def inv(E,N):
    x=(E-500000)/k0; m=N/k0; mu=m/(a*(1-e2/4-3*e2**2/64-5*e2**3/256)); e1=(1-math.sqrt(1-e2))/(1+math.sqrt(1-e2))
    p=mu+(3*e1/2-27*e1**3/32)*math.sin(2*mu)+(21*e1**2/16-55*e1**4/32)*math.sin(4*mu)+(151*e1**3/96)*math.sin(6*mu)
    s,c,t=math.sin(p),math.cos(p),math.tan(p); C=ep*c*c; T=t*t; n=a/math.sqrt(1-e2*s*s); R=a*(1-e2)/(1-e2*s*s)**1.5; D=x/n
    la=p-(n*t/R)*(D*D/2-(5+3*T+10*C-4*C*C-9*ep)*D**4/24+(61+90*T+298*C+45*T*T-252*ep-3*C*C)*D**6/720)
    lo=L0+(D-(1+2*T+C)*D**3/6+(5-2*C+28*T-3*C*C+8*ep+24*T*T)*D**5/120)/c
    return math.degrees(la),math.degrees(lo)
def g(E,N):
    la,lo=inv(E,N); return [round((lo-M['lon0'])*M['mlon'],2),round(-(la-M['lat0'])*M['mlat'],2)]
z=zipfile.ZipFile(zp)
def feats(fn,tag,use):
    t=z.read(fn).decode('utf-8'); r=[]
    for m in re.finditer(r'<oss:%s fid=.*?</oss:%s>'%(tag,tag),t,re.S):
        s=m.group(0); u=re.search(use,s); u=u.group(1) if u else ''
        for o in re.findall(r'<gml:outerBoundaryIs>.*?<gml:coordinates[^>]*>([^<]*)<',s,re.S):
            P=[g(*map(float,q.split(','))) for q in o.split()]
            if P[0]==P[-1]: P.pop()
            r.append({'u':u,'P':P})
    return r
b=feats('nacini_uporabe_zgrada.gml','ZGRADE',r'<oss:NACIN_UPORABE_ZGRADE>([^<]*)')
l=feats('nacini_uporabe_zemljista.gml','NACINI_UPORABE',r'<oss:NACINA_UPORABE_ZEMLJISTA>([^<]*)')
ins=lambda q:M['XMIN']<q['P'][0][0]<M['XMAX'] and M['ZMIN']<q['P'][0][1]<M['ZMAX']
print(len(b),sum(map(ins,b)),collections.Counter(q['u'] for q in b if ins(q)).most_common()); print(len(l),collections.Counter(q['u'] for q in l).most_common(20))
print(collections.Counter(len(q['P']) for q in b).most_common(12))
X=[p[0] for q in b for p in q['P']]; Z=[p[1] for q in b for p in q['P']]; print(min(X),max(X),min(Z),max(Z))
t=z.read('katastarske_opcine.gml').decode(); K=[g(*map(float,q.split(','))) for c in re.findall(r'<gml:coordinates[^>]*>([^<]*)<',t) for q in c.split()]
json.dump({'b':b,'l':l,'ko':K},open(out,'w',encoding='utf-8'),ensure_ascii=False)

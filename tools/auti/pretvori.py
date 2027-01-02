# blender -b -P pretvori.py -- <Sketchfab folder> <car> <out folder>: one quantised glb with body/glass/wheel in a near, a middle (body, wheel) and a far version
import bpy,sys,os,re,math,json,struct,numpy as np
from mathutils import Matrix,Vector
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from auti_cfg import *
src,car,out=sys.argv[sys.argv.index('--')+1:]; C=CARS[car]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{src}/{car}/scene.gltf')
swi={k:(SWX+(i%8+.5)*SWC,SWY+(i//8+.5)*SWC) for i,k in enumerate(SW)}
V={'body':[],'int':[],'glass':[],'wheel':[]}; R=Matrix.Rotation(math.radians(C['yaw']),4,'Z'); sw=None
for o in list(bpy.data.objects):
    if o.type!='MESH': continue
    par=o.parent.name if o.parent else ''; nm=o.name; me=o.data; me.calc_loop_triangles(); M=R@o.matrix_world
    co=np.array([M@v.co for v in me.vertices]) if len(me.vertices) else None
    if co is None: continue
    if re.search(r'steering ?wheel|driving_wheel',nm+par,re.I) and sw is None: sw=((co.min(0)+co.max(0))/2)
    uv=me.uv_layers[0].data if me.uv_layers else None
    for t in me.loop_triangles:
        m=me.materials[t.material_index].name if me.materials else ''
        if m in SKIP: continue
        wh=(m in C['wm']) if 'wm' in C else bool(re.search(C['wn'],nm) or re.search(C['wn'],par))
        k='wheel' if wh else 'glass' if m in GLASS else 'int' if m in INTER else 'body'
        if (car,m) in TEX:
            _,x,y,w,h,_,_=TEX[(car,m)]; U=[uv[l].uv for l in t.loops]; fu=math.floor(sum(u[0] for u in U)/3); fv=math.floor(sum(u[1] for u in U)/3)
            U=[((x+min(max(u[0]-fu,.001),.999)*w)/N,(y+(1-min(max(u[1]-fv,.001),.999))*h)/N) for u in U]
        else:
            p=swi[FLAT.get((car,m),'crno')]; U=[(p[0]/N,p[1]/N)]*3
        V[k].append(([co[i] for i in t.vertices],U))
bb=np.array([p for k in('body','glass') for T,_ in V[k] for p in T]); q=lambda a,i:np.percentile(bb[:,i],a)
s=C['len']/(q(100,0)-q(0,0)); W=np.array([p for T,_ in V['wheel'] for p in T]); cx=(q(100,0)+q(0,0))/2; cy=(q(99.5,1)+q(.5,1))/2; z0=W[:,2].min()
off=np.array([cx,cy,z0]); f=lambda p:(np.asarray(p)-off)*s
for k in V: V[k]=[([f(p) for p in T],U) for T,U in V[k]]
# dark window glass in front of the lamps goes, the lamps themselves are drawn
h=C['len']/2; mid=lambda T:np.mean(T,0); V['glass']=[(T,U) for T,U in V['glass'] if not ((lambda c:(c[0]>h-.8 and c[2]<.98) or (c[0]<-h+.7 and c[2]<1.08 and abs(c[1])>.42))(mid(T)))]
W=(W-off)*s; wq={}
for n,(sx,sy) in {'fl':(1,1),'fr':(1,-1),'rl':(-1,1),'rr':(-1,-1)}.items():
    P=W[(W[:,0]*sx>0)&(W[:,1]*sy>0)]; wq[n]=((P.min(0)+P.max(0))/2,P.max(0)-P.min(0))
r=wq['rl'][1][2]/2; c=wq['rl'][0]
V['wheel']=[([p-c for p in T],U) for T,U in V['wheel'] if np.mean([p[0] for p in T])<0 and np.mean([p[1] for p in T])>0]
print('KOTAC',car,'r',round(r,3),{k:[round(float(x),2) for x in v[0]] for k,v in wq.items()},'volan',sw is not None and [round(float(x),2) for x in f(sw)])
def mk(name,T,target,ang=38):
    if not T: return None
    me=bpy.data.meshes.new(name); P=[tuple(p) for t,_ in T for p in t]; me.from_pydata(P,[],[(i,i+1,i+2) for i in range(0,len(P),3)]); L=me.uv_layers.new(name='u'); L.data.foreach_set('uv',np.array([x for _,U in T for u in U for x in u],np.float32))
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0012); bpy.ops.object.mode_set(mode='OBJECT')
    n=len(me.polygons)
    if n>target: d=o.modifiers.new('d','DECIMATE'); d.ratio=target/n; bpy.ops.object.modifier_apply(modifier='d')
    for p in me.polygons: p.use_smooth=True
    me.use_auto_smooth=True; me.auto_smooth_angle=math.radians(ang); me.calc_normals_split(); me.calc_loop_triangles(); o.select_set(False)
    Pn=[];Nn=[];Un=[]; ul=me.uv_layers[0].data
    for t in me.loop_triangles:
        for l in t.loops:
            v=me.vertices[me.loops[l].vertex_index].co; nn=me.loops[l].normal; u=ul[l].uv; Pn.append((v.x,v.z,-v.y)); Nn.append((nn.x,nn.z,-nn.y)); Un.append((u[0],u[1]))
    return np.array(Pn,np.float32),np.array(Nn,np.float32),np.array(Un,np.float32)
G={'body_hi':mk('b',V['body'],C.get('hi',15000)),'int_hi':mk('i',V['int'],2600),'glass_hi':mk('g',V['glass'],1100),'wheel_hi':mk('w',V['wheel'],1500,30),
   'body_mid':mk('b3',V['body'],7600,42),'int_mid':mk('i3',V['int'],700,50),'wheel_mid':mk('w3',V['wheel'],640,34),
   'body_lo':mk('b2',V['body'],3400,50),'int_lo':mk('i2',V['int'],350,60),'glass_lo':mk('g2',V['glass'],260,60),'wheel_lo':mk('w2',V['wheel'],240,45)}
# rays from outside for plates and the roof (game frame: x forward, y up, z right)
def join(a,b):
    if a is None: return b
    return a if b is None else tuple(np.concatenate([x,y]) for x,y in zip(a,b))
B=G['body_hi'][0].reshape(-1,3,3)
def ray(o,d):
    o=np.array(o,float); d=np.array(d,float); e1=B[:,1]-B[:,0]; e2=B[:,2]-B[:,0]; h=np.cross(d,e2); a=(e1*h).sum(1); a[abs(a)<1e-9]=1e-9; ss=o-B[:,0]; u=(ss*h).sum(1)/a; qv=np.cross(ss,e1); v=(qv@d)/a; t=(e2*qv).sum(1)/a; ok=(u>=0)&(v>=0)&(u+v<=1)&(t>0); return float(t[ok].min()) if ok.any() else None
prof={}
for sd in(1,-1): prof['f' if sd>0 else 'b']=[(round(y,2),(lambda t:t and round(sd*(6-t),3))(ray((sd*6,y,0.0),(-sd,0,0)))) for y in np.arange(.2,1.1,.05)]
top=ray((-.2,6,0.0),(0,-1,0)); print('PROFIL',car,prof,'krov',top and round(6-top,3))
info=dict(r=float(r),front=float(wq['fr'][0][0]),rear=float(wq['rr'][0][0]),tz=float((abs(wq['fr'][0][1])+abs(wq['rr'][0][1]))/2),h=6-top if top else 1.45,len=C['len'],prof=prof,sw=None if sw is None else [float(f(sw)[0]),float(f(sw)[2]),float(-f(sw)[1])])
J={'asset':{'version':'2.0','extras':info},'extensionsUsed':['KHR_mesh_quantization'],'extensionsRequired':['KHR_mesh_quantization'],'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'accessors':[],'bufferViews':[],'buffers':[{}]}; buf=b''
def bv(b,st=None,tg=34962):
    global buf; buf+=b'\0'*(-len(buf)%4); d={'buffer':0,'byteOffset':len(buf),'byteLength':len(b),'target':tg}
    if st: d['byteStride']=st
    J['bufferViews'].append(d); buf+=b; return len(J['bufferViews'])-1
for k,g in {'body_hi':join(G['body_hi'],G['int_hi']),'glass_hi':G['glass_hi'],'wheel_hi':G['wheel_hi'],'body_mid':join(G['body_mid'],G['int_mid']),'wheel_mid':G['wheel_mid'],'body_lo':join(G['body_lo'],G['int_lo']),'glass_lo':G['glass_lo'],'wheel_lo':G['wheel_lo']}.items():
    P,Nr,U=g; lo=P.min(0); hi=P.max(0); ce=(lo+hi)/2; sc=float((hi-lo).max()/2); p16=np.round((P-ce)/sc*32767).astype('<i2'); n8=np.round(Nr*127).astype('i1'); u16=np.round(np.clip(U,0,1)*65535).astype('<u2')
    row=np.concatenate([p16.view('u1').reshape(-1,6),n8.view('u1').reshape(-1,3),u16.view('u1').reshape(-1,4)],1); un,ix=np.unique(row,axis=0,return_inverse=True); ix=ix.reshape(-1); n=len(un)
    tri=ix.reshape(-1,3); tri=tri[(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2])]; pad=np.zeros((n,1),'u1')
    vp=bv(np.concatenate([un[:,:6],pad,pad],1).tobytes(),8); vn=bv(np.concatenate([un[:,6:9],pad],1).tobytes(),4); vu=bv(un[:,9:13].copy().tobytes(),4); vi=bv(tri.astype('<u2' if n<65536 else '<u4').tobytes(),None,34963)
    pp=un[:,:6].copy().view('<i2').reshape(-1,3); a=len(J['accessors'])
    J['accessors']+=[{'bufferView':vp,'componentType':5122,'normalized':True,'count':n,'type':'VEC3','min':[int(x) for x in pp.min(0)],'max':[int(x) for x in pp.max(0)]},{'bufferView':vn,'componentType':5120,'normalized':True,'count':n,'type':'VEC3'},{'bufferView':vu,'componentType':5123,'normalized':True,'count':n,'type':'VEC2'},{'bufferView':vi,'componentType':5123 if n<65536 else 5125,'count':int(tri.size),'type':'SCALAR'}]
    J['meshes'].append({'name':k,'primitives':[{'attributes':{'POSITION':a,'NORMAL':a+1,'TEXCOORD_0':a+2},'indices':a+3}]}); J['nodes'].append({'name':k,'mesh':len(J['meshes'])-1,'translation':[float(x) for x in ce],'scale':[sc]*3}); J['scenes'][0]['nodes'].append(len(J['nodes'])-1); print('  ',car,k,len(tri),'trokuta',n,'tocaka')
buf+=b'\0'*(-len(buf)%4); J['buffers'][0]['byteLength']=len(buf); js=json.dumps(J,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
open(f"{out}/{C['key']}.glb",'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x004E4942)+buf)

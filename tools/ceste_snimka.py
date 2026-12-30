# Moves the OSM road centrelines onto the asphalt seen on the DGU aerial photo (mosaic made beforehand).
# usage: python tools/ceste_snimka.py mosaic.png X0 X1 Z0 Z1 out.json [x0,x1,z0,z1]
# the optional box is already done by an earlier run: nodes inside stay exactly where they are
import json,sys,numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
from scipy.sparse import lil_matrix
from scipy.sparse.linalg import lsqr
Image.MAX_IMAGE_PIXELS=None
f,X0,X1,Z0,Z1,out=sys.argv[1],*map(float,sys.argv[2:6]),sys.argv[6]
BOX=list(map(float,sys.argv[7].split(','))) if len(sys.argv)>7 else None
im=np.asarray(Image.open(f)).astype(float); H,W,_=im.shape; RES=(X1-X0)/W
mx,mn=im.max(2),im.min(2); r,g,b=im[...,0],im[...,1],im[...,2]
road=np.clip((im.mean(2)-95)/55,0,1)*np.exp(-np.clip(g-r-2,0,None)/9)*np.exp(-np.clip(r-b-22,0,None)/18)
road=gaussian_filter(road,1.2)
D=json.load(open('data.json',encoding='utf-8'))
OFF=np.arange(-9,9.01,0.3); nodes={}; roads=[]
key=lambda x,z:(round(x,1),round(z,1))
def nid(x,z):
    k=key(x,z)
    if k not in nodes: nodes[k]=len(nodes)
    return nodes[k]
rows=[]; smooth=[]; seg=[]
for ri,rd in enumerate(D['roads']):
    P=np.array(rd['p'] if BOX else rd.get('p0',rd['p'])).reshape(-1,2); ids=[nid(*p) for p in P]; roads.append(ids)
    if rd['t'] in('path','track'):
        for i in range(len(P)-1): smooth.append((ids[i],ids[i+1],np.hypot(*(P[i+1]-P[i]))))
        continue
    S=[];N=[];I=[];U=[]
    for i in range(len(P)-1):
        d=P[i+1]-P[i]; L=np.hypot(*d); smooth.append((ids[i],ids[i+1],L))
        if L<.3: continue
        k=max(1,int(L/3)); t=d/L
        for j in range(k): u=(j+.5)/k; S.append(P[i]+d*u); N.append((-t[1],t[0])); I.append(i); U.append(u)
    if len(S)<2: continue
    S=np.array(S);N=np.array(N); hw=rd['w']/2
    lat=np.arange(-14,14.01,0.3); q=S[:,None,:]+N[:,None,:]*lat[None,:,None]
    c=(q[...,0]-X0)/RES; e=(q[...,1]-Z0)/RES; ins=((c>2)&(c<W-3)&(e>2)&(e<H-3)).all(1)
    pr=map_coordinates(road,[e,c],order=1,mode='nearest')
    pr=np.array([pr[max(0,a-2):a+3].mean(0) for a in range(len(pr))])
    sc=np.zeros((len(S),len(OFF)))
    for oi,o in enumerate(OFF):
        a=np.abs(lat-o); inn=a<=hw; fl=(a>hw+.5)&(a<=hw+2.6); sc[:,oi]=pr[:,inn].mean(1)-0.75*pr[:,fl].mean(1)
    sc-=0.012*np.abs(OFF)[None,:]; sc[~ins]=0
    n=len(S); C=np.zeros_like(sc); B=np.zeros(sc.shape,int); C[0]=sc[0]; dd=np.abs(OFF[:,None]-OFF[None,:])
    for a in range(1,n):
        m=C[a-1][None,:]-0.35*dd; B[a]=m.argmax(1); C[a]=sc[a]+m.max(1)
    j=int(C[-1].argmax()); best=np.zeros(n,int)
    for a in range(n-1,-1,-1): best[a]=j; j=B[a][j]
    for a in range(n):
        s=sc[a,best[a]]; w=float(np.clip((s-.12)/.35,0,1))*ins[a]
        if w>0: rows.append((ids[I[a]],ids[I[a]+1],U[a],N[a],OFF[best[a]],w,ri))
n=len(nodes); PN=np.array(list(nodes)); fix=((PN[:,0]>BOX[0])&(PN[:,0]<BOX[1])&(PN[:,1]>BOX[2])&(PN[:,1]<BOX[3])) if BOX else np.zeros(n,bool); m=len(rows)+2*len(smooth)+2*n; A=lil_matrix((m,2*n)); y=np.zeros(m); k=0
def solve(rw):
    A=lil_matrix((m,2*n)); y=np.zeros(m); k=0
    for (a,b_,u,N_,o,w,_),q in zip(rows,rw):
        w=w*q
        for ax in(0,1): A[k,2*a+ax]+=w*(1-u)*N_[ax]; A[k,2*b_+ax]+=w*u*N_[ax]
        y[k]=w*o; k+=1
    for a,b_,L in smooth:
        s=1.6/np.sqrt(max(L,2)/6)
        for ax in(0,1): A[k,2*a+ax]=s; A[k,2*b_+ax]=-s; k+=1
    for a in range(2*n): A[k,a]=200 if fix[a//2] else .12; k+=1
    return lsqr(A.tocsr(),y,iter_lim=3000)[0].reshape(-1,2)
rw=np.ones(len(rows))
for it in range(4):
    d=solve(rw); res=np.array([ (d[a]*(1-u)+d[b_]*u)@np.array(N_)-o for a,b_,u,N_,o,w,_ in rows]); rw=1/np.sqrt(1+(res/.7)**2)
d[fix]=0; L=np.hypot(*d.T); print('cvorova',n,'mjerenja',len(rows),'pomak medijan',round(float(np.median(L)),2),'p90',round(float(np.percentile(L,90)),2),'max',round(float(L.max()),2),'ostatak medijan',round(float(np.median(np.abs(res))),2))
P0=np.array(list(nodes)); json.dump([[ [round(float(P0[i][0]+d[i][0]),1),round(float(P0[i][1]+d[i][1]),1)] for i in ids] for ids in roads],open(out,'w'))

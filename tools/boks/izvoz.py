"""CMU mocap (mocap.cs.cmu.edu, free for all uses) -> src/72a_boks_podaci.js
python tools/boks/izvoz.py <folder with 14_01.bvh>
Per frame: hips / chest / head rotation, limb directions, thumbs, hip height; all relative to where the boxer faces."""
import sys,os,base64,json,numpy as np
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from bvh import load
P,Q=load(os.path.join(sys.argv[1],'14_01.bvh')); N=len(P['Head']); K=.05644; FPS=120
SEG=[('LeftArm','LeftForeArm'),('LeftForeArm','LeftHand'),('RightArm','RightForeArm'),('RightForeArm','RightHand'),('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot'),('LeftFoot','LeftToeBase'),('RightUpLeg','RightLeg'),('RightLeg','RightFoot'),('RightFoot','RightToeBase')]
leg=np.mean([np.linalg.norm(P[a][9]-P[b][9]) for a,b in SEG[4:6]])*2; floor=np.percentile(np.minimum(P['LeftFoot'][120:,1],P['RightFoot'][120:,1]),5); hip0=P['LeftUpLeg'][9,1]-P['Hips'][9,1]
def quat(M):
    o=[]
    for m in M:
        t=np.trace(m); c=[t,m[0,0],m[1,1],m[2,2]]; i=int(np.argmax(c))
        if i==0: w=np.sqrt(1+t)/2; q=[(m[2,1]-m[1,2])/(4*w),(m[0,2]-m[2,0])/(4*w),(m[1,0]-m[0,1])/(4*w),w]
        else:
            a=i-1;b=(a+1)%3;c=(a+2)%3; r=np.sqrt(max(1e-9,1+m[a,a]-m[b,b]-m[c,c])); q=[0]*4; q[a]=r/2; q[b]=(m[b,a]+m[a,b])/(2*r); q[c]=(m[c,a]+m[a,c])/(2*r); q[3]=(m[c,b]-m[b,c])/(2*r)
        q=np.array(q); 
        if o and np.dot(q,o[-1])<0: q=-q
        o.append(q)
    return np.array(o)
def clip(t,pre,post,fps,hand=None,straight=False):
    k=round(t*FPS); ix=np.arange(k-round(pre*FPS),k+round(post*FPS)+1,FPS//fps); w=slice(k-60,k+60) if hand else slice(ix[0],ix[-1])
    f=Q['Head'][w][:,:,2].mean(0); a=np.arctan2(f[0],f[2])
    if straight: d=P[hand+'Hand'][k]-P['Neck'][k]; a=np.arctan2(d[0],d[2])
    c,s=np.cos(-a),np.sin(-a); R=np.array([[c,0,s],[0,1,0],[-s,0,c]]); r=lambda v:v@R.T
    out=[quat(R@Q[j][ix]) for j in('Hips','Spine1','Head')]
    for p,q in SEG: d=r(P[q][ix]-P[p][ix]); out.append(d/np.linalg.norm(d,axis=1)[:,None])
    for h in('LeftHand','RightHand'): out.append(r(Q[h][ix][:,:,2]))
    mid=(P['LeftFoot'][ix]+P['RightFoot'][ix]).mean(0)/2; o=r(P['Hips'][ix]-mid)/leg; o[:,1]=(P['Hips'][ix,1]+hip0-floor)/leg-1; out.append(o)
    A=np.concatenate(out,1); 
    if hand: 
        rel=r(P[hand+'Hand'][k]-P['Neck'][k])*K; print(hand,t,'saka',np.round(rel,2),'palac',np.round(r(Q[hand+'Hand'][k][:,2]),2),'kuk',np.round(o[:,1].min(),3),np.round(o[:,1].max(),3))
    return A
def cross(hand,t): # a hook lands where the fist crosses the middle
    return t
C=[('L',True,8.22+.07),('R',True,29.34+.06),('L',False,24.25+.05),('R',False,13.38+.07)]
clips=[clip(t,.34,.56,60,{'L':'Left','R':'Right'}[h],st) for h,st,t in C]
# guard: the calmest two seconds whose end meets the start
v=np.maximum(np.linalg.norm(np.gradient(P['LeftHand']-P['Hips'],axis=0),axis=1),np.linalg.norm(np.gradient(P['RightHand']-P['Hips'],axis=0),axis=1))*FPS*K
best=None; feat=np.concatenate([(P[j]-P['Hips'])*K for j in('LeftHand','RightHand','Head','LeftFoot','RightFoot','LeftForeArm','RightForeArm')],1)
up=(P['LeftHand'][:,1]+P['RightHand'][:,1])/2-P['Neck'][:,1]
for i in range(240,N-300,6):
    for L in range(130,260,10):
        m=v[i:i+L].max(); 
        if m>2.2 or up[i:i+L].min()*K<-.22: continue
        s=np.linalg.norm(feat[i]-feat[i+L])+m*.15
        if best is None or s<best[0]: best=(s,i,L,m)
print('garda',best); _,i,L,_=best; G=clip(i/FPS,0,L/FPS,30)
n=min(14,len(G)//3); 
for k in range(n): u=(k+1)/n; G[len(G)-n+k]=G[len(G)-n+k]*(1-u)+G[0]*u   # closes the loop
clips.append(G[:-1]); D=np.concatenate(clips); print(D.shape,[len(c) for c in clips])
b=base64.b64encode((np.clip(D,-1,1)*32767).round().astype('<i2').tobytes()).decode()
open(os.path.join(H,'..','..','src','72a_boks_podaci.js'),'w',encoding='utf-8',newline='\n').write('/* boxing recorded from a person: CMU Graphics Lab Motion Capture Database, subject 14 (mocap.cs.cmu.edu, free for all uses). Made by tools/boks/izvoz.py, do not edit by hand. */\nconst BOX_RAW={n:%s,w:%d,pre:0.34,fps:60,gfps:30,b:"%s"};\n'%(json.dumps([len(c) for c in clips]),D.shape[1],b))

import numpy as np,re
def load(path):
    L=open(path).read().split('\n'); J=[];st=[];i=0
    while 'MOTION' not in L[i]:
        t=L[i].split()
        if t and t[0] in('ROOT','JOINT'): J.append(dict(n=t[1],p=st[-1] if st else -1,ch=[],o=None)); cur=len(J)-1
        elif t and t[0]=='End': J.append(dict(n=J[cur]['n']+'_end',p=cur,ch=[],o=None)); cur=len(J)-1
        elif t and t[0]=='{': st.append(cur)
        elif t and t[0]=='}': st.pop(); cur=st[-1] if st else -1
        elif t and t[0]=='OFFSET': J[cur]['o']=np.array(list(map(float,t[1:])))
        elif t and t[0]=='CHANNELS': J[cur]['ch']=t[2:]
        i+=1
    D=np.array([list(map(float,l.split())) for l in L[i+3:] if l.strip()]); F=len(D)
    def R(ax,a):
        c,s=np.cos(a),np.sin(a); M=np.zeros((F,3,3)); k='XYZ'.index(ax); a1,b1=(k+1)%3,(k+2)%3
        M[:,k,k]=1; M[:,a1,a1]=c; M[:,b1,b1]=c; M[:,a1,b1]=-s; M[:,b1,a1]=s; return M
    c=0; P={};Q={};Pl=[];Ql=[]
    for j in J:
        loc=np.tile(j['o'],(F,1)); r=np.tile(np.eye(3),(F,1,1))
        for h in j['ch']:
            if h.endswith('position'): loc=loc.copy(); loc[:,'XYZ'.index(h[0])]=D[:,c] if j['p']<0 else loc[:,'XYZ'.index(h[0])]+D[:,c]
            else: r=r@R(h[0],np.radians(D[:,c]))
            c+=1
        if j['p']<0: p,q=loc,r
        else: p=Pl[j['p']]+np.einsum('fij,fj->fi',Ql[j['p']],loc); q=Ql[j['p']]@r
        Pl.append(p);Ql.append(q);P[j['n']]=p;Q[j['n']]=q
    return P,Q

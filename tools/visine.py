"""Heights of the game map from the official DGU digital terrain model.
Source: Drzavna geodetska uprava, INSPIRE service "Visine" (layer EL.GridCoverage), open licence data.gov.hr/otvorena-dozvola.
tools/dgu_visine.json holds the exact values read with GetFeatureInfo: a 40 m grid over the whole map and an 18 m grid over the centre.
Heights in the game = real height + SHIFT (the game was first built with the square at 172.4 m; only differences matter).
Run: python -X utf8 tools/visine.py   (rewrites "h" in data.json)"""
import json,base64,sys,numpy as np
from scipy.interpolate import RectBivariateSpline,RegularGridInterpolator
SHIFT=15.0
def heights(M,K):
    def grid(xs,zs): return np.array([[K['%d,%d'%(x,z)] for x in xs] for z in zs],float)
    x4,z4=list(range(-2210,2251,40)),list(range(-1360,1401,40)); base=RectBivariateSpline(z4,x4,grid(x4,z4),kx=3,ky=3)
    x1,z1=list(range(-780,181,18)),list(range(-340,241,18)); fine=RectBivariateSpline(z1,x1,grid(x1,z1),kx=3,ky=3)
    def at(x,z):
        x,z=np.asarray(x,float),np.asarray(z,float); a=base.ev(z,x)
        d=np.minimum(np.minimum(x-x1[0],x1[-1]-x),np.minimum(z-z1[0],z1[-1]-z)); w=np.clip(d/60,0,1); w=w*w*(3-2*w)
        return a+np.where(d>0,(fine.ev(np.clip(z,z1[0],z1[-1]),np.clip(x,x1[0],x1[-1]))-a)*w,0)
    return at
if __name__=='__main__':
    D=json.load(open('data.json',encoding='utf-8')); M=D['meta']; K=json.load(open('tools/dgu_visine.json'))
    at=heights(M,K); X,Z=np.meshgrid(M['X0']+M['CELL']*np.arange(M['NX']),M['Z0']+M['CELL']*np.arange(M['NZ'])); H=at(X,Z)
    print('real heights %.1f .. %.1f m'%(H.min(),H.max()))
    D['h']=base64.b64encode(np.round((H+SHIFT-M['HB'])*M['HS']).astype('<u2').tobytes()).decode()
    json.dump(D,open('data.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))

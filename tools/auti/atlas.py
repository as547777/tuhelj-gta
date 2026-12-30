# builds the shared colour atlas and the mask/roughness/metal atlas: atlas.py <Sketchfab folder> <out folder>
import sys,os,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from auti_cfg import *
src,out=sys.argv[1:3]; A=np.zeros((N,N,3),np.float32); O=np.zeros((N,N,3),np.float32); O[...,1]=.6
for (car,mat),(f,x,y,w,h,paint,ro) in TEX.items():
    im=Image.open(f'{src}/{car}/textures/{f}').convert('RGB').resize((w,h),Image.LANCZOS); c=np.asarray(im,np.float32)/255; lum=c@np.array([.3,.59,.11],np.float32)
    o=np.zeros((h,w,3),np.float32); o[...,1]=np.where(lum>.62,.3,ro); o[...,2]=np.where(lum>.62,.35,0)
    if paint:
        p=np.array(paint,np.float32)/255; pl=p@np.array([.3,.59,.11]); r=np.clip((c@p)/(p@p),0,1.6)
        d=np.linalg.norm(c-p*r[...,None],axis=-1)/np.linalg.norm(p); lo=.18 if car!='AudiA4' else .10
        m=np.clip((lo+.14-d)/.14,0,1)*np.clip((r-.30)/.18,0,1); m=m*m*(3-2*m); print(car,'lak',(p*255).round(),'udio',m.mean().round(2))
        g=np.clip(r,0,1.12)**.8*.92; c=c*(1-m[...,None])+g[...,None]*m[...,None]
        o[...,0]=m; o[...,1]=o[...,1]*(1-m)+m*np.clip(.3+(1-r)*.5,.28,.7); o[...,2]=o[...,2]*(1-m)+m*.45
    A[y:y+h,x:x+w]=c; O[y:y+h,x:x+w]=o
for i,(k,(c,p,r,me)) in enumerate(SW.items()):
    x=SWX+i%8*SWC; y=SWY+i//8*SWC; A[y:y+SWC,x:x+SWC]=np.array(c)/255; O[y:y+SWC,x:x+SWC]=(p,r,me)
Image.fromarray((np.clip(A,0,1)*255).astype('uint8')).save(out+'/auti_boja.webp',quality=86,method=6)
Image.fromarray((np.clip(O,0,1)*255).astype('uint8')).resize((N//2,N//2),Image.BOX).save(out+'/auti_orm.webp',quality=88,method=6)
print([os.path.getsize(out+'/'+f) for f in('auti_boja.webp','auti_orm.webp')])

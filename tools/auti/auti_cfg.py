# real cars (CC BY, see assets/LICENSES/Sketchfab_CC-BY.txt): one shared atlas for all five. Rectangles are x,y,w,h in the 2048 atlas, origin top left.
N=2048
TEX={ # (car, material): (texture file, x,y,w,h, paint colour or None, roughness)
 ('AudiA4','hull.001'):('hull.001_baseColor.png',0,0,1024,1024,(11,20,44),.5),
 ('YugoKoral','M_Yugo45_Karoserija'):('M_Yugo45_Karoserija_baseColor.png',1024,0,1024,1024,(144,45,41),.55),
 ('FiatPunto','gt_body'):('gt_body_diffuse.png',0,1024,1024,512,(205,142,42),.55),
 ('FiatPunto','gt_details'):('gt_details_diffuse.jpeg',0,1536,512,512,None,.7),
 ('FiatPunto','Hemi.001'):('Hemi.001_diffuse.jpeg',512,1536,256,256,None,.12),
 ('FiatPunto','gt_tire'):('gt_tire_diffuse.png',512,1792,256,256,None,.9),
 ('FiatPunto','gt_rim'):('gt_rim_diffuse.jpeg',768,1536,256,256,None,.35),
 ('AudiA4','Interior.001'):('Interior.001_baseColor.png',768,1792,256,256,None,.85),
 ('AudiA4','Car_extra_parts.001'):('Car_extra_parts.001_baseColor.png',1024,1024,512,512,None,.5),
 ('SkodaOctavia','wheel.0'):('wheel.0_baseColor.png',1536,1024,512,512,None,.7),
 ('YugoKoral','M_Yugo45_Dijelovi'):('M_Yugo45_Dijelovi_baseColor.png',1024,1536,512,512,None,.5),
 ('YugoKoral','M_Yugo45_Gume'):('M_Yugo45_Gume_baseColor.png',1536,1536,256,256,None,.8),
 ('YugoKoral','M_Yugo45_Unutrasnjost'):('M_Yugo45_Unutrasnjost_baseColor.png',1792,1536,256,256,None,.85),
 ('AudiA4','Car_Rim.001'):('Car_Rim.001_baseColor.png',1536,1792,256,256,None,.3),
}
# flat colours: name -> (sRGB, paint, roughness, metal); cells of 32 px in the square at 1792,1792
SW={'lak':((245,245,245),1,.3,.5),'crno':((22,22,23),0,.6,0),'guma':((24,24,25),0,.92,0),'krom':((205,208,212),0,.22,.9),'felga':((176,180,185),0,.35,.6),'tamno':((48,49,51),0,.6,.2),
 'far':((226,230,234),0,.08,.35),'stop':((158,16,18),0,.15,0),'zmig':((222,104,20),0,.18,0),'bijelo':((222,222,220),0,.15,0),'sjed':((44,45,48),0,.95,0),'plast':((52,53,55),0,.75,0),'ogledalo':((150,160,170),0,.05,.9)}
SWX,SWY,SWC=1792,1792,32
FLAT={('AudiA4','wheel.001'):'guma',
 ('SkodaOctavia','negru'):'crno',('SkodaOctavia','rims'):'felga',('SkodaOctavia','primary'):'lak',('SkodaOctavia','oglinzi'):'ogledalo',('SkodaOctavia','chrome'):'krom',('SkodaOctavia','front'):'far',('SkodaOctavia','far_rear.3'):'bijelo',('SkodaOctavia','left'):'zmig',('SkodaOctavia','right'):'zmig',('SkodaOctavia','Material.001'):'krom',('SkodaOctavia','door_lf_dam.5'):'tamno',('SkodaOctavia','back'):'stop',('SkodaOctavia','interior'):'sjed',
 ('FiatPunto','gt_black'):'crno',
 ('DaciaDuster','blinker_lamps'):'zmig',('DaciaDuster','rearlights_white'):'bijelo',('DaciaDuster','front_lamps'):'far',('DaciaDuster','brakelights_red'):'stop',('DaciaDuster','back_blinkers'):'zmig',('DaciaDuster','metal'):'felga',('DaciaDuster','wheel_rubber'):'guma',('DaciaDuster','brakes'):'tamno',('DaciaDuster','metal_dark'):'tamno',('DaciaDuster','sits_leather'):'sjed',('DaciaDuster','black_plastic'):'plast',('DaciaDuster','chrome'):'krom',('DaciaDuster','interior'):'sjed',('DaciaDuster','panel'):'sjed',('DaciaDuster','varnish'):'lak',('DaciaDuster','mirror_left'):'ogledalo',('DaciaDuster','mirror_right'):'ogledalo'}
GLASS=('Glass.001','glass.002','gt_windows','glass','M_Yugo45_Prozori'); SKIP=('gt_shadow','gt_license')
INTER=('Interior.001','M_Yugo45_Unutrasnjost','interior','sits_leather','panel')
# yaw = turn about z so the nose points to +x; real length in metres; which nodes/materials are wheels
CARS={'AudiA4':dict(yaw=90,len=4.49,wn=r'Rim|wheel\.001',key='a4'),'DaciaDuster':dict(yaw=90,len=4.315,wn=r'_[FB][LR]_wheel',key='duster'),'FiatPunto':dict(yaw=90,len=3.77,wm=('gt_rim','gt_tire'),key='punto'),
 'SkodaOctavia':dict(yaw=90,len=4.51,wn=r'^(FL|FR|RL|RR)_|^Object_(8|10|12|15|17|19|22|24|26|29|31|33)$',key='octavia'),'YugoKoral':dict(yaw=180,len=3.49,wm=('M_Yugo45_Gume',),key='yugo')}

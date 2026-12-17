"""Nebulous night landscapes for the two interactive illustrations."""
from PIL import Image,ImageDraw
import numpy as np
import math,random
random.seed(107)
rng=np.random.default_rng(48)
w=h=1800
x=np.linspace(-1,1,w,dtype='f')
y=np.linspace(0,2,h,dtype='f')[:,None]
def noise(sx,sy):
 return np.asarray(Image.fromarray(rng.standard_normal((sy,sx),dtype='f')).resize((w,h),Image.Resampling.BICUBIC))
def fbm(a,b,n=7):
 return sum(noise(a*2**i,b*2**i)*.66**i for i in range(n))
def glow(v):return np.exp(-v*v)
def rgb(c,f):return np.array(c,dtype='f')*f[...,None]
def blend(c,f):
 global sky
 sky+=(np.asarray(c,dtype='f')-sky)*np.clip(f,0,1)[...,None]
def image():return Image.fromarray(np.clip(sky,0,255).astype('uint8'))
for night in (True,False):
 base=[7,16,27] if night else [21,10,22]
 sky=np.full((h,w,3),base,dtype='f')
 n=fbm(5,6); wisps=fbm(9,7)
 R=np.hypot(x,y-.83)
 sky+=rgb([15,35,59] if night else [73,11,29],glow(R/.89)*(1+.29*n))
 a=glow((y-.7-x*.55+n*.14)/.25)
 sky+=rgb([17,35,51] if night else [66,16,37],a*(.95+.33*wisps))
 sky+=rgb([75,111,127] if night else [179,76,32],glow(np.hypot(x,y-.59)/.4)*(1+.15*wisps))
 sky+=rgb([34,57,89] if night else [94,25,24],glow((y-1.42)/.27)*(1+n*.17))
 im=image()
 d=ImageDraw.Draw(im,'RGBA')
 for i in range(5100):
  X=random.randrange(w);Y=random.randrange(h)
  size=random.random()**6*1.9+.28
  c=(255,232,179) if i%2 or not night else (192,226,255)
  alpha=random.randint(32,205)
  d.ellipse((X-size,Y-size,X+size,Y+size),fill=c+(alpha,))
  if size>1.96:
   for r in (4,8,13): d.ellipse((X-r,Y-r,X+r,Y+r),fill=c+(13,))
   if i%7==0:
    d.polygon([(X,Y-11),(X+1,Y-1),(X+9,Y),(X+1,Y+1),(X,Y+11),(X-1,Y+1),(X-9,Y),(X-1,Y-1)],fill=c+(220,))
 sky=np.array(im,dtype='f')
 if night:
  for j in range(4):
   ridge=np.interp(x,[-1,-.88,-.72,-.62,-.49,-.27,0,.42,.58,.72,.86,1],[1.12,.88,1.21,1.08,1.33,1.44,1.64,1.42,1.24,1.08,1.26,.99])+.145*j
   for i in range(8):
    m=18*2**i
    ridge+=np.interp(x,np.linspace(-1,1,m),rng.normal(size=m))*(.059*.59**i)
   delta=y-ridge
   idx=np.clip(((x+np.sign(x)*delta*.58+wisps*.017)*w/2+w/2).astype(int),0,w-1)
   lit=np.clip(.3-520*np.gradient(ridge)[idx]*np.sign(x)+noise(360,300)*.2,0,1)
   rock=rgb([119,164,181],lit*glow(delta/.16)*(.89-j*.23))
   rock+=rgb([51,87,114],np.clip(delta*4+fbm(5,24)*.09,0,1)*(.9-.16*j))
   blend(rock+np.array([8,20,35]),delta>=0)
 else:
  # Overlapping scalloped rows of a lotus. Fibres follow the curvature of the petals.
  for k in range(4):
   xx=x; yy=(1.91-y)*.89
   angle=np.arctan2(xx,yy)
   radius=np.hypot(xx,yy)
   per=.368
   local=((angle+per*(.5 if k%2 else 0))%per)/per*2-1
   rim=1.1-k*.17-.2*abs(local)**1.7
   inside=rim-radius
   fibres=np.cos(local*60+wisps*1.6+3*n)
   v=(.37+.4*abs(local)+.06*fibres+.08*n)*glow(inside/.3)
   petal=rgb([153,27,57],v)+rgb([241,152,74],glow(inside/.004)*.67+glow(inside/.025)*.23)
   blend(petal+[31,5,25],(inside>=0)*(angle**2<2.3))
 blend(base,1-glow((x/1.01)**8)*glow(((y-1)/1.01)**8))
 sky+=rgb([1,1,1],noise(w,h)*3.2)
 out=image()
 out.save('public/dharma/'+('peaks' if night else 'lotus')+'.webp',quality=85)

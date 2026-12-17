"""Render the static night cover. Run from site root with numpy, Pillow."""
import math, random
from PIL import Image,ImageDraw
import numpy as np
random.seed(73)
rng=np.random.default_rng(482)
S=2
W,H=1440*S,640*S
X=np.arange(W,dtype='f')/S
Y=np.arange(H,dtype='f')[:,None]/S
cx,cy=1040,292
dx,dy=X-cx,Y-cy
R=np.hypot(dx,dy)
def sat(v):return np.clip(v,0,1)
def smooth(v):
 t=sat(v)
 return t*t*(3-2*t)
def glow(t):return np.exp(-t*t)
def noise(a,b=None):
 b=b or a
 arr=rng.standard_normal((max(1,round(640/b)),max(1,round(1440/a))),dtype='f')
 return np.asarray(Image.fromarray(arr).resize((W,H),Image.Resampling.BICUBIC))
def fract(a,b,n,r=.6):
 return sum(r**i*noise(a/2**i,b/2**i) for i in range(n))
def color(c,f):
 return np.array(c,dtype='f')*f[...,None]
def paint(c,f):
 global sky
 sky+=(np.asarray(c,dtype='f')-sky)*sat(f)[...,None]
def picture():
 return Image.fromarray(np.clip(sky,0,255).astype('uint8'))
def canvas():
 im=picture()
 return im,ImageDraw.Draw(im,'RGBA')
def pix(x,y):return (round(x*S),round(y*S))
def dot(x,y,r,c):
 d.ellipse([pix(x-r,y-r),pix(x+r,y+r)],fill=c)
def line(pts,c,w=1):d.line([pix(*p) for p in pts],fill=c,width=w)
def poly(pts,c):d.polygon([pix(*p) for p in pts],fill=c)
# Deep indigo sky, cloudbanks and galactic dust
sky=np.full((H,W,3),[7,15,26],dtype='f')
n=fract(96,56,8,.69)
a=glow((X-1090)/440)
sky+=color([23,55,83],a*smooth((Y-24)/380)*(1+n*.09))
dust=glow((dx+dy*1.43+42*n+80)/132)*smooth((Y-50)/230)
sky+=color([14,24,34],dust*(1+fract(38,32,7,.78)*.29))
clouds=fract(145,18,7,.56)
sky+=color([44,64,67],glow((Y-396)/96)*a*(.93+clouds*.17))
sky+=color([142,80,29],glow((Y-401)/61)*glow(dx/260)*(1+clouds*.23))
sky+=color([110,67,25],glow(R/160)+.65*glow(R/92))
# moon, mottled ochre print
r=81
craters=fract(23,22,7,.78)
moon=255+craters*4-20*sat((craters-.22)*.85)-6*noise(1)
paint(np.stack((moon+10,moon-21-.15*dy,moon-71-.35*dy),axis=-1),R<r)
sky+=color([25,24,18],glow((R-r)/2))
im,d=canvas()
for i in range(2800):
 x=random.uniform(0,1440);y=random.uniform(0,430)
 if math.hypot(x-cx,y-cy)<r+2 or (x<600 and i%5):continue
 size=random.random()**6
 op=int((35+random.random()*155)*(.6 if x<610 else 1))
 dot(x,y,.13+size*.58,(245,238,208,op))
 if size>.91:dot(x,y,2,(253,210,147,17))
def star(x,y,r):
 for i in range(5,0,-1): dot(x,y,r*i*.57,(252,204,130,8))
 poly([(x,y-r),(x+r*.13,y-r*.16),(x+r*.8,y),(x+r*.13,y+r*.16),(x,y+r),(x-r*.13,y+r*.16),(x-r*.8,y),(x-r*.13,y-r*.16)],(255,235,185,241))
for x,y,z in [(614,167,4),(777,255,5),(687,341,3),(1314,197,5),(1230,268,3),(829,122,3),(1373,138,2),(558,426,3)]:star(x,y,z)
# Brass celestial chart
def polar(theta,radius):
 t=math.radians(theta)
 return cx+radius*math.cos(t),cy+radius*math.sin(t)
for radius,opacity in [(105,138),(147,113),(187,105)]:
 d.ellipse([pix(cx-radius,cy-radius),pix(cx+radius,cy+radius)],outline=(255,219,161,opacity),width=1)
for i in range(360):
 a1,b1=polar(i,151)
 if i%5==0:line([(a1,b1),polar(i,158 if i%15==0 else 154)],(255,221,162,126))
 else:dot(a1,b1,.24,(255,224,151,90))
for a1,b1,rr in [(214,147,5),(328,187,7),(33,105,3),(247,187,2),(315,105,2),(154,187,3),(190,105,2),(10,147,3)]:
 x,y=polar(a1,b1)
 dot(x,y,rr,(255,219,152,255))
 if rr>4:
  dot(x+rr*.3,y-rr*.3,rr*.88,(35,56,71,255))
  d.ellipse([pix(x-rr,y-rr),pix(x+rr,y+rr)],outline=(242,206,145,210))
line([(cx,85),(cx,196)],(255,222,170,109))
star(cx,145,11)
for theta in [180,0]:
 line([polar(theta,91),polar(theta,224)],(254,225,167,97))
 star(*polar(theta,187),6)
sky=np.array(im,dtype='f')
# Wisps of drifting amber clouds
paint([253,189,125],smooth((clouds-.45)*.77)*glow((Y-353)/35)*glow(dx/342)*.45)
def ridge(key,rough):
 z=np.interp(X,*zip(*key)).astype('f')
 for i in range(8):
  t=52/2**i
  z+=rough*(.61**i)*np.interp(X,np.arange(0,1450+t,t),rng.normal(size=len(np.arange(0,1450+t,t))))
 return z
def mountain(key,rough,base,haze,snow=0):
 z=ridge(key,rough)
 h=Y-z
 mist=sat(h/95+.07*n+.05*clouds)
 c=np.array(base,dtype='f')+color(haze,mist)
 # irregular striated outcrops along the ridgeline
 if snow:
  idx=np.clip(((X+(.4*np.sign(dx))*h+2.1*n)*S).astype(int),0,W-1)
  flanks=np.gradient(z)[idx]*np.sign(dx)*-1
  light=sat(flanks*.96+.15+noise(2,4)*.22)
  c+=color([142,123,93],snow*light*glow(h/29))
 paint(c,h>=0)
mountain([(0,334),(700,324),(919,343),(988,382),(1040,375),(1103,380),(1172,344),(1230,351),(1370,284),(1440,330)],6,[112,114,121],[101,69,24],.55)
mountain([(0,300),(594,387),(731,328),(792,364),(857,309),(872,314),(948,373),(977,364),(1028,396),(1081,398),(1180,354),(1208,324),(1248,335),(1333,250),(1440,315)],7,[51,75,96],[128,102,74],.84)
mountain([(0,350),(660,396),(741,364),(826,380),(868,371),(951,409),(1056,424),(1140,405),(1260,366),(1340,325),(1440,304)],6,[29,55,77],[101,93,79],.31)
# irregular hemlock silhouettes
def pine(x,y,h,c):
 w=h*random.uniform(.086,.18)
 top=y-h
 lean=random.uniform(-.028,.028)*h
 line([(x,y+1),(x+lean,top)],c,max(1,int(h*.014*S)))
 for side in (-1,1):
  for i in range(max(5,int(h*.39))):
   u=random.uniform(.045,.94)
   xa=x+lean*(1-u)
   ya=top+h*u
   length=w*side*(u**.79)*random.uniform(.38,1.25)
   low=ya+h*random.uniform(.02,.089)
   poly([(xa,ya-h*.046),(xa+length*.52,ya),(xa+length,low),(xa+length*.55,low-h*.012),(xa,low)],c)
   if h>34:
    for j in range(5):
     f=random.random()
     line([(xa+length*f,ya+f*(low-ya)-h*.02),(xa+length*(f+.26),ya+f*(low-ya)+h*random.uniform(-.036,.041))],c)
def woods(key,rough,size,base,fade=0):
 global im,d,sky
 z=ridge(key,rough)
 im,d=canvas()
 poly(list(zip(X,z))+[(1440,650),(0,650)],base)
 for i in range(int(5800/size)):
  x=random.uniform(0,1440)
  pine(x,z[min(W-1,int(x*S))]+1,size*random.uniform(.23,1.29),base)
 sky=np.array(im,dtype='f')
 if fade:sky+=color([50,64,77],fade*glow((Y-457)/31)*sat((Y-z+6)/16)*sat(1+n*.14+clouds*.17))
woods([(0,400),(530,372),(695,386),(786,405),(844,414),(963,438),(1038,446),(1120,434),(1200,418),(1261,374),(1345,359),(1440,312)],3,8,(20,44,64),.92)
woods([(0,400),(650,400),(828,448),(937,451),(1034,461),(1130,454),(1216,431),(1380,370),(1440,330)],2,5,(16,35,49),.37)
# alpine lake and moon path
t=sat((Y-462)/165)
waves=fract(22,1.5,3,.56)
ref=sky[np.clip(((924-Y+waves*3)*S).astype(int),0,H-1),np.arange(W)]
water=ref*.53+color([19,34,48],1-t)+color([9,13,14],waves)
water+=color([123,77,32],glow(dx/138)*(.65-t*.7))
water+=color([220,167,90],glow((dx+waves*(12+28*t))/(15+31*t))*sat(.63+waves*.56+noise(64,1)*.31)*(1-t*.44))
paint(water,Y>=462)
im,d=canvas()
for x0,x1,y0,y1 in [(350,905,362,473),(1440,1163,364,476),(1440,1233,395,512),(340,844,357,502)]:
 pts=[]
 for i in range(440):
  u=i/440;x=x0+(x1-x0)*u;y=y0+(y1-y0)*u**.83+3*math.sin(u*15)
  pts.append((x,y))
  shade=(9,24,35) if y1>480 else (14,33,46)
  pine(x,y+1,random.uniform(5,52)*(1-u)**.65,shade)
 poly(pts+[(x1,y1),(x0,y1+3)],shade)
for i in range(420):
 x=random.gauss(cx,143);y=random.uniform(463,592)
 line([(x,y),(x+random.uniform(1,25),y)],(222,207,174,random.randint(10,74)))
sky=np.array(im,dtype='f')
woods([(0,413),(354,471),(585,496),(765,527),(826,552),(915,583),(1055,618),(1170,577),(1270,539),(1360,486),(1440,455)],5,21,(6,16,26))
im,d=canvas()
for x,y,h in [(644,542,73),(699,544,113),(738,544,65),(762,561,97),(792,562,60),(1230,565,61),(1255,554,132),(1274,560,91),(1304,538,169),(1324,553,112),(1367,535,235),(1389,541,177),(1422,530,265),(12,498,181),(69,530,123)]:
 pine(x,y,h,(5,15,24))
# rocky promontory
poly([(733,567),(818,538),(865,529),(883,518),(901,518),(913,513),(937,514),(946,519),(962,520),(967,527),(957,532),(955,545),(945,551),(959,561),(980,569),(996,597),(1100,635),(720,640)],(6,15,24))
line([(858,531),(892,519),(913,513),(937,514),(946,519),(965,521)],(193,158,107,175))
sky=np.array(im,dtype='f')
# A walker, viewed from the back
im,d=canvas()
ink=(5,13,20)
dot(923,475,3.2,ink)
poly([(921,475),(925,475),(925,478),(929,480),(930,493),(928,496),(927,488),(927,496),(928,512),(930,514),(925,514),(923,499),(920,513),(916,514),(918,510),(919,493),(917,496),(916,492),(917,481),(921,478)],ink)
line([(925,477),(925,479),(929,480),(930,492)],(255,213,127,167))
line([(927,496),(928,512),(930,514)],(255,219,147,137))
line([(919,481),(924,480),(926,489),(925,492),(920,492)],(55,67,75,197))
sky=np.array(im,dtype='f')
# falloff behind text
paint([7,15,25],.985*(1-smooth((X-475)/378))*(.986-.12*smooth((Y-406)/175)))
paint([8,16,25],smooth((Y-520)/117))
sky+=color([1,1,1],rng.normal(size=R.shape).astype('f')*(1.45+2.45*a+np.mean(sky,axis=-1)*.022))
im,d=canvas()
for i in range(415):
 x=random.uniform(0,745)
 y=random.uniform(0,500)
 dot(x,y,random.uniform(.08,.64),(238,225,204,random.randint(12,101)))
out=im
out.save('public/images/cascades.webp',quality=86)
out.crop((1320,0,2840,1280)).save('public/images/cascades-small.webp',quality=83)
out.resize((1440,640)).save('review/art.png')

# 이음매 없는 대리석 바탕. 흰 잡음을 주파수로 걸러 만들어 상하좌우가 저절로 이어진다.
#   python scripts/marble.py public/photo/marble [씨앗]   → marble.webp · marble.png · marble-tile.jpg(이음매 확인용, 저장소에 넣지 않는다)
# 씨앗 7은 결이 비스듬히 흐르고 고리가 적은 것을 골랐다. JITTER를 키우면 결이 해안선처럼 부서진다.
import numpy as np, sys
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
W,H=1600,1000
rng=np.random.default_rng(int(sys.argv[2]) if len(sys.argv)>2 else 7)
JITTER,BEND,SOFT=0.2,2.2,0.8
fy=np.fft.fftfreq(H)[:,None]*H; fx=np.fft.fftfreq(W)[None,:]*W
def field(fn):
    n=rng.standard_normal((H,W)); s=np.fft.fft2(n)*fn(fx,fy); s[0,0]=0
    r=np.real(np.fft.ifft2(s)); return r/r.std()
th=np.deg2rad(-24); c,s_=np.cos(th),np.sin(th)
def aniso(l,t): return lambda x,y: np.exp(-(((x*c+y*s_)/l)**2+((-x*s_+y*c)/t)**2))
frac=lambda b,lo=1: (lambda x,y: np.where(np.hypot(x,y)>=lo,1/np.maximum(np.hypot(x,y),1)**b,0))
yy,xx=np.mgrid[0:H,0:W].astype(float)
w1,w2=field(frac(BEND,3)),field(frac(BEND,3)); j1,j2=field(frac(1.2,40)),field(frac(1.2,40))
def warp(f,a,j): return map_coordinates(f,[yy+a*w1+JITTER*j*j1,xx+a*w2+JITTER*j*j2],order=1,mode='wrap')
big=warp(field(aniso(2.2,5.2)),30,2.2); mid=warp(field(aniso(5,12)),22,2.4); fine=warp(field(aniso(11,24)),14,1.6)
pres=lambda k,b: np.clip(field(frac(1.9,1))*k+b,0,1)
gx=lambda f: np.hypot(*np.gradient(gaussian_filter(f,1.2,mode='wrap')))+1e-4
line=lambda f,px: np.exp(-(np.abs(f)/gx(f)/px)**1.25)
v=0.62*line(big,3.4)*pres(.42,.55)+0.42*line(mid,1.7)*pres(.55,.28)+0.26*line(fine,1.0)*pres(.6,.16)
v=gaussian_filter(v,SOFT,mode='wrap')
halo=gaussian_filter(line(big,9)*pres(.5,.5),13,mode='wrap')*0.5
cloud=np.clip(field(frac(1.9,1))*.5+.5,0,1)*0.5+halo
base=np.array([245,242,236.]); gray=np.array([222,218,210.]); vein=np.array([139,133,124.]); warm=np.array([196,176,146.])
img=base+(gray-base)*np.clip(cloud,0,1)[...,None]
t=np.clip(field(frac(1.8,1))*.5+.3,0,1)[...,None]
img=img+((vein*(1-t*.5)+warm*t*.5)-img)*np.clip(v,0,.9)[...,None]
img+=rng.normal(0,.9,(H,W,1))
im=Image.fromarray(np.clip(img,0,255).astype('uint8')); im.save(sys.argv[1]+'.png'); im.save(sys.argv[1]+'.webp',quality=82,method=6)
import os; print(os.path.getsize(sys.argv[1]+'.webp')//1024,'KB')
Image.fromarray(np.tile(np.asarray(im.resize((800,500))),(2,2,1))).save(sys.argv[1]+'-tile.jpg',quality=88)

"""Derive roof color and candidate canopy centres from open ORT10LT; no source imagery in game.
Use near-vertical interior roof pixels, reject green/very dark samples. Canopies are conservative
spectral + texture estimates, not an individual tree inventory or height measurement."""
import numpy as np, math,json,gzip,csv,sys,collections
from pathlib import Path
from PIL import Image,ImageDraw
from scipy import ndimage as ndi
from pyproj import Transformer
import shapely as sh
from shapely.geometry import Polygon,LineString,Point
p=Path(sys.argv[1]);zone=Path('public');stats=json.loads((zone/'zone.json').read_text())
d=json.loads(gzip.decompress(b''.join((zone/f'zone{i}.bin').read_bytes() for i in range(stats['parts']))));tiles=d['tiles']
fwd=Transformer.from_crs(4326,3346,always_xy=True);inv=Transformer.from_crs(3346,4326,always_xy=True)
def en(x,z):return fwd.transform(23.98+np.array(x)/65490,54.015-np.array(z)/111315)
def world(e,n):
 lon,lat=inv.transform(e,n);return (lon-23.98)*65490,(54.015-lat)*111315
def ring(r):return list(zip(r[::2],r[1::2]))
def georing(r):
 a,b=zip(*ring(r));x,z=en(np.array(a)/2,np.array(b)/2);return list(zip(x,z))
blds=[];forests=[];water=[];roads=[];mapped=[]
for t in tiles.values():
 t[7]=[a for a in t[7] if a[0]!='canopy']
 for b in t[1]:
  if math.hypot(*b[:2])>13000:continue
  if len(b)>14:del b[14:]
  g=Polygon(georing(b[7][0]),[georing(r) for r in b[7][1:]]).buffer(0)
  if g.area>5:blds.append((b,g))
 for layer,target in [(2,forests),(3,water)]:
  for a in t[layer]:
   try:target.append(Polygon(georing(a[0]),[georing(r) for r in a[1:]]).buffer(0))
   except Exception:pass
 for r in t[0]:
  if r[0]>=0:roads.append(LineString(georing(r[3])).buffer((r[4] or 5.8)*.5+1.6))
 for a in t[7]:
  if a[0] in ('tree','v4_tree'):mapped.append(Point(*en(a[1]/2,a[2]/2)))
bt=sh.STRtree([g for b,g in blds]);ft=sh.STRtree(forests+water+roads+[g for b,g in blds]+[g.buffer(2.5) for g in mapped])
counts=collections.Counter();records=[]
cover=[]
for e,n,size,name in json.loads((p/'index.json').read_text()):
 img=Image.open(p/name).convert('RGB'); rgb=np.asarray(img);H,W=rgb.shape[:2];res=size/W
 bounds=sh.box(e,n,e+size,n+size);print(name,flush=True)
 corners=[world(e,n),world(e+size,n+size)]
 cover.append([round(corners[0][0]),round(corners[1][1]),round(corners[1][0]),round(corners[0][1])])
 for k in bt.query(bounds,predicate='contains'):
  b,g=blds[k]
  if b[11] or len(b)>14:continue
  # Only source interior pixels; erosion reduces pavement, shadows and nearby vegetation.
  a=g.buffer(-.8)
  if a.is_empty or a.geom_type!='Polygon':continue
  minx,miny,maxx,maxy=a.bounds;u0=max(0,int((minx-e)/res));u1=min(W,math.ceil((maxx-e)/res))
  v0=max(0,int((n+size-maxy)/res));v1=min(H,math.ceil((n+size-miny)/res))
  if (u1-u0)*(v1-v0)<20:continue
  mask=Image.new('1',(u1-u0,v1-v0)); draw=ImageDraw.Draw(mask)
  project=lambda r:[((x-e)/res-u0,(n+size-y)/res-v0) for x,y in r.coords]
  draw.polygon(project(a.exterior),fill=1)
  for r in a.interiors:draw.polygon(project(r),fill=0)
  px=rgb[v0:v1,u0:u1][np.array(mask)]
  if len(px)<20:continue
  r,green,blue=px.astype(float).T; val=px.mean(axis=1)
  ok=(val>38)&(val<245)&~((green>r*1.09)&(green>blue*1.06))
  if ok.sum()<max(16,len(px)*.64):continue
  px=px[ok]
  med=np.median(px,axis=0);spread=np.median(np.abs(px-med),axis=0).mean()
  if spread>37:continue
  # Bounded exposure compensation, without pretending to infer exact paint or material.
  med=np.clip(med*.83+22,50,207).astype(int); color='#%02x%02x%02x'%tuple(med)
  b.append([color,'ORT10LT median roof RGB',round(float(spread),1)])
  records.append([b[9],b[8],color,len(px),round(float(spread),1),name]);counts['sampled_roofs']+=1
 # Tree crown candidates at 0.5m. Downsample to 1m to reduce memory and remove JPEG speckle.
 small=np.asarray(img.resize((W//2,H//2),Image.Resampling.BOX)).astype(np.float32)
 r,g,b=small.transpose(2,0,1);lum=(r+g+b)/3
 avg=ndi.uniform_filter(lum,size=5);dev=np.sqrt(np.maximum(0,ndi.uniform_filter(lum**2,size=5)-avg**2))
 green=(g>r*1.035)&(g>b*.995)&(lum<132)&(lum>25)
 green=ndi.binary_closing(green,iterations=1);green=ndi.binary_opening(green,iterations=1)
 dist=ndi.distance_transform_edt(green)
 peak=(dist==ndi.maximum_filter(dist,size=7))&(dist>=1.8)&(dist<=9)&(dev>5.8)
 # Exclude contiguous forests, buildings, water and road corridors.
 yy,xx=np.nonzero(peak); order=np.argsort(dist[yy,xx])[::-1];occupied=set()
 for k in order:
  u,v=int(xx[k]),int(yy[k]);E=e+(u+.5)*res*2;N=n+size-(v+.5)*res*2
  x,z=world(E,N);x,z=float(x),float(z)
  if math.hypot(x,z)>5500 or x*x+z*z>15000**2:continue
  if ft.query(Point(E,N),predicate='intersects').size:continue
  cell=(round(x/4),round(z/4))
  if any((cell[0]+a,cell[1]+b) in occupied for a,b in [(0,0),(-1,0),(1,0),(0,-1),(0,1)]):continue
  occupied.add(cell)
  diameter=round(float(np.clip(dist[v,u]*2*res*2,3.8,14)),1)
  t=tiles.setdefault(f'{math.floor(x/384)},{math.floor(z/384)}',[[],[],[],[],[],[],[],[]])
  t[7].append(['canopy',round(x*2),round(z*2),str(diameter)])
  counts['canopy_candidates']+=1
 print(dict(counts),flush=True)
d['stats']['v4_ortho']=dict(counts,tiles=len(cover),area_km2=len(cover)*4);d['stats']['tiles']=len(tiles)
Path('src/orthoCoverage.json').write_text(json.dumps(cover,separators=(',',':'))+'\n')
with gzip.open('research/roof-colors-v4.csv.gz','wt',encoding='utf-8',newline='') as f:
 w=csv.writer(f);w.writerow(['building_id','name','sampled_rgb','usable_pixels','median_abs_deviation','ORT10LT_tile']);w.writerows(records)
b=gzip.compress(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode(),compresslevel=8,mtime=0)
for a in zone.glob('zone*.bin'):a.unlink()
for i in range(0,len(b),126000):(zone/f'zone{i//126000}.bin').write_bytes(b[i:i+126000])
(zone/'zone.json').write_text(json.dumps({'parts':math.ceil(len(b)/126000),**d['stats']},ensure_ascii=False,indent=2))

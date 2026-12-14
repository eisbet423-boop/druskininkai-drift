"""Generate coarse surface-class field, never aerial textures. CC BY 4.0 ORT10LT."""
import sys,json,gzip,math
from pathlib import Path
import numpy as np
from PIL import Image
from pyproj import Transformer
from scipy import ndimage
import shapely as sh
from shapely.geometry import Polygon
p=Path(sys.argv[1]);zone=Path('public');stats=json.loads((zone/'zone.json').read_text())
d=json.loads(gzip.decompress(b''.join((zone/f'zone{i}.bin').read_bytes() for i in range(stats['parts']))));tiles=d['tiles']
fwd=Transformer.from_crs(4326,3346,always_xy=True)
a=np.arange(128,dtype=np.float64)*3+1.5
xx,zz=np.meshgrid(a,a)
fields={}
for key,t in tiles.items():
 i,j=map(int,key.split(','));x=i*384;z=j*384
 if math.hypot(x+192,z+192)>6000:continue
 E,N=fwd.transform(23.98+(xx+x)/65490,54.015-(zz+z)/111315)
 fields[key]=(E,N,np.zeros((128,128),dtype=np.uint8))
for e,n,size,name in json.loads((p/'index.json').read_text()):
 # We use only photometric classes at 3m intervals. Low pixel-count texture is NOT copied.
 im=np.asarray(Image.open(p/name).convert('RGB').resize((1000,1000),Image.Resampling.BOX)).astype(np.float32)
 r,g,b=im.transpose(2,0,1);bright=(r+g+b)/3
 green=(g>r*1.05)&(g>b*1.035)
 gray=(bright>83)&(np.maximum(np.maximum(r,g),b)-np.minimum(np.minimum(r,g),b)<36)&~green
 tan=(r>g*1.025)&(g>b*1.035)&(bright>100)&(r-b<82)
 clas=np.zeros((1000,1000),dtype=np.uint8)
 clas[green&(bright>116)]=1
 clas[green&(bright<=116)]=2
 clas[gray]=3
 clas[tan]=4
 clas=ndimage.median_filter(clas,size=3)
 for key,(E,N,D) in fields.items():
  valid=(E>=e)&(E<e+size)&(N>n)&(N<=n+size)
  if not valid.any():continue
  D[valid]=clas[np.clip(((n+size-N[valid])/2).astype(int),0,999),np.clip(((E[valid]-e)/2).astype(int),0,999)]
count=0
for key,(_,_,D) in fields.items():
 if np.count_nonzero(D)<20:continue
 t=tiles[key]
 while len(t)<9:t.append(None)
 t[8]=(D+48).tobytes().decode('ascii');count+=1
# Digitised paved forecourt of IKI from the orthophoto, checked against Aug 2026 street view.
# Split polygon along chunk borders so parking and road painting remain stable.
paved=[[(652,377),(675,389),(724,416),(735,395),(681,367),(662,357)]]
for poly in paved:
 g=Polygon(poly).buffer(0)
 for i in range(math.floor(g.bounds[0]/384),math.floor(g.bounds[2]/384)+1):
  for j in range(math.floor(g.bounds[1]/384),math.floor(g.bounds[3]/384)+1):
   cut=g.intersection(sh.box(i*384,j*384,(i+1)*384,(j+1)*384))
   if cut.geom_type!='Polygon' or cut.area<5:continue
   t=tiles[f'{i},{j}']
   ring=[round(c*2) for pair in cut.exterior.coords for c in pair]
   if [ring] not in t[4]:t[4].append([ring])
d['stats']['v4_ortho']['surface_class_chunks']=count
d['stats']['v4_ortho']['manual_parking_polygons']=len(paved)
d['stats']['tiles']=len(tiles)
b=gzip.compress(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode(),compresslevel=8,mtime=0)
for a in zone.glob('zone*.bin'):a.unlink()
for i in range(0,len(b),126000):(zone/f'zone{i//126000}.bin').write_bytes(b[i:i+126000])
(zone/'zone.json').write_text(json.dumps({'parts':math.ceil(len(b)/126000),**d['stats']},ensure_ascii=False,indent=2))
print(count,'surface-class chunks',flush=True)

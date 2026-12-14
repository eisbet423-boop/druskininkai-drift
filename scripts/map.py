"""Generate gzipped spatial chunks from OSM extracts and four Skadi tiles."""
from pathlib import Path
import math, gzip, json,sys,collections
import numpy as np
from scipy.ndimage import gaussian_filter
import shapely as sh
from shapely import affinity
src=Path(sys.argv[1])
dest=Path("public")
size=384
clip=sh.Point(0,0).buffer(15000,quad_segs=128)
tiles={}
seen=set()
stats=collections.Counter()
def tile(i,j):return tiles.setdefault(f'{i},{j}',[[],[],[],[],[],[],[],[]])
def flat(points):
 return [round(c*2) for pt in points for c in pt[:2]]
def parts(shape):
 if shape.geom_type.startswith('Multi') or shape.geom_type=='GeometryCollection':
  for p in shape.geoms:yield from parts(p)
 else: yield shape
def cells(bounds,pad):
 x,y,u,v=bounds
 for i in range(math.floor((x-pad)/size),math.floor((u+pad)/size)+1):
  for j in range(math.floor((y-pad)/size),math.floor((v+pad)/size)+1):
   yield i,j,sh.box(i*size-pad,j*size-pad,(i+1)*size+pad,(j+1)*size+pad)
for country in ['lt','by','paths']:
 for row in open(src/(country+'.ndjson')):
  k,id,t,g=json.loads(row)
  if (k,id) in seen:continue
  seen.add((k,id))
  a=affinity.affine_transform(sh.geometry.shape(g),[65490,0,0,-111315,-23.98*65490,54.015*111315])
  if not a.is_valid:a=sh.make_valid(a)
  if a.is_empty or not a.intersects(clip):continue
  name=t.get('name','')
  if k in ('stop','tree','bench','fuel'):
   tile(math.floor(a.x/size),math.floor(a.y/size))[7].append([k,round(a.x*2),round(a.y*2),name])
   stats[k]+=1
   continue
  if k in ('walk','fence','rail'):
   typ= (1 if t.get('highway')=='pedestrian' else 2 if t.get('highway')=='cycleway' else 3 if t.get('surface') in ('ground','dirt','earth','sand') else 0) if k=='walk' else 4 if k=='fence' else 5
   if t.get('area')=='yes':typ=6
   if t.get('bridge')=='yes':typ=7
   if name=='Vilniaus al.' and typ==1:typ=8
   stats[k]+=1
   a=a.intersection(clip).simplify(.35)
   for i,j,b in cells(a.bounds,8):
    for line in parts(a.intersection(b)):
     if line.geom_type=='LineString' and line.length>1:tile(i,j)[6].append([typ,name,flat(line.coords)])
   continue
  if k=='building':
   for p in parts(a):
    if p.area<22 or t['building'] in ('roof','greenhouse','ruins'):continue
    r=p.minimum_rotated_rectangle
    x,z=r.centroid.coords[0]
    u,v,w=list(r.exterior.coords)[:3]
    if math.dist(u,v)<math.dist(v,w):u,v,w=w,v,u
    width,depth=math.dist(u,v),math.dist(v,w)
    if depth<2:continue
    angle=math.atan2(v[1]-u[1],v[0]-u[0])
    try:levels=max(1,min(14,int(t['building:levels'])))
    except:levels=1+(id%2) if width<24 else 2+id%4
    style={336992740:3,537120850:4,337028316:5,76210468:6}.get(id,2 if t['building'] in ('warehouse','industrial','retail','garage','garages') else int(width>=22 or levels>2))
    shp=p.simplify(.18)
    rings=[flat(r.coords) for r in [shp.exterior,*shp.interiors]]
    label={336277172:'AQUA',336992740:'Švč. Mergelės Marijos bažnyčia',76210482:'Cerkvė',537120850:'Vila „Linksma“',349075658:'Grand SPA Lietuva',337028316:'Snow Arena',565364008:'Autobusų stotis'}.get(id,name)
    if t['building'] in ('house','detached','semidetached_house','bungalow','cabin','farm'):style=0
    if t['building'] in ('garage','garages','shed','barn','industrial','warehouse'):style=2;levels=1
    if t['building']=='apartments':style=1
    levels={336277172:3,336992740:4,76210482:2,537120850:2,337028316:5,76210470:2,565364008:2,349075646:6,565363964:6,337027226:5}.get(id,levels)
    tile(math.floor(x/size),math.floor(z/size))[1].append([round(x*2),round(z*2),round(width*2),round(depth*2),round(angle*1000),levels,style,rings,label,id,t.get("building:colour",""),t.get("roof:colour",""),t.get("roof:shape","")])
    stats[k]+=1
   continue
  a=a.intersection(clip)
  if k=='line':
   if 'waterway' in t:
    if 'tunnel' in t:continue
    if name in ('Nemunas','Нёман','Неман'):continue
    a=a.buffer(4 if name=='Ratnyčėlė' else 1.8,quad_segs=2)
    k='water'
   else:
    h=t.get('highway','cable')
    typ= -1 if h=='cable' else 0 if h=='track' else 1 if h=='service' else 2 if h in ('residential','living_street','unclassified') else 4 if t.get('junction')=='roundabout' else 3
    if typ==0 and a.length<45:continue
    flags=int('bridge' in t and t['bridge']!='no')+2*int(t.get('surface') in ('gravel','ground','unpaved','dirt','sand','compacted') or typ==0)
    try:lanes=int(t.get('lanes','0'))
    except:lanes=0
    try:rw=float(t['width'].replace(' m',''))
    except:rw=(3.25*lanes+.7 if lanes>0 else [3.3,4,5.9,7.6,6.6][typ])
    if t.get('oneway')=='yes' and lanes<2 and typ==3:rw=4.8
    rw=round(min(19,max(3.1,rw)),1)
    if t.get('sidewalk') in ('both','yes','left','right'):flags+=4
    if t.get('oneway')=='yes':flags+=8
    stats['km']+=a.length/1000 if typ>=0 else 0
    stats['bridge']+=flags%2
    stats['roundaboutWays']+=int(t.get('junction')=='roundabout')
    stats['roads' if typ>=0 else 'cable']+=1
    a=a.simplify(.65)
    for i,j,b in cells(a.bounds,24):
     for line in parts(a.intersection(b)):
      if line.geom_type=='LineString' and line.length>0.6:
       tile(i,j)[0].append([typ,flags,name,flat(line.coords),rw])
    continue
  stats[k]+=1
  a=a.simplify(1 if k in ('lot','water') else 3)
  for i,j,b in cells(a.bounds,0):
   for p in parts(a.intersection(b)):
    if p.area<4:continue
    tile(i,j)[{'wood':2,'water':3,'lot':4,'park':5}[k]].append([flat(r.coords) for r in [p.exterior,*p.interiors]])
grid=np.arange(-15424,15425,32)
lat,lon=54.015-grid/111315,23.98+grid/65490
dem=np.zeros((len(grid),len(grid)))
for y in (53,54):
 for x in (23,24):
  with gzip.open(src/f'N{y}E0{x}.hgt.gz') as f:raw=np.frombuffer(f.read(),dtype='>i2').reshape((3601,3601))
  yy,xx=np.floor(lat)==y,np.floor(lon)==x
  dem[np.ix_(yy,xx)]=raw[np.ix_(np.rint((1+y-lat[yy])*3600).astype(int),np.rint((lon[xx]-x)*3600).astype(int))]
dem[dem<0]=90
dem=gaussian_filter(dem,2.4)[::2,::2]
stats['km']=round(stats['km'])
stats['tiles']=len(tiles)
print(stats,dem.min(),dem.max())
out=json.dumps(dict(tiles=tiles,stats=stats,heights=np.rint(dem*2).astype(int).flatten().tolist()),ensure_ascii=False,separators=(',',':')).encode()
data=gzip.compress(out,compresslevel=8,mtime=0)
print(len(out),len(data))
for old in dest.glob('zone*.bin'):old.unlink()
for i in range(0,len(data),126000): (dest/f'zone{i//126000}.bin').write_bytes(data[i:i+126000])
(dest/'zone.json').write_text(json.dumps({'parts':math.ceil(len(data)/126000),**stats},indent=2))

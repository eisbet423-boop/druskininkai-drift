"""Append mapped overhead line and pole geometry from the original OSM PBFs."""
import math,json,gzip,sys
from pathlib import Path
import osmium as o
import shapely as sh
from shapely import affinity
dest=Path('public');stats=json.loads((dest/'zone.json').read_text())
d=json.loads(gzip.decompress(b''.join((dest/f'zone{i}.bin').read_bytes() for i in range(stats['parts']))))
tiles=d['tiles'];factory=o.geom.GeoJSONFactory();seen=set();counts={'line':0,'pole':0}
circle=sh.Point(0,0).buffer(15000,quad_segs=128)
def tile(x,z):
 return tiles.setdefault(f'{math.floor(x/384)},{math.floor(z/384)}',[[],[],[],[],[],[],[],[]])
for t in tiles.values():
 t[6]=[r for r in t[6] if r[0] not in [9,10]]
 t[7]=[r for r in t[7] if r[0] not in ['power_pole','power_tower']]
for fn in sys.argv[1:]:
 for obj in o.FileProcessor(fn).with_locations().with_filter(o.filter.KeyFilter('power')):
  t=obj.tags.get('power');key=(obj.id,obj.is_node())
  if key in seen:continue
  if obj.is_node() and t in ('pole','tower'):
   if not obj.location.valid():continue
   x,z=(obj.lon-23.98)*65490,(54.015-obj.lat)*111315
   if x*x+z*z>15000**2:continue
   tile(x,z)[7].append(['power_'+t,round(x*2),round(z*2),'']);seen.add(key);counts['pole']+=1
  if obj.is_way() and t in ('minor_line','line'):
   try:
    g=affinity.affine_transform(sh.geometry.shape(json.loads(factory.create_linestring(obj))),[65490,0,0,-111315,-23.98*65490,54.015*111315])
   except RuntimeError:continue
   if not g.intersects(circle):continue
   g=g.intersection(circle);seen.add(key);counts['line']+=1
   parts=[g] if g.geom_type=='LineString' else list(g.geoms)
   for g in parts:
    if g.geom_type!='LineString':continue
    for A,B in zip(g.coords,list(g.coords)[1:]):
     # Store whole spans under midpoint owner; endpoints stay GIS-exact.
     if math.dist(A,B)>.5:
      tile((A[0]+B[0])/2,(A[1]+B[1])/2)[6].append([9 if t=='minor_line' else 10,'',[round(A[0]*2),round(A[1]*2),round(B[0]*2),round(B[1]*2)]])
d['stats']['overhead_power_ways']=counts['line'];d['stats']['mapped_power_poles_towers']=counts['pole'];d['stats']['tiles']=len(tiles)
b=gzip.compress(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode(),compresslevel=8,mtime=0)
for p in dest.glob('zone*.bin'):p.unlink()
for i in range(0,len(b),126000):(dest/f'zone{i//126000}.bin').write_bytes(b[i:i+126000])
(dest/'zone.json').write_text(json.dumps({'parts':math.ceil(len(b)/126000),**d['stats']},ensure_ascii=False,indent=2));print(counts)

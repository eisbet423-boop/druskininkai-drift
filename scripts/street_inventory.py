"""V4 enrich V3 chunks using OSM source tags and public-space features, radius 15 km.
Run with: python scripts/street_inventory.py ../data/lt.pbf ../data/by.pbf
Uses the original extracts alongside PBFs. Re-runnable.
"""
import json,gzip,math,sys,collections,csv
from pathlib import Path
import osmium as o
import shapely as sh
from shapely.geometry import LineString,Point,Polygon
zone=Path('public'); stats=json.loads((zone/'zone.json').read_text())
d=json.loads(gzip.decompress(b''.join((zone/f'zone{i}.bin').read_bytes() for i in range(stats['parts']))));tiles=d['tiles']
def xy(lon,lat):return ((lon-23.98)*65490,(54.015-lat)*111315)
def tile(x,z):return tiles.setdefault(f'{math.floor(x/384)},{math.floor(z/384)}',[[],[],[],[],[],[],[],[]])
def coords(p):return list(zip([x/2 for x in p[::2]],[z/2 for z in p[1::2]]))
def flat(g):return [round(c*2) for p in g.coords for c in p]
def save():
 b=gzip.compress(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode(),compresslevel=8,mtime=0)
 for p in zone.glob('zone*.bin'):p.unlink()
 for i in range(0,len(b),126000):(zone/f'zone{i//126000}.bin').write_bytes(b[i:i+126000])
 (zone/'zone.json').write_text(json.dumps({'parts':math.ceil(len(b)/126000),**d['stats']},ensure_ascii=False,indent=2))
# Metadata on road segments: find matching real OSM way by fraction of line inside a 1.1 m buffer.
rows=[]; geoms=[]; node_features=[]; names=collections.defaultdict(list); bindex=[]
for f in sys.argv[1:]:
 for l in open(Path(f).with_suffix('.ndjson')):
  k,id,t,g=json.loads(l)
  if k=='line' and 'highway' in t:
   try:geom=LineString([xy(*p[:2]) for p in g['coordinates']])
   except Exception:continue
   if geom.length<.5:continue
   geoms.append(geom);rows.append((id,t))
index=sh.STRtree(geoms);total=collections.Counter();roadmeta={}
for _,tiledata in list(tiles.items()):
 tiledata[6]=[r for r in tiledata[6] if r[0] not in [11,12,13,14]]
 tiledata[7]=[r for r in tiledata[7] if not r[0].startswith('v4_')]
 for r in tiledata[0]:
  del r[5:]
  if r[0]<0:continue
  p=LineString(coords(r[3]))
  if p.length<.4:continue
  best=None; best_score=.7
  for i in index.query(p.buffer(1.5)):
   id,t=rows[i]
   if r[2] and t.get('name','')!=r[2]:continue
   overlap=p.intersection(geoms[i].buffer(1.1)).length/p.length
   if overlap>best_score:best_score=overlap;best=i
  if best is None:continue
  id,t=rows[best]; tags={k:t[k] for k in ['lanes','lanes:forward','lanes:backward','turn:lanes','turn:lanes:forward','turn:lanes:backward','surface','lane_markings','sidewalk','sidewalk:left','sidewalk:right','maxspeed','lit','junction','ref','oneway','parking:left','parking:right','parking:both','highway'] if k in t}
  tags['id']=id
  # The geometry from map.py follows the OSM line, but verify direction from projection.
  tags['direction']=1 if geoms[best].project(Point(p.coords[-1]))>=geoms[best].project(Point(p.coords[0])) else -1
  r.append(tags);total['matched_road_segments']+=1
  roadmeta[id]=tags
  for k in ['lanes','sidewalk','maxspeed','lane_markings','turn:lanes','lit']:
   if k in tags:total['segments_with_'+k]+=1
 for b in tiledata[1]:
  if math.hypot(*b[:2])<11000:
   p=Polygon(coords(b[7][0]),[coords(r) for r in b[7][1:]]).buffer(0)
   if p.area>7:bindex.append((b,p))
bi=sh.STRtree([p for b,p in bindex]); seen=set();circle=Point(0,0).buffer(15000,quad_segs=128)
keys=['highway','amenity','barrier','natural','man_made','tourism','historic','shop','traffic_sign','leisure','entrance','information','public_transport']
types={'traffic_signals':'signal','street_lamp':'lamp','stop':'stop_sign','give_way':'yield','mini_roundabout':'mini_roundabout','speed_camera':'speed_camera'}
amen={'waste_basket':'bin','bicycle_parking':'bike','drinking_water':'fountain','fountain':'fountain','shelter':'shelter','recycling':'recycling','parking_entrance':'parking','parking':'parking','charging_station':'charger','post_box':'postbox','telephone':'telephone'}
poi_types={'hotel','guest_house','hostel','motel','pharmacy','bank','bar','pub','clothes','bakery','books','convenience','supermarket','hairdresser','optician','cafe','restaurant','fast_food','florist','butcher','shoes','museum','post_office','dentist','clinic','mall','confectionery','beauty','electronics','jewelry','kiosk','sports','doityourself','hospital','school','kindergarten','marketplace','police','fuel','library','theatre','community_centre','arts_centre','attraction','ice_cream','car_repair','car_parts','hardware','pet','variety_store','department_store','discount','mobile_phone'}
catalog=[]
def add(kind,x,z,name,id,t):
 if x*x+z*z>15000**2:return
 tile(x,z)[7].append(['v4_'+kind,round(x*2),round(z*2),name])
 total['point_'+kind]+=1
 catalog.append([kind,id,round(54.015-z/111315,7),round(23.98+x/65490,7),name,json.dumps(t,ensure_ascii=False,separators=(',',':'))])
for f in sys.argv[1:]:
 print('scanning',f,flush=True)
 for obj in o.FileProcessor(f).with_locations().with_filter(o.filter.KeyFilter(*keys)):
  t=dict(obj.tags); id=obj.id; key=(obj.is_node(),id)
  if key in seen:continue
  kind=None
  if obj.is_node():
   if not obj.location.valid():continue
   x,z=xy(obj.lon,obj.lat)
   if x*x+z*z>15000**2:continue
   seen.add(key)
   h=t.get('highway');a=t.get('amenity');b=t.get('barrier');n=t.get('natural')
   sign=t.get('traffic_sign','')
   if h in types:kind=types[h]
   elif a in amen:kind=amen[a]
   elif b in ('bollard','gate','lift_gate','cycle_barrier'):kind=b
   elif t.get('tourism')=='artwork' or t.get('historic') in ('memorial','monument'):kind='art'
   elif t.get('information') in ('board','map','guidepost'):kind='info'
   elif t.get('entrance') in ('main','yes'):kind='entrance'
   elif sign:kind='sign'
   elif n=='tree':kind='tree'
   elif t.get('man_made')=='flagpole':kind='flagpole'
   if kind:
    name=t.get('name','')
    if kind=='sign':name=sign
    if kind=='tree':
     # Existing 35 mapped trees are replaced by metadata-rich points, not duplicated.
     name='|'.join(t.get(k,'') for k in ('leaf_type','species','height','diameter_crown'))
    if kind=='signal':name=t.get('direction',t.get('traffic_signals:direction',''))
    add(kind,x,z,name,id,t)
   typ=t.get('shop') or a or t.get('tourism')
   name=t.get('name') or t.get('brand')
   if typ in poi_types and name and len(name)<=70:
    p=Point(x,z); ix=bi.query(p,predicate='within')
    if len(ix):
     i=min(ix,key=lambda i:bindex[i][1].area); b=bindex[i][0]
     if all(e[0]!=name for e in names[b[9]]):names[b[9]].append([name,typ,round(x,1),round(z,1)])
    elif math.hypot(x,z)<5500:add('poi',x,z,name,id,t)
  elif obj.is_way():
   h=t.get('highway'); n=t.get('natural'); b=t.get('barrier')
   typ=11 if n=='tree_row' else 12 if b=='hedge' else 13 if b=='railing' else 14 if t.get('leisure')=='flowerbed' or t.get('landuse')=='flowerbed' else None
   if typ is None or not obj.nodes:continue
   if not any(n.location.valid() and 53.86<n.lat<54.17 and 23.72<n.lon<24.24 for n in (obj.nodes[0],obj.nodes[-1])):continue
   try:g=LineString([xy(n.lon,n.lat) for n in obj.nodes if n.location.valid()]).intersection(circle)
   except Exception:continue
   pieces=[g] if g.geom_type=='LineString' else getattr(g,'geoms',[])
   seen.add(key)
   for g in pieces:
    if g.geom_type!='LineString':continue
    for A,B in zip(g.coords,list(g.coords)[1:]):
     if math.dist(A,B)>.5:
      tile((A[0]+B[0])/2,(A[1]+B[1])/2)[6].append([typ,t.get('name',''),[round(A[0]*2),round(A[1]*2),round(B[0]*2),round(B[1]*2)]])
    total['line_'+str(typ)]+=1
# Street name plates from actual connected named streets; location is derived, not surveyed.
# deduplicate intersections within 15 m, avoid crossings on different road levels.
junc=collections.defaultdict(list)
for g,(id,t) in zip(geoms,rows):
 name=t.get('name','')
 if not name or t.get('highway') in ('track','service'):continue
 for x,z in (g.coords[0],g.coords[-1]):
  junc[(round(x*2),round(z*2))].append((name,id,g,t))
jseen=set()
for (x2,z2),items in junc.items():
 nn=sorted(set(e[0] for e in items));x,z=x2/2,z2/2
 if len(nn)<2 or x*x+z*z>15000**2:continue
 bucket=(round(x/15),round(z/15),tuple(nn))
 if bucket in jseen:continue
 jseen.add(bucket)
 add('street',x,z,'|'.join(nn[:2]),0,{'source':'derived OSM named junction'})
# Strip legacy trees only if replaced by actual mapped equivalents.
for t in tiles.values():
 if any(p[0]=='v4_tree' for p in t[7]):t[7]=[p for p in t[7] if p[0]!='tree']
venue_path=Path('src/venues.json');previous=json.loads(venue_path.read_text())
for id,ns in names.items():
 old=previous.setdefault(str(id),[])
 for v in ns:
  if v[0] not in [e[0] for e in old]:old.append(v);total['new_named_venues']+=1
venue_path.write_text(json.dumps(previous,ensure_ascii=False,sort_keys=True,separators=(',',':'))+'\n')
total['all_named_venues']=sum(len(v) for v in previous.values());total['unique_road_ways']=len(roadmeta)
d['stats']['v4_street_inventory']=dict(total);d['stats']['tiles']=len(tiles)
with open('research/street-inventory-v4.csv','w',encoding='utf-8',newline='') as f:
 w=csv.writer(f);w.writerow(['type','osm_id','latitude','longitude','name','source_tags']);w.writerows(catalog)
save();print(dict(total),flush=True)

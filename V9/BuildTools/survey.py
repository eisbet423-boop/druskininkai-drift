"""Run in V9: python BuildTools/survey.py ../gis ../private
Requires numpy, scipy, shapely>=2, opencv-python-headless. No image bytes in the export."""
import csv, cv2, gzip, hashlib, io, json, math, struct, sys, zipfile
from pathlib import Path
from collections import Counter,defaultdict
import numpy as np
from shapely import STRtree,LineString,Point,Polygon,box
from scipy.spatial import cKDTree
folder,out=map(Path,sys.argv[1:]); out.mkdir(exist_ok=True,parents=True)
zips={i.stem:zipfile.ZipFile(i) for i in sorted(folder.glob('DRUSKININKAI_*.zip'))}
assert len(zips)>=11
master=zips['DRUSKININKAI_MASTER_DATA']; plus=zips['DRUSKININKAI_BUILDINGS']
audit=zipfile.ZipFile(folder/'Druskininkai-V8-auditas.zip')
def member(z,s):return next(f for f in z.namelist() if f.endswith(s))
def rows(z,s):return csv.DictReader(io.TextIOWrapper(z.open(member(z,s)),encoding='utf-8-sig'))
def features(name):return json.loads(master.read(member(master,name+'.geojson')))['features']
def local(p):return (round((float(p[0])-23.98)*65490,4),round((54.015-float(p[1]))*111315,4))
def save(name,cols,data):
 with (out/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f);w.writerow(cols.split());w.writerows(data)
gis=Path('game/GIS')
def dat(n):return json.loads(gzip.decompress((gis/(n+'.dat')).read_bytes()[4:]))
sites=dat('routes')['names']
assert sites[25][0]=='Europa Royale · Vilniaus al.'
sites[25][1:3]=[-289.207,-695.361]
loc=cKDTree([s[1:3] for s in sites])
roads=features('10_ROADS/roads')
lines=[LineString([local(p) for p in r['geometry']['coordinates']]) for r in roads]
idx=STRtree(lines)
def road(x,z):
 pt=Point(x,z);i=idx.nearest(pt);l=lines[i];s=l.project(pt)
 a,b=l.interpolate(max(s-.4,0)),l.interpolate(min(s+.4,l.length))
 t=math.atan2(b.y-a.y,b.x-a.x)
 if (pt.y-a.y)*math.cos(t)-(pt.x-a.x)*math.sin(t)>0:t+=math.pi
 return roads[i]['properties'],round(pt.distance(l),4),round(t,4)
build={r['uid']:r for r in rows(master,'BUILDINGS_MASTER.csv')}
byid={r['building_id']:uid for uid,r in build.items()}
special={'-1,-1#10','1,1#2','-4,-5#0','-2,-2#39'}
for r in rows(audit,'points.csv'):
 if r['kind']=='supermarket' and r['matching_uid'] in build:special.add(r['matching_uid'])
cats={u:'landmark' if r['profile'] or u in special else 'background' for u,r in build.items()}
walls=defaultdict(dict);front=defaultdict(dict);occ=defaultdict(list)
records=dat('frontages')
for r in rows(plus,'walls.csv'):
 u=r['uid'];e=int(r['edge']);tile,n=u.split('#')
 if u not in cats:continue
 if cats[u]=='landmark':
  walls[u][e]=[float(r[k]) for k in ['x1','z1','x2','z2','outward_deg']]
 elif int(r['front_candidate']) and float(r['road_m'] or 999)<52 and float(r['road_alignment'] or 0)>.42 and float(r['length'])>=4.2:
  cats[u]='street-facing'
  if n in records.get(tile,{}) and str(records[tile][n][5])==build[u]['building_id']:
   front[tile].setdefault(n,[]).append(e)
assert len(build)==18920
def tilekey(x,z):return f'{math.floor(x/384)},{math.floor(z/384)}'
index=json.loads((gis/'index.json').read_text())
for tile,rs in records.items():
 large=[n for n in rs if float(build[tile+'#'+n]['area_m2'])>=245 and rs[n][1]-rs[n][0]>5]
 if not large:continue
 name,off,size,_=index[tile]
 with open(gis/(name+'.bin'),'rb') as f:
  f.seek(off);data=json.loads(gzip.decompress(f.read(size)))
 for n in large:
  ring=data['b'][int(n)][1][0];poly=Polygon(list(zip(ring[::2],ring[1::2])))
  if not poly.is_valid:continue
  p=poly.centroid;lo,hi=rs[n][:2]
  for a in (9,7,5,4):
   if poly.contains(box(p.x-a,p.y-a,p.x+a,p.y+a)):
    occ[tile].append([round(p.x,2),round(p.y,2),lo+.8,hi-.9,2*a]);break
save('categories','uid building_id address category eave_m height_source roof roof_source road_edges',([u,r['building_id'],r['street']+' '+r['number'],cats[u],r['eave_m'],r['height_source'],r['roof'],r['roof_source'],front.get(u.split('#')[0],{}).get(u.split('#')[1],[])] for u,r in build.items()))
print(Counter(cats.values()),sum(map(len,front.values())),sum(map(len,occ.values())))
# Four corners of reviewed areas, normalized to the image. Identity is from observations, never nearest GPS alone.
review={
 '15838697':('-1,-1#0',0,[(.27,.55),(.65,.535),(.65,.87),(.27,.88)],'lancets;brick;buttresses'),
 '107393791':('-2,-1#12',9,[(.25,.39),(.75,.38),(.76,.60),(.24,.60)],'portico;balustrade;stairs'),
 '140409351':('1,0#21',1,[(.24,.317),(.93,.266),(.93,.544),(.24,.49)],'metal panels;glazed entrance;letters'),
 '55949141':('-1,-3#2',49,[(.32,.37),(.82,.4),(.82,.56),(.32,.54)],'ribbon glazing;metal'),
 '140026807':('0,0#32',2,[(.30,.065),(.94,.15),(.94,.333),(.3,.39)],'shopfront;burgundy cornice'),
 '46963852':('1,0#8',8,[(.59,.18),(.86,.114),(.86,.74),(.59,.71)],'brick;low portal')}
obs={row['building_id']:row for row in rows(plus,'observations.csv')}
def rectify(raw,pts):
 im=cv2.imdecode(np.frombuffer(raw,'uint8'),1)
 m=cv2.getPerspectiveTransform(np.float32(pts)*np.float32(im.shape[1::-1]),np.float32([(0,0),(383,0),(383,159),(0,159)]))
 lab=cv2.cvtColor(cv2.warpPerspective(im,m,(384,160)),cv2.COLOR_BGR2LAB).astype('float32')
 L=lab[:,:,0];field=cv2.GaussianBlur(L,(0,0),24)
 L[:]=np.clip(L-field+np.median(L),0,255)
 edge=np.abs(cv2.Sobel(L,cv2.CV_32F,1,0)).mean(0);bands=[]
 for i in np.argsort(-edge):
  if all(abs(i-j)>16 for j in bands):bands.append(int(i))
  if len(bands)==9:break
 rgb=cv2.cvtColor(lab.astype('uint8'),cv2.COLOR_LAB2RGB)
 return {'rgb':np.median(rgb,axis=(0,1)).astype(int).tolist(),'bands':sorted(bands)}
extra={r['sha256']:r['heading'] for r in rows(zips['DRUSKININKAI_PHOTOS'],'/kartaview_photo_catalog.csv')}
files={Path(f).name:(z,f) for z in zips.values() for f in z.namelist() if f.lower().endswith(('.jpg','.webp','.jpeg'))}
photos=[];palette={};credits=[]
for z in [master]+[zips[k] for k in zips if '_IMAGES_' in k]:
 src='PHOTO_CATALOG.csv' if z==master else 'catalog_'+z.filename.split('_')[-1][:-4]+'.csv'
 for r in rows(z,src):
  file=Path(r['file']); num=file.stem
  arc,f=files[file.name];raw=arc.read(f)
  assert hashlib.sha256(raw).hexdigest()==r['sha256'],f
  lon=r.get('longitude',r.get('lon'));lat=r.get('latitude',r.get('lat'))
  head=r.get('heading') or extra.get(r['sha256'],'')
  subj=r.get('subject_building_id') or r.get('building_id','')
  uid=byid.get(subj,'');status='SUBJECT_ONLY' if uid else 'NO_LOCATION'
  camera=bool(lon and lat); x=y=near=dist=angle=err=e=note=''
  if camera:
   x,y=local([lon,lat]); dd,j=loc.query((x,y));near=sites[j][0];dist=round(dd,1)
   status='CAMERA_ONLY'
  if num in review and z==master:
   uid,e,pts,note=review[num];bid=build[uid]['building_id']
   assert num in obs[bid]['commons_pageids'].split(';') and r['date'] and r['license'].startswith('CC BY')
   a,b,c,d,normal=walls[uid][e]
   angle=round(math.degrees(math.atan2((a+c)/2-x,y-(b+d)/2))%360,1)
   err=round(abs((angle-normal)%360-180),1)
   status='MATERIAL_REFERENCE' if err<=55 else 'SUBJECT_MATERIAL_ONLY'
   palette[uid]=rectify(raw,pts)
   palette[uid].update(page=num,edge=e if err<=55 else None)
   credits.append(' | '.join([r['title'],r['author'],r['date'],r['source_page'],r['license'],r['license_url']]))
   print(num,uid,err,status,palette[uid])
  photos.append([Path(arc.filename).name,f,r['sha256'],r['date'],r['license'],r.get('source_page',r.get('page')),x,y,head,near,dist,subj,uid,e,angle,err,status,note])
save('photos','archive file sha256 date license source x z heading_raw closest_site distance_to_site_m catalog_id subject_uid reviewed_candidate_edge inferred_bearing_deg normal_error_deg status notes',photos)
print('Verified',len(photos),Counter(p[-2] for p in photos));assert len(photos)==2634 and len(palette)==6
(out/'credits.txt').write_text('\n'.join(credits))

street=defaultdict(list);counts=Counter()
def add(k,x,y,*args):
 t=tilekey(x,y)
 if t not in index:return
 street[t].append([k,round(x,2),round(y,2),*args]);counts[k]+=1
for r in rows(audit,'points.csv'):
 k=r['kind'];x,y=float(r['x']),float(r['z'])
 if k not in ('crossing','table','bus_stop','give_way','stop','traffic_signals','tree'):continue
 tags=json.loads(r['tags']);prop,dist,t=road(x,y)
 if k=='bus_stop':add('bus',x,y,t,*[int(tags.get(flag)=='yes') for flag in ['shelter','bench','bin']])
 elif k=='tree':add('tree',x,y,7)
 elif k in ('crossing','table'):add('cross',x,y,t,k,int(tags.get('tactile_paving')=='yes'))
 else:add('island',x,y,t,k)
for src in ('24_STREET_FURNITURE','12_VEGETATION'):
 for a in features(src+'/points'):
  k=a['properties']['kind'];x,y=local(a['geometry']['coordinates'])
  if src=='12_VEGETATION' and k=='v4_street':continue
  if k=='canopy' and loc.query((x,y))[0]<97:
   add('crown',x,y,float(a['properties']['label'] or 7))
  if k in ['bench','v4_street','v4_bike','v4_bin','v4_parking','v4_bollard','v4_fountain']:
   add(k,x,y,road(x,y)[2])
for a in features('21_WATER/water'):
 if a['properties'].get('tile') not in ['-1,-1','-2,-1']:continue
 p=[local(c) for c in a['geometry']['coordinates'][0]]
 for (x,z),(u,v) in zip(p,p[1:]):
  if -555<x<-345 and -169<z<-25 and 2<math.hypot(u-x,v-z)<63 and not(abs(x+384)<.02 and abs(u+384)<.02):add('bank',x,z,u,v)
# Offset guideposts from the two edges of the A4 approach. Positions inferred, never claim a surveyed sign.
for a in lines:
 x,z=sites[6][1:3]
 if a.distance(Point(x,z))>75:continue
 r=roads[idx.nearest(a.interpolate(.45,normalized=True))]['properties']
 if r.get('highway') not in ('trunk','primary','secondary','trunk_link','primary_link') or a.length<22:continue
 for m in np.arange(10,a.length-5,24):
  p=a.interpolate(m)
  if p.distance(Point(x,z))>160:continue
  t=road(p.x,p.y)[2]
  for side in [-1,1]:
   u=p.x-side*5.45*math.sin(t);v=p.y+side*5.45*math.cos(t)
   if road(u,v)[1]>5:add('marker',u,v,t)
# Only centre lines explicitly tagged with sidewalks. Match widths to the shipped roads.
widths={}
for tile in {r['properties']['tile'] for r in roads if r['properties'].get('sidewalk') in ['left','right','both']}:
 if tile not in index:continue
 name,off,size,_=index[tile]
 with open(gis/(name+'.bin'),'rb') as f:
  f.seek(off)
  for r in json.loads(gzip.decompress(f.read(size)))['r']:
   for j in range(2,len(r[1]),2):
    a=tuple(r[1][j-2:j]);b=tuple(r[1][j:j+2]);widths[a,b]=widths[b,a]=r[2]
seen=set()
for r,l in zip(roads,lines):
 meta=r['properties'];tag=meta.get('sidewalk')
 if tag not in ('both','left','right') or meta.get('bridge'):continue
 ps=[tuple(round(n*2)/2 for n in p) for p in l.coords]
 for a,b in zip(ps,ps[1:]):
  if (a,b) not in widths:continue
  length=math.dist(a,b)
  if length<3:continue
  for s in ([-1,1] if tag=='both' else [-1 if tag=='left' else 1]):
   normal=np.array([a[1]-b[1],b[0]-a[0]])*s/length
   if meta.get('direction')==-1:normal*=-1
   offset=normal*(widths[a,b]*.5+.2)
   n=math.ceil(length/2.5)
   for i in range(n):
    x,z=np.array(a)+(np.array(b)-a)*i/n+offset
    u,v=np.array(a)+(np.array(b)-a)*(i+1)/n+offset
    mid=Point((x+u)/2,(z+v)/2)
    if loc.query((x,z))[0]>155 or (round(x,1),round(z,1)) in seen:continue
    if any(lines[j].distance(mid)<widths[a,b]*.5-.25 for j in idx.query(mid,predicate='dwithin',distance=7)):continue
    if min((math.hypot(m[1]-x,m[2]-z) for m in street[tilekey(x,z)] if m[0]=='cross'),default=100)<6.7:continue
    if tilekey(x,z)!=tilekey(u,v):continue
    seen.add((round(x,1),round(z,1)))
    add('walk',x,z,round(u,2),round(v,2),round(normal[0],3),round(normal[1],3))
def site(i,s):
 p,d,t=road(*s[1:3]);x,z=s[1:3]
 nearest=min(build,key=lambda u:math.hypot(float(build[u]['x'])-x,float(build[u]['z'])-z) if cats[u]=='landmark' else 1e9)
 dist=round(math.hypot(float(build[nearest]['x'])-x,float(build[nearest]['z'])-z))
 items=Counter(a[0] for group in street.values() for a in group if math.hypot(a[1]-x,a[2]-z)<125)
 return [i,s[0],x,z,p.get('name') or p.get('label'),p.get('id'),d,nearest if dist<200 else '',dist if dist<200 else '',json.dumps(items),'GIS comparison only']
save('locations','i site x z road id offset_m nearest_landmark_not_identity center_distance_m additions_125m check',[site(i,s) for i,s in enumerate(sites)])
print(counts)
data=json.dumps(dict(street=street,front=front,occ=occ,facades={u:walls[u] for u in list(palette)+['-2,-1#11','-1,-1#10','-4,-5#0','-2,-2#39','-2,-2#1','-1,0#1']},palette=palette),separators=(',',':'),ensure_ascii=False).encode()
(gis/'survey5.dat').write_bytes(struct.pack('<I',len(data))+gzip.compress(data,9,mtime=0))

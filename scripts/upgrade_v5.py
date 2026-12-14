"""Reconcile V4 with all cached GRPK records, derive finer terrain from official
DTM building-centroid statistics and inventory road metadata. No invented measurements.
Run on V4 data: python scripts/upgrade_v5.py ../data"""
import sys,json,gzip,math,collections,base64,csv
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
import shapely as sh
from shapely import affinity
from shapely.geometry import Polygon,Point,LineString,box,shape
src=Path(sys.argv[1]);dest=Path('public')
stats=json.loads((dest/'zone.json').read_text())
d=json.loads(gzip.decompress(b''.join((dest/f'zone{i}.bin').read_bytes() for i in range(stats['parts']))));tiles=d['tiles']
if 'v5' in d['stats']:raise SystemExit('Restore V4 zone first')
def xy(g):return affinity.affine_transform(g,[65490,0,0,-111315,-23.98*65490,54.015*111315])
def poly(b):return sh.make_valid(Polygon([(x/2,y/2) for x,y in zip(b[7][0][::2],b[7][0][1::2])],[[(x/2,y/2) for x,y in zip(r[::2],r[1::2])] for r in b[7][1:]]))
def parts(p):
 if p.geom_type=='Polygon':yield p
 elif hasattr(p,'geoms'):
  for g in p.geoms:yield from parts(g)
def tile(x,z):return tiles.setdefault(f'{math.floor(x/384)},{math.floor(z/384)}',[[],[],[],[],[],[],[]])
def geometry(p):
 p=p.simplify(.14,preserve_topology=True);q=p.minimum_rotated_rectangle;x,z=q.centroid.coords[0];u,v,w=list(q.exterior.coords)[:3]
 if math.dist(u,v)<math.dist(v,w):u,v,w=w,v,u
 return [round(x*2),round(z*2),round(math.dist(u,v)*2),round(math.dist(v,w)*2),round(math.atan2(v[1]-u[1],v[0]-u[0])*1000)],[[round(k*2) for pair in ring.coords for k in pair[:2]] for ring in [p.exterior,*p.interiors]]
allb=[b for t in tiles.values() for b in t[1]]
glist=[poly(b) for b in allb];bt=sh.STRtree(glist)
roads=[LineString(list(zip(np.array(r[3][::2])*.5,np.array(r[3][1::2])*.5))).buffer(max(1.25,min(4.5,r[4]*.31))) for t in tiles.values() for r in t[0] if r[0]>=1]
rt=sh.STRtree(roads)
known=set(int(b[13][4]) for b in allb if len(b)>13 and b[13][4])
count=collections.Counter();samples=[];new=[];catalog=[]
for fn in sorted(src.glob('grpk-part-*.json')):
 for f in json.loads(fn.read_text())['features']:
  p=f['properties'];oid=p['OBJECTID']
  for g in parts(sh.make_valid(xy(shape(f['geometry'])))):
   center=g.centroid;x,z=center.x,center.y
   if x*x+z*z>15000**2:continue
   if p.get('DtmZMedian') and p.get('CovRatio',0)>.55 and 40<p['DtmZMedian']<200:samples.append([x,z,p['DtmZMedian']])
   if oid in known:count['already_linked']+=1;continue
   if g.area<5.5:count['below_area']+=1;continue
   if any(g.intersection(glist[j]).area>min(g.area,glist[j].area)*.10 for j in bt.query(g,predicate='intersects')):count['overlap']+=1;continue
   if any(g.intersection(roads[j]).area>max(2,g.area*.11) for j in rt.query(g,predicate='intersects')):count['road_conflict']+=1;continue
   rect,rings=geometry(g)
   if rect[3]<3:count['narrow']+=1;continue
   med=p.get('BhmMedian') or 0
   # Known footprint even if height coverage is missing; thin fences/paved objects excluded.
   if med and med<1.45:count['low_return']+=1;continue
   use=str(p.get('PASK','')).strip()
   if not med and g.area<12:count['low_confidence_small']+=1;continue
   measured=1.5<=med<=80 and (p.get('CovRatio') or 0)>.45
   ht=med if measured else (3.2 if g.area<80 else 5.8 if g.area<180 else 8.5)
   dtm=p.get('DtmZMedian') or 0
   top=p.get('BsmZPCT90') or (dtm+ht)
   low=p.get('BsmZPCT10') or (dtm+ht)
   gable=measured and top-low>1.3 and rect[3]<48 and ht<13
   e=max(1.8,min(ht-.25,low-dtm+.25)) if gable else max(1.8,ht)
   peak=max(e+.55,min(top-dtm,ht+4)) if gable else e
   kind=2 if g.area<35 else 0 if rect[2]<55 else 1
   b=rect+[max(1,round(e/2.95)),kind,rings,'',-oid,'','','gabled' if gable else 'flat',[round(e,2),round(peak,2),'lidar-quantiles' if measured else 'estimate','inferred',str(oid),use,'','','','GRPK V5 added']]
   tile(x,z)[1].append(b);known.add(oid);new.append(b)
   count['new']+=1;count['new_height_measured' if measured else 'new_height_estimated']+=1
   catalog.append([oid,round(54.015-z/111315,7),round(23.98+x/65490,7),round(g.area,2),use,round(e,2),round(peak,2),b[13][2]])
# Re-assess OSM tags from original extracts, including restrictions, lanes, marking and bridge material.
tags={}; bt_tags={}
for f in ['lt','by']:
 for line in (src/(f+'.ndjson')).open():
  k,i,t,g=json.loads(line)
  if k=='line' and 'highway' in t:tags[i]=t
  if k=='building':bt_tags[i]=t
roadcount=collections.Counter()
for t in tiles.values():
 for r in t[0]:
  if r[0]<0:continue
  meta=r[5] if len(r)>5 else {}
  tg=tags.get(meta.get('id'),{})
  for k in ['oneway','lanes','lanes:forward','lanes:backward','lane_markings','turn:lanes','turn:lanes:forward','turn:lanes:backward','maxspeed','bridge','bridge:structure','layer','access','motor_vehicle','motorcar','service','surface','width','sidewalk','sidewalk:left','sidewalk:right','junction','highway','name','lit','overtaking','change:lanes']:
   if k in tg:meta[k]=tg[k]
  if len(r)==5:r.append(meta)
  roadcount['audited_segments']+=1
  roadcount['explicit_markings' if 'lane_markings' in meta else 'inferred_markings']+=1
  if meta.get('oneway') in ('yes','-1') or meta.get('junction')=='roundabout':roadcount['oneway_segments']+=1
 for b in t[1]:
  tag=bt_tags.get(b[9],{});m=b[13] if len(b)>13 else None
  if m:
   # retain exact tag evidence, no guessed address
   info={k:tag[k] for k in ['addr:street','addr:housenumber','building:material','building:colour','roof:material','roof:colour','building:levels','building:part','building','start_date','building:architecture'] if k in tag}
   if len(b)==14:b.append(None)
   if len(b)==15:b.append(info)
   if info.get('addr:housenumber'):count['address_tags']+=1
# Finer urban DTM: fit residuals of the official building-centroid DTM medians to broad SRTM.
samples=np.array(samples);P=samples[:,:2];h0=np.array(d['heights'],dtype=float).reshape(483,483)*.5
def base(x,z):
 u=np.clip(x/64+241,0,481.999);v=np.clip(z/64+241,0,481.999)
 a=u.astype(int);b=v.astype(int);f=u-a;g=v-b
 return (h0[b,a]*(1-f)+h0[b,a+1]*f)*(1-g)+(h0[b+1,a]*(1-f)+h0[b+1,a+1]*f)*g
res=samples[:,2]-base(*P.T);ok=np.abs(res)<30;P=P[ok];res=res[ok]
tree=cKDTree(P)
def model(P):
 k,idx=tree.query(P,k=10,distance_upper_bound=200)
 valid=np.isfinite(k);w=np.where(valid,1/(k*k+144),0);idx=np.minimum(idx,len(res)-1)
 return (w*res[idx]).sum(axis=1)/np.maximum(w.sum(axis=1),1e-10)*np.clip(1-np.min(k,axis=1)/200,0,1)
grid=np.arange(-4096,4096+16,16);xx,zz=np.meshgrid(grid,grid)
pred=model(np.column_stack([xx.ravel(),zz.ravel()])).reshape(xx.shape)
fine=base(xx,zz)+gaussian_filter(pred,.8)
d['terrainFine']=[-4096,-4096,16,len(grid),np.rint(fine*10).astype(np.int16).ravel().tolist()]
count['DTM_samples']=len(P);count['fine_grid_cells']=fine.size
# Every bridge way is tied to actual OSM geometry (not duplicated clipped tile segments).
bridges=[]
for f in ['lt','by']:
 for line in (src/(f+'.ndjson')).open():
  k,i,t,g=json.loads(line)
  if k!='line' or 'highway' not in t or t.get('bridge','no')=='no':continue
  if t.get('highway') in ('footway','path','cycleway','steps','bridleway'):continue
  line=xy(shape(g))
  for l in [line] if line.geom_type=='LineString' else getattr(line,'geoms',[]):
   if l.length<4 or l.centroid.distance(Point(0,0))>15000:continue
   rw=next((r[4] for tt in tiles.values() for r in tt[0] if r[1]&1 and len(r)>5 and r[5].get('id')==i),6)
   bridges.append([i,t.get('name',''),rw,[round(c*2) for p in l.coords for c in p]])
d['bridges']=bridges;count['bridge_decks']=len(bridges)
# Optionally consume verified forest cadastre cache; classify by dominant species/stand H.
forest_dir=src/'forest-v5';forest=[];forest_ht=[];species={'P':1,'E':2,'B':3,'Bt':3,'Ą':4,'J':3,'D':4,'L':4,'K':4,'U':4,'G':4,'Gl':4,'M':2,'T':4}
for file in sorted(forest_dir.glob('forest-*.json')):
 for f in json.loads(file.read_text())['features']:
  p=f['properties'];h=p.get('H');sp=p.get('VMR')
  if not h or not 1<=h<=42 or not f.get('geometry'):continue
  g=xy(shape(f['geometry']))
  if g.area>4 and g.distance(Point(0,0))<15000:
   forest.append(g);forest_ht.append([species.get(sp,5),round(h)])
if forest:
 ft=sh.STRtree(forest);attr=np.array(forest_ht,dtype=np.uint8)
 for key,t in tiles.items():
  if not t[2] and not any(a[0]=='canopy' for a in t[7]):continue
  i,j=map(int,key.split(','));X,Z=np.meshgrid(i*384+np.arange(24)*16+8,j*384+np.arange(24)*16+8)
  pts=sh.points(X.ravel(),Z.ravel());pair=ft.query(pts,predicate='within')
  if pair.shape[1]==0:continue
  arr=np.zeros((576,2),np.uint8);arr[pair[0]]=attr[pair[1]]
  # index 8 ground class grid, 9 dominant species/stand mean height grid
  if len(t)==8:t.append('')
  t.append(base64.b64encode(arr.tobytes()).decode());count['forest_chunks']+=1
 count['forest_stands']=len(forest)
d['stats']['building']=len(allb)+len(new);d['stats']['tiles']=len(tiles);d['stats']['v5']={**count,**roadcount}
with open('research/added-buildings-v5.csv','w',encoding='utf-8',newline='') as f:
 w=csv.writer(f);w.writerow(['grpk_id','lat','lon','area_m2','use','eave_m','peak_m','height_source']);w.writerows(catalog)
b=gzip.compress(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode(),compresslevel=8,mtime=0)
for a in dest.glob('zone*.bin'):a.unlink()
for i in range(0,len(b),126000):(dest/f'zone{i//126000}.bin').write_bytes(b[i:i+126000])
(dest/'zone.json').write_text(json.dumps({'parts':math.ceil(len(b)/126000),**d['stats']},ensure_ascii=False,indent=2))
print(d['stats']['v5'],flush=True)

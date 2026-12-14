"""Reproducibly integrate the licensed Digital Twin package into a V5 game zone.
Usage from repo root: python scripts/upgrade_v6.py ../digital-twin/output
Requires numpy, scipy, shapely, fiona, rasterio, pyproj, Pillow.
The game coordinate system remains the V5 local WGS84 approximation.
"""
import base64,csv,gzip,io,json,math,sys,collections
from pathlib import Path
import numpy as np
import fiona, rasterio
from rasterio.vrt import WarpedVRT
from rasterio.enums import Resampling
from rasterio.transform import from_origin
from pyproj import Transformer
from shapely.geometry import shape, Point, LineString, box, Polygon
from shapely.ops import transform, unary_union
from shapely import STRtree, make_valid
from PIL import Image
src=Path(sys.argv[1]); dest=Path('public')
stats=json.loads((dest/'zone.json').read_text())
d=json.loads(gzip.decompress(b''.join((dest/f'zone{i}.bin').read_bytes() for i in range(stats['parts']))))
if 'v6' in d['stats']:raise SystemExit('Restore V5 map before re-running.')
tiles=d['tiles']; counts=collections.Counter()
gpkg=src/'geodata/Druskininkai_15km.gpkg'
origin=(23.98,54.015); sx,sz=65490,111315
tr=Transformer.from_crs(3346,4326,always_xy=True)
def to_world(x,y,z=None):
 lon,lat=tr.transform(x,y)
 return (np.asarray(lon)-origin[0])*sx,(origin[1]-np.asarray(lat))*sz
def geom(f):return transform(to_world,shape(f['geometry']))
def parts(g,typ):
 if g.geom_type==typ:yield g
 elif hasattr(g,'geoms'):
  for p in g.geoms:yield from parts(p,typ)
def flat(coords):return [round(c*2) for pt in coords for c in pt[:2]]
def tile(i,j):return tiles.setdefault(f'{i},{j}',[[],[],[],[],[],[],[],[]])
def cells(g,pad=24):
 a,b,c,e=g.bounds
 for i in range(math.floor((a-pad)/384),math.floor((c+pad)/384)+1):
  for j in range(math.floor((b-pad)/384),math.floor((e+pad)/384)+1):
   yield i,j,box(i*384-pad,j*384-pad,(i+1)*384+pad,(j+1)*384+pad)
clip=Point(0,0).buffer(15000,quad_segs=128)
inventory={}
with (src/'geodata/buildings_3d_inventory.csv').open(encoding='utf-8-sig') as f:
 for r in csv.DictReader(f):inventory[(r['building_id'],r['tile'])]=r
photo={}
with (src/'models/facade_observations.csv').open(encoding='utf-8-sig') as f:
 for r in csv.DictReader(f):
  # Correct the input photo/venue linkage: nr. 99 is Maxima; nr. 107 is IKI.
  if r['building_id']=='200030124' and r['commons_pageids']=='140409351':
   r['building_id']='244061888';r['name']='Maxima XX, M. K. Čiurlionio g. 99'
  photo[int(r['building_id'])]=r
rows=[]
for k,t in tiles.items():
 for b in t[1]:
  r=inventory.get((str(b[9]),k))
  if not r: continue
  counts['linked_inventory']+=1
  while len(b)<16:b.append(None if len(b)==14 else {})
  if not b[15]:b[15]={}
  if 'RC point inside polygon (unique floor count)'==r['floor_src']:
   n=int(float(r['floor_count']))
   if 1<=n<=26:
    if b[5]!=n:counts['floor_count_corrected']+=1
    counts['RC_floor_linked']+=1
    b[5]=n;b[15]['floor:source']='RC unique inside footprint'
    # Never overwrite measured LiDAR or tagged height with floor-derived estimates.
    if b[13][2]=='estimate':
     rise=max(0,b[13][1]-b[13][0])
     e=max(2.4,n*2.85+.25)
     b[13][0]=round(e,2);b[13][1]=round(e+rise,2)
     b[13][2]='estimated-from-RC-floors';counts['estimated_height_corrected']+=1
  if r['facade_mat'] and not b[13][7]:b[13][7]=r['facade_mat']
  if r['facade_color'] and not b[10]:b[10]=r['facade_color']
  if r['roof_color'] and not b[11]:b[11]=r['roof_color']
  if int(b[9]) in photo:counts['photo_profiles_matched']+=1
  rows.append([b[9],k,r['name'],r['street'],r['number'],b[5],b[13][0],b[13][1],b[13][2],r['floor_src'],r['geometry_confidence'], 'photo-supported interpretation' if int(b[9]) in photo else 'source tags / estimated'])
# Road coverage: add only previously absent OSM drivable ways, plus conservative
# GRPK gaps. Keep official sidewalks, tracks and unknown road access off the AI graph.
existing_ids=set()
lines=[]
for t in tiles.values():
 for r in t[0]:
  if r[0]>=0 and len(r[3])>=4:
   existing_ids.add(str(r[5].get('id','')) if len(r)>5 else '')
   lines.append(LineString(list(zip(np.array(r[3][::2])*.5,np.array(r[3][1::2])*.5))))
 for a in t[6]:
  if len(a[2])>=4 and a[0] in (0,1,2,3,7,8):
   lines.append(LineString(list(zip(np.array(a[2][::2])*.5,np.array(a[2][1::2])*.5))))
tree=STRtree(lines)
road_added=[]
def add_line(g,typ,flags,name,w,meta):
 g=g.intersection(clip).simplify(.35)
 for l in parts(g,'LineString'):
  if l.length<12:continue
  for i,j,b in cells(l):
   for p in parts(l.intersection(b),'LineString'):
    if p.length>.8:tile(i,j)[0].append([typ,flags,name,flat(p.coords),w,meta])
  road_added.append([meta['id'],name,round(l.length,2),meta.get('source','OSM'),w,meta.get('surface','')])
  counts['added_road_m']+=round(l.length)
with fiona.open(gpkg,layer='roads_centerlines') as f:
 for row in f:
  p=dict(row['properties']);rid=p['osm_id'];tags=json.loads(p['tags'] or '{}');h=p['highway']
  if str(rid) in existing_ids or h not in ('residential','living_street','unclassified','service','primary','secondary','tertiary','trunk','primary_link','secondary_link','tertiary_link','trunk_link','track'):continue
  if tags.get('bridge','no')!='no' or tags.get('tunnel','no')!='no' or tags.get('access') in ('no','private'):continue
  g=geom(row)
  if g.length<25:continue
  near=tree.query(g.buffer(5),predicate='intersects')
  if len(near) and g.difference(unary_union([lines[i].buffer(5) for i in near])).length<g.length*.65:continue
  typ=0 if h=='track' else 1 if h=='service' else 2 if h in ('residential','living_street','unclassified') else 4 if tags.get('junction')=='roundabout' else 3
  flags=2 if h=='track' or p['surface'] in ('gravel','ground','unpaved','dirt','sand','compacted') else 0
  if tags.get('sidewalk') in ('both','yes','left','right'):flags|=4
  if tags.get('oneway')=='yes':flags|=8
  meta={**tags,'id':int(rid),'source':'OSM Digital Twin'}
  try:w=float(tags.get('width','').replace(' m',''))
  except:
   try:w=3.25*int(tags.get('lanes',''))+.7
   except:w=[3.3,4,5.9,7.6,6.6][typ]
  add_line(g,typ,flags,p['name'] or '',round(max(3.1,min(19,w)),1),meta)
  counts['added_OSM_ways']+=1
  lines.extend(parts(g,'LineString'))
tree=STRtree(lines)
with fiona.open(gpkg,layer='grpk_roads') as f:
 for row in f:
  p=dict(row['properties']);a=json.loads(p['attributes'] or '{}')
  if p['code'] not in ('gc2','gc12','gc14','sgc2') or a.get('LYGMUO') not in (0,None):continue
  surface=a.get('DANGA');w=a.get('JPLOTIS') or a.get('PLOTIS')
  if surface not in ('A','B','Ž') or not w or w<3.5:continue
  if not p['name'] and not p['road_ref'] and surface!='A':continue
  g=geom(row)
  if g.length<28:continue
  near=tree.query(g.buffer(7),predicate='intersects')
  if len(near) and g.difference(unary_union([lines[i].buffer(7) for i in near])).length<g.length*.82:continue
  # Do not generate imaginary bridges, freeways, disconnected AI routes or paving.
  if not len(tree.query(g.buffer(12),predicate='intersects')):continue
  name=p['name'] or '';surf={'A':'asphalt','B':'concrete','Ž':'gravel'}[surface]
  meta={'id':-100000000-int(p['objectid']),'source':'GRPK road geometry','surface':surf,'highway':'service','access':'destination','grpk_code':p['code']}
  add_line(g,1,2 if surf=='gravel' else 0,name,round(min(12,w),1),meta)
  counts['added_GRPK_segments']+=1
# Replace prior central 16m grid with consistent 20m terrain over the whole zone;
# use original coarse SRTM outside the valid raster coverage. Store decimeters.
lim=15400;spacing=20;n=lim*2//spacing+1
grid=np.arange(-lim,lim+1,spacing)
xx,zz=np.meshgrid(grid,grid)
u=np.clip(xx/64+241,0,481.999);v=np.clip(zz/64+241,0,481.999)
a=u.astype(int);b=v.astype(int);f=u-a;g=v-b
h0=np.asarray(d['heights'],dtype=np.float32).reshape(483,483)*.5
fallback=(h0[b,a]*(1-f)+h0[b,a+1]*f)*(1-g)+(h0[b+1,a]*(1-f)+h0[b+1,a+1]*f)*g
def transform_for(x,z,meters):
 return from_origin(origin[0]+x/sx,origin[1]-z/sz,meters/sx,meters/sz)
with rasterio.open(src/'rasters/DTM_ground_ESTIMATED_20m.tif') as r:
 with WarpedVRT(r,crs='EPSG:4326',transform=transform_for(-lim-10,-lim-10,20),width=n,height=n,resampling=Resampling.bilinear,nodata=-9999) as vrt:
  fine=vrt.read(1)
good=np.isfinite(fine)&(fine>35)&(fine<250)
counts['DTM_valid_cells']=int(good.sum())
# Smoothly transition across the unsupported DEM extent, without a sudden elevation step.
from scipy.ndimage import distance_transform_edt
blend=np.minimum(1,distance_transform_edt(good)/8)
fine=np.where(good,fine,fallback)*blend+fallback*(1-blend)
d['terrainFine']=[-lim,-lim,spacing,n,np.rint(fine*10).astype(np.int16).ravel().tolist()]
# ORT10LT is licensed CC BY 4.0. Reproject to player-local coordinate grid;
# pack 1.536km atlases. Transparent gaps preserve the existing landclass map.
# Central atlases 1.5m/px; regional 4m/px. Chunk textures decode only on demand.
atlas_size=1536; ortho={}; root=src/'rasters/ortho'
cent= rasterio.open(root/'central_mosaic.vrt'); reg=rasterio.open(root/'regional_mosaic.vrt')
from rasterio.windows import Window
atlas_keys=sorted({(math.floor(int(k.split(',')[0])/4),math.floor(int(k.split(',')[1])/4)) for k in tiles})
# Warp in small windows, each independent from neighboring ones, with exact same transform.
def read_warp(source,x,z,res,N):
 with WarpedVRT(source,crs='EPSG:4326',transform=transform_for(x,z,res),width=N,height=N,resampling=Resampling.bilinear,src_nodata=0,nodata=0) as vrt:
  rgb=vrt.read([1,2,3])
  mask=(rgb.max(axis=0)>5).astype(np.uint8)*255
  return Image.fromarray(np.dstack((rgb.transpose(1,2,0),mask)),'RGBA')
for i,j in atlas_keys:
 x,z=i*atlas_size,j*atlas_size
 # Higher-resolution central data wherever tile intersects the 6km urban mosaic.
 central=x<3500 and x+atlas_size>-2800 and z<2500 and z+atlas_size>-3800
 N=1024 if central else 384; res=atlas_size/N
 try:
  im=read_warp(reg,x,z,res,N)
  if central:
   ci=read_warp(cent,x,z,res,N)
   im.alpha_composite(ci)
  if not im.getchannel('A').getbbox():continue
  out=io.BytesIO();im.save(out,format='WEBP',quality=68,method=3)
  ortho[f'{i},{j}']=base64.b64encode(out.getvalue()).decode('ascii')
  counts['ortho_high_atlases' if central else 'ortho_regional_atlases']+=1
 except Exception as e:raise RuntimeError(f'Ortho atlas {i},{j}') from e
cent.close();reg.close()
d['orthoV6']=ortho
counts['ortho_encoded_bytes']=sum(len(s) for s in ortho.values())
counts['building_total']=sum(len(t[1]) for t in tiles.values());counts['tiles']=len(tiles)
d['stats']['building']=counts['building_total'];d['stats']['tiles']=counts['tiles']
d['stats']['v6']=dict(counts)
Path('research/v6').mkdir(parents=True,exist_ok=True)
with open('research/v6/building-integration.csv','w',encoding='utf-8',newline='') as f:
 w=csv.writer(f);w.writerow(['building_id','tile','name','street','number','floors','eave_m','peak_m','height_source','floor_source','geometry_confidence','facade_status']);w.writerows(rows)
with open('research/v6/added-roads.csv','w',encoding='utf-8',newline='') as f:
 w=csv.writer(f);w.writerow(['id','name','length_m','source','width_m','surface']);w.writerows(road_added)
with open('research/v6/facade_observations.csv','w',encoding='utf-8',newline='') as f:
 w=csv.DictWriter(f,fieldnames=next(iter(photo.values())).keys());w.writeheader();w.writerows(photo.values())
for name in ['STREET_VISUAL_OBSERVATIONS_2017.csv','ROAD_PROFILES_summary.csv','terrain_validation.json']:
 (Path('research/v6')/name).write_bytes((src/'geodata'/name).read_bytes())
(Path('research/v6')/'LICENSES.md').write_bytes((src/'documents/LICENSES.md').read_bytes())
packed=gzip.compress(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode(),compresslevel=6,mtime=0)
for p in dest.glob('zone*.bin'):p.unlink()
for i in range(0,len(packed),126000):(dest/f'zone{i//126000}.bin').write_bytes(packed[i:i+126000])
(dest/'zone.json').write_text(json.dumps({'parts':math.ceil(len(packed)/126000),**d['stats']},ensure_ascii=False,indent=2))
for name in ['building-integration.csv','ROAD_PROFILES_summary.csv']:
 p=Path('research/v6')/name
 p.with_suffix('.csv.gz').write_bytes(gzip.compress(p.read_bytes(),compresslevel=9,mtime=0));p.unlink()
print(json.dumps(counts,ensure_ascii=False,indent=2), 'packed bytes:',len(packed),flush=True)

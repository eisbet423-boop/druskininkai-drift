"""Audit runtime footprints against the GIS archive. Run after BuildTools/survey.py.
python QA/sites.py ../gis ../private
This is an internal consistency test. Angles are not measured camera headings.
"""
import csv, gzip, io, json, math, sys, zipfile
from pathlib import Path
from shapely.geometry import LineString, Point, Polygon

folder, out = map(Path, sys.argv[1:])
gis = Path("game/GIS")
index = json.loads((gis/"index.json").read_text())
master = zipfile.ZipFile(folder/"DRUSKININKAI_MASTER_DATA.zip")
walls = zipfile.ZipFile(folder/"DRUSKININKAI_BUILDINGS.zip")

def table(archive, name):
    member = next(p for p in archive.namelist() if p.endswith("/"+name))
    return csv.DictReader(io.TextIOWrapper(archive.open(member), encoding="utf-8-sig"))

def local(p):
    return ((p[0]-23.98)*65490, (54.015-p[1])*111315)

# Curated archive candidates. A dot denotes an area, route or unresolved target.
# A question mark denotes an uncertain place name, address or function.
refs = """
. -2,-1#12 . . -1,-3#2 -4,-5#0 . . -1,-1#0 -2,-2#0
-1,-2#5 -1,0#4 . -1,-1#10 -1,-1#7 -1,-1#8 -1,-3#2 0,0#63 -1,-1#19? -1,-1#6?
1,1#2 1,0#21 -2,-2#1 -2,-1#11 -2,-1#33 -1,-2#0 -2,-3#2 -1,-3#0 0,-1#1 0,-1#9
5,-1#1 -1,0#1 -2,-2#23 4,-4#0 6,4#0 4,2#0 -2,-1#12 5,-2#5 5,-1#2 3,-3#1
-2,-2#39? 4,-4#6 2,0#5 0,0#32 1,0#1 2,0#0? 0,2#1? 13,-19#0 -21,-22#1 -21,-25#3
-6,9#0 -3,-2#21? 1,0#5? 8,-29#48? -16,16#1 -30,10#0 -3,-3#2? 3,1#5 2,1#0
""".split()
edges = {1:9, 4:3, 5:1, 8:0, 13:9, 21:1, 22:4, 23:1, 31:1, 36:9, 40:2, 43:2}
b = {r['uid']:r for r in table(master, 'BUILDINGS_MASTER.csv')}
parts = {u.rstrip('?'):[] for u in refs if u!='.'}
for r in table(walls, 'walls.csv'):
    if r['uid'] in parts and float(r['length']) >= .5:
        parts[r['uid']].append(r)
locations = list(csv.DictReader((out/'locations.csv').open(encoding='utf-8-sig')))
assert len(locations)==len(refs)==59
contours = {r['properties']['uid']:r for r in json.loads(master.read('DRUSKININKAI_MASTER_DATA/01_BUILDINGS/footprints.geojson'))['features']}
stack = []
for i,(ref,site) in enumerate(zip(refs,locations)):
    assert int(site['i'])==i
    p = Point(float(site['x']),float(site['z']))
    row = dict(i=i, site=site['site'], frame='vietos/view-%d.png'%i, road_id=site['id'],
               status='area' if ref=='.' else 'review' if ref.endswith('?') else 'archive_candidate')
    stack.append(row)
    if ref=='.':
        continue
    uid = ref.rstrip('?')
    obj = b[uid]
    row.update({k:obj[k] for k in ('uid','building_id','name','profile','street','number','eave_m','peak_m','height_source','roof','roof_source')})
    key, slot = uid.split('#')
    src, start, n, _ = index[key]
    with (gis/(src+'.bin')).open('rb') as f:
        f.seek(start)
        identity, rings = json.loads(gzip.decompress(f.read(n)))['b'][int(slot)][:2]
    assert str(identity)==obj['building_id'], uid
    ring=rings[0]
    poly=Polygon(zip(ring[::2],ring[1::2]))
    fp=contours[uid]
    assert fp['properties']['uid']==uid
    ext=Polygon([local(c) for c in fp['geometry']['coordinates'][0]])
    row.update(outline_delta_m=round(ext.boundary.hausdorff_distance(poly.boundary),5),
               viewer_distance_m=round(p.distance(poly),2))
    def angle(w,p=p):
        a,b,c,d,normal = [float(w[k]) for k in ('x1','z1','x2','z2','outward_deg')]
        line=LineString([(a,b),(c,d)])
        delta=math.degrees(math.atan2(p.x-(a+c)/2,(b+d)/2-p.y))-normal
        return abs((delta+180)%360-180),p.distance(line)
    candidates=parts[uid]
    if i in edges:
        chosen=next(w for w in candidates if int(w['edge'])==edges[i])
        row['edge_basis']='model_reference'
    else:
        chosen=min(candidates,key=lambda w:angle(w)[1]+angle(w)[0]*.35)
        row['edge_basis']='geometric_candidate_only'
    intro = {5:(-1401,-1887),8:(-394,-223),36:(-471,-148)}
    if i in intro:
        row['intro_angle_deg']=round(angle(chosen,Point(*intro[i]))[0],1)
    row.update(edge=chosen['edge'],normal_deg=chosen['outward_deg'],
               start_angle_deg=round(angle(chosen)[0],1),road_on_record=chosen['road'])
with (out/'geometry.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.DictWriter(f,fieldnames=list(dict.fromkeys(k for r in stack for k in r)))
    writer.writeheader()
    writer.writerows(stack)
print('Rows',len(stack),'Unique buildings',len(parts),'Max boundary delta',max(r.get('outline_delta_m',0) for r in stack))
print('Model edge versus start (degrees)',[(i,stack[i]['start_angle_deg']) for i in edges])


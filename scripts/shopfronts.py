"""Find named, public-facing OSM facilities inside mapped buildings."""
import gzip, json, math, sys
from pathlib import Path
import osmium as o
import shapely as sh
from shapely.geometry import Point, Polygon
zone=Path("public")
data=json.loads(gzip.decompress(b"".join((zone/f"zone{i}.bin").read_bytes() for i in range(json.loads((zone/"zone.json").read_text())["parts"]))))
buildings=[b for tile in data["tiles"].values() for b in tile[1] if not b[8] and math.hypot(*b[:2]) < 9500]
def points(ring):
 return [(x/2,z/2) for x,z in zip(ring[::2],ring[1::2])]
polys=[Polygon(points(b[7][0]),[points(r) for r in b[7][1:]]).buffer(0) for b in buildings]
tree=sh.STRtree(polys)
names={}
for obj in o.FileProcessor(sys.argv[1]).with_filter(o.filter.EntityFilter(o.osm.NODE)).with_filter(o.filter.KeyFilter('amenity','tourism','shop')):
 if not (53.97<obj.lat<54.06 and 23.90<obj.lon<24.06): continue
 t=obj.tags
 n=t.get("name")
 typ=t.get('shop') or t.get('amenity') or t.get('tourism')
 if typ not in {'hotel','guest_house','hostel','motel','pharmacy','bank','bar','pub','clothes','bakery','books','convenience','supermarket','hairdresser','optician','cafe','restaurant','fast_food','florist','butcher','shoes','museum','post_office','dentist','clinic','mall','confectionery','beauty','electronics','jewelry','kiosk','sports','doityourself'} or not n or len(n)>28:continue
 p=Point((obj.lon-23.98)*65490,(54.015-obj.lat)*111315)
 for i in tree.query(p,predicate='within'):
  b=buildings[i]
  if b[6]==2 and typ in ('guest_house','hotel'):continue
  if all(e[0]!=n for e in names.get(b[9],[])):names.setdefault(b[9],[]).append([n,typ,round(p.x,1),round(p.y,1)])
  break
print(len(names),sum(len(v) for v in names.values()))
Path('src/venues.json').write_text(json.dumps(names,sort_keys=True,ensure_ascii=False,separators=(',',':'))+'\n')

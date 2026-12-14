"""Usage: python scripts/extract.py source.osm.pbf > part.ndjson"""
import osmium as o,json,sys
factory=o.geom.GeoJSONFactory()
f=o.FileProcessor(sys.argv[1]).with_locations().with_areas().with_filter(o.filter.EntityFilter(o.osm.WAY|o.osm.AREA)).with_filter(o.filter.KeyFilter('highway','building','waterway','landuse','natural','leisure','amenity','aerialway'))
def inside(n):
 return n.location.valid() and 53.865<n.lat<54.165 and 23.725<n.lon<24.235
for obj in f:
 t=obj.tags
 if obj.is_way():
  if not (t.get('highway') in 'primary secondary tertiary residential unclassified living_street service trunk primary_link secondary_link tertiary_link trunk_link track motorway'.split() or t.get('waterway') in ('river','stream','canal') or t.get('aerialway')=='gondola') or t.get('area')=='yes':continue
  if not (inside(obj.nodes[0]) or len(obj.nodes)>5 and any(map(inside,obj.nodes))):continue
  kind='line'
 else:
  if 'building' in t:kind='building'
  elif t.get('natural')=='water' or t.get('waterway')=='riverbank' or t.get('landuse') in ('reservoir','basin'):kind='water'
  elif t.get('natural')=='wood' or t.get('landuse')=='forest':kind='wood'
  elif t.get('leisure')=='park':kind='park'
  elif t.get('amenity')=='parking':kind='lot'
  else:continue
  if not any(inside(r[0]) or (kind in ('water','wood') and len(r)>6 and any(map(inside,r))) for r in obj.outer_rings()):continue
 try:g=factory.create_linestring(obj) if obj.is_way() else factory.create_multipolygon(obj)
 except RuntimeError:continue
 print(json.dumps([kind,obj.id,dict(t),json.loads(g)],ensure_ascii=False))

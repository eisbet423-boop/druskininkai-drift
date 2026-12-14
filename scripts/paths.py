"""Extract pedestrian links and street furniture in the Lithuanian part of the map."""
import osmium as o, json,sys
factory=o.geom.GeoJSONFactory()
f=o.FileProcessor(sys.argv[1]).with_locations().with_filter(o.filter.KeyFilter('highway','amenity','barrier','railway','natural','public_transport'))
for obj in f:
 t=obj.tags
 if obj.is_node():
  if not (53.865<obj.lat<54.165 and 23.725<obj.lon<24.235):continue
  kind='stop' if t.get('highway')=='bus_stop' else 'bench' if t.get('amenity')=='bench' else 'tree' if t.get('natural')=='tree' else 'fuel' if t.get('amenity')=='fuel' else None
  if kind: print(json.dumps([kind,obj.id,dict(t),{'type':'Point','coordinates':[obj.lon,obj.lat]}],ensure_ascii=False))
 elif obj.is_way():
  h=t.get('highway')
  kind='walk' if h in ('pedestrian','footway','path','cycleway','steps') else 'fence' if t.get('barrier') in ('fence','hedge','wall','railing') else 'rail' if t.get('railway')=='rail' else None
  if not kind or not obj.nodes[0].location.valid():continue
  if not(53.865<obj.nodes[0].lat<54.165 and 23.725<obj.nodes[0].lon<24.235):continue
  try:g=factory.create_linestring(obj)
  except RuntimeError:continue
  print(json.dumps([kind,obj.id,dict(t),json.loads(g)],ensure_ascii=False))

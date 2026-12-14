"""Collect marked crossing candidates in the same local coordinates as the atlas."""
import json, osmium as o, sys
f=o.FileProcessor(sys.argv[1],o.osm.NODE).with_filter(o.filter.TagFilter(('highway','crossing')))
a=[]
for n in f:
 x=(n.lon-23.98)*65490
 z=(54.015-n.lat)*111315
 if x*x+z*z>15000**2:continue
 if n.tags.get('crossing')=='unmarked' or n.tags.get('crossing:markings')=='no':continue
 if n.tags.get('crossing') not in ('marked','traffic_signals','uncontrolled') and not n.tags.get('crossing:markings'): continue
 a.append([round(x*2),round(z*2),int(n.tags.get('crossing')=='traffic_signals')])
with open('src/crossings.json','w') as stream:json.dump(a,stream)
print(len(a),'crossing candidates')

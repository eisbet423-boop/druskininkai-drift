"""Join the V8 audit to the shipping tile geometry, matching real eave vertices.
Run from V9 with an argument pointing at Druskininkai-V8-auditas.zip.
No photograph, address, name or other private metadata is exported.
"""
from pathlib import Path
import base64,csv,io,zipfile,sys,json,struct,gzip
from collections import defaultdict, Counter
import numpy as np
source=Path("game/GIS")
audit=zipfile.ZipFile(sys.argv[1])
rows=list(csv.DictReader(io.TextIOWrapper(audit.open("buildings.csv"),encoding="utf-8-sig")))
profiles={(r["uid"].split("#")[0],int(r["building_id"])):r for r in rows if r["building_id"].lstrip("-").isdigit()}
result={}
stats=Counter()
index=json.loads((source/"index.json").read_text())
for key,(name,offset,size,raw) in index.items():
 with (source/(name+".bin")).open("rb") as f:
  f.seek(offset)
  d=json.loads(gzip.decompress(f.read(size)))
 if not d["b"]:continue
 cols=defaultdict(list)
 for m in d["parts"]:
  if not m[5]:continue
  ar=np.frombuffer(base64.b64decode(m[6]),"<f4").reshape(-1,3,3)
  mask=np.ptp(ar[:,:,1],axis=1)>1.65
  for x,y,z in ar[mask].reshape(-1,3).tolist():
   cols[round(x,2),round(z,2)].append(y)
 batch={}
 for idx,(id,rings) in enumerate(d["b"]):
  r=profiles.get((key,int(id)))
  if not r or r["valid"]!="True" or r["evidence_updated"]!="GEOMETRY_ONLY" or r["field8_name"] or r["field8_photos"] or r["name"] or r['profile'] or id==565363908:
   stats["protected"]+=1
   continue
  if len(rings)!=1 or len(rings[0])>38 or float(r["area_m2"])<45:
   stats["shape"]+=1
   continue
  ring=rings[0]
  pairs=[]
  for x,z in zip(ring[::2],ring[1::2]):
   levels=cols[x,z]
   if len(levels)>1:pairs.append((round(min(levels),2),round(max(levels),2)))
  if len(pairs)<3:
   stats["no_wall"]+=1
   continue
  ((lo,hi),votes)=Counter(pairs).most_common(1)[0]
  floors=int(r["floors"])
  if votes<3 or not 1<=floors<=9 or not 2.45<=(hi-lo)/floors<=4.6 or abs(hi-lo-float(r['eave_m']))>.65:
   stats["uncertain"]+=1
   continue
  batch[str(idx)]=[lo,hi,floors,int(r["front_edge"] or 0),int(r["roof"]=="flat"),int(id)]
  stats["matched"]+=1
  if key=="-1,-1" and int(id) in (569133480,565364032,565363986,1537213212,596958184):print(id,batch[str(idx)])
 if batch:result[key]=batch
data=json.dumps(result,separators=(',',':')).encode()
out=source/"frontages.dat"
out.write_bytes(struct.pack("<I",len(data))+gzip.compress(data,6,mtime=0))
assert sum(stats.values())==18920,stats
print(len(result),out.stat().st_size,stats)

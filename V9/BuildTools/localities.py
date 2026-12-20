"""V8 hydro area labels + field grade samples for street HUD."""
from pathlib import Path
import base64,zlib,json,gzip,sys,struct
root=Path(sys.argv[1])/'src'
def load(key):
 return json.loads(gzip.decompress(base64.b64decode((root/(key+'.txt')).read_bytes())))
areas={}
for key,rows in load('hydro').items():
 names=[[name,[[v/2 for v in ring] for ring in rings]] for kind,name,rings in rows if kind==4]
 if names:areas[key]=names
slopes={}
for profile in load('survey')[0].values():
 for i in range(0,len(profile),4):
  x,z,a,g=profile[i:i+4]
  if abs(g)>=10:slopes.setdefault(f'{int(x//64)},{int(z//64)}',[]).append([x,z,a,g])
raw=json.dumps([areas,slopes],separators=(',',':'),ensure_ascii=False).encode()
Path('game/GIS/labels.dat').write_bytes(struct.pack('<I',len(raw))+gzip.compress(raw,mtime=0))
print(len(areas),len(slopes))


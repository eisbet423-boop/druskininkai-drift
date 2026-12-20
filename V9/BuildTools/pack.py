from pathlib import Path
import numpy as np, base64, json, gzip, sys, struct, hashlib
root=Path(sys.argv[1])
dst=Path('game/GIS')
def read(k):return json.load(gzip.open(root/(k+'.gz')))
def encode(a):return base64.b64encode(a.tobytes()).decode()
def dump(a):return json.dumps(a,separators=(',',':'),ensure_ascii=False).encode()
def write(k,a):
 v=dump(a)
 (dst/(k+'.dat')).write_bytes(struct.pack('<I',len(v))+gzip.compress(v,5,mtime=0))
main=read('main')
assets=read('assets')
ids={k:hashlib.sha256(v.encode()).hexdigest()[:16] for k,v in assets['textures'].items()}
def fix(m):
 if not m:return
 m[5]=ids.get(m[5],'')
 for i,w in [(6,3),(7,3),(8,2),(9,3)]:
  if not m[i]:continue
  ar=np.frombuffer(base64.b64decode(m[i]),'<f4').reshape(-1,3,w)[:,::-1,:].reshape(-1,w).copy()
  assert np.isfinite(ar).all()
  if i==8:ar[:,1]=1-ar[:,1]
  if i==9:
   ar=np.column_stack([np.clip(ar,0,1),np.ones(len(ar),'f')])
  m[i]=encode(ar)
 return m
for i in range(4):
 car=read('car'+str(i))
 for a in car[1:]:
  for part in a:fix(part)
 write('car'+str(i),car)
write('common',dict(textures={ids[k]:v for k,v in assets['textures'].items()},shapes={k:fix(m) for k,m in assets['shapes'].items()}))
keys=main.pop('keys')
write('routes',main)
def convert(key):
 d=read(key)
 x,z=(int(t)*384 for t in key.split(','))
 d['parts']=[fix(m) for m in d['parts'] if m]
 arrays={}
 for i,a in enumerate(d.pop('items')):
  if not a:continue
  ar=np.array(a).reshape(-1,9)
  if i==6:
   # Crossed foliage already includes a trunk.
   ar=ar[~np.isin(ar[:,0],[0xb7b9aa,0x746451,0x807566])]
  if not len(ar):continue
  if i in (8,9,11,12,13):
   ar=ar[:,[1,2,3,4,5,7]]
   ar[:,0]-=x; ar[:,2]-=z
   a16=np.round(ar*[32,32,32,16,16,256]).clip(-32767,32767).astype('<i2')
   arrays[i]=encode(a16)
  else:
   ar[:,1:7]=np.round(ar[:,1:7],3)
   ar[:,7:]=np.round(ar[:,7:],4)
   arrays[i]=encode(ar.astype('<f4'))
 d['batch']=arrays
 raw=dump(d)
 return gzip.compress(raw,4,mtime=0),len(raw),len(d['b']),len(d['r']),len(d['park'])
total=[0,0,0]
index={}
file=None
from concurrent.futures import ThreadPoolExecutor
partial=int(sys.argv[2]) if len(sys.argv)>2 else len(keys)
with ThreadPoolExecutor(5) as pool:
 for k,(v,n,b,r,p) in zip(keys,pool.map(convert,keys[:partial])):
  if not file or file.tell()+len(v)>1950000:
   if file:file.close()
   name='s%04d'%len(index)
   file=open(dst/(name+'.bin'),'wb')
  index[k]=[name,file.tell(),len(v),n]
  file.write(v)
  total=[total[0]+b,total[1]+r,total[2]+p]
file.close()
(dst/'index.json').write_bytes(dump(index))
print('Tiles, houses, road records, parked cars',len(index),total)


from pathlib import Path
import gzip, json, struct, base64, sys
d=Path("game/GIS")
def record(k):
 a=(d/(k+'.dat')).read_bytes()
 v=gzip.decompress(a[4:])
 assert len(v)==struct.unpack_from('<I',a)[0]
 return json.loads(v)
common=record("common")
def mesh(m):
 assert not m[5] or m[5] in common['textures'],m[5]
 assert len(m[6]) and len(base64.b64decode(m[6]))%36==0
for i in range(4):
 car=record('car'+str(i))
 assert len(car[0])==4
 for parts in car[1:]:
  for part in parts:mesh(part)
ix=json.load(open(d/'index.json'))
n=r=p=0
for key,(name,offset,size,raw) in ix.items():
 with (d/(name+'.bin')).open("rb") as f:
  f.seek(offset)
  data=gzip.decompress(f.read(size))
  assert len(data)==raw
  t=json.loads(data)
  assert len(t['h'])==625 and base64.b64decode(t['im'])[8:12]==b'WEBP'
  for m in t['parts']:mesh(m)
  assert set(t['batch'])<=set(common['shapes'])
  n+=len(t['b']);r+=len(t['r']);p+=len(t['park'])
assert (len(ix),n,r,p)==(4935,18920,12487,1571)
print("OK",len(ix),n,r,p,len(common['textures']))
if len(sys.argv)>1:
 out=Path(sys.argv[1])
 exe=next(out.glob("win/*.exe")).read_bytes()
 assert exe[:2]==b'MZ' and exe[-4:]==b'GDPC'
 hdr=struct.unpack_from('<I',exe,60)[0]
 assert exe[hdr:hdr+6]==b'PE\0\0\x64\x86'
 assert (out/'web/index.wasm').read_bytes()[:4]==b'\0asm'
 assert (out/'web/index.pck').read_bytes()[:4]==b'GDPC'
 print("PE AMD64 with embedded PCK, WASM and web PCK OK")

# index into the unmodified V8 common member
payload=gzip.decompress((d/'common.dat').read_bytes()[4:])
ofs,spans=json.loads((d/'ranges.json').read_text())
assert json.loads(b'{'+payload[ofs:])['shapes']==common['shapes']
assert set(spans)==set(common['textures'])
for k,(a,b) in spans.items():assert payload[a:b].decode()==common['textures'][k]
survey=record('survey5')
assert len(survey['palette'])==6 and survey['palette']['1,0#21']['edge']==1
assert len(record('routes')['names'])==59
assert all(k in ix for k in survey['street'])
assert sum(len(items) for items in survey['front'].values())==4383
print('Lazy ranges, shapes, references, road frontage count and tile keys OK')

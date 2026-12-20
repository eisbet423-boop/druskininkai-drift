"""Package Godot Web for static hosts with per-file limits."""
from pathlib import Path
import shutil,json,sys,hashlib
source=Path(sys.argv[1])
dest=Path(sys.argv[2])
dest.mkdir(parents=True,exist_ok=True)
table={}
for f in source.iterdir():
 if f.suffix not in ('.pck','.wasm'):
  shutil.copyfile(f,dest/f.name)
  continue
 chunks=[]
 with open(f,'rb') as stream:
  while data:=stream.read(12*1024*1024):
   name=hashlib.sha256(data).hexdigest()[:20]+'.bin'
   (dest/name).write_bytes(data)
   chunks.append(name)
 table[f.name]=[f.stat().st_size,chunks]
script="""<script>
(() => {
 const assets=TABLE;
 const original=globalThis.fetch.bind(globalThis);
 globalThis.fetch=async (input,opts)=>{
  const u=new URL(input instanceof Request ? input.url : input,document.baseURI);
  const name=u.pathname.split('/').pop();
  if(u.origin!==location.origin || !Object.hasOwn(assets,name))return original(input,opts);
  const [length,parts]=assets[name];
  let n=0;
  const stream=new ReadableStream({
   async pull(controller){
    if(n===parts.length){controller.close();return;}
    const r=await original(new URL(parts[n++],u),opts);
    if(!r.ok)throw Error('HTTP '+r.status+' / '+parts[n-1]);
    controller.enqueue(new Uint8Array(await r.arrayBuffer()));
   }
  });
  return new Response(stream,{headers:{'Content-Type':name.endsWith('.wasm')?'application/wasm':'application/octet-stream','Content-Length':String(length)}});
 };
})();
</script>""".replace('TABLE',json.dumps(table))
p=dest/'index.html'
html=p.read_text()
tag='<script src="index.js"></script>'
assert tag in html
p.write_text(html.replace(tag,script+'\n'+tag))
for name,(length,parts) in table.items():
 assert b''.join((dest/p).read_bytes() for p in parts)==(source/name).read_bytes()


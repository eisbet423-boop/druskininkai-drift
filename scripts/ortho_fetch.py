"""CC BY 4.0 ORT10LT aerial map; source photos stay outside the game repository."""
import pathlib, io, json, concurrent.futures, sys
import requests
from PIL import Image
from pyproj import Transformer
dest=pathlib.Path(sys.argv[1]); dest.mkdir(parents=True,exist_ok=True)
xy=Transformer.from_crs(4326,3346,always_xy=True)
cx,cy=xy.transform(23.98,54.015)
# 6x6 km around the town including Ratnyčia, Eglė and Snow Arena.
x0=int(cx//2000)*2000-2000;y0=int(cy//2000)*2000-2000
url='https://www.geoportal.lt/arcgis/rest/services/NZT/ORT10LT_2024_2026/MapServer/export'
def download(ij):
 i,j=ij; x,y=x0+2000*i,y0+2000*j
 fname=dest/f'{x}_{y}.jpg'
 if fname.exists():
  try:
   im=Image.open(fname);im.verify();return [x,y,2000,fname.name]
  except Exception:pass
 for attempt in range(2):
  try:
   r=requests.get(url,params=dict(bbox=f'{x},{y},{x+2000},{y+2000}',bboxSR=3346,imageSR=3346,size='4000,4000',format='jpg',f='image',layers='show:6'),timeout=80);r.raise_for_status()
   im=Image.open(io.BytesIO(r.content));assert im.size==(4000,4000)
   im.verify();fname.write_bytes(r.content)
   print(fname,len(r.content),flush=True);return [x,y,2000,fname.name]
  except Exception as e: print('error',ij,e,flush=True)
 return None
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
 rows=list(pool.map(download,[(i,j) for i in range(3) for j in range(3)]))
(dest/'index.json').write_text(json.dumps([r for r in rows if r]))
print('tiles',len([r for r in rows if r]))

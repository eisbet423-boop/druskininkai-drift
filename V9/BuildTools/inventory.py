"""Read all archives, verify CRC, catalog sources and create survey coverage overlay."""
import csv, gzip, hashlib, io, json, zipfile, struct, tempfile, subprocess, sys
from pathlib import Path
from collections import Counter,defaultdict
from PIL import Image
import imageio_ffmpeg
csv.field_size_limit(1<<28)
root=Path(sys.argv[1])
stats=[]
survey=defaultdict(lambda:[0,0,set()])
folders=Path('game/GIS')
with gzip.open('inventory.ndjson.gz','wt') as out:
 for f in sorted(root.glob('*')):
  if not f.is_file(): continue
  ext=Counter()
  h=hashlib.file_digest(f.open('rb'),'sha256').hexdigest()
  if f.suffix=='.zip':
   with zipfile.ZipFile(f) as z:
    for info in z.infolist():
     if info.is_dir():continue
     data=z.read(info)
     k=Path(info.filename)
     e=k.suffix.lower()
     ext[e]+=1
     rec=[f.name,str(k),len(data),hashlib.sha256(data).hexdigest()]
     if e=='.glb':
      assert data[:4]==b'glTF'
      n=struct.unpack_from('<I',data,12)[0]
      mesh=json.loads(data[20:20+n])
      rec.append(len(mesh.get('meshes',[])))
     if e in ('.jpg','.jpeg','.png','.webp'):
      with Image.open(io.BytesIO(data)) as im:
       rec+=list(im.size)
       im.thumbnail((12,12))
       rec.append(im.convert('RGB').resize((1,1)).getpixel((0,0)))
     if e=='.mp4':
      with tempfile.NamedTemporaryFile(suffix='.mp4') as temp:
       temp.write(data);temp.flush()
       frames=subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-i',temp.name,'-vf','scale=1:1','-pix_fmt','rgb24','-f','rawvideo','-'])
       rec.append(len(frames)//3)
       ext['frames']+=rec[-1]
     if e=='.csv':
      n=0
      for n,row in enumerate(csv.DictReader(io.StringIO(data.decode('utf-8-sig','replace'))),1):
       try:
        lat=float(row.get('latitude') or row.get('lat'))
        lon=float(row.get('longitude') or row.get('lon'))
       except (TypeError,ValueError):continue
       if not (53.8<lat<54.23 and 23.6<lon<24.32):continue
       x,z0=(lon-23.98)*65490,(54.015-lat)*111315
       if x*x+z0*z0>15000**2:continue
       tag=row.get('sha256') or str((lat,lon))
       s=survey[f'{int(x//384)},{int(z0//384)}']
       if 'video_seconds' in row:s[1]+=1
       if tag not in s[2]:s[2].add(tag);s[0]+=1
      rec.append(n);ext['rows']+=n
     if e in ('.json','.geojson'):
      try:rec.append(len(json.loads(data)))
      except (ValueError,TypeError):ext['nonstandard_json']+=1
     out.write(json.dumps(rec,ensure_ascii=False)+'\n')
  stats.append([f.name,f.stat().st_size,h,ext])
  print(f.name,ext.most_common(5),flush=True)
json.dump(stats,open('sources.json','w'),indent=2)
json.dump({k:v[:2] for k,v in survey.items()},open(folders/'survey.json','w'))
with open('DATA_INVENTORY.md','w') as f:
 print('# V9 duomenų kilmė\n\n| Šaltinis | MB | GLB | CSV eilutės | JPG ir WebP | MP4 kadrai |\n|---|---:|---:|---:|---:|---:|',file=f)
 for k,n,h,a in stats:print('|',k,'|',round(n/1e6,2),'|',a['.glb'],'|',a['rows'],'|',a['.jpg']+a['.jpeg']+a['.webp'],'|',a['frames'],'|',file=f)
 print('\nŠaltinių kontrolinės sumos pateiktos `sources.json`. `inventory.ndjson.gz` saugo ZIP įrašų kelią, dydį, SHA-256 ir pagal tipą papildomus rodiklius. CSV įrašai gali kartotis. Žaidime GIS indikatorius skaičiuoja su langeliu susietus skirtingus CSV kontrolinius kodus arba taškus ir atskirai vaizdo sekų GPS įrašus. Tai nėra informacija apie patvirtintus fasadus. KartaView MP4 yra nuotraukų sekos. Originalios nuotraukos bei vaizdo įrašai nepakuojami.\n\nGeometrijos šaltinis yra jungtinė V8.2 bazė, kad vienas namas netaptų keliomis sutampančiomis versijomis. Atskiri GLB ir DEM archyvai audituojami, o ne antrą kartą uždedami ant esamos geometrijos. Senesni projektai palikti palyginimui. Naujų požymių, kurių nėra V8.2, automatinis sutapatinimas dar nebaigtas.',file=f)


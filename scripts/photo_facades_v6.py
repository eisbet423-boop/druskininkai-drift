"""Generate small, source-specific facade textures from licensed source crops.
No people/vehicles included; original source photos are not redistributed.
Usage: python scripts/photo_facades_v6.py /path/to/digital-twin/output
"""
import sys,csv
from pathlib import Path
from PIL import Image
src=Path(sys.argv[1]);out=Path('src/assets/facades');out.mkdir(parents=True,exist_ok=True)
photos={r['pageid']:r for r in csv.DictReader(open(src/'media/downloaded_photos_catalog.csv',encoding='utf-8-sig'))}
# Pillow QUAD order: top left, bottom left, bottom right, top right. Coordinates
# refer to the preserved package JPEGs. Avoid pedestrians and third-party posters.
jobs=[
 ('vynoteka-door.webp','140026807',(108,225,108,492,392,489,392,244),(400,448)),
 ('vynoteka-glass.webp','140026807',(533,187,538,428,641,424,641,201),(192,448)),
 ('norfa-cladding.webp','140026533',(10,195,10,575,428,665,428,360),(512,512)),
 ('atgimimo-window.webp','46956067',(764,196,764,318,864,315,864,185),(256,320)),
 ('atgimimo-entrance.webp','46956067',(554,317,556,423,726,422,728,310),(512,320)),
]
with open('research/v6/photo-texture-credits.csv','w',encoding='utf-8',newline='') as f:
 w=csv.writer(f,lineterminator="\n");w.writerow(['game_asset','commons_pageid','author','license','license_url','source_url','modifications','capture_date'])
 for file,id,quad,size in jobs:
  r=photos[id]
  img=Image.open(src/r['file']).convert('RGB')
  tex=img.transform(size,Image.Transform.QUAD,quad,resample=Image.Resampling.BICUBIC)
  tex.save(out/file,'WEBP',quality=90,method=6)
  w.writerow([f'src/assets/facades/{file}',id,r['author'],r['license'],r['license_url'],r['source_page'],'Perspective-reprojected crop, resized, WebP encoded; placement in game interpreted',r['date']])

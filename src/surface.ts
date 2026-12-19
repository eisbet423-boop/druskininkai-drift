import { drainage, asphaltColor, verge } from './gis7'
import * as T from 'three'
import asphaltURL from './assets/asphalt_02.webp?inline'
import pavementURL from './assets/pavement_02.webp?inline'
import earthURL from './assets/grass_path_2.webp?inline'
import { D, areas, path, width, height, orthoAtlases, type Tile } from './map'
export function canvas(w: number, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d', { willReadFrequently: true })!
}
export function texture(c: CanvasRenderingContext2D) {
  const t = new T.CanvasTexture(c.canvas)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
const noise = canvas(256),
  pixels = noise.createImageData(256, 256)
for (let i = 0; i < pixels.data.length; i += 4) {
  const n = 130 + Math.random() * 125
  pixels.data.set([n, n, n, 255], i)
}
noise.putImageData(pixels, 0, 0)
const grit = texture(noise)
grit.colorSpace = T.NoColorSpace
grit.anisotropy = 4
function photographed(url: string) {
  const t = new T.TextureLoader().load(url)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
const asphalt = photographed(asphaltURL),
  pavement = photographed(pavementURL),
  earth = photographed(earthURL)
// Only nearby atlas images are decoded. The atlas payload is part of the
// compressed zone, so the exact same map also runs in offline single-file builds.
const atlasCache = new Map<string, Promise<HTMLImageElement>>()
function atlasImage(key: string) {
  const data = orthoAtlases[key]
  if (!data) return
  const existing = atlasCache.get(key)
  if (existing) {
    atlasCache.delete(key)
    atlasCache.set(key, existing)
    return existing
  }
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = 'data:image/webp;base64,' + data
  })
  atlasCache.set(key, promise)
  while (atlasCache.size > 8) atlasCache.delete(atlasCache.keys().next().value!)
  return promise
}

export const clock = { value: 0 }
export function floorTile(t: Tile, x: number, z: number, res: number) {
  const ctx = canvas(res),
    s = res / D
  ctx.scale(s, s)
  ctx.translate(-x, -z)
  ctx.fillStyle = '#8c9f61'
  ctx.fillRect(x, z, D, D)
  // ORT10LT is reduced to five surface classes at 3 m intervals. No photo pixels
  // or satellite textures are shipped. Mapped polygons and roads take precedence.
  if (t[8] && t[8].length === 128 * 128) {
    const c = canvas(128),
      pixels = c.createImageData(128, 128)
    const palette = [
      [140, 159, 97],
      [152, 165, 101],
      [106, 132, 81],
      [133, 133, 130],
      [170, 160, 139],
    ]
    for (let i = 0; i < t[8].length; i++)
      pixels.data.set(
        [...(palette[t[8].charCodeAt(i) - 48] ?? palette[0]), 255],
        i * 4,
      )
    c.putImageData(pixels, 0, 0)
    ctx.imageSmoothingEnabled = true
    ctx.drawImage(c.canvas, x, z, D, D)
  }
  areas(ctx, t[2], '#637e4c')
  areas(ctx, t[5], '#82a253')
  verge(ctx, x, z, D)
  drainage(ctx, x, z)
  for (const [type, , p] of t[6]) {
    if (type === 4 || type === 5 || type >= 9) continue
    ctx.beginPath()
    path(ctx, p)
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.strokeStyle =
      type === 2 ? '#b47a62' : type === 3 ? '#b5a689' : '#c6baaa'
    ctx.lineWidth = [1.9, 4.2, 2.1, 1.1, 0, 0, 2, 2.8, 8.5][type]
    if (type === 6) {
      ctx.fillStyle = ctx.strokeStyle
      ctx.fill()
    }
    ctx.stroke()
  }
  areas(ctx, t[3], '#307886')
  for (const [kind, , p] of t[6])
    if (kind === 7) {
      ctx.lineWidth = 3.5
      ctx.strokeStyle = '#c9bc9e'
      ctx.beginPath()
      path(ctx, p)
      ctx.stroke()
    }
  for (const b of t[1]) {
    ctx.beginPath()
    path(ctx, b[7][0])
    ctx.lineWidth = 3
    ctx.strokeStyle = '#8c8d78'
    ctx.stroke()
    ctx.fillStyle = '#817e72'
    ctx.fill()
  }
  areas(ctx, t[4], '#858889')
  ctx.lineJoin = ctx.lineCap = 'round'
  const roads = t[0]
    .filter((r) => r[0] >= 0 && !(r[1] & 1))
    .sort((a, b) => a[0] - b[0])
  for (let pass = 0; pass < 2; pass++)
    for (const r of roads) {
      const major = r[0] >= 2,
        gravel = r[1] & 2,
        surface = r[5]?.surface,
        stones =
          surface === 'paving_stones' ||
          surface === 'sett' ||
          surface === 'cobblestone',
        walk = r[5]?.sidewalk
      ctx.strokeStyle = pass
        ? gravel
          ? '#b19977'
          : stones
            ? '#96938a'
            : surface === 'concrete'
              ? '#91918d'
              : asphaltColor(r)
        : major
          ? '#c5bfaf'
          : '#a3a181'
      ctx.lineWidth =
        width(r) +
        (pass
          ? 0
          : walk === 'no' || walk === 'separate'
            ? 0.6
            : r[1] & 4
              ? walk === 'left' || walk === 'right'
                ? 2.5
                : 4.6
              : major
                ? r[2]
                  ? 2.45
                  : 0.85
                : 0.6)
      ctx.beginPath()
      path(ctx, r[3])
      ctx.stroke()
    }
  for (const r of roads) {
    const walk = r[5]?.sidewalk
    if (walk !== 'left' && walk !== 'right') continue
    const p = r[3],
      side = (walk === 'left' ? -1 : 1) * Number(r[5]?.direction ?? 1)
    ctx.strokeStyle = '#c1baab'
    ctx.lineWidth = 1.75
    ctx.beginPath()
    for (let i = 2; i < p.length; i += 2) {
      const U = p[i - 2],
        V = p[i - 1],
        du = p[i] - U,
        dv = p[i + 1] - V,
        len = Math.hypot(du, dv) || 1
      const o = side * (width(r) / 2 + 0.9)
      ctx.moveTo(U + (dv / len) * o, V - (du / len) * o)
      ctx.lineTo(p[i] + (dv / len) * o, p[i + 1] - (du / len) * o)
    }
    ctx.stroke()
  }
  // Wheel paths and pale asphalt shoulders fade into the base material.
  for (const r of roads) {
    if (r[0] < 2 || r[1] & 2) continue
    ctx.beginPath()
    path(ctx, r[3])
    ctx.strokeStyle = 'rgba(31,35,41,.088)'
    ctx.lineWidth = width(r) * 0.81
    ctx.stroke()
    ctx.strokeStyle = 'rgba(208,206,191,.076)'
    ctx.lineWidth = width(r) * 0.58
    ctx.stroke()
    ctx.strokeStyle = 'rgba(49,50,51,.087)'
    ctx.lineWidth = width(r) * 0.29
    ctx.stroke()
  }
  const mask = canvas(160)
  mask.drawImage(ctx.canvas, 0, 0, 160, 160)
  const sample = mask.getImageData(0, 0, 160, 160).data
  function land(u: number, v: number) {
    const i =
      4 *
      (Math.floor(((u - x) / D) * 160) + 160 * Math.floor(((v - z) / D) * 160))
    const r = sample[i],
      g = sample[i + 1],
      b = sample[i + 2]
    return g > r + 15 && g > b + 28 ? (r < 116 ? 2 : 1) : 0
  }
  const map = texture(ctx)
  map.wrapS = map.wrapT = T.ClampToEdgeWrapping
  map.anisotropy = 4
  const mat = new T.MeshLambertMaterial({ map })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.grit = { value: grit }
    shader.uniforms.fastGround = { value: res <= 768 ? 1 : 0 }
    shader.uniforms.timer = clock
    shader.uniforms.asphaltTex = { value: asphalt }
    shader.uniforms.pavingTex = { value: pavement }
    shader.uniforms.earthTex = { value: earth }
    shader.vertexShader =
      'varying vec3 wp;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nwp=position;',
      )
    shader.fragmentShader =
      'varying vec3 wp; uniform sampler2D grit, asphaltTex, pavingTex, earthTex; uniform float timer,fastGround;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
 vec2 p=wp.xz;
 float fleck=texture2D(grit,p*.19).r;
 if(fastGround>.5){
   // A single material sample on Low preserves grit without full layered noise.
   vec3 tint=diffuseColor.rgb;
   float granule;
   if(tint.g>tint.r*1.14 && tint.g>tint.b){
     granule=dot(texture2D(earthTex,p*.13).rgb,vec3(.21,.72,.07));
     diffuseColor.rgb*=clamp(.65+granule*1.6+(.55-fleck)*.22,.55,1.35);
   }else if(tint.b>tint.r && tint.b<tint.r*1.55){
     granule=texture2D(asphaltTex,p*.15).g;
     diffuseColor.rgb*=clamp(.58+granule*3.+(.55-fleck)*.32,.56,1.33);
   }else diffuseColor.rgb*=clamp(.59+fleck*.56,.6,1.16);
 } else {
 float broad=texture2D(grit,p*.013).r;
 float haze=texture2D(grit,p*.0016).r;
 if(diffuseColor.b>diffuseColor.r && diffuseColor.b<diffuseColor.r*1.45){
  float dust=texture2D(grit,p*vec2(.036,.052)).r;
  vec3 aggregate=texture2D(asphaltTex,p*.22).rgb;
  float grain=dot(aggregate,vec3(.2126,.7152,.0722));
  diffuseColor.rgb*=clamp(.65+grain*3.1+(dust-.75)*.45+(haze-.75)*.33,.58,1.45);
 }
 if(diffuseColor.b>diffuseColor.r*2.0 && diffuseColor.g>diffuseColor.r*1.6){
 float wave=texture2D(grit,p*vec2(.014,.092)+vec2(0.,timer*.028)).r;
 diffuseColor.rgb+=vec3(.23,.34,.4)*smoothstep(.85,1.,wave)+vec3(.019,.019,.02)*(1.+sin(p.y*1.5+timer+6.*broad));
 }else{
 if(diffuseColor.r>.39 && diffuseColor.r>diffuseColor.b){
 vec2 v=vec2(p.x*2.,p.y*3.);v.x+=.5*mod(floor(v.y),2.);
 vec2 e=min(fract(v),1.-fract(v));float joint=min(e.x,e.y);
 float stone=dot(texture2D(pavingTex,p*.36).rgb,vec3(.2126,.7152,.0722));
 diffuseColor.rgb*=clamp(.72+stone*1.1,.74,1.22)*(.91+.09*smoothstep(.0,.037,joint));
 }
 if(diffuseColor.g>diffuseColor.r*1.12 && diffuseColor.g>diffuseColor.b*1.3){
 float soil=dot(texture2D(earthTex,p*.25).rgb,vec3(.2126,.7152,.0722));
 diffuseColor.rgb*=clamp(.70+soil*1.65,.72,1.32);
 }
 diffuseColor.rgb*=max(.45,1.+(fleck-.75)*.43+(broad-.75)*.36+(haze-.75)*.45);}
 }
 `,
      )
  }
  const grid = res >= 1280 ? 64 : 48,
    geo = new T.PlaneGeometry(D, D, grid, grid)
      .rotateX(-Math.PI / 2)
      .translate(x + D / 2, 0, z + D / 2)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++)
    pos.setY(i, height(pos.getX(i), pos.getZ(i)))
  geo.computeVertexNormals()
  const ground = new T.Mesh(geo, mat)
  ground.receiveShadow = true
  // Orthophoto is geographically aligned, underneath the authored road, water,
  // sidewalk and parking surfaces. Do not duplicate photographed buildings or
  // road markings. Blend photographed vegetation with the 3D stand canopy.
  const ax = Math.floor(x / (D * 4)),
    az = Math.floor(z / (D * 4))
  const source = atlasImage(ax + ',' + az)
  let disposed = false
  if (source)
    void source
      .then((img) => {
        if (disposed) return
        const px = img.width / 4,
          py = img.height / 4
        const c = canvas(Math.min(res, 512))
        const n = c.canvas.width
        c.drawImage(
          img,
          (x / D - 4 * ax) * px,
          (z / D - 4 * az) * py,
          px,
          py,
          0,
          0,
          n,
          n,
        )
        c.scale(n / D, n / D)
        c.translate(-x, -z)
        c.globalCompositeOperation = 'destination-out'
        c.lineJoin = c.lineCap = 'round'
        c.strokeStyle = '#000'
        for (const r of roads) {
          c.beginPath()
          path(c, r[3])
          c.lineWidth =
            width(r) + (r[5]?.sidewalk === 'no' ? 1.4 : r[1] & 4 ? 5.2 : 2.8)
          c.stroke()
        }
        areas(c, t[3], '#000')
        areas(c, t[4], '#000')
        for (const b of t[1]) {
          c.beginPath()
          for (const ring of b[7]) path(c, ring)
          c.fill('evenodd')
          c.lineWidth = 2.4
          c.stroke()
        }
        for (const [type, , p] of t[6]) {
          if (type === 4 || type === 5 || type >= 9) continue
          c.beginPath()
          path(c, p)
          c.lineWidth = [2.4, 4.8, 2.8, 1.8, 0, 0, 2.8, 4, 9.2][type]
          if (type === 6) c.fill()
          c.stroke()
        }
        // A lower opacity on forest makes aerial canopy and real-time tree shadows
        // complement, rather than compete with, one another.
        areas(c, t[2], 'rgba(0,0,0,0.44)')
        ctx.save()
        ctx.resetTransform()
        ctx.globalAlpha = 0.81
        ctx.drawImage(c.canvas, 0, 0, res, res)
        ctx.restore()
        map.needsUpdate = true
        ground.userData.orthoApplied = true
      })
      .catch(() => {
        /* vector terrain remains valid if a texture fails to decode */
      })
  return {
    ground,
    ctx,
    land,
    cancelOrtho: () => {
      disposed = true
    },
  }
}

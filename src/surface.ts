import * as T from 'three'
import { D, areas, path, width, height, type Tile } from './map'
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
export const clock = { value: 0 }
export function floorTile(t: Tile, x: number, z: number, res: number) {
  const ctx = canvas(res),
    s = res / D
  ctx.scale(s, s)
  ctx.translate(-x, -z)
  ctx.fillStyle = '#92aa65'
  ctx.fillRect(x, z, D, D)
  areas(ctx, t[2], '#637e4c')
  areas(ctx, t[5], '#82a253')
  areas(ctx, t[3], '#388eaa')
  areas(ctx, t[4], '#858889')
  ctx.lineJoin = ctx.lineCap = 'round'
  const roads = t[0].filter((r) => r[0] >= 0).sort((a, b) => a[0] - b[0])
  for (let pass = 0; pass < 2; pass++)
    for (const r of roads) {
      const major = r[0] >= 2,
        gravel = r[1] & 2
      ctx.strokeStyle = pass
        ? gravel
          ? '#b19977'
          : '#626470'
        : major
          ? '#c5bfaf'
          : '#a3a181'
      ctx.lineWidth = width(r) + (pass ? 0 : major ? 3.5 : 1.2)
      ctx.beginPath()
      path(ctx, r[3])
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
    shader.uniforms.timer = clock
    shader.vertexShader =
      'varying vec3 wp;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nwp=position;',
      )
    shader.fragmentShader =
      'varying vec3 wp; uniform sampler2D grit; uniform float timer;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
 vec2 p=wp.xz;
 float fleck=texture2D(grit,p*.19).r;
 float broad=texture2D(grit,p*.013).r;
 float haze=texture2D(grit,p*.0016).r;
 if(diffuseColor.b>diffuseColor.r*2.0){
 float wave=texture2D(grit,p*vec2(.02,.19)+vec2(0.,timer*.028)).r;
 diffuseColor.rgb+=vec3(.23,.34,.4)*smoothstep(.85,1.,wave)+vec3(.04,.04,.05)*(1.+sin(p.y*4.+timer+4.*broad));
 }else{diffuseColor.rgb*=max(.25,1.+(fleck-.75)*1.1+(broad-.75)*.5+(haze-.75)*.5);}
 `,
      )
  }
  const grid = 48,
    geo = new T.PlaneGeometry(D, D, grid, grid)
      .rotateX(-Math.PI / 2)
      .translate(x + D / 2, 0, z + D / 2)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++)
    pos.setY(i, height(pos.getX(i), pos.getZ(i)))
  geo.computeVertexNormals()
  const ground = new T.Mesh(geo, mat)
  ground.receiveShadow = true
  return { ground, ctx, land }
}

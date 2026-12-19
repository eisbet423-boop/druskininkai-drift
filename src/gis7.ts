import * as T from 'three'
import meshText from './cityMeshes.txt?raw'
import surveyText from './survey.txt?raw'
import { S } from './mapConfig'
import hydroText from './hydro.txt?raw'
import { height, path, inside, D } from './map'
import type { House, Tile, Road } from './map'

async function unpack(text: string) {
  const raw = atob(text),
    bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return new Response(
    new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),
  )
}
const offsets = new WeakMap<House, number>()
let data: DataView,
  grades: Record<string, number[]>,
  green: Record<string, number>,
  pavement: Record<string, number>
export async function bindGIS(tiles: Record<string, Tile>) {
  data = new DataView(await (await unpack(meshText)).arrayBuffer())
  ;[grades, green, pavement] = await (await unpack(surveyText)).json()
  let o = 0
  for (const tile of Object.values(tiles))
    for (const b of tile[1]) {
      const id = data.getInt32(o, true)
      if (id && id !== b[9])
        throw Error('GIS: model order mismatch ' + id + ' / ' + b[9])
      offsets.set(b, o)
      o +=
        13 + 9 * data.getUint16(o + 6, true) + 2 * data.getUint32(o + 8, true)
    }
  hydro = await (await unpack(hydroText)).json()
  for (const [key, items] of Object.entries(hydro)) {
    for (const [kind, , rings] of items) {
      if (kind === 3) {
        const t =
          tiles[key] ?? (tiles[key] = [[], [], [], [], [], [], [], []] as Tile)
        t[3].push(rings)
      } else
        for (const r of rings) for (let i = 0; i < r.length; i++) r[i] *= S / 2
    }
  }
  if (o !== data.byteLength) throw Error('GIS: incomplete mesh index')
}
export function frontageOf(b: House) {
  return data.getUint16(offsets.get(b)! + 4, true)
}
export function landmark(b: House) {
  return !!data.getUint8(offsets.get(b)! + 12)
}
const finish = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  flatShading: true,
})
// Keep the full database compact. Expand only this tile and issue one draw per batch.
export function cityBatch(group: T.Group) {
  const pos: number[] = [],
    rgb: number[] = [],
    color = new T.Color()
  return {
    add(b: House, h: number) {
      const o = offsets.get(b)!,
        start = o + 13,
        indices = start + 9 * data.getUint16(o + 6, true)
      const count = data.getUint32(o + 8, true)
      for (let i = 0; i < count; i++) {
        const v = start + 9 * data.getUint16(indices + 2 * i, true)
        pos.push(
          b[0] + (S * data.getInt16(v, true)) / 100,
          h + data.getInt16(v + 2, true) / 100,
          b[1] + (S * data.getInt16(v + 4, true)) / 100,
        )
        color.setRGB(
          data.getUint8(v + 6) / 255,
          data.getUint8(v + 7) / 255,
          data.getUint8(v + 8) / 255,
          T.SRGBColorSpace,
        )
        rgb.push(color.r, color.g, color.b)
        // Extend bottom edges of vertical faces to the local terrain, not the centre elevation.
        if (i % 3 === 2) {
          const k = pos.length - 9
          const low = [k, k + 3, k + 6].filter((n) => pos[n + 1] === h)
          if (low.length !== 2) continue
          const [a, c] = low,
            x = pos[a],
            z = pos[a + 2],
            X = pos[c],
            Z = pos[c + 2]
          const y = Math.min(h, height(x, z)) - 0.32,
            Y = Math.min(h, height(X, Z)) - 0.32
          pos.push(x, h, z, X, h, Z, x, y, z, X, h, Z, X, Y, Z, x, y, z)
          for (let t = 0; t < 6; t++) rgb.push(0.23, 0.2, 0.17)
        }
      }
    },
    flush() {
      if (!pos.length) return
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      geometry.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
      geometry.computeVertexNormals()
      const mesh = new T.Mesh(geometry, finish)
      mesh.receiveShadow = mesh.castShadow = true
      group.add(mesh)
    },
  }
}
export function gradeHint(road: Road, x: number, z: number, yaw: number) {
  const profile = grades[String(road[5]?.id)]
  if (!profile || road[1] & 1) return ''
  let best = 18 ** 2,
    g = 0
  for (let i = 0; i < profile.length; i += 4) {
    const ds = (profile[i] - x / S) ** 2 + (profile[i + 1] - z / S) ** 2
    if (ds >= best) continue
    best = ds
    const dot = Math.cos(yaw - (profile[i + 2] * Math.PI) / 180)
    g = Math.abs(dot) < 0.65 ? 0 : (Math.sign(dot) * profile[i + 3]) / 10
  }
  return Math.abs(g) < 1
    ? ''
    : ' · ' + (g > 0 ? '↗' : '↘') + ' ≈' + Math.abs(g).toFixed(1) + '%'
}
export function asphaltColor(r: Road) {
  const a = pavement[String(r[5]?.id)] || 0
  return 'rgb(' + (103 + a) + ',' + (105 + a) + ',' + (109 + a) + ')'
}
export function verge(
  ctx: CanvasRenderingContext2D,
  x: number,
  z: number,
  D: number,
) {
  const step = 24 * S
  for (
    let i = Math.floor(x / step) - 1;
    i <= Math.ceil((x + D) / step) + 1;
    i++
  )
    for (
      let j = Math.floor(z / step) - 1;
      j <= Math.ceil((z + D) / step) + 1;
      j++
    ) {
      const n = green[i + ',' + j]
      if (!n) continue
      const u = i * step,
        v = j * step
      const g = ctx.createRadialGradient(u, v, 0, u, v, step)
      g.addColorStop(0, 'rgba(39,87,46,' + n * 0.08 + ')')
      g.addColorStop(1, 'rgba(39,87,46,0)')
      ctx.fillStyle = g
      ctx.fillRect(u - step, v - step, 2 * step, 2 * step)
    }
}

let hydro: Record<string, [number, string | number, number[][]][]>
function local(x: number, z: number) {
  return hydro[Math.floor(x / D) + ',' + Math.floor(z / D)] ?? []
}
export function localName(x: number, z: number) {
  for (const [kind, name, rings] of local(x, z))
    if (kind === 4 && inside(x, z, [rings])) return String(name)
  return ''
}
export function drainage(ctx: CanvasRenderingContext2D, x: number, z: number) {
  ctx.save()
  for (const [kind, w, rings] of local(x + D * 0.5, z + D * 0.5)) {
    if (kind > 2) continue
    ctx.beginPath()
    for (const ring of rings) path(ctx, ring)
    if (kind === 0) {
      ctx.fillStyle = '#496e58b0'
      ctx.fill('evenodd')
    } else {
      ctx.lineWidth = kind === 1 ? 1.7 : Math.max(1, Number(w) * 0.68)
      ctx.strokeStyle = kind === 1 ? '#9a9677' : '#487a85'
      ctx.stroke()
    }
  }
  ctx.restore()
}

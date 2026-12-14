import { mapConfig as cfg, S } from './mapConfig'
export const D = cfg.tileMeters * S
export type Road = [number, number, string, number[], number?]
export type House = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  Poly,
  string,
  number,
  string,
  string,
  string,
]
type Poly = number[][]
export type Tile = [
  Road[],
  House[],
  Poly[],
  Poly[],
  Poly[],
  Poly[],
  [number, string, number[]][],
  [string, number, number, string][],
]
export const blank: Tile = [[], [], [], [], [], [], [], []]
export let tiles: Record<string, Tile>
let heights: number[]
export const key = (i: number, j: number) => i + ',' + j
export const tileAt = (x: number, z: number) =>
  tiles[key(Math.floor(x / D), Math.floor(z / D))] || blank
export const clamp = (n: number, a: number, b: number) =>
  Math.min(b, Math.max(a, n))
export const width = (r: Road) => (r[4] ?? 5.8) * cfg.roadWidth
export const places: [string, number, number][] = [
  ['Kurorto centras', 54.01465, 23.981],
  ['Druskonis', 54.0163, 23.9725],
  ['Vijūnėlės parkas', 54.0122, 23.965],
  ['Druskininkų tiltas', 54.0267, 23.995],
  ['Vandens parkas', 54.0227, 23.973],
  ['Snow Arena', 54.0316, 23.957],
  ['A4 žiedas', 54.007198, 24.025892],
  ['Liškiava', 54.0805, 24.0568],
  ['Bažnyčia ir muziejus', 54.01624, 23.9749],
  ['Laisvės aikštė', 54.02117, 23.97016],
  ['Grand SPA Lietuva', 54.01782, 23.97477],
  ['Autobusų stotis', 54.01234, 23.9747],
  ['Leipalingis', 54.0875, 23.8587],
]
export function point(lat: number, lon: number) {
  return [
    (lon - cfg.origin[1]) * 65490 * S,
    (cfg.origin[0] - lat) * 111315 * S,
  ] as const
}
export async function loadMap() {
  const embedded = (window as Window & { zone?: string }).zone
  let bin: Blob
  if (embedded)
    bin = new Blob([Uint8Array.from(atob(embedded), (v) => v.charCodeAt(0))])
  else {
    const { parts } = await (await fetch('./zone.json')).json()
    bin = new Blob(
      await Promise.all(
        Array.from({ length: parts }, async (_, i) =>
          (await fetch('./zone' + i + '.bin')).arrayBuffer(),
        ),
      ),
    )
  }
  const data = await new Response(
    bin.stream().pipeThrough(new DecompressionStream('gzip')),
  ).json()
  tiles = data.tiles
  heights = data.heights
  for (const t of Object.values(tiles)) {
    for (const r of t[0]) scale(r[3])
    for (const b of t[1]) {
      for (const i of [0, 1, 2, 3] as const) b[i] *= S / 2
      b[4] /= 1000
      for (const ring of b[7]) scale(ring)
    }
    for (const a of t[6]) scale(a[2])
    for (const a of t[7]) {
      a[1] *= S / 2
      a[2] *= S / 2
    }
    for (const layer of [t[2], t[3], t[4], t[5]])
      for (const poly of layer) for (const ring of poly) scale(ring)
  }
}
function scale(p: number[]) {
  for (let i = 0; i < p.length; i++) p[i] *= S / 2
}
export function height(x: number, z: number) {
  const u = clamp(x / (64 * S) + 241, 0, 481.999),
    v = clamp(z / (64 * S) + 241, 0, 481.999)
  const i = Math.floor(u),
    j = Math.floor(v),
    idx = j * 483 + i,
    fx = u - i,
    fz = v - j
  const a = heights[idx] * (1 - fx) + heights[idx + 1] * fx,
    b = heights[idx + 483] * (1 - fx) + heights[idx + 484] * fx
  return ((a * (1 - fz) + b * fz) * 0.5 - 95) * S * cfg.terrainStrength
}
export function path(ctx: CanvasRenderingContext2D, p: number[]) {
  ctx.moveTo(p[0], p[1])
  for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1])
}
export function areas(
  ctx: CanvasRenderingContext2D,
  polys: Poly[],
  color: string,
) {
  ctx.fillStyle = color
  for (const poly of polys) {
    ctx.beginPath()
    for (const ring of poly) path(ctx, ring)
    ctx.fill('evenodd')
  }
}
export function inside(x: number, z: number, layer: Poly[]) {
  return layer.some((poly) => {
    let hit = false
    for (const ring of poly)
      for (let i = 2; i < ring.length; i += 2) {
        const a = ring[i - 2],
          b = ring[i - 1],
          c = ring[i],
          d = ring[i + 1]
        if (b > z != d > z && x < a + ((z - b) * (c - a)) / (d - b)) hit = !hit
      }
    return hit
  })
}
export function nearest(x: number, z: number, spawn = false) {
  let dist = Infinity,
    score = Infinity,
    px = x,
    pz = z,
    angle = 0,
    road: Road = [1, 0, '', []]
  const search = spawn ? 2 : 0
  for (let i = -search; i <= search; i++)
    for (let j = -search; j <= search; j++)
      for (const r of tileAt(x + i * D, z + j * D)[0]) {
        if (r[0] < 0) continue
        const p = r[3]
        for (let k = 2; k < p.length; k += 2) {
          const a = p[k - 2],
            b = p[k - 1],
            dx = p[k] - a,
            dz = p[k + 1] - b
          if (!dx && !dz) continue
          const t = clamp(
            ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz),
            0,
            1,
          )
          const u = a + t * dx,
            v = b + t * dz,
            d = Math.hypot(u - x, v - z)
          const s = spawn
            ? d + (r[0] < 2 ? 100 : 0) + (r[0] == 2 ? 10 : 0)
            : d - width(r) / 2
          if (s < score) {
            score = s
            dist = d
            px = u
            pz = v
            angle = Math.atan2(dx, dz)
            road = r
          }
        }
      }
  return { x: px, z: pz, angle, dist, road, on: dist <= width(road) / 2 }
}

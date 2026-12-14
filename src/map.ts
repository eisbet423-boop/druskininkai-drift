import { mapConfig as cfg, S } from './mapConfig'
export const D = cfg.tileMeters * S
export type RoadMeta = Record<string, string | number>
export type Road = [number, number, string, number[], number?, RoadMeta?]
export type BuildingMeta = [
  eave: number,
  peak: number,
  heightSource: string,
  roofSource: string,
  grpk: string,
  use: string,
  osm: string,
  material: string,
  roofMaterial: string,
  geometrySource: string,
]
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
  BuildingMeta?,
  [color: string, source: string, deviation: number]?,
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
  string?,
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
export const places: [string, number, number, [number, number, number]?][] = [
  ['Kurorto centras', 54.01465, 23.981],
  ['Druskonis', 54.017, 23.97296, [-453, -185, 0.12]],
  ['Vijūnėlės parkas', 54.0122, 23.965],
  ['Druskininkų tiltas', 54.0267, 23.995],
  ['Vandens parkas', 54.024, 23.973, [-432, -960, 0.145]],
  ['Snow Arena', 54.0316, 23.957],
  ['A4 žiedas', 54.007198, 24.025892],
  ['Liškiava', 54.0805, 24.0568],
  ['Bažnyčia ir muziejus', 54.01619, 23.97519, [-350, -251, 0.186]],
  ['Laisvės aikštė', 54.02145, 23.97021, [-578, -688, 0.13]],
  ['Grand SPA Lietuva', 54.01842, 23.97599, [-232, -398, 0.18]],
  ['Autobusų stotis', 54.01199, 23.97611, [-291, 330, 0.121]],
  ['Leipalingis', 54.0875, 23.8587],
  ['Aidas · M. K. Čiurlionio g.', 54.015384, 23.97812, [-138, -80, 0.138]],
  ['Pušynas · Taikos g.', 54.01795, 23.97519, [-361, -363, 0.205]],
  ['The House · Druskonis', 54.01604, 23.97603, [-265, -90, 0.118]],
  ['AQUA · Nusileidimo takai', 54.02412, 23.97492, [-306, -951, 0.17]],
  ['Hesburger', 54.0131, 23.98581, [361, 174, 0.11]],
  ['Sicilia · V. Kudirkos g.', 54.01768, 23.9757, [-264, -301, 0.112]],
  ['Sicilia · M. K. Čiurlionio g.', 54.01507, 23.97938, [-54, -30, 0.105]],
  ['Prekybos centras · IKI', 54.01177, 23.9906, [680, 410, 0.13]],
  ['Maxima XX · M. K. Čiurlionio g.', 54.01261, 23.98812, [519, 311, 0.145]],
  ['Dalija · Laisvės a.', 54.0206776, 23.9719224, [-529.0, -632.0, 0.14]],
  ['Art Hotel · Šv. Jokūbo g.', 54.0180634, 23.972434, [-495.5, -341.0, 0.14]],
  ['Vila Arnika', 54.0172638, 23.9711819, [-577.5, -252.0, 0.14]],
  [
    'Europa Royale · Vilniaus al.',
    54.0212166,
    23.9761063,
    [-255.0, -692.0, 0.14],
  ],
  ['Dainava · Maironio g.', 54.0244462, 23.9723958, [-498.0, -1051.5, 0.14]],
  ['Druskininkų gydykla', 54.0224428, 23.9752206, [-313.0, -828.5, 0.14]],
  ['Draugystės sanatorija', 54.0169135, 23.9842373, [277.5, -213.0, 0.14]],
  ['Mineral SPA Draugystė', 54.0178433, 23.9823439, [153.5, -316.5, 0.14]],
  ['UPA · Sveikatos g.', 54.0175244, 24.0103176, [1985.5, -281.0, 0.14]],
  ['Viešoji biblioteka', 54.0140388, 23.9767858, [-210.5, 107, 0.14]],
  ['Savivaldybė · Vilniaus al.', 54.020152, 23.9740525, [-389.5, -573.5, 0.14]],
  ['Saulės mokykla', 54.0273658, 24.0057826, [1688.5, -1376.5, 0.14]],
  ['Ratnyčios bažnyčia', 54.015 - 1710.5 / 111315, 23.98 + 2534 / 65490],
  ['Eglė+ · sanatorija', 54.015 + 661 / 111315, 23.98 + 2293.5 / 65490],
  ['Druskininkų ligoninė', 54.015 + 157.5 / 111315, 23.98 + 1933.5 / 65490],
  ['Lidl · Neravų g.', 54.015 + 949 / 111315, 23.98 + 1470.5 / 65490],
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

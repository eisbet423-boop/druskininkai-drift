import { bindGIS } from './gis7'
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
  ([color: string, source: string, deviation: number] | null)?,
  Record<string, string>?,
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
  string?,
]
export const blank: Tile = [[], [], [], [], [], [], [], []]
export let tiles: Record<string, Tile>
export let orthoAtlases: Record<string, string> = {}
let heights: number[]
let fine: [number, number, number, number, number[]] | undefined
export type Bridge = {
  id: number
  name: string
  w: number
  p: number[]
  cum: number[]
  length: number
  y0: number
  y1: number
}
export const bridges: Bridge[] = []
const bridgeTiles = new Map<string, Bridge[]>()
const forestCache = new WeakMap<Tile, Uint8Array>()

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
  [
    'Ratnyčios bažnyčia',
    54.015 - 1753 / 111315,
    23.98 + 2564 / 65490,
    [2534, 1710.5, 0.19],
  ],
  [
    'Girios aidas · Miško muziejus',
    54.015 - 885 / 111315,
    23.98 + 1525.5 / 65490,
    [1562, 877.5, 0.13],
  ],
  [
    'Vila Linksma · Miesto muziejus',
    54.015 + 217.5 / 111315,
    23.98 - 468 / 65490,
    [-452.5, -186, 0.14],
  ],
  ['Eglė+ · sanatorija', 54.015 + 661 / 111315, 23.98 + 2293.5 / 65490],
  ['Druskininkų ligoninė', 54.015 + 157.5 / 111315, 23.98 + 1933.5 / 65490],
  ['Lidl · Neravų g.', 54.015 + 949 / 111315, 23.98 + 1470.5 / 65490],
  [
    'Markiewicziaus vila · Šv. Jokūbo g. 17',
    54.015 + 562 / 111315,
    23.98 - 513.5 / 65490,
    [-513.5, -562, 0.12],
  ],
  [
    'Ateities g. 9',
    54.015 + 1255.5 / 111315,
    23.98 + 1543 / 65490,
    [1543, -1255.5, 0.18],
  ],
  [
    'Veisiejų g. · gyvenamasis kvartalas',
    54.015 - 9 / 111315,
    23.98 + 858.5 / 65490,
    [858.5, 9, 0.14],
  ],
  ['Vynoteka · V. Krėvės g.', 54.014469, 23.982253, [161, 39, 0.12]],
  ['Norfa XL · Vytauto g.', 54.014708, 23.987519, [486.5, 38.5, 0.13]],
  ['Atgimimo mokykla', 54.011552, 23.991587, [772.5, 327.5, 0.12]],
  ['Čia Market · Veisiejų g.', 54.005753, 23.983036, [196.7, 1044.5, 0.12]],
  ['Liškiavos bažnyčia', 54.08044141, 24.05633509, [5051.8, -7284, 0.18]],
  [
    'Leipalingio bažnyčia ir varpinė',
    54.015 + 8138.5 / 111315,
    23.98 - 7939 / 65490,
    [-7921.4, -8083.5, 0.18],
  ],
  ['Leipalingio dvaras', 54.098236, 23.860257, [-7842.3, -9266.7, 0.14]],
  ['Švendubrės koplyčia', 53.982271, 23.949783, [-1981.2, 3642, 0.12]],
  [
    '„Ryto“ gimnazija',
    54.015 - -504 / 111315,
    23.98 + -1113 / 65490,
    [-1083, -504, 0.145],
  ],
  [
    'Švietimo centras',
    54.015 - 191 / 111315,
    23.98 + 387 / 65490,
    [401, 163, 0.145],
  ],
  [
    'Liškiavos mokykla',
    54.015 - -10880 / 111315,
    23.98 + 3339 / 65490,
    [3343, -10854, 0.145],
  ],
  [
    'Gerdašių bažnyčia',
    54.015 - 6459 / 111315,
    23.98 + -5907 / 65490,
    [-5886, 6460, 0.145],
  ],
  [
    'Baltosios Ančios HE',
    54.015 - 3928 / 111315,
    23.98 + -11403 / 65490,
    [-11417, 3949, 0.145],
  ],
  [
    'Medinė vila · Maironio g.',
    54.015 + 914 / 111315,
    23.98 - 930 / 65490,
    [-931, -926, 0.17],
  ],
  [
    'Miškų urėdija',
    54.015 - 765 / 111315,
    23.98 + 1386 / 65490,
    [1380, 750, 0.155],
  ],
  [
    'Circle K · M. K. Čiurlionio g.',
    54.015 - 513 / 111315,
    23.98 + 882 / 65490,
    [874, 526, 0.14],
  ],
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
  await bindGIS(tiles)
  orthoAtlases = data.orthoV6 ?? {}
  heights = data.heights
  fine = data.terrainFine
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
  for (const [id, name, w, raw] of data.bridges ?? []) {
    const p = raw as number[]
    scale(p)
    const cum = [0]
    for (let i = 2; i < p.length; i += 2)
      cum.push(cum.at(-1)! + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]))
    const length = cum.at(-1)!
    if (length < 2) continue
    const b = {
      id,
      name,
      w: w * cfg.roadWidth,
      p,
      cum,
      length,
      y0: height(p[0], p[1]),
      y1: height(p.at(-2)!, p.at(-1)!),
    }
    bridges.push(b)
    const xs = p.filter((_, i) => i % 2 === 0),
      zs = p.filter((_, i) => i % 2 === 1)
    for (
      let i = Math.floor((Math.min(...xs) - 12) / D);
      i <= Math.floor((Math.max(...xs) + 12) / D);
      i++
    )
      for (
        let j = Math.floor((Math.min(...zs) - 12) / D);
        j <= Math.floor((Math.max(...zs) + 12) / D);
        j++
      ) {
        const k = key(i, j),
          a = bridgeTiles.get(k) ?? []
        a.push(b)
        bridgeTiles.set(k, a)
      }
  }
}
function scale(p: number[]) {
  for (let i = 0; i < p.length; i++) p[i] *= S / 2
}
// A coarse terrain cell placed the hillside through the Gerdašiai nave.
// Blend a small level churchyard into the DEM, without altering the road beyond.
export function height(x: number, z: number) {
  const raw = sampleHeight(x, z)
  if (Math.abs(x / S + 5876) > 25 || Math.abs(z / S - 6460) > 20) return raw
  const dx = Math.max(0, Math.abs(x / S + 5876) - 12.5),
    dz = Math.max(0, Math.abs(z / S - 6460) - 8.5)
  const k = clamp(1 - Math.hypot(dx, dz) / 10, 0, 1)
  if (!k) return raw
  return raw + (sampleHeight(-5876 * S, 6460 * S) - raw) * k * k * (3 - 2 * k)
}
function sampleHeight(x: number, z: number) {
  const u = clamp(x / (64 * S) + 241, 0, 481.999),
    v = clamp(z / (64 * S) + 241, 0, 481.999)
  const i = Math.floor(u),
    j = Math.floor(v),
    idx = j * 483 + i,
    fx = u - i,
    fz = v - j
  const a = heights[idx] * (1 - fx) + heights[idx + 1] * fx,
    b = heights[idx + 483] * (1 - fx) + heights[idx + 484] * fx
  let h = (a * (1 - fz) + b * fz) * 0.5
  if (fine) {
    const [ox, oz, spacing, n, values] = fine,
      U = (x / S - ox) / spacing,
      V = (z / S - oz) / spacing
    if (U >= 0 && V >= 0 && U < n - 1 && V < n - 1) {
      const X = Math.floor(U),
        Z = Math.floor(V),
        f = U - X,
        g = V - Z,
        k = Z * n + X
      const fh =
        ((values[k] * (1 - f) + values[k + 1] * f) * (1 - g) +
          (values[k + n] * (1 - f) + values[k + n + 1] * f) * g) /
        10
      const blend = clamp(Math.min(U, V, n - 1 - U, n - 1 - V) / 16, 0, 1)
      h += (fh - h) * blend
    }
  }
  return (h - 95) * S * cfg.terrainStrength
}

export function bridgeY(b: Bridge, l: number) {
  const f = clamp(l / b.length, 0, 1)
  // Smooth elevation between abutments; small clearance camber estimated from span.
  return (
    b.y0 +
    (b.y1 - b.y0) * f +
    Math.sin(Math.PI * f) * Math.min(3.2, b.length * 0.022) * S +
    0.07
  )
}
export function localBridges(i: number, j: number) {
  return bridgeTiles.get(key(i, j)) ?? []
}
export function deckAt(x: number, z: number) {
  let y: number | undefined,
    dist = Infinity
  for (const b of localBridges(Math.floor(x / D), Math.floor(z / D))) {
    for (let i = 2; i < b.p.length; i += 2) {
      const ax = b.p[i - 2],
        az = b.p[i - 1],
        dx = b.p[i] - ax,
        dz = b.p[i + 1] - az,
        len = Math.hypot(dx, dz)
      if (!len) continue
      const f = ((x - ax) * dx + (z - az) * dz) / (len * len)
      if (f < -0.02 || f > 1.02) continue
      const t = clamp(f, 0, 1),
        d = Math.hypot(x - ax - t * dx, z - az - t * dz)
      if (d < dist && d < b.w * 0.5 + 1.6) {
        y = bridgeY(b, b.cum[i / 2 - 1] + t * len)
        dist = d
      }
    }
  }
  return y
}
export function roadHeight(x: number, z: number) {
  return Math.max(height(x, z), deckAt(x, z) ?? -Infinity)
}
export function forestStand(t: Tile, u: number, v: number): [number, number] {
  if (!t[9]) return [0, 0]
  let a = forestCache.get(t)
  if (!a) {
    a = Uint8Array.from(atob(t[9]), (s) => s.charCodeAt(0))
    forestCache.set(t, a)
  }
  const i = clamp(Math.floor((u / D - Math.floor(u / D)) * 24), 0, 23),
    j = clamp(Math.floor((v / D - Math.floor(v / D)) * 24), 0, 23),
    k = (i + j * 24) * 2
  return [a[k] || 0, a[k + 1] || 0]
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

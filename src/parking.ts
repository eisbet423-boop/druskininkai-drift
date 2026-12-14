import { type Tile, inside, nearest, width, height } from './map'
import type { Place } from './buildings'

type Bay = { x: number; z: number; a: number; paint: number }
const cache = new WeakMap<Tile, Bay[]>()
const paints = [
  0x21304b, 0x354553, 0x768699, 0xeceae6, 0x781d26, 0x22242a, 0xadb4b5,
  0xb7b4ac, 0x2d4645,
]
// Use the longest edge of each OSM parking area as a local grid. Keep aisles free.
export function bays(tile: Tile) {
  const known = cache.get(tile)
  if (known) return known
  const result: Bay[] = []
  for (const poly of tile[4]) {
    const ring = poly[0]
    let length = 0,
      angle = 0
    for (let i = 2; i < ring.length; i += 2) {
      const dx = ring[i] - ring[i - 2],
        dz = ring[i + 1] - ring[i - 1],
        len = Math.hypot(dx, dz)
      if (len > length) {
        length = len
        angle = Math.atan2(dz, dx)
      }
    }
    if (length < 4) continue
    const c = Math.cos(angle),
      s = Math.sin(angle)
    let left = Infinity,
      top = Infinity,
      right = -Infinity,
      bottom = -Infinity
    for (let i = 0; i < ring.length; i += 2) {
      const u = ring[i] * c + ring[i + 1] * s,
        v = ring[i + 1] * c - ring[i] * s
      left = Math.min(left, u)
      right = Math.max(right, u)
      top = Math.min(top, v)
      bottom = Math.max(bottom, v)
    }
    for (let v = top + 2.55; v < bottom - 2.2; v += 10.5)
      for (let u = left + 1.6; u < right - 1.3; u += 2.76) {
        const x = u * c - v * s,
          z = u * s + v * c
        if (
          !inside(x, z, [poly]) ||
          ![-1, 1].every((k) =>
            [-1, 1].every((m) =>
              inside(x + k * c - m * s * 2.15, z + k * s + m * c * 2.15, [
                poly,
              ]),
            ),
          )
        )
          continue
        const road = nearest(x, z)
        if (road.dist < width(road.road) / 2 + 1.6) continue
        const r = Math.abs(Math.sin(x * 123.799 + z * 79) * 1931) % 1
        const paint =
          r < 0.39 ? 0 : paints[Math.floor(((r - 0.39) * paints.length) / 0.61)]
        result.push({ x, z, a: -angle + (r > 0.71 ? Math.PI : 0), paint })
      }
  }
  cache.set(tile, result)
  return result
}
export function parking(tile: Tile, put: Place, ctx: CanvasRenderingContext2D) {
  for (const { x, z, a, paint } of bays(tile)) {
    const c = Math.cos(a),
      s = Math.sin(a),
      h = height(x, z)
    ctx.save()
    ctx.translate(x, z)
    ctx.rotate(-a)
    ctx.fillStyle = '#deded3'
    for (const k of [-1, 1]) ctx.fillRect(1.38 * k - 0.075, -2.36, 0.15, 4.72)
    if (paint) {
      ctx.fillStyle = 'rgba(15,18,24,.66)'
      ctx.fillRect(-1.04, -2.12, 2.1, 4.28)
      const part = (
        col: number,
        u: number,
        y: number,
        v: number,
        w: number,
        b: number,
        d: number,
        p = 0,
        t = 0,
      ) =>
        put(t, col, x + u * c + v * s, h + y, z - u * s + v * c, w, b, d, a, p)
      const suv = paint % 3 === 0,
        tall = suv ? 0.2 : 0
      part(0x15181c, 0, 0.32, 0, 1.8, 0.22, 4.08)
      part(paint, 0, 0.61, 0, 1.84, 0.54, 4.25)
      part(paint, 0, 0.89, 0, 1.73, 0.14, 3.98)
      part(0x212329, 0, 0.62, 2.127, 0.88, 0.17, 0.025)
      part(0x101622, 0, 0.42, -2.14, 1.74, 0.075, 0.039)
      part(0x101622, 0, 0.42, 2.14, 1.74, 0.075, 0.039)
      part(0x26313b, 0, 1.14 + tall / 2, -0.12, 1.62, 0.56 + tall, 2.08)
      part(0x384858, 0, 1.16 + tall / 2, 1.14, 1.64, 0.11, 0.85 + tall, 0.76)
      part(0x1e2b34, 0, 1.16 + tall / 2, -1.37, 1.61, 0.11, 0.82 + tall, -0.78)
      part(paint, 0, 1.46 + tall, -0.12, 1.67, 0.11, 2.16)
      for (const k of [-1, 1]) {
        part(paint, k * 0.926, 1.03, 0.82, 0.22, 0.11, 0.18)
        part(paint, k * 0.81, 1.17 + tall / 2, 0, 0.055, 0.56 + tall, 0.1)
        part(0xfaf3d9, k * 0.66, 0.77, 2.13, 0.42, 0.18, 0.034)
        part(0xa21820, k * 0.66, 0.78, -2.13, 0.48, 0.19, 0.034)
        for (const l of [-1, 1]) {
          part(0x141619, k * 0.86, 0.34, l * 1.35, 0.24, 0.68, 0.67, 0, 10)
          part(0x8b929a, k * 0.987, 0.34, l * 1.35, 0.033, 0.41, 0.41, 0, 10)
        }
      }
      part(0xd2d3cb, 0, 0.55, -2.14, 0.47, 0.12, 0.02)
    }
    ctx.restore()
  }
}

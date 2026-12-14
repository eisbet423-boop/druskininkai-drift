import * as T from 'three'
import { bridgeY, height, localBridges, D, type Bridge } from './map'
import type { Place } from './buildings'
import asphaltURL from './assets/asphalt_02.webp?inline'
const texture = new T.TextureLoader().load(asphaltURL)
texture.colorSpace = T.SRGBColorSpace
texture.wrapS = texture.wrapT = T.RepeatWrapping
texture.anisotropy = 4
const deckMaterial = new T.MeshLambertMaterial({
  color: 0xb4b3b0,
  map: texture,
  side: T.DoubleSide,
})
export function bridgeDecor(
  group: T.Group,
  i: number,
  j: number,
  put: Place,
  near: boolean,
) {
  const vertices: number[] = [],
    uv: number[] = []
  const owns = (x: number, z: number) =>
    Math.floor(x / D) === i && Math.floor(z / D) === j
  for (const b of localBridges(i, j)) {
    const half = b.w / 2,
      urban = b.name.includes('Čiurlionio'),
      walk = urban ? 2.05 : b.name ? 1.35 : 0.65
    for (let k = 2; k < b.p.length; k += 2) {
      const ax = b.p[k - 2],
        az = b.p[k - 1],
        dx = b.p[k] - ax,
        dz = b.p[k + 1] - az,
        len = Math.hypot(dx, dz)
      if (!len) continue
      const si = dx / len,
        co = dz / len,
        a = Math.atan2(dx, dz),
        start = b.cum[k / 2 - 1]
      const at = (l: number, o = 0) => [
        ax + si * l + co * o,
        az + co * l - si * o,
      ]
      const h = (l: number) =>
        Math.max(
          bridgeY(b, start + l),
          height(...(at(l) as [number, number])) + 0.045,
        )
      const n = Math.max(1, Math.ceil(len / 3.5))
      for (let m = 0; m < n; m++) {
        const s = (m * len) / n,
          e = ((m + 1) * len) / n,
          mid = (s + e) / 2,
          [x, z] = at(mid)
        if (!owns(x, z)) continue
        const L = e - s,
          y0 = h(s),
          y1 = h(e),
          Y = (y0 + y1) / 2,
          slope = -Math.atan2(y1 - y0, L)
        const A = at(s, -half),
          B = at(s, half),
          C = at(e, -half),
          E = at(e, half)
        for (const [P, Y] of [
          [A, y0],
          [B, y0],
          [C, y1],
          [C, y1],
          [B, y0],
          [E, y1],
        ] as [number[], number][]) {
          vertices.push(P[0], Y + 0.028, P[1])
          uv.push(P[0] * 0.15, P[1] * 0.15)
        }
        put(
          0,
          0x737572,
          x,
          Y - 0.32,
          z,
          b.w + walk * 2 + 0.16,
          0.7,
          L + 0.05,
          a,
          slope,
        )
        for (const side of [-1, 1]) {
          const [u, v] = at(mid, side * (half + walk * 0.5))
          put(0, 0xc0bcb2, u, Y + 0.09, v, walk, 0.19, L + 0.035, a, slope)
          const [U, V] = at(mid, side * (half + walk - 0.1))
          put(
            0,
            urban ? 0x9b9477 : 0x7f888b,
            U,
            Y + 1.12,
            V,
            0.11,
            0.13,
            L + 0.04,
            a,
            slope,
          )
          put(
            0,
            urban ? 0x9b9477 : 0x7f888b,
            U,
            Y + 0.28,
            V,
            0.095,
            0.13,
            L + 0.04,
            a,
            slope,
          )
          if (near) {
            const posts = Math.max(1, Math.floor(L / (urban ? 0.65 : 2.1)))
            for (let f = 0; f < posts; f++) {
              const [v, w] = at(
                s + ((f + 0.5) * L) / posts,
                side * (half + walk - 0.1),
              )
              put(
                0,
                urban ? 0x8c866e : 0x778389,
                v,
                Y + 0.68,
                w,
                0.075,
                1.05,
                0.075,
                a,
              )
            }
          }
          const [r, t] = at(mid, side * (half - 0.19))
          put(0, 0xeeeece, r, Y + 0.045, t, 0.105, 0.025, L, a, slope)
        }
        // Physical deck road marking, rather than a line painted on the river.
        if (b.w >= 5.6)
          put(
            0,
            0xf2eed9,
            x,
            Y + 0.047,
            z,
            0.13,
            0.025,
            Math.min(L, urban ? L : 1.75),
            a,
            slope,
          )
        if (
          b.length > 30 &&
          Math.floor((start + s) / 21) !== Math.floor((start + e) / 21)
        ) {
          const ground = height(x, z),
            H = Y - ground
          if (H > 0.65)
            for (const side of [-1, 1]) {
              const [u, v] = at(mid, side * b.w * 0.23)
              put(
                6,
                0x96948a,
                u,
                ground + (H - 0.28) / 2,
                v,
                1.55,
                Math.max(0.4, H - 0.28),
                1.55,
              )
            }
        }
      }
    }
  }
  if (vertices.length) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    const m = new T.Mesh(g, deckMaterial)
    m.receiveShadow = true
    group.add(m)
  }
}

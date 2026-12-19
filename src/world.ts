import { phase, type Signal } from './signals'
import { bridgeDecor } from './bridges'
import { parking } from './parking'
import local8 from './local8.json'
import { streetDetails } from './streetDetails'
import coverage from './orthoCoverage.json'
import { storefronts } from './storefronts'
import * as T from 'three'
import {
  D,
  height,
  key,
  tiles,
  blank,
  width,
  nearest,
  forestStand,
  type House,
} from './map'
import crossings from './crossings.json'
import { quality, S } from './mapConfig'
import { floorTile, canvas, texture } from './surface'

import { architecture } from './buildings'
import { treeMesh, pine, leaf, spruce, birch, broadleaf } from './trees'
const plain = new T.MeshLambertMaterial({ flatShading: true })
const lamp = new T.MeshBasicMaterial({ color: 0xffe6ae })
const sign = canvas(128)
sign.fillStyle = '#192e65'
sign.fillRect(0, 0, 128, 128)
sign.fillStyle = '#fff'
sign.fillRect(3, 3, 122, 122)
sign.fillStyle = '#1956ac'
sign.fillRect(8, 8, 112, 112)
sign.fillStyle = 'white'
sign.beginPath()
sign.moveTo(64, 13)
sign.lineTo(115, 106)
sign.lineTo(13, 106)
sign.fill()
sign.strokeStyle = '#1a2026'
sign.lineWidth = 7
sign.lineCap = 'round'
sign.beginPath()
sign.moveTo(48, 92)
sign.lineTo(68, 69)
sign.lineTo(61, 50)
sign.lineTo(47, 69)
sign.moveTo(61, 51)
sign.lineTo(81, 63)
sign.moveTo(68, 69)
sign.lineTo(84, 91)
sign.stroke()
sign.fillStyle = '#1a2026'
sign.beginPath()
sign.arc(59, 38, 7, 0, 7)
sign.fill()
const signMat = new T.MeshBasicMaterial({ map: texture(sign) })
const shapes = [
  new T.BoxGeometry(),
  new T.ConeGeometry(0.5, 1, 8),
  new T.IcosahedronGeometry(0.5, 0),
  new T.BoxGeometry(),
  new T.ConeGeometry(0.5, 1, 4).rotateY(Math.PI / 4),
  new T.BoxGeometry(),
  new T.CylinderGeometry(0.5, 0.5, 1, 16),
  new T.SphereGeometry(0.5, 16, 10),
  treeMesh,
  treeMesh,
  new T.CylinderGeometry(0.5, 0.5, 1, 10).rotateZ(Math.PI / 2),
  treeMesh,
  treeMesh,
  treeMesh,
]
const dummy = new T.Object3D()
const colour = new T.Color()
function build(i: number, j: number, q: number, near: boolean) {
  const x = i * D,
    z = j * D,
    t = tiles[key(i, j)] || blank,
    group = new T.Group()
  const { ctx, ground, land, cancelOrtho } = floorTile(
    t,
    x,
    z,
    near ? [768, 1280, 1792][q] : 384,
  )
  group.add(ground)
  let seed = (i * 87331 + j * 3779 + 22) >>> 0
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const choose = (ar: number[]) => ar[Math.floor(rand() * ar.length)]
  const buckets = shapes.map(() => [] as number[])
  const lamps: T.Vector3[] = []
  function put(
    id: number,
    c: number,
    u: number,
    h: number,
    v: number,
    w: number,
    y: number,
    d: number,
    angle = 0,
    pitch = 0,
  ) {
    buckets[id].push(c, u, h, v, w, y, d, angle, pitch)
  }
  const box = put.bind(null, 0)
  const owns = (u: number, v: number) =>
    u >= x && u < x + D && v >= z && v < z + D
  const bases = architecture(group, t[1], put, near, ctx)
  if (near) {
    parking(t, put, ctx)
    storefronts(group, t[1], put, ctx)
  }
  const clear = (u: number, v: number) =>
    !bases.some(
      ([a, b, c, s, w, d]) =>
        Math.abs((u - a) * c + (v - b) * s) < w + 1 &&
        Math.abs((v - b) * c - (u - a) * s) < d + 1,
    )
  // Retain a clear sight line from the marked viewpoints through planted vegetation.
  const vistas = [
    [1392, 769, 1380, 750],
    [891, 502, 875, 526],
    [-5915, 6467, -5886, 6460],
    [-11400, 3928, -11414, 3951],
    [382, 198, 401, 163],
    [-1114, -505, -1083, -505],
    [3329, -10880, 3344, -10854],
    [-315, -330, -358, -366],
    [-464, -216, -452, -186],
    [-261, -113, -265, -86],
    [-333, -1017, -306, -951],
    [-267, -361, -238, -400],
    [-312, -138, -350, -251],
    [-278, -298, -264, -301],
    [-42, -6, -54, -30],
    [-131, -47, -130, -85],
    [-123, -43, -118, -77],
    [-123, -43, -134, -80],
    [-626, -710, -578, -688],
    [-256, 336, -291, 330],
    [-492, -359, -495, -341],
    [-524, -649, -529, -632],
    [-571, -266, -578, -252],
  ]
  function tree(
    u: number,
    v: number,
    pine: boolean,
    mapped = false,
    crown = 0,
    surveyedHeight = 0,
    species = 0,
  ) {
    const h = height(u, v),
      y =
        surveyedHeight > 2
          ? surveyedHeight
          : crown
            ? Math.min(20, Math.max(5.2, crown * (pine ? 1.65 : 1.28)))
            : (pine ? 10 : 6) + rand() * 6,
      r = 2.7 + rand() * 3
    const color = choose([0xffffff, 0xe2e5cf, 0xdce9d5, 0xd3e0cc]),
      yaw = rand() * 3.14
    if (
      !mapped &&
      (Math.hypot(u, v) < 1120 * S ||
        Math.hypot(u / S - 1392, v / S - 769) < 45 ||
        Math.hypot(u / S + 5907, v / S - 6467) < 65 ||
        Math.hypot(u / S + 11400, v / S - 3928) < 65 ||
        Math.hypot(u / S - 3329, v / S + 10880) < 75 ||
        Math.hypot(u / S + 1114, v / S + 505) < 62) &&
      vistas.some(([ax, az, bx, bz]) => {
        const dx = bx - ax,
          dz = bz - az,
          U = u / S - ax,
          V = v / S - az
        const f = (U * dx + V * dz) / (dx * dx + dz * dz)
        return (
          f > -0.45 &&
          f < 1.03 &&
          Math.hypot(U - f * dx, V - f * dz) < 4 + Math.max(f * 7, 0)
        )
      })
    )
      return
    const breadth = 0.74 + ((Math.abs(Math.sin(u * 23 + v)) * 757) % 1) * 0.52
    put(
      species === 2
        ? 11
        : species === 3
          ? 12
          : species === 4
            ? 13
            : pine
              ? 8
              : 9,
      color,
      u,
      h + y * 0.48,
      v,
      crown || (pine ? y * 0.57 : y * breadth),
      y,
      crown || (pine ? y * 0.57 : y * breadth),
      yaw,
    )
    if (near)
      put(
        6,
        species === 3 ? 0xb7b9aa : pine ? 0x746451 : 0x807566,
        u,
        h + y * 0.23,
        v,
        pine ? 0.24 : 0.18,
        y * 0.46,
        pine ? 0.24 : 0.18,
        yaw,
      )
    ctx.fillStyle = 'rgba(20,40,33,.25)'
    ctx.beginPath()
    ctx.ellipse(u, v, r * 0.71, r * 0.58, 0, 0, 7)
    ctx.fill()
  }
  const scanned = (u: number, v: number) =>
    coverage.some(
      ([l, t, r, b]) => u / S >= l && u / S <= r && v / S >= t && v / S <= b,
    )
  const crowns = t[7].filter((a) => a[0] === 'canopy' || a[0] === 'v4_tree')
  for (const [type, u, v, name] of crowns) {
    if (!clear(u, v) || nearest(u, v).on) continue
    const mapped = type === 'v4_tree'
    if (
      !mapped &&
      !near &&
      q === 0 &&
      Math.abs(Math.sin(u * 19 + v * 5)) < 0.65
    )
      continue
    const [leafType, sp, h, w] = name.split('|')
    const [st, sh] = forestStand(t, u, v)
    const species = /betula|berž/i.test(sp ?? '')
      ? 3
      : /picea|eglė/i.test(sp ?? '')
        ? 2
        : /pinus|puš/i.test(sp ?? '')
          ? 1
          : st

    const crown = mapped ? Number(w) || 0 : Number(name) || 0
    tree(
      u,
      v,
      leafType === 'needleleaved' || species === 1 || species === 2,
      true,
      crown,
      mapped ? Number(h) || sh || 0 : sh || 0,
      species,
    )
  }
  for (const [k, , p] of t[6]) {
    if (k !== 11 && k !== 12) continue
    for (let i = 2; i < p.length; i += 2) {
      const U = p[i - 2],
        V = p[i - 1],
        du = p[i] - U,
        dv = p[i + 1] - V,
        len = Math.hypot(du, dv),
        a = Math.atan2(du, dv),
        n = Math.max(1, Math.ceil(len / (k === 11 ? 7 : 2.1)))
      for (let j = 0; j < n; j++) {
        const u = U + (du * (j + 0.5)) / n,
          v = V + (dv * (j + 0.5)) / n
        if (!owns(u, v) || !clear(u, v) || nearest(u, v).on) continue
        if (k === 11) {
          if (!crowns.some((c) => Math.hypot(c[1] - u, c[2] - v) < 4))
            tree(u, v, false, true, 5.5)
        } else if (near)
          put(9, 0xc0cfa8, u, height(u, v) + 0.67, v, 2.2, 1.7, 2.2, a)
      }
    }
  }
  const density = quality[q].trees
  for (let k = 0; k < 1900 * density * (near ? 1 : 0.48); k++) {
    const u = x + rand() * D,
      v = z + rand() * D,
      kind = land(u, v)
    if (
      !kind ||
      (kind === 1 && (scanned(u, v) || rand() > 0.11)) ||
      !clear(u, v)
    )
      continue
    if (near && rand() < 0.13)
      put(2, 0x486734, u, height(u, v) + 0.5, v, 2.4, 1.6, 2.3)
    else {
      const [species, mean] = forestStand(t, u, v)
      tree(
        u,
        v,
        species ? species <= 2 : kind === 2 && rand() < 0.88,
        false,
        0,
        mean ? mean * (0.85 + rand() * 0.28) : 0,
        species,
      )
    }
  }
  // Shrubs planted in the park belts. A separate seed keeps the neighbourhood stable across LOD changes.
  if (Math.hypot(x, z) < 1950 * S) {
    let state = (i * 16777313 + j * 178153 + 8441) >>> 0
    const rng = () =>
      (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
    const oldSeed = seed
    for (let k = 0; k < 110; k++) {
      const U = x + D * rng(),
        V = z + D * rng()
      if (land(U, V) !== 1 || scanned(U, V) || !clear(U, V) || nearest(U, V).on)
        continue
      if (k % 2 === 0) tree(U, V, rng() > 0.79)
      else if (near) {
        const size = 1 + rng() * 1.7
        put(
          9,
          0xc0d881,
          U,
          height(U, V) + 0.27 * size,
          V,
          size * 1.53,
          size,
          size * 1.53,
          rng() * Math.PI,
        )
      }
    }
    seed = oldSeed
  }
  bridgeDecor(group, i, j, put, near)
  for (const r of t[0]) {
    const [type, flags, , p] = r
    if (type >= 0 && flags & 1) continue
    const half = type < 0 ? 0 : width(r) / 2
    let run = 0
    for (let k = 2; k < p.length; k += 2) {
      const ax = p[k - 2],
        az = p[k - 1],
        dx = p[k] - ax,
        dz = p[k + 1] - az,
        len = Math.hypot(dx, dz)
      if (!len) continue
      const a = Math.atan2(dx, dz),
        co = dz / len,
        si = dx / len
      const at = (l: number, o = 0) => [
        ax + l * si + o * co,
        az + l * co - o * si,
      ]
      if (type < 0) {
        const [u, v] = at(len / 2)
        if (owns(u, v)) {
          box(0x394453, u, 24, v, 0.12, 0.12, len, a)
          box(0xac3436, u, 22.5, v, 2.4, 2.2, 2.2, a)
          box(0x1c3344, u, 22.9, v, 2.46, 1.1, 2.24, a)
        }
        if (owns(ax, az)) box(0x727674, ax, 11, az, 0.55, 26, 0.55)
        continue
      }
      if (
        near &&
        type >= 2 &&
        !(flags & 2) &&
        (type >= 3 || r[2] || flags & 1)
      ) {
        // End a painted edge where another road crosses it.
        const junction = (u: number, v: number) =>
          t[0].some((other) => {
            if (
              other === r ||
              other[0] < 1 ||
              (other[2] && other[2] === r[2] && other[0] === type)
            )
              return false
            const line = other[3],
              rad = width(other) * 0.52
            for (let f = 2; f < line.length; f += 2) {
              const ux = line[f - 2],
                uz = line[f - 1],
                du = line[f] - ux,
                dv = line[f + 1] - uz
              const fwd = Math.max(
                0,
                Math.min(
                  1,
                  ((u - ux) * du + (v - uz) * dv) /
                    (du * du + dv * dv + 0.00001),
                ),
              )
              if (
                (u - ux - du * fwd) ** 2 + (v - uz - dv * fwd) ** 2 <
                rad * rad
              )
                return true
            }
            return false
          })
        for (let l = 0; l < len; l += 4) {
          const end = Math.min(len, l + 4)
          for (const side of [-1, 1]) {
            const o = side * (half - 0.29),
              [u, v] = at((l + end) / 2, o)
            if (!owns(u, v) || (!(flags & 1) && junction(u, v))) continue
            const low = height(...(at(l, o) as [number, number])),
              high = height(...(at(end, o) as [number, number]))
            const slope = -Math.atan2(high - low, end - l)
            // KartaView 2017: do not extrapolate the broken shoulder or the
            // unpainted edge beyond the photographed stretches, or onto bridges.
            const way = Number(r[5]?.id)
            const dashed =
              way === 172178572 &&
              v / S < -5436 &&
              v / S > -6446 &&
              !(flags & 1)
            const bare =
              way === 198261798 &&
              v / S < -10712 &&
              v / S > -11250 &&
              !(flags & 1)
            if (!bare && (!dashed || Math.floor((run + l) / 4) % 2 === 0))
              if ((type >= 3 || flags & 1) && r[5]?.lane_markings !== 'no')
                box(
                  0xece5ce,
                  u,
                  (low + high) / 2 + 0.035,
                  v,
                  0.115,
                  0.018,
                  end - l + 0.03,
                  a,
                  slope,
                )
            if (
              !dashed &&
              !bare &&
              !(flags & 1) &&
              r[2] &&
              type >= 2 &&
              type !== 4
            )
              box(
                0xbab9ad,
                u + side * 0.37 * co,
                (low + high) / 2 + 0.05,
                v - side * 0.37 * si,
                0.19,
                0.14,
                end - l + 0.01,
                a,
                slope,
              )
            if (
              flags & 1 &&
              Math.hypot(ax / S, az / S) < 170 &&
              r[2]?.startsWith('M. K. Čiurlionio')
            ) {
              const [U, V] = at((l + end) / 2, side * (half + 2.25)),
                H = height(U, V)
              for (const y of [0.22, 1.09])
                box(0x777868, U, H + y, V, 0.055, 0.07, end - l, a)
              box(0x686b5c, U, H + 0.58, V, 0.11, 1.17, 0.11, a)
              const N = Math.max(1, Math.floor((end - l) * 2.1))
              for (let j = 0; j < N; j++) {
                const [A, B] = at(
                  l + ((end - l) * (j + 0.5)) / N,
                  side * (half + 2.25),
                )
                for (const tilt of [-0.45, 0.45])
                  box(
                    0x9b9781,
                    A,
                    height(A, B) + 0.62,
                    B,
                    0.033,
                    0.055,
                    1.01,
                    a,
                    Math.PI / 2 + tilt,
                  )
              }
            } else if (flags & 1) {
              box(
                0x9ca7ad,
                u,
                (low + high) / 2 + 0.88,
                v,
                0.25,
                0.35,
                end - l + 0.12,
                a,
                slope,
              )
              box(0x485865, u, (low + high) / 2 + 0.48, v, 0.16, 0.95, 0.18)
            }
          }
        }
        // Drain grates and iron access covers as observed along central streets.
        if (r[2] && Math.hypot(ax / S, az / S) < 2500 && !(flags & 1)) {
          for (let l = (28 - (run % 28)) % 28; l < len; l += 28) {
            const [u, v] = at(l, half - 0.23)
            if (!owns(u, v) || junction(u, v)) continue
            const H = height(u, v)
            box(0x484944, u, H + 0.026, v, 0.36, 0.027, 0.59, a)
            for (let j = 0; j < 5; j++)
              box(
                0x96948a,
                u + si * (j - 2) * 0.1,
                H + 0.042,
                v + co * (j - 2) * 0.1,
                0.32,
                0.01,
                0.025,
                a,
              )
            if (Math.floor((l + run) / 28) % 2 === 0) {
              const [U, V] = at(l, half * 0.45)
              put(6, 0x535550, U, height(U, V) + 0.03, V, 0.63, 0.03, 0.63)
              put(6, 0x787970, U, height(U, V) + 0.049, V, 0.46, 0.014, 0.46)
            }
          }
        }
        const meta = r[5],
          lanes = Math.max(
            1,
            Math.min(
              5,
              Number(meta?.lanes) || (flags & 8 ? 1 : type >= 3 ? 2 : 1),
            ),
          )
        const solid =
          meta?.overtaking === 'no' ||
          meta?.['change:lanes'] === 'no' ||
          (r[2]?.startsWith('M. K. Čiurlionio') &&
            Math.hypot(ax / S, az / S) < 170)
        const stripeStep = solid ? 3 : 6
        if (type !== 4 && meta?.lane_markings !== 'no' && lanes > 1)
          for (
            let l = (stripeStep - (run % stripeStep)) % stripeStep;
            l < len;
            l += stripeStep
          ) {
            for (let lane = 1; lane < lanes; lane++) {
              const offset = width(r) * (lane / lanes - 0.5)
              const [u, v] = at(l, offset)
              if (owns(u, v) && !junction(u, v))
                box(
                  0xfff6d8,
                  u,
                  height(u, v) + 0.055,
                  v,
                  0.16,
                  0.022,
                  Math.min(solid ? 3.05 : 2.7, len - l + 0.1),
                  a,
                  -Math.atan2(
                    height(u + si, v + co) - height(u - si, v - co),
                    2,
                  ),
                )
            }
          }
      }
      if (type >= 2 && !(flags & 3)) {
        for (let l = (14 - (run % 14)) % 14; l < len; l += 14)
          for (const side of [-1, 1]) {
            const [u, v] = at(l, side * (half + 2.55))
            if (owns(u, v) && land(u, v) && clear(u, v)) {
              if (!scanned(u, v) && rand() < 0.37 && type !== 4)
                tree(u, v, false)
              if (near && type >= 3 && !scanned(u, v) && rand() < 0.65) {
                for (let n = 0; n < 6; n++) {
                  const [U, V] = at(l + 2 + n * 0.63, side * (half + 2.48))
                  if (!owns(U, V) || !land(U, V)) continue
                  const H = height(U, V)
                  put(9, 0xb4cd83, U, H + 0.12, V, 1.76, 1.16, 1.81, a)
                  put(
                    7,
                    choose([0xe86f76, 0xe6b649, 0xf1baaa]),
                    U,
                    H + 0.74,
                    V,
                    0.24,
                    0.19,
                    0.26,
                  )
                }
              }
            }
          }
        if (
          (type === 3 || (type === 2 && Math.hypot(x, z) < 1500 * S)) &&
          r[2] &&
          r[5]?.lit !== 'no'
        )
          for (let l = (30 - (run % 30)) % 30; l < len; l += 30) {
            const [u, v] = at(l, half + 1.17)
            if (!owns(u, v) || nearest(u, v).on) continue
            if (
              Math.hypot(u / S + 132, v / S + 47) < 12 ||
              Math.hypot(u / S + 315, v / S + 330) < 11 ||
              Math.hypot(u / S + 263, v / S + 113) < 9
            )
              continue
            const h = height(u, v)
            box(0x67717a, u, h + 3, v, 0.14, 6, 0.14)
            box(
              0x67717a,
              u - co * 0.69,
              h + 6.27,
              v + si * 0.69,
              1.52,
              0.085,
              0.1,
              a,
            )
            put(
              3,
              0xffefd0,
              u - co * 1.5,
              h + 6.25,
              v + si * 1.5,
              0.68,
              0.11,
              0.28,
              a,
            )
            lamps.push(new T.Vector3(u - co * 1.5, h + 6.02, v + si * 1.5))
          }
      }
      run += len
    }
  }
  if (near)
    for (const [rawX, rawZ, signal] of crossings) {
      const u = (rawX * S) / 2,
        v = (rawZ * S) / 2
      if (!owns(u, v)) continue
      const n = nearest(u, v)
      if (n.road[0] < 2 || n.dist > 1.3) continue
      const rad = width(n.road) / 2,
        a = n.angle,
        cs = Math.cos(a),
        sn = Math.sin(a)
      const strips = Math.floor((2 * rad - 1) / 0.92)
      const slope = -Math.atan2(
        height(n.x + sn, n.z + cs) - height(n.x - sn, n.z - cs),
        2,
      )
      for (let m = 0; m < strips; m++) {
        const off = (m - (strips - 1) * 0.5) * 0.92,
          U = n.x + off * cs,
          V = n.z - off * sn
        box(0xfaf6df, U, height(U, V) + 0.065, V, 0.49, 0.02, 3, a, slope)
      }
      for (const side of [-1, 1]) {
        const U = n.x + side * ((rad + 0.75) * cs + 2 * sn),
          V = n.z + side * (-(rad + 0.75) * sn + 2 * cs)
        const h = height(U, V)
        if (nearest(U, V).on) continue
        box(0x555f69, U, h + 1.39, V, 0.088, 2.78, 0.088)
        put(5, 0xffffff, U, h + 2.55, V, 0.74, 0.74, 0.066, a)
        if (signal) {
          box(0x22262e, U, h + 3.45, V, 0.4, 0.89, 0.26, a)
          put(
            3,
            0xff9831,
            U + side * sn * 0.14,
            h + 3.45,
            V + side * cs * 0.14,
            0.19,
            0.19,
            0.06,
            a,
          )
        }
      }
    }
  // OSM overhead power lines only; never draw fictitious trolleybus cables.
  for (const [kind, , p] of t[6]) {
    if (kind !== 9 && kind !== 10) continue
    for (let i = 2; i < p.length; i += 2) {
      const A = p[i - 2],
        B = p[i - 1],
        U = p[i],
        V = p[i + 1],
        dx = U - A,
        dz = V - B,
        len = Math.hypot(dx, dz)
      if (len < 0.1) continue
      const tower = kind === 10,
        h = tower ? 16 : 7,
        n = Math.min(14, Math.max(3, Math.ceil(len / 9)))
      for (const row of tower ? [-1.2, 0, 1.2] : [-0.34, 0.34]) {
        const xx = (dz / len) * row,
          zz = (-dx / len) * row
        const sample = (t: number) => [
          A + dx * t + xx,
          (height(A, B) + h) * (1 - t) +
            (height(U, V) + h) * t -
            Math.min(tower ? 4 : 1.55, len * 0.025) * 4 * t * (1 - t),
          B + dz * t + zz,
        ]
        for (let j = 0; j < n; j++) {
          const [x, y, z] = sample(j / n),
            [u, v, w] = sample((j + 1) / n)
          box(
            0x424442,
            (x + u) / 2,
            (y + v) / 2,
            (z + w) / 2,
            tower ? 0.035 : 0.024,
            tower ? 0.035 : 0.024,
            Math.hypot(u - x, v - y, w - z) + 0.03,
            Math.atan2(u - x, w - z),
            -Math.atan2(v - y, Math.hypot(u - x, w - z)),
          )
        }
      }
    }
  }
  if (near) {
    const additions =
      (local8.features as Record<string, (string | number)[][]>)[key(i, j)] ??
      []
    for (const [kind, X, Z] of additions) {
      const U = Number(X) * S,
        V = Number(Z) * S,
        n = nearest(U, V),
        a = n.angle
      if (kind === 'picnic') {
        if (!clear(U, V) || n.on || !land(U, V)) continue
        const y = height(U, V)
        box(0x996c49, U, y + 0.8, V, 0.87, 0.12, 1.96, a)
        for (const side of [-1, 1]) {
          box(
            0x865637,
            U + side * 0.72 * Math.cos(a),
            y + 0.46,
            V - side * 0.72 * Math.sin(a),
            0.34,
            0.1,
            1.96,
            a,
          )
          box(
            0x463c32,
            U + 0.65 * side * Math.sin(a),
            y + 0.38,
            V + 0.65 * side * Math.cos(a),
            1.63,
            0.69,
            0.14,
            a,
          )
        }
      } else if (n.dist < 3 && !(n.road[1] & 1)) {
        const len = kind === 'table' ? 3.2 : kind === 'hump' ? 1.68 : 0.71
        const span = width(n.road) - 0.47
        if (span <= 0.9) continue
        const y = height(n.x, n.z)
        box(0x777673, n.x, y + 0.057, n.z, span, 0.06, len, a)
        for (let k = -3; k <= 3; k++)
          for (const d of [-1, 1]) {
            const du = (span * k) / 7,
              dv = d * (len / 2 - 0.14)
            box(
              0xf9f3dc,
              n.x + du * Math.cos(a) + dv * Math.sin(a),
              y + 0.097,
              n.z - du * Math.sin(a) + dv * Math.cos(a),
              span / 14,
              0.015,
              0.25,
              a,
            )
          }
      }
    }
    streetDetails(group, t, put, lamps, owns, q)
    for (const [k, u, v, name] of t[7]) {
      const h = height(u, v),
        n = nearest(u, v),
        a = n.angle,
        c = Math.cos(a),
        s = Math.sin(a)
      if (k === 'power_pole' || k === 'power_tower') {
        const large = k === 'power_tower',
          ht = large ? 16 : 7
        put(
          6,
          large ? 0x727d7b : 0x88867a,
          u,
          h + ht / 2,
          v,
          large ? 0.55 : 0.23,
          ht,
          large ? 0.55 : 0.23,
        )
        box(0x626963, u, h + ht, v, large ? 3.2 : 1.02, 0.12, 0.17, a)
        for (const offset of large ? [-1.2, 0, 1.2] : [-0.34, 0.34])
          put(
            6,
            0xc0c2ae,
            u + offset * Math.cos(a),
            h + ht + 0.12,
            v - offset * Math.sin(a),
            0.11,
            0.22,
            0.11,
          )
      }
      if (k === 'tree' && land(u, v)) tree(u, v, false, true)
      if (k === 'bench') {
        for (const side of [-0.7, 0.7])
          box(0x282e2e, u + side * s, h + 0.3, v + side * c, 0.55, 0.6, 0.07, a)
        box(0x996949, u, h + 0.55, v, 0.6, 0.085, 1.95, a)
        box(0x946043, u + 0.25 * c, h + 0.84, v - 0.25 * s, 0.07, 0.45, 1.95, a)
      }
      if (k === 'stop' && n.dist < 18) {
        const dir = (u - n.x) * c - (v - n.z) * s > 0 ? 1 : -1
        const w = dir * Math.max(1.6 + width(n.road) / 2, n.dist),
          X = n.x + w * c,
          Z = n.z - w * s,
          Y = height(X, Z)
        const [roof, seat, bin, lit] =
          (local8.stops as Record<string, (string | null)[]>)[
            Math.round((2 * u) / S) + ',' + Math.round((2 * v) / S)
          ] ?? []
        if (lit === 'yes')
          put(7, 0xffedbe, X + 2 * s, Y + 2.67, Z + 2 * c, 0.37, 0.09, 0.38)
        if (roof !== 'no') {
          box(0x394251, X, Y + 2.55, Z, 2, 0.19, 4.6, a)
          box(
            0x719398,
            X + c * 0.76 * dir,
            Y + 1.23,
            Z - s * 0.76 * dir,
            0.08,
            2.4,
            4.3,
            a,
          )
        }
        if (seat !== 'no') box(0x9a6549, X, Y + 0.52, Z, 0.53, 0.13, 3.8, a)
        for (const o of roof === 'no' ? [2] : [-2, 2])
          box(0x303f46, X + s * o, Y + 1.25, Z + c * o, 0.12, 2.5, 0.12, a)
        box(0x265999, X + s * 2, Y + 2.14, Z + c * 2, 0.68, 0.77, 0.24, a)
        const sign = canvas(384, 64)
        sign.fillStyle = '#15467c'
        sign.fillRect(0, 0, 384, 64)
        sign.fillStyle = '#fafafa'
        sign.fillRect(10, 9, 47, 45)
        sign.fillStyle = '#19243a'
        sign.fillRect(16, 22, 35, 18)
        sign.fillStyle = '#fefefe'
        for (let i = 0; i < 4; i++) sign.fillRect(19 + i * 8, 24, 6, 8)
        sign.textAlign = 'center'
        sign.font = 'bold 34px Arial'
        sign.fillText(name || 'AUTOBUSAI', 219, 44, 303)
        const board = new T.Mesh(
          new T.PlaneGeometry(3.1, 0.51),
          new T.MeshBasicMaterial({ map: texture(sign) }),
        )
        if (roof === 'no') {
          board.scale.set(0.55, 0.7, 1)
          board.position.set(
            X + 2 * s - c * dir * 0.15,
            Y + 2.37,
            Z + 2 * c + s * dir * 0.15,
          )
        } else
          board.position.set(X - c * dir * 1.025, Y + 2.42, Z + s * dir * 1.025)
        board.rotation.y = a - (dir * Math.PI) / 2
        board.userData.board = true
        group.add(board)
        // Timetable board, bin and a pair of steel bollards.
        if (roof !== 'no') {
          box(
            0xf6f2e4,
            X + s * 1.49,
            Y + 1.53,
            Z + c * 1.49,
            0.08,
            0.72,
            0.54,
            a,
          )
          box(
            0x263839,
            X + s * 1.49,
            Y + 1.81,
            Z + c * 1.49,
            0.1,
            0.095,
            0.46,
            a,
          )
        }
        if (bin !== 'no' && (bin === 'yes' || !roof)) {
          put(6, 0x293838, X - s * 2.7, Y + 0.47, Z - c * 2.7, 0.53, 0.94, 0.53)
          put(6, 0x9ca49a, X - s * 2.7, Y + 0.91, Z - c * 2.7, 0.56, 0.11, 0.56)
        }
        if (roof !== 'no')
          for (const m of [-1, 1])
            put(
              6,
              0x495964,
              X + s * m * 2.4 - c * dir,
              Y + 0.39,
              Z + c * m * 2.4 + s * dir,
              0.12,
              0.78,
              0.12,
            )
      }
    }
    for (const [type, , p] of t[6])
      if (type === 4 || type === 7 || type === 8) {
        for (let m = 2; m < p.length; m += 2) {
          const dx = p[m] - p[m - 2],
            dz = p[m + 1] - p[m - 1],
            len = Math.hypot(dx, dz),
            a = Math.atan2(dx, dz)
          if (len < 0.1) continue
          for (const side of type === 4 ? [0] : [-1, 1]) {
            const n = Math.ceil(len / (type === 8 ? 19 : 3)),
              l = len / n
            for (let j = 0; j < n; j++) {
              const u =
                p[m - 2] +
                ((j + 0.5) * dx) / n +
                ((side * dz) / len) * (type === 8 ? 4.7 : 1.55)
              const v =
                p[m - 1] +
                ((j + 0.5) * dz) / n -
                ((side * dx) / len) * (type === 8 ? 4.7 : 1.55)
              if (!owns(u, v) || nearest(u, v).on) continue
              const h = height(u, v)
              if (type === 8) {
                if (l < 6) continue
                box(0x303939, u, h + 1.9, v, 0.092, 3.8, 0.092)
                put(7, 0xffefbf, u, h + 3.8, v, 0.46, 0.54, 0.46)
                continue
              }
              box(0x4c554f, u, h + 0.56, v, 0.11, 1.2, 0.11, a)
              for (const y of [0.5, 1.05])
                box(0x555f58, u, h + y, v, 0.068, 0.095, l + 0.05, a)
            }
          }
        }
      }
  }
  buckets.forEach((items, id) => {
    if (!items.length) return
    const m = new T.InstancedMesh(
      shapes[id],
      id === 11
        ? spruce
        : id === 12
          ? birch
          : id === 13
            ? broadleaf
            : id === 8
              ? pine
              : id === 9
                ? leaf
                : id === 3
                  ? lamp
                  : id === 5
                    ? signMat
                    : plain,
      items.length / 9,
    )
    for (let k = 0; k < items.length; k += 9) {
      dummy.position.set(items[k + 1], items[k + 2], items[k + 3])
      dummy.scale.set(items[k + 4], items[k + 5], items[k + 6])
      dummy.rotation.set(items[k + 8], items[k + 7], 0, 'YXZ')
      dummy.updateMatrix()
      m.setMatrixAt(k / 9, dummy.matrix)
      m.setColorAt(k / 9, colour.setHex(items[k]))
    }
    m.instanceMatrix.needsUpdate = true
    m.castShadow = near && id !== 3
    m.receiveShadow = near
    group.add(m)
  })
  function dispose() {
    cancelOrtho()
    group.removeFromParent()
    ground.material.map?.dispose()
    ground.material.dispose()
    for (const m of group.children)
      if (m instanceof T.InstancedMesh) m.dispose()
      else if (m instanceof T.Mesh) {
        m.geometry.dispose()
        if (m.userData.ownMaterial) m.material.dispose()
        if (m.userData.board) {
          m.material.map.dispose()
          m.material.dispose()
        }
      }
  }
  return { group, dispose, lamps, near }
}
export class World {
  active = new Map<string, ReturnType<typeof build>>()
  lights = Array.from(
    { length: 4 },
    () => new T.PointLight(0xffbe6a, 0, 17, 1.6),
  )
  constructor(public scene: T.Scene) {
    scene.add(...this.lights)
  }
  signalUpdate(time: number) {
    for (const t of this.active.values())
      for (const h of (t.group.userData.signalHeads ?? []) as {
        signal: Signal
        angle: number
        lights: T.Mesh<T.SphereGeometry, T.MeshBasicMaterial>[]
      }[]) {
        const n = phase(h.signal, h.angle, time)
        h.lights.forEach((m, i) =>
          m.material.color.setHex(
            i === n
              ? [0xff2222, 0xffb12c, 0x43f17c][i]
              : [0x4c201f, 0x4d4022, 0x21422b][i],
          ),
        )
      }
  }
  clear() {
    for (const t of this.active.values()) t.dispose()
    this.active.clear()
  }
  update(x: number, z: number, q: number, night: boolean, instant = false) {
    const radius = quality[q].radius
    const list = [] as { i: number; j: number; d: number; id: string }[]
    for (
      let i = Math.floor((x - radius) / D) - 1;
      i <= Math.floor((x + radius) / D) + 1;
      i++
    )
      for (
        let j = Math.floor((z - radius) / D) - 1;
        j <= Math.floor((z + radius) / D) + 1;
        j++
      ) {
        const d = Math.hypot((i + 0.5) * D - x, (j + 0.5) * D - z)
        if (d < radius + D * 0.72) list.push({ i, j, d, id: key(i, j) })
      }
    for (const [id, t] of this.active)
      if (!list.some((o) => o.id === id)) {
        t.dispose()
        this.active.delete(id)
      }
    let budget = instant ? 8 : 1
    for (const { i, j, d, id } of list.sort((a, b) => a.d - b.d)) {
      const old = this.active.get(id),
        near =
          d < D * (q === 0 ? (old?.near ? 1.12 : 0.9) : old?.near ? 1.5 : 1.15)
      if (old && old.near === near) continue
      if (!budget--) break
      old?.dispose()
      const tile = build(i, j, q, near)
      this.scene.add(tile.group)
      this.active.set(id, tile)
    }
    const dist = (l: T.Vector3) => (x - l.x) ** 2 + (z - l.z) ** 2
    const lamps = night
      ? [...this.active.values()]
          .flatMap((t) => t.lamps)
          .filter((l) => dist(l) < 1600)
          .sort((a, b) => dist(a) - dist(b))
      : []
    this.lights.forEach((l, i) => {
      l.intensity = lamps[i] ? 88 : 0
      if (lamps[i]) l.position.copy(lamps[i])
    })
  }
}

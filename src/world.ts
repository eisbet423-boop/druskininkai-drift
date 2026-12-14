import * as T from 'three'
import { D, height, key, tiles, blank, width, nearest, type House } from './map'
import crossings from './crossings.json'
import { quality, S } from './mapConfig'
import { floorTile, canvas, texture } from './surface'

const wall = canvas(128)
wall.fillStyle = '#fff'
wall.fillRect(0, 0, 128, 128)
for (let i = 0; i < 128; i += 9) {
  wall.fillStyle = '#e3e1dc'
  wall.fillRect(0, i, 128, 1)
}
wall.fillStyle = '#faf9ee'
wall.fillRect(24, 18, 80, 89)
wall.fillStyle = '#393e48'
wall.fillRect(29, 23, 70, 78)
const win = wall.createLinearGradient(0, 20, 0, 96)
win.addColorStop(0, '#2c3b4e')
win.addColorStop(0.85, '#7197ae')
win.addColorStop(1, '#344757')
wall.fillStyle = win
wall.fillRect(32, 26, 64, 72)
wall.fillStyle = '#e3dfd9'
wall.fillRect(62, 23, 4, 77)
wall.fillRect(30, 46, 68, 4)
wall.fillStyle = '#a5a097'
wall.fillRect(21, 105, 86, 6)
const facade = new T.MeshLambertMaterial({
  map: texture(wall),
  vertexColors: true,
  side: T.DoubleSide,
})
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
]
const dummy = new T.Object3D()
const colour = new T.Color()
export function dimensions(b: House) {
  const [x, z, w, d, a] = b
  const n = nearest(x, z)
  const margin = Math.max(0, n.dist - width(n.road) / 2 - 0.45)
  const along = Math.abs((n.x - x) * Math.cos(a) + (n.z - z) * Math.sin(a))
  const across = Math.abs((n.z - z) * Math.cos(a) - (n.x - x) * Math.sin(a))
  const factor = Math.min(
    0.94,
    (2 * margin * n.dist) / (along * w + across * d + 0.001),
  )
  return [w * factor, d * factor]
}
function build(i: number, j: number, q: number, near: boolean) {
  const x = i * D,
    z = j * D,
    t = tiles[key(i, j)] || blank,
    group = new T.Group()
  const { ctx, ground, land } = floorTile(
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
  const vert: number[] = [],
    uv: number[] = [],
    rgb: number[] = []
  function face(
    ax: number,
    az: number,
    bx: number,
    bz: number,
    y: number,
    hh: number,
    levels: number,
    c: number,
  ) {
    const n = Math.max(1, Math.round(Math.hypot(ax - bx, az - bz) / 3.2))
    vert.push(
      ax,
      y,
      az,
      bx,
      y,
      bz,
      ax,
      y + hh,
      az,
      ax,
      y + hh,
      az,
      bx,
      y,
      bz,
      bx,
      y + hh,
      bz,
    )
    uv.push(0, 0, n, 0, 0, levels, 0, levels, n, 0, n, levels)
    colour.setHex(c)
    for (let k = 0; k < 6; k++) rgb.push(colour.r, colour.g, colour.b)
  }
  const bases: number[][] = []
  for (const b of t[1]) {
    const [u, v, , , a, levels, style] = b,
      [w, d] = dimensions(b)
    if (d < 1.6 || w < 2.2) continue
    const co = Math.cos(a),
      si = Math.sin(a),
      h = height(u, v),
      hh = style == 3 ? 12 : style === 5 ? 18 : levels * 2.85 + 0.65
    const c =
      style === 0
        ? choose([0xe5bd88, 0xc1cfbc, 0xf4deaf, 0xe8c5a0, 0xacc6cc])
        : style === 3
          ? 0xb66647
          : choose([0xe7d4be, 0xe9ebeb, 0xb6cfda, 0xc29d82, 0xd4c0a3, 0xb1b5b1])
    bases.push([u, v, co, si, w / 2, d / 2])
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([l, m]) => [
      u + (l * w * co - m * d * si) / 2,
      v + (l * w * si + m * d * co) / 2,
    ])
    if (near && style !== 2) {
      for (let f = 0; f < 4; f++) {
        const [ax, az] = corners[f],
          [bx, bz] = corners[(f + 1) % 4]
        face(ax, az, bx, bz, h - 0.8, hh + 0.8, levels, c)
      }
      box(0xc8bcab, u, h + 0.15, v, w + 0.15, 0.45, d + 0.15, -a)
      if (w > 5) {
        for (const side of [-1, 1]) {
          const U = u - side * si * (d / 2 + 0.03),
            V = v + side * co * (d / 2 + 0.03)
          box(0x443630, U, h + 1.14, V, 1.5, 2.38, 0.13, -a)
          box(
            0xe4dfcd,
            U - side * si * 0.6,
            h + 2.42,
            V + side * co * 0.6,
            2.7,
            0.18,
            1.54,
            -a,
          )
          if (style === 0 || style === 4)
            for (const edge of [-1, 1]) {
              box(
                0xffedc8,
                U - side * si + edge * co * 1.17,
                h + 1.16,
                V + side * co + edge * si * 1.17,
                0.155,
                2.47,
                0.155,
                -a,
              )
            }
        }
      }
      if (style === 1 && levels >= 2) {
        for (let floor = 1; floor < levels; floor++) {
          box(0xd9d6c7, u, h + floor * 2.85, v, w + 0.4, 0.16, d + 0.38, -a)
        }
      }
    } else box(c, u, h + hh / 2 - 0.4, v, w, hh + 0.8, d, -a)
    const roof = choose([0x784c43, 0x475465, 0x99533d, 0x434956])
    box(roof, u, h + hh, v, w + 0.4, 0.38, d + 0.45, -a)
    if (style === 0 || style == 4 || style == 6 || style == 3) {
      put(4, roof, u, h + hh + d * 0.18, v, w * 1.52, d * 0.38, d * 1.55, -a)
      if (near)
        box(
          0x986955,
          u + co * w * 0.24,
          h + hh + d * 0.22,
          v + si * w * 0.24,
          0.6,
          d * 0.32,
          0.7,
        )
    }
    if (style === 3 || style === 4 || style === 6) {
      const r = style == 3 ? 6 : 3.6,
        k = style === 3 ? 21 : 10
      box(c, u, h + k / 2, v, r, k, r, -a)
      put(4, 0x39464d, u, h + k + r, v, r * 1.6, r * 2, r * 1.6, -a)
      if (style === 3) {
        box(0x372f29, u, h + k + 2 * r + 1, v, 0.15, 3, 0.15)
        box(0x372f29, u, h + k + 2 * r + 1.6, v, 1.6, 0.18, 0.18)
      }
    }
  }
  if (vert.length) {
    const g = new T.BufferGeometry()
    for (const [name, data, size] of [
      ['position', vert, 3],
      ['uv', uv, 2],
      ['color', rgb, 3],
    ] as const)
      g.setAttribute(name, new T.Float32BufferAttribute(data, size))
    g.computeVertexNormals()
    const m = new T.Mesh(g, facade)
    m.castShadow = true
    m.receiveShadow = true
    group.add(m)
  }
  const clear = (u: number, v: number) =>
    !bases.some(
      ([a, b, c, s, w, d]) =>
        Math.abs((u - a) * c + (v - b) * s) < w + 1 &&
        Math.abs((v - b) * c - (u - a) * s) < d + 1,
    )
  function tree(u: number, v: number, pine: boolean) {
    const h = height(u, v),
      y = (pine ? 10 : 6) + rand() * 6,
      r = 2.7 + rand() * 3
    box(0x624731, u, h + 0.3 * y, v, 0.36, y * 0.66, 0.36)
    if (pine) {
      put(
        1,
        choose([0x254f43, 0x34604a, 0x295344]),
        u,
        h + 0.63 * y,
        v,
        r * 1.16,
        0.74 * y,
        r * 1.16,
      )
      if (near)
        put(1, 0x416f50, u, h + 0.81 * y, v, r * 0.87, 0.56 * y, r * 0.87)
    } else {
      const color = choose([0x548043, 0x769149, 0x3c7140, 0x608e45, 0x99a641])
      put(2, color, u, h + 0.72 * y, v, r * 1.6, y * 0.8, r * 1.5, rand() * 6)
      if (near)
        put(
          2,
          0x739949,
          u + 1,
          h + 0.9 * y,
          v,
          r * 1.12,
          y * 0.52,
          r,
          rand() * 6,
        )
    }
    ctx.fillStyle = 'rgba(20,40,33,.25)'
    ctx.beginPath()
    ctx.ellipse(u, v, r * 0.71, r * 0.58, 0, 0, 7)
    ctx.fill()
  }
  const density = quality[q].trees
  for (let k = 0; k < 1350 * density * (near ? 1 : 0.48); k++) {
    const u = x + rand() * D,
      v = z + rand() * D,
      kind = land(u, v)
    if (!kind || (kind === 1 && rand() > 0.09) || !clear(u, v)) continue
    if (near && rand() < 0.13)
      put(2, 0x486734, u, height(u, v) + 0.5, v, 2.4, 1.6, 2.3)
    else tree(u, v, kind === 2 && rand() < 0.88)
  }
  for (const r of t[0]) {
    const [type, flags, , p] = r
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
      if (near && type >= 2 && !(flags & 2)) {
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
            if (flags & 1) {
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
        if (type !== 4)
          for (let l = (6 - (run % 6)) % 6; l < len; l += 6) {
            const [u, v] = at(l)
            if (owns(u, v) && !junction(u, v))
              box(
                0xfff6d8,
                u,
                height(u, v) + 0.055,
                v,
                0.16,
                0.022,
                2.7,
                a,
                -Math.atan2(height(u + si, v + co) - height(u - si, v - co), 2),
              )
          }
      }
      if (type >= 2 && !(flags & 3)) {
        for (let l = (14 - (run % 14)) % 14; l < len; l += 14)
          for (const side of [-1, 1]) {
            const [u, v] = at(l, side * (half + 2.55))
            if (owns(u, v) && land(u, v) && clear(u, v)) {
              if (rand() < 0.7) tree(u, v, false)
              if (near && type >= 3 && rand() < 0.65) {
                for (let n = 0; n < 6; n++) {
                  const [U, V] = at(l + 2 + n * 0.63, side * (half + 2.48))
                  if (!owns(U, V) || !land(U, V)) continue
                  const H = height(U, V)
                  put(2, 0x446132, U, H + 0.34, V, 1.3, 0.89, 1.35)
                  put(
                    2,
                    choose([0xe86f76, 0xe6b649, 0xf1baaa]),
                    U,
                    H + 0.74,
                    V,
                    0.56,
                    0.4,
                    0.6,
                  )
                }
              }
            }
          }
        if (type >= 3)
          for (let l = (30 - (run % 30)) % 30; l < len; l += 30) {
            const [u, v] = at(l, half + 1.17)
            if (!owns(u, v) || nearest(u, v).on) continue
            const h = height(u, v)
            box(0x36434b, u, h + 3, v, 0.14, 6, 0.14)
            box(
              0x36434b,
              u - co * 0.69,
              h + 6,
              v + si * 0.69,
              1.52,
              0.13,
              0.16,
              a,
            )
            put(
              3,
              0xffefd0,
              u - co * 1.5,
              h + 5.9,
              v + si * 1.5,
              0.91,
              0.16,
              0.34,
              a,
            )
            lamps.push(new T.Vector3(u - co * 1.5, h + 5.65, v + si * 1.5))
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
  buckets.forEach((items, id) => {
    if (!items.length) return
    const m = new T.InstancedMesh(
      shapes[id],
      id === 3 ? lamp : id === 5 ? signMat : plain,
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
    group.removeFromParent()
    ground.material.map?.dispose()
    ground.material.dispose()
    for (const m of group.children)
      if (m instanceof T.InstancedMesh) m.dispose()
      else if (m instanceof T.Mesh) m.geometry.dispose()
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
        near = d < D * (old?.near ? 1.5 : 1.15)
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

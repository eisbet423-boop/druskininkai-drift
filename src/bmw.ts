import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { canvas, texture } from './surface'
export const vehicles = [
  'Drift Sport · V4',
  'BMW M3 E30',
  'BMW M3 E36',
  'BMW M3 E46',
]
type Spec = {
  length: number
  width: number
  h: number
  wheelbase: number
  hood: number
  tail: number
  roof: number
  color: number
  model: string
}
const specs: Spec[] = [
  {
    length: 4.345,
    width: 1.68,
    h: 1.37,
    wheelbase: 2.562,
    hood: 0.9,
    tail: 0.96,
    roof: 0.69,
    color: 0xdfdfdc,
    model: 'E30',
  },
  {
    length: 4.432,
    width: 1.709,
    h: 1.336,
    wheelbase: 2.7,
    hood: 0.82,
    tail: 0.91,
    roof: 0.69,
    color: 0x264c86,
    model: 'E36',
  },
  {
    length: 4.492,
    width: 1.78,
    h: 1.372,
    wheelbase: 2.731,
    hood: 0.84,
    tail: 0.95,
    roof: 0.7,
    color: 0x858b8e,
    model: 'E46',
  },
]
const metal = (color: number, shininess = 40) =>
  new T.MeshPhongMaterial({ color, specular: 0x777777, shininess })
const trim = metal(0x171b1e, 30),
  chrome = metal(0xcdd1d3, 100),
  glass = metal(0x253743, 96),
  rubber = new T.MeshLambertMaterial({ color: 0x111216 }),
  white = new T.MeshBasicMaterial({ color: 0xfff7dc }),
  reflector = metal(0xb9c7d0, 90),
  amber = new T.MeshBasicMaterial({ color: 0xf9a23c }),
  dark = new T.MeshBasicMaterial({ color: 0x080c10 })
const c = canvas(256, 58)
c.fillStyle = '#fffbec'
c.fillRect(0, 0, 256, 58)
c.fillStyle = '#22529c'
c.fillRect(0, 0, 29, 58)
c.font = 'bold 17px sans-serif'
c.fillStyle = 'white'
c.fillText('LT', 4, 51)
c.fillStyle = '#20272a'
c.font = 'bold 45px monospace'
c.fillText('DRF  BMW', 33, 44, 217)
const plate = new T.MeshBasicMaterial({ map: texture(c) })
const badgeCanvas = canvas(128)
badgeCanvas.fillStyle = '#10151b'
badgeCanvas.beginPath()
badgeCanvas.arc(64, 64, 61, 0, 7)
badgeCanvas.fill()
badgeCanvas.fillStyle = '#e3e3da'
badgeCanvas.beginPath()
badgeCanvas.arc(64, 64, 47, 0, 7)
badgeCanvas.fill()
for (let i = 0; i < 4; i++) {
  badgeCanvas.fillStyle = i % 2 ? '#f0f3f6' : '#2f87c4'
  badgeCanvas.beginPath()
  badgeCanvas.moveTo(64, 64)
  badgeCanvas.arc(64, 64, 38, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2)
  badgeCanvas.closePath()
  badgeCanvas.fill()
}
badgeCanvas.fillStyle = '#e9ebed'
badgeCanvas.font = 'bold 13px sans-serif'
badgeCanvas.textAlign = 'center'
badgeCanvas.fillText('BMW', 64, 16)
const badge = new T.MeshBasicMaterial({
  map: texture(badgeCanvas),
  transparent: true,
})
function merge(parent: T.Group) {
  const buckets = new Map<T.Material, T.BufferGeometry[]>()
  for (const m of [...parent.children])
    if (m instanceof T.Mesh) {
      m.updateMatrix()
      const g = m.geometry.index
        ? m.geometry.toNonIndexed()
        : m.geometry.clone()
      g.applyMatrix4(m.matrix)
      if (!buckets.has(m.material)) buckets.set(m.material, [])
      buckets.get(m.material)!.push(g)
      parent.remove(m)
      m.geometry.dispose()
    }
  for (const [mat, geos] of buckets) {
    const g = mergeGeometries(geos)
    if (g) {
      const m = new T.Mesh(g, mat)
      m.castShadow = m.receiveShadow = true
      parent.add(m)
    }
    geos.forEach((g) => g.dispose())
  }
}
export type BMW = {
  root: T.Group
  hood: T.Group
  wheels: T.Group[]
  brake: T.MeshBasicMaterial
  paint: T.MeshPhongMaterial
  name: string
}
export function makeBMW(index: number): BMW {
  const s = specs[index - 1],
    root = new T.Group(),
    hood = new T.Group(),
    wheels: T.Group[] = []
  const paint = metal(s.color, 92)
  paint.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 vec3 reflection=transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float sky=smoothstep(-.1,.7,reflection.y);
 float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
 outgoingLight+=mix(vec3(.006,.008,.01),vec3(.11,.15,.21),sky)*(.12+.46*fresnel);
 #include <opaque_fragment>`,
    )
  }
  const brake = new T.MeshBasicMaterial({ color: 0xca2525 }),
    L = s.length / 2,
    W = s.width / 2,
    H = s.h,
    wb = s.wheelbase / 2
  const is30 = index === 1,
    is36 = index === 2,
    is46 = index === 3,
    R = is30 ? 0.31 : 0.335
  const mesh = (
    g: T.BufferGeometry,
    m: T.Material,
    x = 0,
    y = 0,
    z = 0,
    parent: T.Group = root,
  ) => {
    const o = new T.Mesh(g, m)
    o.position.set(x, y, z)
    o.castShadow = o.receiveShadow = true
    parent.add(o)
    return o
  }
  const box = (
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
    round = 0.018,
    parent: T.Group = root,
  ) =>
    mesh(
      round
        ? new RoundedBoxGeometry(
            w,
            h,
            l,
            2,
            Math.min(round, w / 2, h / 2, l / 2),
          )
        : new T.BoxGeometry(w, h, l),
      m,
      x,
      y,
      z,
      parent,
    )
  // Build tapered panels along measured length and wheelbase; raised bottom around
  // each wheel is a genuine open arch rather than a wheel buried inside a cuboid.
  function loft(mat: T.Material, rings: number[][], parent = root) {
    const v: number[] = [],
      idx: number[] = [],
      uv: number[] = []
    rings.forEach(([z, bottom, top, w, shoulder], i) => {
      const ring = [
        [-shoulder, bottom],
        [-w, top - 0.12],
        [-w * 0.92, top - 0.036],
        [-w * 0.83, top],
        [w * 0.83, top],
        [w * 0.92, top - 0.036],
        [w, top - 0.12],
        [shoulder, bottom],
        [w * 0.62, bottom - 0.035],
        [-w * 0.62, bottom - 0.035],
      ]
      ring.forEach(([x, y], j) => {
        v.push(x, y, z)
        uv.push(j / 9, i / Math.max(1, rings.length - 1))
      })
      if (i)
        for (let k = 0; k < 10; k++) {
          const a = i * 10 + k,
            b = i * 10 + ((k + 1) % 10)
          idx.push(a - 10, a, b - 10, b - 10, a, b)
        }
    })
    for (let i = 1, n = (rings.length - 1) * 10; i < 9; i++)
      idx.push(0, i, i + 1, n, n + i + 1, n + i)
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    mesh(g, mat, 0, 0, 0, parent)
  }
  const pts = [
    -L,
    -L + 0.1,
    -wb - R - 0.04,
    -wb - R * 0.77,
    -wb - R * 0.42,
    -wb,
    -wb + R * 0.42,
    -wb + R * 0.77,
    -wb + R + 0.04,
    -0.26,
    0.45,
    wb - R - 0.04,
    wb - R * 0.77,
    wb - R * 0.42,
    wb,
    wb + R * 0.42,
    wb + R * 0.77,
    wb + R + 0.04,
    L - 0.11,
    L,
  ].sort((a, b) => a - b)
  const topAt = (z: number) =>
    z < -0.5
      ? s.tail + (is30 ? 0 : -0.04) * Math.max(0, (-z - 0.6) / L)
      : z < 0.64
        ? s.tail + ((s.hood - s.tail) * (z + 0.5)) / 1.14
        : s.hood - (is46 ? 0.15 : 0.095) * Math.max(0, (z - 0.64) / (L - 0.64))
  loft(
    paint,
    pts.map((z) => {
      const dx = Math.min(Math.abs(z - wb), Math.abs(z + wb)),
        lip = R + 0.045
      const bottom =
        dx < lip
          ? Math.max(0.24, R + Math.sqrt(Math.max(0, lip * lip - dx * dx)))
          : 0.23
      const end = Math.abs(z) / L,
        flared = dx < lip + 0.07 ? (is30 ? 0.035 : 0.024) : 0
      return [
        z,
        bottom,
        topAt(z),
        W -
          (end > 0.88
            ? ((is30 ? 0.018 : is36 ? 0.045 : 0.092) * (end - 0.88)) / 0.12
            : 0) +
          flared,
        W * 0.96,
      ]
    }),
  )
  const back = is30 ? -1.15 : is36 ? -1.38 : -1.48,
    front = is30 ? 0.98 : is36 ? 1.03 : 1.14,
    rearRoof = is30 ? -0.81 : is36 ? -0.6 : -0.54,
    frontRoof = is30 ? 0.47 : is36 ? 0.25 : 0.12
  loft(glass, [
    [back, s.tail - 0.025, s.tail + 0.055, W * 0.91, W * 0.88],
    [rearRoof, s.tail - 0.02, H - 0.05, s.roof, s.roof * 0.94],
    [rearRoof + 0.13, s.tail - 0.02, H, s.roof, s.roof * 0.94],
    [frontRoof, s.hood, H - 0.006, s.roof, s.roof * 0.94],
    [frontRoof + 0.16, s.hood, H - 0.08, s.roof * 0.98, s.roof * 0.94],
    [front, s.hood - 0.05, s.hood + 0.065, W * 0.91, W * 0.88],
  ])
  box(
    paint,
    0,
    H - 0.035,
    (rearRoof + frontRoof) / 2,
    s.roof * 1.73,
    0.075,
    frontRoof - rearRoof + 0.22,
    0.045,
  )
  for (const side of [-1, 1]) {
    const X = side * W
    for (const z of [-wb, wb]) {
      const w = new T.Group()
      w.position.set(X * 0.99, R, z)
      root.add(w)
      wheels.push(w)
      mesh(
        new T.CylinderGeometry(R, R, 0.225, is30 ? 26 : 30),
        rubber,
        0,
        0,
        0,
        w,
      ).rotation.z = Math.PI / 2
      mesh(
        new T.CylinderGeometry(R * 0.76, R * 0.76, 0.237, 26),
        trim,
        0,
        0,
        0,
        w,
      ).rotation.z = Math.PI / 2
      mesh(
        new T.TorusGeometry(R * 0.735, 0.016, 8, 30),
        chrome,
        side * 0.124,
        0,
        0,
        w,
      ).rotation.y = Math.PI / 2
      const spokes = is30 ? 12 : is36 ? 10 : 10
      for (let k = 0; k < spokes; k++) {
        const a = (k * Math.PI * 2) / spokes,
          spoke = box(
            chrome,
            side * 0.127,
            Math.sin(a) * R * 0.35,
            Math.cos(a) * R * 0.35,
            0.018,
            R * 0.105,
            R * 0.61,
            0.005,
            w,
          )
        spoke.rotation.x = a
      }
      mesh(
        new T.CylinderGeometry(0.065, 0.065, 0.028, 16),
        chrome,
        side * 0.14,
        0,
        0,
        w,
      ).rotation.z = Math.PI / 2
      // Distinct flared wheel lip around the opening.
      for (let k = 0; k < 14; k++) {
        const a = (k * Math.PI) / 14,
          b = ((k + 1) * Math.PI) / 14,
          mid = (a + b) / 2
        box(
          paint,
          side * (W + 0.025),
          R + Math.sin(mid) * (R + 0.052),
          z + Math.cos(mid) * (R + 0.052),
          0.065,
          0.044,
          ((R + 0.052) * Math.PI) / 14 + 0.012,
          0.009,
        ).rotation.x = mid
      }
      merge(w)
    }
    box(trim, X + 0.006 * side, 0.48, 0, 0.025, 0.06, L * 1.25, 0.004)
    box(paint, side * (W - 0.01), 0.255, 0, 0.09, 0.13, 2.1, 0.022)
    box(trim, X + 0.004 * side, 0.72, -0.37, 0.024, 0.038, 0.17, 0.008)
    box(trim, side * (W - 0.018), 0.65, 0.5, 0.021, 0.41, 0.013, 0.004)
    box(trim, side * (W - 0.018), 0.65, -0.95, 0.021, 0.43, 0.013, 0.004)
    box(
      trim,
      side * (W - 0.018),
      s.tail - 0.065,
      -0.2,
      0.029,
      0.03,
      1.46,
      0.004,
    )
    // B pillars and body-color A/C pillars follow the side profile.
    box(
      trim,
      side * s.roof * 0.997,
      H - 0.235,
      -0.18,
      0.042,
      0.38,
      0.085,
      0.008,
    )
    const pillars = [
      [rearRoof, back, H - 0.09, s.tail + 0.035],
      [frontRoof, front, H - 0.08, s.hood + 0.045],
    ]
    for (const [a, b, y0, y1] of pillars) {
      const o = box(
        paint,
        side * (s.roof + W * 0.89) * 0.5,
        (y0 + y1) / 2,
        (a + b) / 2,
        0.083,
        0.086,
        Math.hypot(b - a, y1 - y0) + 0.07,
        0.018,
      )
      o.rotation.x = -Math.atan2(y1 - y0, b - a)
    }
    box(paint, side * (W + 0.12), 0.96, front - 0.16, 0.24, 0.14, 0.23, 0.05)
    box(trim, side * (W + 0.056), 0.9, front - 0.17, 0.13, 0.048, 0.12)
    // Rear light cluster changes with generation.
    const tailW = is30 ? 0.48 : is36 ? 0.58 : 0.57
    box(
      trim,
      side * (W - tailW * 0.48 - 0.045),
      s.tail - 0.17,
      -L - 0.012,
      tailW + 0.055,
      0.225,
      0.055,
      0.022,
    )
    box(
      brake,
      side * (W - tailW * 0.48 - 0.045),
      s.tail - 0.15,
      -L - 0.044,
      tailW,
      0.135,
      0.034,
      0.018,
    )
    box(
      is30 ? amber : reflector,
      side * (W - tailW * 0.48 - 0.045),
      s.tail - 0.236,
      -L - 0.049,
      tailW * 0.94,
      0.064,
      0.021,
      0.006,
    )
    if (is46) {
      box(
        brake,
        side * (W - 0.13),
        s.tail - 0.244,
        -L - 0.04,
        0.17,
        0.092,
        0.032,
        0.011,
      )
      box(
        reflector,
        side * (W - 0.34),
        s.tail - 0.12,
        -L - 0.071,
        0.22,
        0.038,
        0.015,
        0.006,
      )
    }
    // Mid/late BMW headlights: twin circular E30, paired lamps behind E36/E46 covers.
    const lampX = side * (W - 0.29),
      lampZ = L + 0.004,
      lampY = topAt(L) - 0.105
    if (!is30)
      box(trim, lampX, lampY, lampZ, 0.56, is46 ? 0.195 : 0.17, 0.055, 0.037)
    for (const j of [0, 1]) {
      const x = side * (W - 0.18 - j * 0.236),
        r = is30 ? 0.107 : is46 ? 0.091 : 0.092
      mesh(new T.CircleGeometry(r + 0.018, 26), trim, x, lampY, lampZ + 0.032)
      mesh(new T.CircleGeometry(r, 26), reflector, x, lampY, lampZ + 0.036)
      mesh(
        new T.TorusGeometry(r * 0.79, 0.008, 5, 24),
        white,
        x,
        lampY,
        lampZ + 0.041,
      )
      mesh(new T.CircleGeometry(r * 0.47, 20), white, x, lampY, lampZ + 0.043)
    }
    box(
      amber,
      side * (W - 0.07),
      lampY - 0.15,
      L + 0.011,
      0.113,
      0.055,
      0.028,
      0.006,
    )
    for (const k of [-1, 1]) {
      const ex = side * (0.43 + 0.06 * k)
      mesh(
        new T.CylinderGeometry(0.048, 0.048, 0.16, 18),
        chrome,
        ex,
        0.22,
        -L - 0.036,
      ).rotation.x = Math.PI / 2
      if (!is46) break
    }
  }
  // Kidney-shaped grilles with separately modelled chromed edge and black slats.
  const gw = is30 ? 0.2 : is36 ? 0.24 : 0.28,
    gh = is30 ? 0.18 : is36 ? 0.17 : 0.19
  for (const side of [-1, 1]) {
    const x = side * (gw / 2 + 0.036),
      y = topAt(L) - 0.11
    box(chrome, x, y, L + 0.026, gw + 0.028, gh + 0.027, 0.035, 0.038)
    box(dark, x, y, L + 0.049, gw, gh, 0.022, 0.03)
    for (let j = 1; j <= 6; j++)
      box(
        chrome,
        x + (j / 7 - 0.5) * gw,
        y,
        L + 0.066,
        0.009,
        gh * 0.82,
        0.008,
        0.003,
      )
  }
  box(trim, 0, 0.37, L - 0.021, W * 1.92, 0.17, 0.2, 0.04)
  box(dark, 0, 0.43, L + 0.065, W * 1.15, 0.135, 0.025, 0.012)
  box(trim, 0, 0.33, -L + 0.025, W * 1.96, 0.14, 0.18, 0.04)
  box(paint, 0, s.tail + 0.012, -L + 0.19, W * 1.89, 0.05, 0.37, 0.025)
  if (is30) {
    box(paint, 0, s.tail + 0.23, -L + 0.18, W * 1.91, 0.086, 0.31, 0.016)
    for (const q of [-1, 1])
      box(paint, q * 0.57, s.tail + 0.12, -L + 0.16, 0.15, 0.23, 0.15)
  } else if (is46)
    box(paint, 0, s.tail + 0.057, -L + 0.13, W * 1.7, 0.048, 0.18, 0.016)
  const pb = box(plate, 0, s.tail - 0.235, -L - 0.061, 0.49, 0.108, 0.011, 0)
  pb.rotation.y = Math.PI
  box(plate, 0, 0.45, L + 0.102, 0.49, 0.108, 0.011, 0)
  const rearbadge = mesh(
    new T.CircleGeometry(0.042, 24),
    badge,
    0,
    s.tail - 0.055,
    -L - 0.071,
  )
  rearbadge.rotation.y = Math.PI
  mesh(
    new T.CircleGeometry(0.041, 24),
    badge,
    0,
    topAt(L - 0.14) + 0.011,
    L - 0.17,
  ).rotation.x = -Math.PI / 2
  // Hood camera geometry follows that generation's bonnet.
  box(
    paint,
    0,
    s.hood - 0.015,
    (front + L) / 2,
    W * 1.8,
    0.09,
    L - front + 0.04,
    0.07,
    hood,
  )
  if (is46)
    box(
      paint,
      0,
      s.hood + 0.035,
      (front + L) / 2,
      0.66,
      0.055,
      0.92,
      0.022,
      hood,
    )
  merge(root)
  merge(hood)
  hood.visible = false
  return { root, hood, wheels, brake, paint, name: vehicles[index] }
}

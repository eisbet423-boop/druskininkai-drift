import * as T from 'three'
import { makeBMW, type BMW } from './bmw'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Preserve moving wheel groups while combining the fixed parts of each material.
function batch(parent: T.Group) {
  const buckets = new Map<T.Material, T.BufferGeometry[]>()
  for (const m of [...parent.children]) {
    if (!(m instanceof T.Mesh)) continue
    m.updateMatrix()
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry
    g.applyMatrix4(m.matrix)
    if (!m.material.map) g.deleteAttribute('uv')
    if (!buckets.has(m.material)) buckets.set(m.material, [])
    buckets.get(m.material)!.push(g)
    parent.remove(m)
  }
  for (const [material, parts] of buckets) {
    const combined = new T.Mesh(mergeGeometries(parts), material)
    combined.castShadow = combined.receiveShadow = true
    parent.add(combined)
    for (const part of parts) part.dispose()
  }
}
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { canvas, texture } from './surface'
import { roadHeight as height, clamp } from './map'
import { delta, type Drive } from './drive'

export function fade(color: string) {
  const c = canvas(128),
    g = c.createRadialGradient(64, 64, 1, 64, 64, 64)
  g.addColorStop(0, color)
  g.addColorStop(0.58, color)
  g.addColorStop(1, 'transparent')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
  return texture(c)
}
const metal = (color: number, shininess = 36) =>
  new T.MeshPhongMaterial({ color, specular: 0x5d6068, shininess })
const paint = metal(0xc4372d, 86),
  trim = metal(0x151820),
  glass = metal(0x172736, 95),
  alloy = metal(0xd0cdc6),
  tire = new T.MeshLambertMaterial({ color: 0x101117 })
// A skyline gradient on the windscreen, based on the reflected view direction.
glass.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
 vec3 reflected=transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float glassH=smoothstep(-.17,.54,reflected.y);
 float skyLine=.06*abs(sin(29.*reflected.x)+sin(21.*reflected.z));
 outgoingLight+=mix(vec3(.004,.006,.009),vec3(.105,.157,.21),glassH)*(.6+.4*smoothstep(skyLine,skyLine+.025,reflected.y));
 #include <opaque_fragment>`,
  )
}
paint.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
 vec3 reflection=transformDirectionByInverseViewMatrix(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float sky=smoothstep(-.05,.72,reflection.y);
 float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
 outgoingLight+=mix(vec3(.006,.009,.012),vec3(.12,.17,.23),sky)*(.15+.65*rim);
 #include <opaque_fragment>`,
  )
}
const led = new T.MeshBasicMaterial({ color: 0xff1622 }),
  white = new T.MeshBasicMaterial({ color: 0xfffce4 })
const plate = canvas(256, 58)
plate.fillStyle = '#fffbec'
plate.fillRect(0, 0, 256, 58)
plate.fillStyle = '#204383'
plate.fillRect(0, 0, 28, 58)
plate.font = 'bold 17px sans-serif'
plate.fillStyle = 'white'
plate.fillText('LT', 4, 51)
plate.fillStyle = '#101620'
plate.font = '900 51px monospace'
plate.fillText('DRF  001', 32, 47, 218)
export class Car {
  root = new T.Group()
  shell = new T.Group()
  hood = new T.Group()
  wheels: T.Group[] = []
  beams: T.SpotLight[] = []
  orbitHold = 0
  look = 0
  pitch = 0
  follow = 0
  mode = 0
  vehicle = 0
  variants = new Map<number, BMW>()
  select(index: number) {
    this.vehicle = index
    if (index && !this.variants.has(index)) {
      const v = makeBMW(index)
      this.variants.set(index, v)
      this.root.add(v.root, v.hood)
    }
    for (const [i, v] of this.variants) {
      v.root.visible = i === index && this.mode === 0
      v.hood.visible = i === index && this.mode === 2
    }
    this.shell.visible = index === 0 && this.mode === 0
    this.hood.visible = index === 0 && this.mode === 2
  }
  setColor(color: string) {
    const v = this.variants.get(this.vehicle)
    ;(v?.paint ?? paint).color.set(color)
  }
  constructor(
    public scene: T.Scene,
    public cam: T.PerspectiveCamera,
  ) {
    const root = this.root,
      shell = this.shell
    scene.add(root)
    root.add(shell, this.hood)
    const mesh = (
      g: T.BufferGeometry,
      m: T.Material,
      x: number,
      y: number,
      z: number,
      parent: T.Object3D = shell,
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
      r = 0.012,
      parent: T.Object3D = shell,
    ) =>
      mesh(
        r ? new RoundedBoxGeometry(w, h, l, 2, r) : new T.BoxGeometry(w, h, l),
        m,
        x,
        y,
        z,
        parent,
      )
    // Cross sections follow the wheel arches and swept rear pillars.
    function loft(m: T.Material, rings: number[][]) {
      const v: number[] = [],
        idx: number[] = []
      rings.forEach(([z, bottom, top, w, roof], i) => {
        const ring = [
          [-w, bottom],
          [w, bottom],
          [w, top - 0.12],
          [roof, top],
          [-roof, top],
          [-w, top - 0.12],
        ]
        for (const [x, y] of ring) v.push(x, y, z)
        for (let k = 0; k < 6 && i; k++) {
          const a = i * 6 + k,
            b = i * 6 + ((k + 1) % 6)
          idx.push(a - 6, b - 6, a, b - 6, b, a)
        }
      })
      for (let i = 1, n = rings.length * 6 - 6; i < 5; i++)
        idx.push(0, i + 1, i, n, n + i, n + i + 1)
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
      g.setIndex(idx)
      g.computeVertexNormals()
      mesh(g, m, 0, 0, 0)
    }
    loft(paint, [
      [-2.2, 0.26, 0.88, 0.9, 0.81],
      [-2.06, 0.21, 0.97, 1, 0.91],
      [-1.35, 0.2, 1.02, 1.03, 0.94],
      [-0.65, 0.21, 0.99, 0.96, 0.91],
      [0.78, 0.21, 0.92, 0.95, 0.9],
      [1.35, 0.2, 0.91, 1, 0.89],
      [2.12, 0.24, 0.68, 0.94, 0.85],
      [2.24, 0.25, 0.58, 0.84, 0.78],
    ])
    loft(glass, [
      [-1.42, 0.95, 1.04, 0.87, 0.8],
      [-0.63, 0.93, 1.42, 0.79, 0.69],
      [-0.38, 0.93, 1.47, 0.78, 0.7],
      [0.32, 0.9, 1.45, 0.78, 0.68],
      [1.16, 0.83, 0.97, 0.86, 0.81],
    ])
    box(paint, 0, 1.446, -0.13, 1.42, 0.066, 1.01, 0.07)
    box(trim, 0, 0.225, -2.14, 1.93, 0.155, 0.25, 0.04)
    box(trim, 0, 0.696, -2.185, 1.85, 0.237, 0.079, 0.04)
    box(led, 0, 0.71, -2.23, 1.72, 0.026, 0.015, 0.005)
    box(paint, 0, 0.9, -2.08, 1.84, 0.086, 0.26, 0.03)
    box(trim, 0, 0.444, -2.192, 0.735, 0.224, 0.029, 0.03)
    box(
      new T.MeshBasicMaterial({ map: texture(plate) }),
      0,
      0.45,
      -2.215,
      0.65,
      0.153,
      0.022,
      0,
    ).rotation.y = Math.PI
    box(trim, 0, 1.166, -2.03, 2.1, 0.062, 0.27, 0.021).rotation.x = 0.1
    box(led, 0, 1.125, -2.14, 0.42, 0.022, 0.035)
    for (const s of [-1, 1]) {
      box(paint, s * 0.79, 1.18, -0.99, 0.125, 0.095, 0.99, 0.035).rotation.x =
        -0.48
      box(paint, s * 0.782, 1.15, 0.72, 0.084, 0.093, 0.99).rotation.x = 0.54
      box(trim, s * 0.78, 1.19, -0.24, 0.05, 0.454, 0.073)
      box(trim, s * 0.68, 1.028, -2, 0.052, 0.25, 0.12)
      box(trim, s * 1.04, 1.16, -2.03, 0.045, 0.18, 0.38)
      box(paint, s * 1.02, 1.02, 0.64, 0.27, 0.13, 0.21, 0.055)
      box(trim, s * 0.956, 0.76, -0.38, 0.022, 0.038, 0.203, 0.008)
      box(trim, s * 0.96, 0.58, -0.718, 0.014, 0.61, 0.012, 0.003)
      box(trim, s * 0.96, 0.57, 0.712, 0.012, 0.58, 0.012, 0.002)
      box(trim, s * 0.963, 0.275, 0, 0.025, 0.02, 1.48, 0.004)
      box(trim, s * 1.024, 0.551, -1.34, 0.011, 0.078, 0.515, 0.004)
      box(trim, s * 0.969, 0.894, 0, 0.04, 0.027, 1.51, 0.006)
      box(trim, s * 0.969, 0.18, 0, 0.12, 0.128, 2.24)
      box(trim, s * 0.905, 0.29, -2.18, 0.2, 0.09, 0.16)
      box(white, s * 0.65, 0.604, 2.166, 0.47, 0.075, 0.069)
      for (let k = 0; k < 2; k++) {
        const x = s * (0.555 + k * 0.215)
        mesh(
          new T.CylinderGeometry(0.098, 0.098, 0.045, 24),
          trim,
          x,
          0.71,
          -2.24,
        ).rotation.x = Math.PI / 2
        mesh(new T.TorusGeometry(0.067, 0.017, 6, 24), led, x, 0.71, -2.27)
        mesh(
          new T.CylinderGeometry(0.064, 0.064, 0.21, 16),
          alloy,
          s * (0.62 + k * 0.145),
          0.228,
          -2.196,
        ).rotation.x = Math.PI / 2
        mesh(
          new T.CircleGeometry(0.051, 16),
          tire,
          s * (0.62 + k * 0.145),
          0.228,
          -2.306,
        ).rotation.y = Math.PI
      }
      for (const z of [-1.34, 1.34]) {
        const wheel = new T.Group()
        wheel.position.set(s * 0.934, 0.365, z)
        shell.add(wheel)
        this.wheels.push(wheel)
        mesh(
          new T.CylinderGeometry(0.37, 0.37, 0.31, 28),
          tire,
          0,
          0,
          0,
          wheel,
        ).rotation.z = Math.PI / 2
        mesh(
          new T.CylinderGeometry(0.285, 0.285, 0.323, 24),
          trim,
          0,
          0,
          0,
          wheel,
        ).rotation.z = Math.PI / 2
        mesh(
          new T.TorusGeometry(0.265, 0.022, 6, 24),
          alloy,
          s * 0.164,
          0,
          0,
          wheel,
        ).rotation.y = Math.PI / 2
        for (let k = 0; k < 5; k++)
          box(alloy, s * 0.167, 0, 0, 0.023, 0.51, 0.035, 0, wheel).rotation.x =
            (k * Math.PI) / 5
        box(paint, s * 0.999, 0.814, z, 0.15, 0.167, 0.94, 0.068)
      }
      const light = new T.SpotLight(0xfff4db, 0, 57, 0.48, 0.8, 1.35)
      light.position.set(s * 0.69, 0.75, 2.27)
      light.target.position.set(s * 2, -1.2, 19)
      root.add(light, light.target)
      this.beams.push(light)
    }
    box(paint, 0, 0.86, 1.59, 1.88, 0.12, 1.24, 0.08, this.hood).rotation.x =
      0.15
    for (const side of [-1, 1])
      box(
        trim,
        side * 0.5,
        0.92,
        1.71,
        0.19,
        0.015,
        0.29,
        0.01,
        this.hood,
      ).rotation.x = 0.15
    batch(shell)
    for (const w of this.wheels) batch(w)
    const shadow = mesh(
      new T.PlaneGeometry(3.55, 6.65),
      new T.MeshBasicMaterial({
        map: fade('#000'),
        transparent: true,
        opacity: 0.73,
        depthWrite: false,
      }),
      0,
      0.043,
      0,
      root,
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.castShadow = false
  }
  update(d: Drive, dt: number, night: boolean, snap = false) {
    const { x, z, a, speed: v } = d,
      y = height(x, z),
      sn = Math.sin(a),
      cs = Math.cos(a)
    const slope = (height(x + sn, z + cs) - height(x - sn, z - cs)) * 0.5
    const bank = (height(x + cs, z - sn) - height(x - cs, z + sn)) * 0.5
    this.root.position.set(x, y + 0.01, z)
    this.root.rotation.set(-slope, a, bank, 'YXZ')
    this.shell.rotation.z = clamp(d.slip * 0.08, -0.05, 0.05)
    this.shell.visible = this.mode === 0 && this.vehicle === 0
    this.hood.visible = this.mode === 2 && this.vehicle === 0
    const active = this.variants.get(this.vehicle)
    for (const [i, v] of this.variants) {
      v.root.visible = i === this.vehicle && this.mode === 0
      v.hood.visible = i === this.vehicle && this.mode === 2
      v.root.rotation.z = this.shell.rotation.z
      v.brake.color.setHex(d.hand || d.braking ? 0xff654b : 0xca2525)
    }
    for (const w of active?.wheels ?? this.wheels) {
      if (w.position.z > 0) w.rotation.y = d.steer
      w.rotation.order = 'YXZ'
      w.rotation.x += (d.forward * dt) / 0.37
    }
    for (const light of this.beams) light.intensity = night ? 195 : 0
    led.color.setHex(d.hand || d.braking ? 0xff7570 : 0xff1525)
    const target = a + d.slip * clamp(d.forward * 0.05, 0, 0.54)
    this.follow = snap
      ? target
      : this.follow + delta(target, this.follow) * (1 - Math.exp(-dt * 6.2))
    const cam = this.cam,
      portrait = cam.aspect < 0.86
    if (!this.mode) {
      this.orbitHold -= dt
      if (this.orbitHold <= 0 && v > 1) {
        this.look = delta(this.look, 0) * Math.exp(-dt * 3)
        this.pitch *= Math.exp(-dt * 3)
      }
      const dir = this.follow + this.look
      const r = 8.15 + Math.min(1.7, v * 0.038) + (portrait ? 1.9 : 0),
        u = x - Math.sin(dir) * r,
        w = z - Math.cos(dir) * r
      cam.position.set(
        u,
        Math.max(
          height(u, w) + 1.4,
          y +
            2.98 -
            r * this.pitch * 0.66 -
            r * slope +
            Math.min(0.6, v * 0.015),
        ),
        w,
      )
      cam.lookAt(
        x + Math.sin(dir) * 3,
        y + 1.14 + 3 * slope + this.pitch * 3.1,
        z + Math.cos(dir) * 3,
      )
    } else {
      const eye = this.mode === 1,
        offset = eye ? 0.06 : 0.85
      cam.position.set(
        x + sn * offset,
        y + (eye ? 1.6 : 1.29) + offset * slope,
        z + cs * offset,
      )
      const dir = a + (eye ? this.look : 0)
      cam.lookAt(
        cam.position.x + Math.sin(dir),
        cam.position.y + slope + (eye ? Math.tan(this.pitch) : -0.035),
        cam.position.z + Math.cos(dir),
      )
    }
    const fov = (this.mode ? 74 : portrait ? 63 : 56) + Math.min(12, v * 0.31)
    if (Math.abs(cam.fov - fov) > 0.02) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
  }
}

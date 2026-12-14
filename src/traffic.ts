import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import { tiles, D, clamp, key, width, roadHeight, type Road } from './map'
import { mapConfig, S } from './mapConfig'
import { type Drive, step, delta } from './drive'
import { phase, signals, type Signal } from './signals'
type Node = {
  x: number
  z: number
  out: Edge[]
  incoming: number
  junction?: boolean
  control?: Signal
  stop?: boolean
}
type Edge = {
  a: Node
  b: Node
  length: number
  angle: number
  offset: number
  speed: number
  road: Road
  next?: Edge[]
}
export type Agent = {
  edge: Edge
  s: number
  v: number
  speedFactor: number
  x: number
  z: number
  angle: number
  paint: number
  intent?: Edge
  body?: R.RigidBody
  wait: number
  stopped: boolean
  turn?: Node
}
const allowed = (r: Road) => {
  const t = r[5] || {}
  return (
    r[0] >= 1 &&
    r[4]! >= 3 &&
    !['private', 'no', 'customers'].includes(String(t.access)) &&
    !['no', 'private'].includes(String(t.motor_vehicle ?? t.motorcar)) &&
    !['parking_aisle', 'driveway', 'drive-through'].includes(
      String(t.service),
    ) &&
    ![
      'footway',
      'path',
      'pedestrian',
      'cycleway',
      'steps',
      'bridleway',
      'track',
    ].includes(String(t.highway))
  )
}
export class RoadGraph {
  nodes = new Map<string, Node>()
  bins = new Map<string, Edge[]>()
  edges: Edge[] = []
  constructor() {
    const controls: { x: number; z: number }[] = []
    for (const t of Object.values(tiles))
      for (const [kind, x, z] of t[7])
        if (kind === 'v4_stop_sign' || kind === 'v4_yield')
          controls.push({ x, z })
    const node = (x: number, z: number) => {
      const id = Math.round((x * 2) / S) + ',' + Math.round((z * 2) / S)
      let n = this.nodes.get(id)
      if (!n) {
        n = { x, z, out: [], incoming: 0 }
        this.nodes.set(id, n)
      }
      return n
    }
    const seen = new Set<string>()
    for (const t of Object.values(tiles))
      for (const r of t[0]) {
        if (!allowed(r)) continue
        const meta = r[5] || {},
          p = r[3],
          one =
            meta.oneway === '-1'
              ? -1
              : meta.oneway === 'yes' ||
                  meta.oneway === '1' ||
                  meta.junction === 'roundabout' ||
                  r[1] & 8
                ? 1
                : 0
        const sourceDirection = Number(meta.direction) || 1
        const speed =
          clamp(
            parseFloat(String(meta.maxspeed)) ||
              (r[0] === 4 ? 30 : r[0] >= 3 ? 50 : 35),
            12,
            95,
          ) / 3.6
        for (let i = 2; i < p.length; i += 2) {
          let a = node(p[i - 2], p[i - 1]),
            b = node(p[i], p[i + 1])
          const L = Math.hypot(a.x - b.x, a.z - b.z)
          if (L < 0.5) continue
          for (const dir of [-1, 1]) {
            if (one && dir !== one * sourceDirection) continue
            const A = dir === 1 ? a : b,
              B = dir === 1 ? b : a,
              id = A.x + ',' + A.z + '>' + B.x + ',' + B.z
            if (seen.has(id)) continue
            seen.add(id)
            const e: Edge = {
              a: A,
              b: B,
              length: L,
              angle: Math.atan2(B.x - A.x, B.z - A.z),
              offset: one ? 0 : Math.min(1.8, width(r) * 0.24),
              speed,
              road: r,
            }
            A.out.push(e)
            B.incoming++
            this.edges.push(e)
            const k = key(
                Math.floor((A.x + B.x) / 2 / D),
                Math.floor((A.z + B.z) / 2 / D),
              ),
              list = this.bins.get(k) ?? []
            list.push(e)
            this.bins.set(k, list)
          }
        }
      }
    for (const n of this.nodes.values()) {
      if (n.incoming === 0) continue
      // Map a control to the actual junction nodes, not every nearby point.
      n.junction =
        n.out.length + n.incoming > 4 || n.out.length >= 3 || n.incoming >= 3
      n.stop = controls.some((p) => Math.hypot(p.x - n.x, p.z - n.z) < 4.2)
    }
    // Signal nodes on one-way slip lanes may have only one incoming and one
    // outgoing edge. Bind every mapped control to its nearest graph vertex.
    for (const s of signals) {
      let best: Node | undefined,
        dist = 26
      for (const n of this.nodes.values())
        if (n.incoming && n.out.length) {
          const d = Math.hypot(n.x - s.x, n.z - s.z)
          if (d < dist) {
            dist = d
            best = n
          }
        }
      if (best) best.control = s
    }
  }
  nearby(x: number, z: number, r: number) {
    const out: Edge[] = []
    for (let i = Math.floor((x - r) / D); i <= Math.floor((x + r) / D); i++)
      for (let j = Math.floor((z - r) / D); j <= Math.floor((z + r) / D); j++)
        for (const e of this.bins.get(key(i, j)) ?? [])
          if (
            e.length >= 8 &&
            Math.hypot((e.a.x + e.b.x) / 2 - x, (e.a.z + e.b.z) / 2 - z) < r
          )
            out.push(e)
    return out
  }
  choose(e: Edge, rand: () => number) {
    const options = e.b.out.filter(
      (x) =>
        x.b !== e.a &&
        Math.hypot(x.b.x, x.b.z) <
          mapConfig.radius[mapConfig.activeZone] * S - 20,
    )
    if (!options.length) return e.b.out.find((x) => x.b === e.a)
    const weights = options.map(
      (x) =>
        Math.max(0.15, Math.cos(delta(x.angle, e.angle)) + 0.85) *
        (e.road[2] && x.road[2] === e.road[2] ? 2.1 : 1),
    )
    let r = rand() * weights.reduce((a, b) => a + b, 0)
    return options.find((_, i) => (r -= weights[i]) <= 0) ?? options.at(-1)
  }
}
const palette = [
  0x3e4659, 0xc0c4c6, 0x3d6682, 0xa8a792, 0x552d33, 0xeaebe5, 0x20232b,
  0x507065,
]
function pose(e: Edge, s: number) {
  const f = clamp(s / e.length, 0, 1),
    sn = Math.sin(e.angle),
    cs = Math.cos(e.angle)
  // Lane position in right-hand traffic. Offset eases down briefly at junction mouths.
  const taper = Math.min(
    1,
    e.a.junction ? s / 2.5 + 0.25 : 1,
    e.b.junction ? (e.length - s) / 2.5 + 0.25 : 1,
  )
  return [
    e.a.x + (e.b.x - e.a.x) * f + cs * e.offset * taper,
    e.a.z + (e.b.z - e.a.z) * f - sn * e.offset * taper,
  ]
}
export class Traffic {
  graph: RoadGraph
  agents: Agent[] = []
  enabled = true
  time = 0
  private refresh = 0
  private seed = 73623
  private dummy = new T.Object3D()
  private matrix = new T.Matrix4()
  private model = new T.Object3D()
  private meshes: {
    mesh: T.InstancedMesh
    offset: T.Matrix4
    body?: boolean
    tail?: boolean
  }[] = []
  private reserved = new Map<Node, Agent>()
  constructor(
    public scene: T.Scene,
    public drive: Drive,
  ) {
    this.graph = new RoadGraph()
    const part = (
      g: T.BufferGeometry,
      c: number,
      x: number,
      y: number,
      z: number,
      body = false,
      tail = false,
      rot = 0,
    ) => {
      const material = tail
        ? new T.MeshBasicMaterial({ color: 0xffffff })
        : new T.MeshLambertMaterial({ color: c })
      const mesh = new T.InstancedMesh(g, material, 28)
      mesh.count = 0
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.frustumCulled = false
      mesh.castShadow = false
      mesh.receiveShadow = true
      this.model.position.set(x, y, z)
      this.model.rotation.set(0, 0, rot)
      this.model.updateMatrix()
      this.meshes.push({ mesh, offset: this.model.matrix.clone(), body, tail })
      scene.add(mesh)
    }
    part(new T.BoxGeometry(1.75, 0.65, 4.35), 0xffffff, 0, 0.62, 0, true)
    part(new T.BoxGeometry(1.48, 0.5, 2.1), 0x293d4d, 0, 1.08, -0.13)
    part(new T.BoxGeometry(1.53, 0.1, 1.48), 0xffffff, 0, 1.35, -0.18, true)
    part(new T.BoxGeometry(1.76, 0.14, 0.12), 0x242b2e, 0, 0.35, -2.16)
    part(new T.BoxGeometry(1.76, 0.14, 0.12), 0x242b2e, 0, 0.35, 2.16)
    for (const x of [-0.7, 0.7]) {
      part(new T.BoxGeometry(0.37, 0.13, 0.06), 0xffffff, x, 0.65, 2.19)
      part(
        new T.BoxGeometry(0.38, 0.13, 0.06),
        0xffffff,
        x,
        0.65,
        -2.19,
        false,
        true,
      )
      for (const z of [-1.34, 1.34])
        part(
          new T.CylinderGeometry(0.33, 0.33, 0.23, 10),
          0x191b21,
          x * 1.14,
          0.33,
          z,
          false,
          false,
          Math.PI / 2,
        )
    }
  }
  rand = () =>
    (this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0) /
    4294967296
  clear() {
    for (const a of this.agents)
      if (a.body) this.drive.world.removeRigidBody(a.body)
    this.agents = []
    this.reserved.clear()
    this.refresh = 0
    this.render()
  }
  private remove(a: Agent) {
    if (a.body) this.drive.world.removeRigidBody(a.body)
    for (const [n, b] of this.reserved) if (a === b) this.reserved.delete(n)
  }
  private populate(q: number) {
    const d = this.drive,
      radius = [170, 240, 310][q],
      limit = [7, 13, 22][q]
    this.agents = this.agents.filter((a) => {
      if (Math.hypot(a.x - d.x, a.z - d.z) > radius + 75) {
        this.remove(a)
        return false
      }
      return true
    })
    while (this.agents.length > limit) this.remove(this.agents.pop()!)
    if (this.agents.length >= limit) return
    const roads = this.graph.nearby(d.x, d.z, radius)
    for (let trial = 0; trial < 80 && this.agents.length < limit; trial++) {
      const e = roads[Math.floor(this.rand() * roads.length)]
      if (!e) break
      const s = e.length * (0.2 + this.rand() * 0.6),
        [x, z] = pose(e, s)
      if (
        Math.hypot(x - d.x, z - d.z) < 25 ||
        this.agents.some((a) => Math.hypot(a.x - x, a.z - z) < 12)
      )
        continue
      this.agents.push({
        edge: e,
        s,
        v: e.speed * 0.63,
        speedFactor: 0.82 + this.rand() * 0.16,
        x,
        z,
        angle: e.angle,
        paint: palette[Math.floor(this.rand() * palette.length)],
        wait: 0,
        stopped: false,
      })
    }
  }
  tick(q: number, dt = step) {
    this.time += dt
    if (!this.enabled) {
      if (this.agents.length) this.clear()
      return
    }
    if ((this.refresh -= dt) <= 0) {
      this.populate(q)
      this.refresh = 1
    }
    const d = this.drive
    for (const a of [...this.agents]) {
      const e = a.edge,
        remain = e.length - a.s
      if (!a.intent) a.intent = this.graph.choose(e, this.rand)
      let want = e.speed * a.speedFactor
      const turn = a.intent ? Math.abs(delta(a.intent.angle, e.angle)) : Math.PI
      if (turn > 0.35)
        want = Math.min(
          want,
          Math.sqrt(
            Math.max(0, remain) * 4 + Math.pow(turn > 1.3 ? 3.5 : 6.5, 2),
          ),
        )
      const node = e.b,
        control = node.control
      let hold = false
      if (control && phase(control, e.angle, this.time) !== 2 && !a.turn)
        hold = true
      if (node.stop && !a.stopped && !a.turn) {
        if (remain < 3.6 && a.v < 0.4) {
          a.wait += dt
          if (a.wait > 0.8) {
            a.stopped = true
            a.wait = 0
          }
        }
        hold = !a.stopped
      }
      const junction = node.junction
      const reservation = this.reserved.get(node)
      if (junction && reservation && reservation !== a && !a.turn) hold = true
      if (hold)
        want = Math.min(want, Math.sqrt(4.5 * Math.max(0, remain - 3.1)))
      // Following distance ahead of the vehicle, including the player's real position.
      const sn = Math.sin(a.angle),
        cs = Math.cos(a.angle)
      const check = (x: number, z: number, v: number, angle: number) => {
        const X = x - a.x,
          Z = z - a.z,
          A = X * sn + Z * cs,
          B = X * cs - Z * sn
        if (A > 0 && A < 32 && Math.abs(B) < 2.05)
          want = Math.min(
            want,
            Math.max(
              0,
              (A - 5.7) / 1.3 +
                Math.max(0, v * Math.cos(delta(angle, a.angle))),
            ),
          )
      }
      for (const b of this.agents) if (b !== a) check(b.x, b.z, b.v, b.angle)
      check(d.x, d.z, d.speed, d.a)
      a.v += clamp(want - a.v, -7 * dt, 2.9 * dt)
      if (hold && remain < 3.15) a.v = 0
      if (junction && !hold && remain < 7 && !a.turn) {
        this.reserved.set(node, a)
        a.turn = node
      }
      a.s += a.v * dt
      if (a.s >= e.length) {
        if (!a.intent) {
          this.remove(a)
          this.agents = this.agents.filter((x) => x !== a)
          continue
        }
        a.s = Math.min(a.intent.length - 0.001, a.s - e.length)
        a.edge = a.intent
        a.intent = undefined
        a.stopped = false
        a.wait = 0
      }
      if (
        a.turn &&
        Math.hypot(a.x - a.turn.x, a.z - a.turn.z) > 9 &&
        a.edge.b !== a.turn
      ) {
        this.reserved.delete(a.turn)
        a.turn = undefined
      }
      const [x, z] = pose(a.edge, a.s)
      const factor = 1 - Math.exp(-dt * 12)
      a.x += (x - a.x) * factor
      a.z += (z - a.z) * factor
      a.angle += delta(a.edge.angle, a.angle) * Math.min(1, dt * 7)
      const dist = Math.hypot(a.x - d.x, a.z - d.z)
      // Real Rapier collisions only in the player's vicinity; kinematic vehicles are cheap.
      if (dist < 50 && !a.body && dist > 5) {
        a.body = d.world.createRigidBody(
          R.RigidBodyDesc.kinematicPositionBased()
            .setTranslation(a.x, 0, a.z)
            .setRotation({
              x: 0,
              y: Math.sin(a.angle / 2),
              z: 0,
              w: Math.cos(a.angle / 2),
            }),
        )
        d.world.createCollider(
          R.ColliderDesc.cuboid(0.86, 0.65, 2.03)
            .setFriction(0.3)
            .setRestitution(0.12),
          a.body,
        )
      }
      if (dist > 65 && a.body) {
        d.world.removeRigidBody(a.body)
        a.body = undefined
      }
      if (a.body) {
        a.body.setNextKinematicTranslation({ x: a.x, y: 0, z: a.z })
        a.body.setNextKinematicRotation({
          x: 0,
          y: Math.sin(a.angle / 2),
          z: 0,
          w: Math.cos(a.angle / 2),
        })
      }
    }
  }
  render() {
    const c = new T.Color()
    for (let i = 0; i < this.agents.length; i++) {
      const a = this.agents[i]
      this.dummy.position.set(a.x, roadHeight(a.x, a.z) + 0.015, a.z)
      this.dummy.rotation.set(0, a.angle, 0)
      this.dummy.updateMatrix()
      for (const p of this.meshes) {
        p.mesh.setMatrixAt(
          i,
          this.matrix.multiplyMatrices(this.dummy.matrix, p.offset),
        )
        if (p.body) p.mesh.setColorAt(i, c.setHex(a.paint))
        if (p.tail)
          p.mesh.setColorAt(i, c.setHex(a.v < 1.6 ? 0xff4034 : 0x9b1920))
      }
    }
    for (const p of this.meshes) {
      p.mesh.count = this.agents.length
      p.mesh.instanceMatrix.needsUpdate = true
      if (p.mesh.instanceColor) p.mesh.instanceColor.needsUpdate = true
    }
  }
}

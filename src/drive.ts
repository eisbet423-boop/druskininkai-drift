import { bays } from './parking'
import R from '@dimforge/rapier3d-compat'
import { D, clamp, inside, nearest, tileAt, point, places } from './map'
import { S, mapConfig as cfg } from './mapConfig'

export const step = 1 / 90
export const delta = (a: number, b: number) =>
  Math.atan2(Math.sin(a - b), Math.cos(a - b))
export const keys = new Set<string>()
const zero = { x: 0, y: 0, z: 0 }
export class Drive {
  world = new R.World(zero)
  rb = this.world.createRigidBody(
    R.RigidBodyDesc.dynamic().setCanSleep(false).setCcdEnabled(true),
  )
  barriers: R.Collider[] = []
  bx = Infinity
  bz = Infinity
  x = 0
  z = 0
  a = 0
  speed = 0
  forward = 0
  slip = 0
  steer = 0
  rear = 1
  score = 0
  combo = 1
  timer = 0
  drift = false
  hand = false
  braking = false
  gas = false
  current = nearest(0, 0)
  safe = [0, 0, 0]
  constructor() {
    this.world.timestep = step
    this.rb.setEnabledTranslations(true, false, true, true)
    this.rb.setEnabledRotations(false, true, false, true)
    this.world.createCollider(
      R.ColliderDesc.cuboid(0.92, 0.6, 2.01)
        .setMass(1200)
        .setFriction(0.3)
        .setRestitution(0.22),
      this.rb,
    )
    this.travel(0)
  }
  travel(n: number) {
    const [, lat, lon] = places[n]
    // New architectural views prefer nearby mapped access roads; existing
    // teleport behavior remains unchanged for the original 22 destinations.
    const coords = point(lat, lon)
    const local = nearest(...coords)
    const p =
      n >= 22 && Number.isFinite(local.dist) ? local : nearest(...coords, true)
    this.reset(
      p.x,
      p.z,
      p.angle + (n === 0 && Math.sin(p.angle) > 0 ? Math.PI : 0),
    )
  }
  reset(x = this.current.x, z = this.current.z, a = this.current.angle) {
    if (arguments.length === 0) {
      if (!isFinite(this.current.dist) || this.current.dist > 32)
        [x, z, a] = this.safe
      else if (Math.cos(a - this.a) < 0) a += Math.PI
    }
    this.rb.setTranslation({ x, y: 0, z }, true)
    this.rb.setRotation(
      { x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) },
      true,
    )
    this.rb.setLinvel(zero, true)
    this.rb.setAngvel(zero, true)
    this.x = x
    this.z = z
    this.a = a
    this.speed = this.slip = this.steer = this.forward = this.timer = 0
    this.drift = false
    this.combo = this.rear = 1
    this.safe = [x, z, a]
    this.current = nearest(x, z)
    this.refresh()
  }
  refresh() {
    if (Math.hypot(this.x - this.bx, this.z - this.bz) < 32) return
    this.bx = this.x
    this.bz = this.z
    for (const c of this.barriers) this.world.removeCollider(c, true)
    this.barriers = []
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const tile = tileAt(this.x + D * i, this.z + D * j)
        for (const { x, z, a, paint } of bays(tile)) {
          if (!paint || Math.hypot(x - this.x, z - this.z) > 82) continue
          const barrier = R.ColliderDesc.cuboid(0.92, 0.9, 2.12)
            .setTranslation(x, 0, z)
            .setRotation({ x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) })
          this.barriers.push(this.world.createCollider(barrier))
        }
        for (const b of tile[1]) {
          const [x, z] = b
          if (Math.hypot(x - this.x, z - this.z) > 85 + Math.max(b[2], b[3]))
            continue
          // Follow actual exterior and courtyard walls, including concave buildings.
          for (const ring of b[7])
            for (let n = 2; n < ring.length; n += 2) {
              const ax = ring[n - 2],
                az = ring[n - 1],
                bx = ring[n],
                bz = ring[n + 1]
              const len = Math.hypot(ax - bx, az - bz)
              if (
                len < 0.08 ||
                Math.hypot((ax + bx) / 2 - this.x, (az + bz) / 2 - this.z) >
                  78 + len / 2
              )
                continue
              const a = Math.atan2(bz - az, bx - ax)
              const shape = R.ColliderDesc.cuboid(len / 2, 0.95, 0.09)
                .setTranslation((ax + bx) / 2, 0, (az + bz) / 2)
                .setRotation({
                  x: 0,
                  y: -Math.sin(a / 2),
                  z: 0,
                  w: Math.cos(a / 2),
                })
              this.barriers.push(this.world.createCollider(shape))
            }
        }
      }
  }
  tick() {
    this.refresh()
    const p = (this.current = nearest(this.x, this.z))
    const t = tileAt(this.x, this.z)
    const paved = p.on || inside(this.x, this.z, t[4])
    if (p.on)
      this.safe = [
        p.x,
        p.z,
        p.angle + (Math.cos(p.angle - this.a) < 0 ? Math.PI : 0),
      ]
    if (
      Math.hypot(this.x, this.z) > S * cfg.radius[cfg.activeZone] ||
      (!p.on && inside(this.x, this.z, t[3]))
    ) {
      const [x, z, a] = this.safe
      if (Math.hypot(x, z) > S * cfg.radius[cfg.activeZone] - 3) this.travel(0)
      else this.reset(x, z, a)
      return
    }
    const press = (a: string, b: string) => keys.has(a) || keys.has(b)
    this.gas = press('KeyW', 'ArrowUp')
    this.braking = press('KeyS', 'ArrowDown')
    this.hand = keys.has('Space')
    const input = +press('KeyA', 'ArrowLeft') - +press('KeyD', 'ArrowRight')
    const { x: vx, z: vz } = this.rb.linvel(),
      yaw = this.rb.angvel().y
    const sn = Math.sin(this.a),
      cs = Math.cos(this.a)
    const f = (this.forward = vx * sn + vz * cs),
      l = vx * cs - vz * sn,
      v = (this.speed = Math.hypot(vx, vz))
    const slip = (this.slip = Math.atan2(l, Math.max(1.5, Math.abs(f))))
    const grip = paved ? (p.road[1] & 2 ? 0.68 : 1) : 0.49
    const brake = (this.braking && f > 0.6) || (this.gas && f < -0.6)
    const drive = brake
      ? -Math.sign(f) * 14
      : this.gas
        ? 10.4 / (1 + v * 0.019)
        : this.braking && f > -10
          ? -6
          : 0
    const goal = this.hand
      ? 0.18
      : this.gas && v > 8
        ? clamp(0.99 - Math.abs(slip) * 0.52, 0.62, 1)
        : 1.08
    this.rear += (goal - this.rear) * step * (this.hand ? 15 : 4)
    const assist = f > 4 ? clamp(slip * 0.56, -0.52, 0.52) : 0
    this.steer +=
      (input * (0.59 / (1 + v * 0.048)) + assist - this.steer) * step * 9
    // Lateral slip at the two axles. Friction limits fall when the rear wheels lock.
    const normal = 1200 * step * grip
    const axle = (offset: number, steer: number, limit: number) => {
      const c = Math.cos(steer),
        s = Math.sin(steer)
      const lateral = (l + yaw * offset) * c - f * s
      const force = -limit * Math.tanh((lateral * 8) / limit) * normal
      this.rb.applyImpulseAtPoint(
        { x: force * (cs * c - sn * s), y: 0, z: force * (-sn * c - cs * s) },
        { x: this.x + sn * offset, y: 0, z: this.z + cs * offset },
        true,
      )
    }
    axle(1.27, this.steer, 8.4 + (brake ? 1 : 0))
    axle(-1.32, 0, 8.7 * this.rear)
    const resist = (paved ? 0.035 : 0.65) + v * 0.0018
    const power =
      drive * (paved ? 1 : 0.52) -
      clamp(f * 3, -1, 1) * (0.46 + (this.hand ? 4 : 0))
    this.rb.applyImpulse(
      {
        x: 1200 * step * (sn * power - vx * resist),
        y: 0,
        z: 1200 * step * (cs * power - vz * resist),
      },
      true,
    )
    // Yaw damping and recovery when the car rotates beyond the grip envelope.
    const correction =
      f > 2 ? clamp(slip, -1, 1) * Math.max(0, Math.abs(slip) - 0.34) * 9 : 0
    this.rb.applyTorqueImpulse(
      {
        x: 0,
        y: 2000 * step * (correction - yaw * (1.15 + Math.abs(yaw) * 0.54)),
        z: 0,
      },
      true,
    )
    this.world.step()
    const pos = this.rb.translation(),
      rot = this.rb.rotation()
    this.x = pos.x
    this.z = pos.z
    this.a = 2 * Math.atan2(rot.y, rot.w)
    this.drift =
      paved && f > 4 && v > 6 && Math.abs(slip) > 0.155 && Math.abs(slip) < 1.32
    if (this.drift) {
      this.timer = 1.65
      this.combo = Math.min(5, this.combo + step * 0.45)
      this.score += step * v * Math.abs(slip) * 15 * this.combo
    } else if ((this.timer -= step) <= 0) this.combo = 1
  }
}

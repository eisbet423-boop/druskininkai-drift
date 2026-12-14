import * as T from 'three'
import { roadHeight as height, clamp } from './map'
import { fade } from './car'
import { quality } from './mapConfig'
import type { Drive } from './drive'

export class Effects {
  rubber = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial({
      color: 0x15151a,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    }),
    440,
  )
  smoke = Array.from({ length: 56 }, () => ({
    sprite: new T.Sprite(
      new T.SpriteMaterial({
        map: this.cloud,
        transparent: true,
        depthWrite: false,
      }),
    ),
    life: 0,
  }))
  index = 0
  last = 0
  prev: T.Vector3[] = []
  dummy = new T.Object3D()
  get cloud() {
    return smokeTexture
  }
  constructor(s: T.Scene) {
    this.rubber.count = 0
    this.rubber.frustumCulled = false
    s.add(this.rubber)
    for (const p of this.smoke) {
      s.add(p.sprite)
      p.sprite.visible = false
    }
  }
  update(d: Drive, dt: number, q: number) {
    for (const p of this.smoke) {
      if (p.life <= 0) continue
      p.life -= dt
      p.sprite.visible = p.life > 0
      p.sprite.position.y += dt * 1.12
      p.sprite.material.opacity = Math.max(0, p.life * 0.47)
      p.sprite.scale.setScalar(3.1 - p.life * 3)
    }
    this.last -= dt
    if (!d.drift && !(d.hand && d.speed > 4)) {
      this.prev = []
      return
    }
    const sn = Math.sin(d.a),
      cs = Math.cos(d.a)
    for (let i = 0; i < 2; i++) {
      const x = d.x - sn * 1.34 + cs * (i ? -0.9 : 0.9),
        z = d.z - cs * 1.34 - sn * (i ? -0.9 : 0.9)
      const pt = new T.Vector3(x, height(x, z) + 0.047, z),
        prev = this.prev[i]
      if (prev && pt.distanceTo(prev) < 5) {
        const o = this.dummy
        o.position.lerpVectors(pt, prev, 0.5)
        o.lookAt(pt)
        o.scale.set(0.26, 0.009, pt.distanceTo(prev) + 0.015)
        o.updateMatrix()
        this.rubber.setMatrixAt(this.index++ % 440, o.matrix)
        this.rubber.count = Math.min(440, this.index)
        this.rubber.instanceMatrix.needsUpdate = true
      }
      this.prev[i] = pt
      if (this.last <= 0) {
        const p = this.smoke.find((p, k) => p.life <= 0 && k < quality[q].smoke)
        if (p) {
          p.life = 0.76
          p.sprite.position.copy(pt)
          p.sprite.position.y += 0.23
          p.sprite.material.rotation = Math.random() * 6
        }
      }
    }
    if (this.last <= 0) this.last = 0.035
  }
}
const smokeTexture = fade('rgba(222,224,225,.93)')
export function gear(d: Drive) {
  return d.forward < -0.5
    ? 'R'
    : String(Math.min(6, 1 + Math.floor(d.speed / 11)))
}
export function revs(d: Drive) {
  return clamp(
    0.11 + (d.speed % 11) / 14 + (d.gas ? 0.09 : 0) + (d.drift ? 0.14 : 0),
    0.1,
    1,
  )
}
export class Sound {
  ctx?: AudioContext
  master?: GainNode
  motor?: OscillatorNode
  whine?: OscillatorNode
  hiss?: GainNode
  volume = 0.32
  muted = false
  start() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume()
      return
    }
    const ctx = (this.ctx = new AudioContext()),
      master = (this.master = ctx.createGain())
    master.gain.value = 0
    master.connect(ctx.destination)
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.value = 460
    f.connect(master)
    this.motor = ctx.createOscillator()
    this.motor.type = 'sawtooth'
    this.motor.connect(f)
    this.motor.start()
    this.whine = ctx.createOscillator()
    this.whine.type = 'triangle'
    this.whine.connect(f)
    this.whine.start()
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const noise = ctx.createBufferSource(),
      bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1580
    bp.Q.value = 1.6
    this.hiss = ctx.createGain()
    this.hiss.gain.value = 0
    noise.buffer = buffer
    noise.loop = true
    noise.connect(bp).connect(this.hiss).connect(master)
    noise.start()
  }
  update(d: Drive, pause: boolean) {
    if (!this.ctx) return
    const now = this.ctx.currentTime,
      r = 40 + revs(d) * 117
    this.master!.gain.setTargetAtTime(
      this.muted || pause ? 0 : this.volume * (d.gas ? 0.37 : 0.16),
      now,
      0.045,
    )
    this.motor!.frequency.setTargetAtTime(r, now, 0.08)
    this.whine!.frequency.setTargetAtTime(2.02 * r, now, 0.06)
    this.hiss!.gain.setTargetAtTime(
      d.drift || (d.hand && d.speed > 3) ? 1.9 : 0,
      now,
      0.07,
    )
  }
}

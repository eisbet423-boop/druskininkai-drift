import * as T from 'three'
import { signalAt, phase, type Signal } from './signals'
import { height, nearest, width, type Tile } from './map'
import { canvas, texture } from './surface'
import type { Place } from './buildings'

/** Geometry drawn with the shared instance buckets; only readable name plates
 * obtain a per-chunk texture, disposed by World. Sign mounting is interpreted. */
export function streetDetails(
  group: T.Group,
  t: Tile,
  put: Place,
  lamps: T.Vector3[],
  owns: (u: number, v: number) => boolean,
  q: number,
) {
  const box = put.bind(null, 0),
    post = (x: number, z: number, h = 2.9) =>
      put(6, 0x899190, x, height(x, z) + h / 2, z, 0.085, h, 0.085)
  let labels = 0
  function board(
    x: number,
    z: number,
    y: number,
    a: number,
    w: number,
    h: number,
    paint: (c: CanvasRenderingContext2D) => void,
    rect = true,
  ) {
    if (labels++ > (q === 0 ? 32 : 74)) return
    const c = canvas(
      512,
      Math.max(64, Math.min(512, Math.round((512 * h) / w))),
    )
    paint(c)
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: texture(c),
        side: T.DoubleSide,
        transparent: !rect,
        alphaTest: rect ? 0 : 0.45,
      }),
    )
    m.position.set(x, height(x, z) + y, z)
    m.rotation.y = a
    m.userData.board = true
    group.add(m)
  }
  function textboard(
    x: number,
    z: number,
    y: number,
    a: number,
    w: number,
    h: number,
    name: string,
    bg = '#174c86',
    fg = '#ffffff',
  ) {
    board(x, z, y, a, w, h, (c) => {
      c.fillStyle = bg
      c.fillRect(0, 0, c.canvas.width, c.canvas.height)
      c.strokeStyle = fg
      c.lineWidth = 5
      c.strokeRect(5, 5, c.canvas.width - 10, c.canvas.height - 10)
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      c.font = 'bold ' + Math.floor(c.canvas.height * 0.62) + 'px Arial'
      c.fillStyle = fg
      c.fillText(
        name,
        c.canvas.width / 2,
        c.canvas.height / 2,
        c.canvas.width - 26,
      )
    })
  }
  function traffic(x: number, z: number, a: number, kind: string) {
    post(x, z, 2.77)
    board(
      x,
      z,
      2.46,
      a,
      0.76,
      0.76,
      (c) => {
        c.scale(c.canvas.width / 100, c.canvas.height / 100)
        c.lineJoin = 'round'
        const poly = (n: number, rot: number, r: number, col: string) => {
          c.fillStyle = col
          c.beginPath()
          for (let i = 0; i < n; i++) {
            const p = rot + (2 * Math.PI * i) / n,
              X = 50 + r * Math.cos(p),
              Y = 50 + r * Math.sin(p)
            if (i) c.lineTo(X, Y)
            else c.moveTo(X, Y)
          }
          c.closePath()
          c.fill()
        }
        if (kind === 'stop_sign') {
          poly(8, Math.PI / 8, 48, '#f8f6e8')
          poly(8, Math.PI / 8, 44, '#be2932')
          c.fillStyle = '#fff'
          c.font = 'bold 27px Arial'
          c.textAlign = 'center'
          c.fillText('STOP', 50, 60)
        } else if (kind === 'yield') {
          poly(3, Math.PI / 2, 50, '#c42d32')
          poly(3, Math.PI / 2, 36, '#fffdf3')
        } else {
          c.fillStyle = '#2154a0'
          c.fillRect(6, 6, 88, 88)
          c.strokeStyle = '#fff'
          c.lineWidth = 4
          c.strokeRect(8, 8, 84, 84)
          c.fillStyle = '#fff'
          c.font = 'bold 71px Arial'
          c.textAlign = 'center'
          c.fillText('P', 50, 76)
        }
      },
      false,
    )
  }
  for (const [type, u, v, name] of t[7]) {
    if (!type.startsWith('v4_') || type === 'v4_tree') continue
    const h = height(u, v),
      n = nearest(u, v),
      a = n.angle,
      c = Math.cos(a),
      s = Math.sin(a)
    const side = (u - n.x) * c - (v - n.z) * s >= 0 ? 1 : -1
    const edge = width(n.road) / 2 + 0.85
    let x = u,
      z = v
    // Traffic control nodes often lie on the centreline. Mount the hardware beside it.
    if (n.dist < edge && n.road[0] >= 0) {
      x = n.x + side * edge * c
      z = n.z - side * edge * s
    }
    if (type === 'v4_street') {
      if (n.road[0] < 1) continue
      x += s * 2.7
      z += c * 2.7
      if (nearest(x, z).on) {
        x += side * c * 2
        z -= side * s * 2
      }
      if (!owns(x, z)) continue
      post(x, z, 2.75)
      const names = name.split('|')
      names.forEach((name, i) =>
        textboard(
          x,
          z,
          2.68 - i * 0.34,
          a + (i * Math.PI) / 2,
          Math.min(3.2, Math.max(1.3, name.length * 0.1)),
          0.27,
          name,
        ),
      )
    } else if (
      type === 'v4_stop_sign' ||
      type === 'v4_yield' ||
      type === 'v4_parking'
    ) {
      if (n.dist > 24 || !owns(x, z)) continue
      traffic(x, z, a, type.slice(3))
      // Stop/yield line near the mapped control point. Never inventing junctions.
      if (type !== 'v4_parking' && n.road[0] >= 1 && n.dist < 2) {
        const W = Math.min(3.6, width(n.road) * 0.46)
        const U = n.x + side * c * W * 0.52,
          V = n.z - side * s * W * 0.52
        box(
          0xece9df,
          U,
          height(U, V) + 0.055,
          V,
          W,
          0.02,
          type === 'v4_yield' ? 0.19 : 0.36,
          a,
        )
      }
    } else if (type === 'v4_signal') {
      if (n.dist > 10) continue
      post(x, z, 3.8)
      box(0x30383a, x, height(x, z) + 3.55, z, 0.31, 0.8, 0.24, a)
      const signal = signalAt(u, v, 1.5)
      if (signal) {
        const lights: T.Mesh<T.SphereGeometry, T.MeshBasicMaterial>[] = []
        for (let j = 0; j < 3; j++) {
          const m = new T.Mesh(
            new T.SphereGeometry(0.095, 9, 7),
            new T.MeshBasicMaterial({ color: 0x383939 }),
          )
          m.position.set(
            x + s * 0.145,
            height(x, z) + 3.81 - j * 0.25,
            z + c * 0.145,
          )
          m.userData.ownMaterial = true
          group.add(m)
          lights.push(m)
        }
        const heads = (group.userData.signalHeads ??= []) as {
          signal: Signal
          angle: number
          lights: typeof lights
        }[]
        heads.push({ signal, angle: a, lights })
      }
    } else if (type === 'v4_lamp') {
      box(0x777e81, u, h + 3, v, 0.12, 6, 0.12)
      box(0x707b7e, u - c * 0.65, h + 5.88, v + s * 0.65, 1.35, 0.09, 0.13, a)
      put(
        3,
        0xffe6be,
        u - c * 1.35,
        h + 5.79,
        v + s * 1.35,
        0.64,
        0.12,
        0.27,
        a,
      )
      lamps.push(new T.Vector3(u - c * 1.35, h + 5.65, v + s * 1.35))
    } else if (type === 'v4_bin' || type === 'v4_recycling') {
      const wide = type === 'v4_recycling'
      put(
        6,
        wide ? 0x516f65 : 0x46534f,
        x,
        height(x, z) + (wide ? 0.64 : 0.5),
        z,
        wide ? 0.9 : 0.42,
        wide ? 1.28 : 1,
        wide ? 0.9 : 0.42,
      )
      put(
        6,
        0x2d3536,
        x,
        height(x, z) + (wide ? 1.3 : 1.04),
        z,
        wide ? 0.97 : 0.47,
        0.1,
        wide ? 0.97 : 0.47,
      )
    } else if (type === 'v4_bike') {
      for (let j = -2; j <= 2; j++) {
        const U = u + s * j * 0.5,
          V = v + c * j * 0.5,
          H = height(U, V)
        for (const k of [-0.32, 0.32])
          put(6, 0x9ca5a3, U + c * k, H + 0.42, V - s * k, 0.065, 0.84, 0.065)
        box(0x9ca5a3, U, H + 0.84, V, 0.68, 0.065, 0.065, a)
      }
    } else if (type === 'v4_bollard' || type === 'v4_cycle_barrier') {
      put(6, 0x535f64, u, h + 0.43, v, 0.13, 0.86, 0.13)
      put(6, 0xdaceb6, u, h + 0.73, v, 0.14, 0.12, 0.14)
    } else if (type === 'v4_gate' || type === 'v4_lift_gate') {
      // Only side posts; no obstacle introduced into the existing drive physics.
      put(6, 0x6a6d60, x, height(x, z) + 0.59, z, 0.14, 1.18, 0.14)
      if (type === 'v4_lift_gate')
        box(0xf4eee5, x, height(x, z) + 1.62, z, 0.1, 1.85, 0.1, a)
    } else if (type === 'v4_flagpole') {
      post(u, v, 6.8)
      box(0xadbc91, u + 0.62, h + 6.25, v, 1.25, 0.78, 0.045)
    } else if (type === 'v4_info' || type === 'v4_art' || type === 'v4_poi') {
      if (!name || name.length > 60 || n.dist > 45 || type === 'v4_art')
        continue
      post(x, z, 1.9)
      textboard(
        x,
        z,
        1.75,
        a,
        Math.min(2.6, Math.max(1.2, name.length * 0.083)),
        0.37,
        name,
        '#446057',
        '#f3eee1',
      )
    } else if (type === 'v4_fountain') {
      if (n.on) continue
      put(6, 0xa6a7a0, u, h + 0.17, v, 1.6, 0.34, 1.6)
      put(6, 0x4c8792, u, h + 0.35, v, 1.35, 0.045, 1.35)
      put(6, 0x929e9d, u, h + 0.74, v, 0.26, 0.88, 0.26)
    } else if (type === 'v4_charger' || type === 'v4_postbox') {
      box(
        type === 'v4_charger' ? 0xc1cfcd : 0xdbb343,
        u,
        h + 0.67,
        v,
        0.42,
        1.34,
        0.3,
        a,
      )
      box(0x303c43, u + s * 0.16, h + 1.02, v + c * 0.16, 0.23, 0.23, 0.026, a)
    }
  }
}

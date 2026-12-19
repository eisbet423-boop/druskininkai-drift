// Metric wall coordinates, left to right when viewed from outdoors. The
// underlying mapped footprint, collision and roof remain authoritative.
import * as T from 'three'
import { canvas, texture } from './surface'
import type { Place } from './buildings'
import { S } from './mapConfig'

type Edge = [number, number, number, number]
const elevations: Record<number, Edge[]> = {
  337359994: [
    [-934.5, -924.5, -926.5, -926],
    [-938.5, -927, -935, -927.5],
    [-927, -928.5, -924, -929],
  ],
  782281006: [
    [1377, 754.5, 1384, 747],
    [1381.5, 744.5, 1395, 731],
  ],
  200030414: [[880, 538, 861.5, 524.5]],
  493359352: [[-484, -346, -504, -349.5]],
  596966990: [
    [199, 1032.5, 186.5, 1041],
    [186.5, 1041, 195.5, 1054.5],
  ],
  7505495: [[-1083, -521.5, -1083, -485]],
  200030196: [[373.5, 148.5, 429.5, 178.5]],
  1804560350: [
    [3374, -10863, 3327, -10849],
    [3335.5, -10819.5, 3327, -10849],
  ],
  968151220: [
    [-5886, 6454.5, -5887, 6465],
    [-5887, 6465, -5865.5, 6466.5],
  ],
  227875462: [
    [-11409.5, 3953, -11423.5, 3944.5],
    [-11402.5, 3959, -11410.5, 3954.5],
  ],
}
export const fieldSite = (id: number) => !!elevations[id]

export function fieldFacade(
  group: T.Group,
  id: number,
  put: Place,
  H: number,
  h: number,
) {
  const white = 0xfaf5e9,
    iron = 0x32353a,
    red = 0x9d3728
  for (const [side, [x, z, u, v]] of elevations[id].entries()) {
    const L = Math.hypot(u - x, v - z),
      c = (u - x) / L,
      s = (v - z) / L,
      angle = -Math.atan2(s, c)
    const X = (l: number, o: number) => S * ((x + u) / 2 + c * l - s * o)
    const Z = (l: number, o: number) => S * ((z + v) / 2 + s * l + c * o)
    function box(
      col: number,
      l: number,
      y: number,
      o: number,
      w: number,
      b: number,
      d: number,
      p = 0,
    ) {
      put(0, col, X(l, o), H + y, Z(l, o), w * S, b, d * S, angle, p)
    }
    // Draw in metres, with positive vertical coordinates going up from the base.
    const W = Math.min(3072, Math.ceil(L * 92)),
      B = Math.ceil(h * 90)
    const ctx = canvas(W, B)
    ctx.setTransform(W / L, 0, 0, -B / h, W / 2, B)
    function rect(
      color: string | CanvasGradient,
      l: number,
      y: number,
      w: number,
      b: number,
    ) {
      ctx.fillStyle = color
      ctx.fillRect(l - w / 2, y, w, b)
    }
    function text(
      label: string,
      l: number,
      y: number,
      size: number,
      width: number,
      color: string,
      italic = false,
    ) {
      ctx.save()
      ctx.translate(l, y)
      ctx.scale(1, -1)
      ctx.font = (italic ? 'italic ' : '') + '900 ' + size * 100 + 'px Arial'
      ctx.scale(0.01, 0.01)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      if (italic) {
        ctx.strokeStyle = '#fff9ef'
        ctx.lineWidth = 7
        ctx.strokeText(label, 0, 0, width * 100)
      }
      ctx.fillStyle = color
      ctx.fillText(label, 0, 0, width * 100)
      ctx.restore()
    }
    function material(base: string, kind = 'render', bottom = 0, top = h) {
      rect(base, 0, bottom, L, top - bottom)
      if (kind === 'brick') {
        for (let j = 0; j < (top - bottom) / 0.095; j++) {
          const y = bottom + j * 0.095
          rect('#fff8e32a', 0, y, L, 0.009)
          for (let a = -L / 2 + (j % 2) * 0.14; a < L / 2; a += 0.28) {
            rect('#ffffff30', a, y, 0.009, 0.095)
            rect(
              Math.floor((a + 34) * 23 + j * 7) % 4 ? '#18030010' : '#ffffff09',
              a + 0.14,
              y,
              0.27,
              0.09,
            )
          }
        }
      } else if (kind === 'wood') {
        for (let a = -L / 2; a < L / 2; a += 0.16) {
          rect('#31262655', a, bottom, 0.019, top - bottom)
          rect('#fff9ec70', a + 0.026, bottom, 0.013, top - bottom)
        }
      }
    }
    function pane(
      l: number,
      y: number,
      w: number,
      b: number,
      n = 2,
      m = 2,
      frame = '#f3f0e2',
      door = false,
    ) {
      rect('#45392e88', l, y - 0.08, w + 0.19, b + 0.18)
      rect(frame, l, y, w, b)
      const tint = ctx.createLinearGradient(0, y, 0, y + b)
      tint.addColorStop(0, door ? '#1e2625' : '#253432')
      tint.addColorStop(0.52, '#394746')
      tint.addColorStop(0.56, '#586365')
      tint.addColorStop(1, '#93a9b5')
      rect(tint, l, y + 0.07, w - 0.14, b - 0.14)
      for (let j = 0; j < 12; j++) {
        const a = l - w * 0.46 + j * w * 0.08
        rect(
          '#151a2244',
          a,
          y + 0.07,
          0.04 * w,
          b * (0.25 + 0.3 * Math.abs(Math.sin(j * 73 + l))),
        )
      }
      for (let a = 1; a < n; a++)
        rect(frame, l + w * (a / n - 0.5), y, 0.055, b)
      for (let a = 1; a < m; a++)
        rect(frame, l, y + b * (m === 2 ? 0.69 : a / m), w, 0.058)
      if (door) {
        rect('#f3d9a1', l - 0.105, y + 0.84, 0.037, 0.43)
        rect('#f3d9a1', l + 0.105, y + 0.84, 0.037, 0.43)
      } else box(white, l, y - 0.035, 0.175, w + 0.18, 0.077, 0.27)
    }
    // Standalone decorative sheet for cutout trusswork and projecting gables.
    function panel(
      a: CanvasRenderingContext2D,
      l: number,
      y: number,
      o: number,
      w: number,
      b: number,
    ) {
      const map = texture(a)
      map.anisotropy = 4
      map.wrapS = map.wrapT = T.ClampToEdgeWrapping
      const m = new T.Mesh(
        new T.PlaneGeometry(w * S, b),
        new T.MeshLambertMaterial({ map, alphaTest: 0.47 }),
      )
      m.position.set(X(l, o), H + y, Z(l, o))
      m.rotation.y = angle
      m.userData.board = true
      m.castShadow = m.receiveShadow = true
      group.add(m)
    }
    function gable(
      l: number,
      y: number,
      w: number,
      b: number,
      o: number,
      base: string,
      trim: string,
      pattern = false,
    ) {
      const a = canvas(768, 384)
      a.beginPath()
      a.moveTo(0, 384)
      a.lineTo(384, 0)
      a.lineTo(768, 384)
      a.closePath()
      a.clip()
      a.fillStyle = base
      a.fillRect(0, 0, 768, 384)
      for (let j = 0; j < 768; j += 16) {
        a.fillStyle = '#38281930'
        a.fillRect(j, 0, 2, 384)
      }
      a.strokeStyle = trim
      a.lineWidth = 32
      a.stroke()
      if (id === 493359352 && pattern && w > 5) {
        for (const cx of [252, 516]) {
          a.fillStyle = '#425765'
          a.fillRect(cx - 62, 210, 124, 168)
          a.strokeStyle = '#ede8dd'
          a.lineWidth = 6
          a.strokeRect(cx - 62, 210, 124, 168)
          a.fillStyle = '#ede8dd'
          a.fillRect(cx - 3, 210, 6, 168)
          a.fillRect(cx - 62, 263, 124, 6)
        }
      }
      if (pattern) {
        a.beginPath()
        a.lineWidth = 19
        a.moveTo(384, 0)
        a.lineTo(384, 384)
        a.moveTo(198, 180)
        a.lineTo(420, 384)
        a.moveTo(570, 180)
        a.lineTo(346, 384)
        a.stroke()
      }
      panel(a, l, y + b * 0.5, o, w, b)
      for (const sign of [-1, 1])
        put(
          0,
          id === 968151220 ? red : iron,
          X(l + sign * w * 0.25, o - 0.79),
          H + y + b * 0.5,
          Z(l + sign * w * 0.25, o - 0.79),
          1.66 * S,
          0.14,
          Math.hypot((w * S) / 2, b),
          angle + Math.PI / 2,
          sign * Math.atan2(b, (w * S) / 2),
        )
    }
    function steps(l: number, n: number, w: number, col: number) {
      for (let j = 0; j < n; j++)
        box(
          col,
          l,
          0.075 * (n - j),
          0.25 + j * 0.35,
          w + 0.08 * j,
          0.15 * (n - j),
          0.39,
        )
    }
    function entry(l: number, n: number, w: number) {
      const y = n * 0.15
      pane(l, y, w, 2.4, 4, 2, '#e4e0d6', true)
      steps(l, n, w + 1, 0x948f88)
    }
    switch (id) {
      case 337359994: {
        material('#b46429')
        for (let y = 0.22; y < h; y += 0.15) rect('#64371077', 0, y, L, 0.019)
        box(0xece3cd, 0, h - 0.06, 0.24, L, 0.18, 0.61)
        if (side) {
          pane(0, 1.58, 1.79, 1.98, 3, 2)
          if (side === 1) {
            rect('#204338', -1.26, 2.77, 0.57, 0.74)
            text('2', -1.26, 3.05, 0.43, 0.45, 'white')
          }
        } else {
          for (const x of [-2.94, 1.01, 2.97]) pane(x, 1.45, 1.28, 2.33, 2, 2)
          pane(-0.99, 1.02, 1.39, 2.77, 2, 2, '#ede7d7', true)
          steps(-0.99, 7, 1.76, 0x897463)
          box(0x875b3e, 0, 1, 0.62, L, 0.15, 1.25)
          for (let j = -2; j <= 2; j++)
            box(white, j * 1.88, (h + 1) / 2, 1.07, 0.21, h - 1, 0.21)
          for (let j = -24; j <= 24; j++)
            if (j < -12 || j > 0)
              box(0xd38c46, j * 0.155, 1.42, 1.05, 0.07, 0.87, 0.07)
          for (const x of [-2.81, 1.87])
            box(0xde9555, x, 1.9, 1.03, x < 0 ? 1.82 : 3.71, 0.12, 0.17)
          gable(0, h, 8.52, 3.17, 1.28, '#b46429', '#fff0d4')
          const a = canvas(320, 148)
          a.fillStyle = '#192327'
          a.strokeStyle = '#ffffff'
          a.lineWidth = 11
          a.beginPath()
          a.arc(160, 166, 150, Math.PI, Math.PI * 2)
          a.closePath()
          a.fill()
          a.stroke()
          for (let i = 1; i < 5; i++) {
            a.beginPath()
            a.moveTo(160, 156)
            a.lineTo(
              160 + 145 * Math.cos(i * 0.628),
              166 - 145 * Math.sin(i * 0.628),
            )
            a.stroke()
          }
          panel(a, 0, h + 1.02, 1.36, 2.03, 0.96)
        }
        break
      }
      case 782281006: {
        material('#ae5e43', 'brick')
        for (let j = 0; j < 2; j++) {
          if (side)
            for (let k = 0; k < 5; k++)
              pane((k - 2) * 3.65, 1.44 + j * 3.23, 3.18, 1.88, 4, 1)
          else if (j) pane(0, 4.84, 2.56, 1.83, 3, 1)
        }
        if (!side) {
          // Carved three-plank wayfinding post in Commons frame 1300.
          box(0x815130, 3.54, 1.52, 6, 0.31, 3.04, 0.32)
          const labels = ['DRUSKININKŲ', 'MIŠKŲ', 'URĖDIJA']
          for (const [j, label] of labels.entries()) {
            const a = canvas(512, 110),
              w = [2.19, 1.6, 1.45][j],
              y = 2.14 - 0.39 * j
            const g = a.createLinearGradient(0, 0, 0, 110)
            g.addColorStop(0, '#996644')
            g.addColorStop(0.58, '#86512e')
            g.addColorStop(1, '#56361e')
            a.fillStyle = g
            a.fillRect(0, 0, 512, 110)
            a.font = '900 83px Georgia'
            a.textAlign = 'center'
            a.fillStyle = '#422615'
            a.fillText(label, 259, 92, 481)
            a.fillStyle = '#cf9962'
            a.fillText(label, 256, 86, 481)
            box(0x855536, 3.54, y, 6.21, w, 0.38, 0.16)
            panel(a, 3.54, y, 6.32, w, 0.37)
          }
          gable(3.54, 2.4, 2.4, 0.58, 6.31, '#633d21', '#9d6239')
          entry(0, 6, 3.37)
          box(0x635a51, 0, 3.61, 1.04, 5.17, 0.23, 2.31)
          for (const x of [-2, 2]) box(white, x, 1.71, 1.91, 0.16, 3.43, 0.16)
        }
        break
      }
      case 200030414: {
        material('#4f5558')
        for (let i = -3; i <= 3; i++)
          pane(i * 2.85, 0.21, 2.75, 2.68, 2, 2, '#232a2e', i === 0)
        box(0xa61e30, 0, 3.34, 0.38, L, 0.63, 1.17)
        const branding = canvas(768, 110)
        branding.fillStyle = '#ab192b'
        branding.fillRect(0, 0, 768, 110)
        branding.font = '900 96px Arial'
        branding.fillStyle = 'white'
        branding.textAlign = 'center'
        branding.fillText('CIRCLE K', 384, 91)
        panel(branding, 0, 3.34, 1.01, 4.85, 0.62)
        // The pad and canopy are estimates; the GPS sequence locates the forecourt.
        box(0xc3bbaa, 0, 4.62, 13, 16, 0.21, 8.65)
        for (const x of [-5, 0, 5]) {
          box(0x878987, x, 2.31, 13, 0.44, 4.62, 0.49)
          box(0xc6bdb0, x, 0.12, 13, 1.47, 0.24, 3.48)
          for (const dir of [-1, 1]) {
            box(0xae1c29, x, 0.91, 13 + dir, 1.03, 1.44, 0.62)
            box(iron, x, 1.41, 13 + dir * 1.32, 0.82, 0.59, 0.09)
          }
        }
        for (const o of [8.68, 17.32])
          box(0xb82231, 0, 4.89, o, 16.05, 0.68, 0.16)
        panel(branding, 4.69, 4.9, 17.43, 5.16, 0.65)
        break
      }
      case 493359352: {
        material('#67504a', 'brick', 0, 3.21)
        material('#82929a', 'wood', 3.21, h)
        for (const sign of [-1, 1]) {
          const l = sign * 5.56
          for (const x of [l - 1.82, l + 1.82]) {
            pane(x, 0.87, 1.38, 1.9, 3, 3)
            pane(x, 3.78, 1.4, 2.14, 3, 3)
            for (const t of [-1, 1])
              rect('#e8e8da', x + t * 0.99, 0.84, 0.48, 1.98)
          }
          gable(l, h - 0.09, 8.35, 3.72, 1.12, '#58656c', '#faf8ea', true)
          const a = canvas(1024, 176)
          a.fillStyle = '#fcf8ed'
          a.strokeStyle = '#fcf8ed'
          a.lineWidth = 9
          for (let j = 0; j < 8; j++) {
            const x = j * 128
            a.fillRect(x, 0, 9, 176)
            a.beginPath()
            a.moveTo(x, 6)
            a.lineTo(x + 128, 170)
            a.moveTo(x, 170)
            a.lineTo(x + 128, 6)
            a.stroke()
          }
          for (const floor of [3.26, h - 0.08]) {
            box(white, l, floor, 0.55, 6.6, 0.15, 1.2)
            box(white, l, floor + 1, 1.13, 6.6, 0.09, 0.11)
            panel(a, l, floor + 0.53, 1.145, 6.56, 0.94)
            for (const t of [-1, 1])
              box(white, l + t * 3.23, floor + 0.54, 1.1, 0.1, 1.12, 0.1)
          }
          pane(sign * 0.9, 4, 1.31, 1.79, 3, 3)
          box(white, sign * 1.17, 1.75, 0.98, 0.13, 2.89, 0.13)
        }
        pane(0, 0.45, 1.66, 2.18, 3, 2, '#faf6e9', true)
        steps(0, 3, 2.13, red)
        gable(0, 2.98, 3.45, 1.03, 1.3, '#57463d', '#fff8e5', true)
        break
      }
      case 596966990: {
        material('#99554e', 'brick')
        rect('#efebe1', 0, 2.91, L, 1.39)
        box(0x513334, 0, h - 0.3, 0.38, L + 0.5, 0.4, 1.25)
        if (!side) {
          pane(-2.95, 0.09, 5.25, 3.17, 6, 2, '#342426', true)
          rect('#912b37', 1.67, 2.46, 4.35, 0.86)
          rect('#3d8065', 5.73, 2.46, 3.78, 0.86)
          text('ŠEIMOS KRAUTUVĖLĖ', 1.32, 2.88, 0.27, 3.2, '#fff9e8')
          text('Greita ir patogu', 5.96, 2.86, 0.26, 2.89, '#faf9ef')
          text('Čia', 3.69, 2.85, 1.08, 1.94, '#be1d3d', true)
        } else {
          rect('#3bb581', -5.86, 0.24, 3.26, 2.43)
          rect('#9b3341', -5.86, 2.68, 3.26, 0.84)
          text('ŠEIMOS KRAUTUVĖLĖ', -5.86, 3.08, 0.24, 2.95, '#ffffff')
          text('Čia', -5.86, 1.62, 1.07, 2.5, '#c32240', true)
          for (const y of [0.53, 0.72, 0.91])
            box(0x663528, -4.58, y, 1.41, 2.6, 0.15, 0.09)
          box(0x744338, -4.58, 0.44, 1.69, 2.6, 0.11, 0.63)
          for (const l of [-5.64, -3.52])
            box(iron, l, 0.21, 1.68, 0.1, 0.44, 0.51)
        }
        break
      }
      case 7505495: {
        material('#dfcead')
        const l = -2.2
        for (let j = 0; j < 3; j++) {
          rect('#c3a47e', 0, 1.68 + j * 3.23, L, 2.01)
          for (let k = -6; k <= 6; k++) {
            const x = k * 2.7
            if (Math.abs(x - l) > 4.4 || j === 2)
              pane(x, 1.75 + j * 3.23, 2.3, 1.91, 3, 1)
          }
        }
        entry(l, 7, 5.05)
        pane(l, 3.58, 5.05, 1.33, 6, 1)
        for (const sign of [-1, 1])
          box(0xdac6a6, l + sign * 3.68, 2.83, 1.4, 0.46, 5.68, 2.81)
        box(0xdac6a6, l, 5, 1.52, 8.1, 0.27, 3.18)
        const a = canvas(1280, 206)
        a.fillStyle = '#dac6a6'
        a.fillRect(0, 0, 1280, 206)
        a.textBaseline = 'middle'
        a.textAlign = 'center'
        a.fillStyle = '#771e21'
        a.font = 'bold 59px Georgia'
        a.fillText('Druskininkų', 230, 110)
        a.fillText('gimnazija', 1045, 110)
        a.font = 'italic 900 106px Georgia'
        a.fillText('RYTO', 650, 104)
        panel(a, l, 5.6, 3.14, 8.13, 1.31)
        for (let i = 0; i < 3; i++)
          box(0x7d8184, 5 + i * 2.2, 3.99, 4, 0.065, 7.98, 0.065)
        break
      }
      case 200030196: {
        material('#e4d7b6')
        for (const y of [0.69, 4.85, h - 0.31])
          box(white, 0, y, 0.19, L, 0.22, 0.38)
        for (const sign of [-1, 1]) {
          for (const x of [6.91, 7.46, 19.7, 30.77])
            box(0xebe0c4, x * sign, h / 2, 0.22, 0.38, h, 0.45)
          for (let j = 0; j < 7; j++)
            for (const y of [1.32, 5.61])
              pane(sign * (9.22 + 3.38 * j), y, 1.89, 2.47, 3, 2)
        }
        for (const x of [-4.02, 0, 4.02]) {
          pane(x, 5.61, 2.38, 2.47, 4, 2)
          if (x) pane(x, 1.32, 2.38, 2.47, 4, 2)
          else entry(0, 5, 2.67)
        }
        for (const sign of [-1, 1]) {
          box(0xf4e8cc, sign * 3.09, h / 2, 0.27, 0.68, h, 0.34)
          for (let i = 0; i < 3; i++)
            rect(
              (sign < 0
                ? ['#aa3438', '#257750', '#e0ba3b']
                : ['#23497a', '#315994', '#243d76'])[i],
              sign * 2.09,
              3.85 + 0.22 * i,
              1.32,
              0.22,
            )
        }
        gable(0, h, 16.9, 4.61, 0.62, '#e0d4b8', '#fff3d4')
        const a = canvas(128)
        a.fillStyle = '#fbefd7'
        a.beginPath()
        a.arc(64, 64, 61, 0, Math.PI * 2)
        a.fill()
        a.lineWidth = 6
        a.strokeStyle = '#baa87c'
        a.stroke()
        panel(a, 0, h + 1.63, 0.67, 1.42, 1.42)
        for (let j = 0; j < 6; j++)
          box(0x415061, 10 + j * 3.49, h + 1.85, -3.03, 1.32, 0.2, 1.89, 0.48)
        break
      }
      case 1804560350: {
        material('#d8d1c7', 'brick')
        for (let j = 0; j < 3; j++) {
          const y = 1.04 + j * 3.31
          rect('#ad5c48', 0, y, L, 2.06)
          const n = side ? 8 : 13
          for (let k = 0; k < n; k++) {
            const x = L * ((k + 0.5) / n - 0.5)
            if (side || j || Math.abs(x - 10.9) > 4) pane(x, y, 1.89, 2, 3, 2)
          }
        }
        if (!side) {
          entry(10.9, 3, 3.84)
          box(iron, 10.9, 3.25, 1.39, 8.74, 0.23, 3.22)
        }
        break
      }
      case 968151220: {
        material('#e3d2b1', 'wood')
        for (const y of [0.43, h - 0.13]) box(red, 0, y, 0.13, L, 0.16, 0.27)
        for (const sign of [-1, 1])
          box(red, sign * (L / 2 - 0.14), h * 0.5, 0.135, 0.19, h, 0.23)
        if (side) {
          for (let j = 0; j < 6; j++) pane(-6.51 + j * 3.01, 1.22, 1.37, 2.23)
        } else {
          rect('#b27556', 0, 0.17, 2.27, 2.85)
          for (let j = -1; j < 2; j += 2)
            for (let k = 0; k < 3; k++)
              rect('#d18c6a', j * 0.55, 0.39 + k * 0.89, 0.93, 0.74)
          gable(0, h - 0.02, L, 3.82, 0.33, '#dbcaac', '#82382a')
          const a = canvas(240)
          a.fillStyle = '#f7f0dc'
          a.fillRect(0, 0, 240, 240)
          a.fillStyle = '#283237'
          for (let i = 0; i < 3; i++)
            for (let j = 0; j < 3; j++)
              a.fillRect(7 + i * 78, 7 + j * 78, 70, 69)
          panel(a, 0, h + 1.15, 0.42, 2, 2)
          box(0xe4d2b3, 0, 9.21, -1.62, 2.29, 5.8, 2.36)
          for (let j = 0; j < 12; j++) {
            box(0x463537, 0, 8.39 + j * 0.27, -0.411, 0.87, 0.23, 0.09)
            for (const sign of [-1, 1])
              box(
                0x463537,
                sign * 1.16,
                8.39 + j * 0.27,
                -1.65,
                0.08,
                0.23,
                0.93,
              )
          }
          gable(0, 12, 2.78, 2.09, -0.25, '#d7c6a4', '#982c1d')
          box(iron, 0, 14.57, -1.3, 0.085, 1.78, 0.09)
          box(iron, 0, 14.82, -1.3, 0.99, 0.085, 0.09)
        }
        break
      }
      case 227875462: {
        if (side) {
          material('#d9cebb')
          for (const x of [-3.02, -1.34])
            pane(x, 1.25, 1.16, 1.48, 3, 4, '#343c37')
          break
        }
        for (const x of [-4.7, -0.61, 3.61, 7.36])
          box(0xdfd5c7, x, 3, 0.18, 0.38, 6, 0.25)
        material('#d9cebb')
        pane(-6.12, 0.14, 2.45, 3.17, 2, 1, '#12583b', true)
        rect('#20583c', -6.12, 0.21, 2.29, 3.06)
        rect('#10291e', -6.12, 0.21, 0.038, 3.06)
        for (const x of [-2.46, 1.47, 5.55])
          pane(x, 2.58, 1.51, 2.37, 4, 6, '#293133')
        box(0xa6a39c, 1.37, 0.64, 1.11, 12.55, 0.27, 2.28)
        for (let i = 0; i < 10; i++)
          box(iron, -4.77 + i * 1.37, 1.32, 2.16, 0.045, 1.19, 0.045)
        box(iron, 1.4, 1.88, 2.16, 12.47, 0.05, 0.05)
        break
      }
    }
    const shadow = ctx.createLinearGradient(0, h, 0, h - 0.62)
    shadow.addColorStop(0, '#1c130c66')
    shadow.addColorStop(1, '#22190d00')
    rect(shadow, 0, h - 0.62, L, 0.62)
    panel(ctx, 0, h * 0.5, 0.112, L, h)
  }
}

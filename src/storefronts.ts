import { fieldSite } from './field8'
import { frontageOf, landmark } from './gis7'
import * as T from 'three'
import { height, nearest, type House } from './map'
import type { Place } from './buildings'
import { canvas, texture } from './surface'
import venues from './venues.json'
import { observed } from './facadeV3'
import { S } from './mapConfig'
import wineDoorURL from './assets/facades/vynoteka-door.webp?inline'
import wineGlassURL from './assets/facades/vynoteka-glass.webp?inline'
import norfaWallURL from './assets/facades/norfa-cladding.webp?inline'
import schoolDoorURL from './assets/facades/atgimimo-entrance.webp?inline'
// Real, licensed and perspective-rectified architectural crops, only on the
// identified source building. Keep shared textures alive across chunk unloads.
const photographedMaterials = [
  wineDoorURL,
  wineGlassURL,
  norfaWallURL,
  schoolDoorURL,
].map((url) => {
  const map = new T.TextureLoader().load(url)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshLambertMaterial({ map })
})

const ink = 0x29313a,
  white = 0xfaf5e9,
  umber = 0x634733
type Edge = [number, number, number, number]
// Street-facing bays from the local OSM rings, metres before applying worldScale.
// Order runs left to right as seen from outside.
const fronts: Record<number, Edge> = {
  625975506: [-264.5, -304, -266, -298],
  468643824: [-61, -34.5, -43.5, -23.5],
  349075666: [-552, -234.5, -570, -243],
  244061888: [550.5, 327, 490.5, 294.5],
  200030124: [725, 421.5, 670.5, 392.5],
  565363908: [-143.5, -86.5, -119.5, -74.5],
  537120852: [-252, -88.5, -270, -97.5],
  349075646: [-254.5, -374.5, -262, -333.5],
  349075658: [-242, -410.5, -246.5, -385],
  2179672716: [356.5, 172.5, 367, 178],
  565364008: [-290, 320, -299, 303.5],
  336277172: [-428.5, -982.5, -443.5, -983.5],
  537120850: [-446, -188, -460.5, -195.5],
  778771512: [152.5, 52, 171, 51],
}
function facing(b: House): Edge | undefined {
  if (fronts[b[9]]) return fronts[b[9]].map((x) => x * S) as Edge
  const r = b[7][0]
  let area = 0,
    score = -Infinity,
    edge: Edge | undefined
  for (let i = 2; i < r.length; i += 2)
    area += r[i - 2] * r[i + 1] - r[i] * r[i - 1]
  for (let i = 2; i < r.length; i += 2) {
    const [x, z, u, v] =
      area > 0
        ? [r[i], r[i + 1], r[i - 2], r[i - 1]]
        : [r[i - 2], r[i - 1], r[i], r[i + 1]]
    const l = Math.hypot(u - x, v - z)
    if (l < 4.2) continue
    if (i === frontageOf(b)) return [x, z, u, v]
    const mx = (u + x) / 2,
      mz = (v + z) / 2,
      n = nearest(mx, mz)
    const outward = ((z - v) * (n.x - mx) + (u - x) * (n.z - mz)) / l
    const rank = Math.min(l, 19) + (outward / (1 + n.dist)) * 20 - n.dist * 0.36
    if (rank > score) {
      edge = [x, z, u, v]
      score = rank
    }
  }
  return edge
}

function aidas() {
  const c = canvas(1536, 576)
  const g = c.createLinearGradient(0, 0, 0, 576)
  g.addColorStop(0, '#2a3848')
  g.addColorStop(0.48, '#8da2b4')
  g.addColorStop(0.67, '#34414e')
  g.addColorStop(1, '#0e1625')
  c.fillStyle = g
  c.fillRect(0, 0, 1536, 576)
  // Paint deterministic reflections as layers of small, locally clustered leaf shapes.
  let state = 5467
  const rand = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let j = 0; j < 21; j++) {
    const u = j * 78 - 10,
      v = 230 + Math.sin(j * 0.83) * 37 + rand() * 65
    c.fillStyle = '#19283765'
    c.fillRect(u - 4, v, 8, 355 - v)
    for (let i = 0; i < 75; i++) {
      const a = rand() * 6.28,
        r = Math.sqrt(rand())
      const x = u + Math.cos(a) * r * 89,
        y = v + Math.sin(a) * r * 74
      c.fillStyle = 'rgba(20,36,39,' + (0.065 + rand() * 0.16) + ')'
      c.beginPath()
      c.arc(x, y, rand() * 17 + 7, 0, 7)
      c.fill()
    }
  }
  for (let i = 0; i < 17; i++) {
    const x = (i * 1536) / 17
    c.fillStyle = i % 4 === 0 ? '#ffffff0d' : '#11182714'
    c.fillRect(x, 0, 90, 576)
    c.fillStyle = [
      '#aeb4bb',
      '#4b5360',
      '#ddd9cd',
      '#913033',
      '#bebbab',
      '#eff0ed',
    ][i % 6]
    c.fillRect(x, 23, 90, 55)
    c.fillStyle = '#fffc'
    c.fillRect(x + 24, 44, 43, 5)
    c.fillRect(x + 30, 54, 30, 3)
    c.fillStyle = '#222933'
    c.fillRect(x, 0, 4, 576)
    c.fillStyle = '#bbc9cb'
    c.fillRect(x + 4, 0, 1.3, 576)
    if (i < 7 || i >= 10) {
      c.fillStyle = '#c9cbcd45'
      c.fillRect(x + 18, 396, 54, 78)
      c.fillStyle = '#222733ba'
      c.fillRect(x + 23, 405, 44, 40)
      c.fillStyle = '#e3d1a459'
      c.fillRect(x + 27, 456, 37, 5)
    }
  }
  for (const v of [3, 20, 78, 221, 365, 568]) {
    c.fillStyle = '#1b2633'
    c.fillRect(0, v, 1536, 4)
    c.fillStyle = '#8193a6'
    c.fillRect(0, v + 4, 1536, 1)
  }
  c.fillStyle = '#101721'
  c.fillRect(639, 371, 259, 205)
  c.fillStyle = '#959a9e'
  c.fillRect(665, 412, 211, 4)
  c.fillStyle = '#cccbc5'
  c.textAlign = 'center'
  c.font = 'bold 15px sans-serif'
  c.fillText('8 – 22', 769, 454)
  function sign(
    s: string,
    x: number,
    y: number,
    size: number,
    color: string,
    w: number,
    stroke = false,
  ) {
    c.font = '900 ' + size + 'px Arial, sans-serif'
    c.shadowColor = '#080c18'
    c.shadowBlur = 6
    c.shadowOffsetY = 6
    c.lineWidth = 6
    c.strokeStyle = '#fffcf4'
    if (stroke) c.strokeText(s, x, y, w)
    c.fillStyle = color
    c.fillText(s, x, y, w)
  }
  sign('SPORTLAND', 278, 341, 59, '#fc2338', 393)
  sign('MAXIMA', 770, 344, 80, '#193b9d', 342, true)
  sign('X', 738, 342, 80, '#ec2341', 55)
  sign('X', 996, 340, 50, '#ea2b41', 47, true)
  sign('+', 1151, 346, 80, '#17d258', 67)
  sign('EURO', 1277, 315, 38, '#f84554', 187)
  sign('VAISTINĖ', 1277, 346, 36, '#22dc75', 204)
  return c
}

export function storefronts(
  group: T.Group,
  rows: House[],
  put: Place,
  ctx: CanvasRenderingContext2D,
) {
  for (const b of rows) {
    if (fieldSite(b[9])) continue
    const [x, z, , , , levels, , , title, id] = b
    if (landmark(b)) continue
    const stores = (venues as Record<string, (string | number)[][]>)[id]
    const name =
      title ||
      String(
        stores?.[0]?.[0] ??
          (id === 596966990
            ? 'Čia Market'
            : id === 200029866
              ? 'Atgimimo mokykla'
              : ''),
      )
    if (
      !name ||
      name.length > 34 ||
      id === 336992740 ||
      id === 76210482 ||
      id === 527640966
    )
      continue
    const edge = facing(b)
    if (!edge) continue
    const [ax, az, bx, bz] = edge,
      len = Math.hypot(bx - ax, bz - az),
      H = height(x, z)
    const u = (ax + bx) / 2,
      v = (az + bz) / 2,
      c = (bx - ax) / len,
      s = (bz - az) / len,
      angle = -Math.atan2(s, c)
    function piece(
      color: number,
      l: number,
      y: number,
      o: number,
      w: number,
      h: number,
      d: number,
      t = 0,
      pitch = 0,
    ) {
      put(
        t,
        color,
        u + c * l - s * o,
        H + y,
        v + s * l + c * o,
        w,
        h,
        d,
        angle,
        pitch,
      )
    }
    function panel(
      tex: CanvasRenderingContext2D,
      w: number,
      h: number,
      l: number,
      y: number,
      o: number,
    ) {
      const map = texture(tex)
      map.anisotropy = 4
      map.wrapS = map.wrapT = T.ClampToEdgeWrapping
      const m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ map }),
      )
      m.position.set(u + c * l - s * o, H + y, v + s * l + c * o)
      m.rotation.y = angle
      m.userData.board = true
      group.add(m)
    }
    function photoPanel(
      index: number,
      W: number,
      Ht: number,
      l: number,
      y: number,
      o: number,
    ) {
      const m = new T.Mesh(
        new T.PlaneGeometry(W, Ht),
        photographedMaterials[index],
      )
      m.position.set(u + c * l - s * o, H + y, v + s * l + c * o)
      m.rotation.y = angle
      m.receiveShadow = true
      group.add(m)
    }
    function label(
      title: string,
      back: string,
      fg: string,
      w: number,
      y: number,
      o: number,
      h = 1.05,
    ) {
      const p = canvas(512, 96)
      p.fillStyle = back
      p.fillRect(0, 0, 512, 96)
      p.textAlign = 'center'
      p.textBaseline = 'middle'
      p.font = 'bold 65px Arial, sans-serif'
      p.fillStyle = fg
      p.fillText(title, 256, 51, 474)
      piece(ink, 0, y, o - 0.106, w + 0.1, h + 0.08, 0.18)
      panel(p, w, h, 0, y, o)
    }
    if (id === 625975506 || id === 468643824) {
      const L = Math.min(15, len)
      piece(0x9c7658, 0, 1.9, 0.26, L, 3.8, 0.46)
      piece(0x6a4832, 0, 3.87, 1.17, L + 0.61, 0.48, 2.77)
      for (let j = 0; j < 20; j++)
        piece(0x664a34, 0, 0.14 + j * 0.18, 0.51, L, 0.014, 0.025)
      label(
        'S I C I L I A',
        '#856047',
        '#ffffff',
        Math.min(5, L - 0.5),
        2.69,
        0.75,
        0.9,
      )
      for (const k of [-1, 1]) {
        const q = k * (L * 0.49)
        piece(0x755338, q, 1.8, 2.27, 0.14, 3.68, 0.14)
        piece(white, q, 1.36, 3.68, 0.08, 2.85, 0.08)
        piece(white, q, 2.92, 3.68, 3.72, 0.75, 3.72, 1)
        piece(umber, q, 0.88, 3.68, 1.32, 0.11, 1.31)
        for (const dir of [-1, 1])
          piece(ink, q + dir * 0.84, 0.51, 3.68, 0.37, 0.99, 0.47)
        piece(0x735542, q, 0.37, 4.92, 1.9, 0.74, 0.66)
        piece(0x416539, q, 0.89, 4.92, 1.83, 0.56, 0.63)
      }
      continue
    }
    if (id === 565364008) {
      // Timber colonnade around the core of the station. Its canopy is illustrative.
      const C = 0.482,
        Z = 0.876
      function beam(
        k: number,
        l: number,
        y: number,
        d: number,
        w: number,
        h: number,
        b: number,
        turn = 0,
        p = 0,
      ) {
        put(
          0,
          k,
          x + S * (l * C - d * Z),
          H + y,
          z + S * (l * Z + d * C),
          w * S,
          h,
          b * S,
          -1.068 + turn,
          p,
        )
      }
      beam(0xf6e6c6, 13, 9.3, 1, 62, 0.42, 37)
      beam(0x7d8b5a, 13, 9.57, 1, 61.74, 0.19, 36.64)
      beam(0x42565b, 25, 3.6, 3, 33, 7.37, 18)
      for (const side of [-1, 1]) {
        for (let i = 0; i < 16; i++) {
          const l = -17 + 4 * i
          beam(0xcd9d6c, l, 4.45, side * 16 + 1, 0.32, 9.3, 0.44)
          if (i < 15)
            beam(
              0xe4c194,
              l + 2,
              6.53,
              side * 16 + 1,
              0.28,
              6.44,
              0.27,
              Math.PI / 2,
              0.67,
            )
          beam(0x72482d, l, 4.36, side * 13 + 1, 0.27, 9.35, 0.27)
          if (l > 8) beam(0xb19473, l, 3.58, 3 + side * 9.15, 0.12, 7.35, 0.26)
        }
      }
      const tx = x + S * (17 * C + 15.37 * Z),
        tz = z + S * (17 * Z - 15.37 * C)
      const p = canvas(1024, 96)
      p.fillStyle = '#755841'
      p.fillRect(0, 0, 1024, 96)
      p.fillStyle = '#fff9f0'
      p.textAlign = 'center'
      p.font = 'bold 62px Arial'
      p.fillText('DRUSKININKŲ  AUTOBUSŲ  STOTIS', 512, 70, 970)
      panel(p, 26, 1.85, 0, 7.7, 0.3)
      const board = group.children[group.children.length - 1]
      board.position.set(tx, H + 7.7, tz)
      board.rotation.y = Math.PI - 1.068
      ctx.save()
      ctx.translate(x, z)
      ctx.rotate(1.068)
      ctx.fillStyle = '#989a92'
      ctx.fillRect(-21 * S, -20 * S, 69 * S, 43 * S)
      ctx.restore()
      continue
    }
    if (id === 244061888 || id === 200030124) {
      // Aug 2026 photo review. Original lettering/geometry, not Google imagery.
      const max = id === 244061888
      const L = len,
        ht = b[13]?.[0] ?? 7.3
      const pos = max ? -L * 0.29 : L * 0.31
      const entry = Math.min(12.2, L * 0.25)
      if (!max) {
        piece(0xcfb484, 0, 3.72, 0.24, L, 0.49, 0.45)
        for (let i = 0; i < Math.floor((ht - 4) / 0.15); i++)
          piece(0x293d45, 0, 4.05 + i * 0.15, 0.12, L, 0.035, 0.1)
        piece(0xdac19a, pos, ht * 0.66, 0.22, entry + 1.8, ht * 0.68, 0.47)
      } else {
        piece(0x44484b, pos, ht - 1.11, 0.26, entry + 3, 2.22, 0.58)
      }
      piece(0x26373e, pos, 1.64, 0.31, entry, 3.3, 0.32)
      for (let j = 0; j <= 9; j++)
        piece(
          0x909a9c,
          pos + entry * (j / 9 - 0.5),
          1.64,
          0.52,
          0.085,
          3.3,
          0.11,
        )
      piece(0xa6b6bb, pos, 1.66, 0.61, 2.38, 3.1, 0.07)
      piece(0x42494b, pos, 3.4, 1.36, entry + 1.5, 0.18, 2.35)
      piece(0x535553, pos, 3.34, 0.4, entry + 1.4, 0.08, 0.2)
      const board = canvas(1024, 180)
      board.clearRect(0, 0, 1024, 180)
      board.textAlign = 'center'
      board.textBaseline = 'middle'
      if (max) {
        // Individual lettering on the photographed charcoal frontage.
        board.font = 'italic 900 126px Arial'
        board.lineWidth = 7
        board.strokeStyle = '#eeeef0'
        const letters = ['M', 'A', 'X', 'I', 'M', 'A']
        const widths = letters.map((l) => board.measureText(l).width + 5)
        let at = (820 - widths.reduce((a, b) => a + b, 0)) / 2
        letters.forEach((l, i) => {
          board.fillStyle = l === 'X' ? '#d82939' : '#254a9d'
          const x = at + widths[i] / 2
          board.strokeText(l, x, 89)
          board.fillText(l, x, 89)
          at += widths[i]
        })
        for (let j = 0; j < 2; j++) {
          board.fillStyle = '#f8f6f2'
          board.fillRect(832 + j * 87, 35, 74, 112)
          board.font = '900 83px Arial'
          board.fillStyle = '#d32839'
          board.fillText('X', 869 + j * 87, 94)
        }
      } else {
        board.fillStyle = '#f5e9d8'
        board.fillRect(0, 0, 1024, 180)
        board.font = 'italic 900 148px Arial'
        board.fillStyle = '#238b43'
        board.save()
        board.translate(512, 0)
        board.scale(2.5, 1)
        board.fillText('IKI', 0, 95)
        board.restore()
      }
      // A transparent plane is used for individual letters on the Maxima frontage.
      const W = max ? Math.min(21, L * 0.44) : 8.3
      panel(
        board,
        W,
        max ? 3.05 : 2.1,
        max ? L * 0.17 : pos,
        max ? ht * 0.74 : ht * 0.71,
        0.67,
      )
      const bm = group.children[group.children.length - 1] as T.Mesh<
        T.PlaneGeometry,
        T.MeshBasicMaterial
      >
      bm.material.transparent = max
      bm.material.alphaTest = max ? 0.4 : 0
      if (!max) {
        label(
          'PREKYBOS CENTRAS',
          '#344a46',
          '#d5e0c3',
          Math.min(15, L * 0.33),
          ht - 0.35,
          0.25,
          0.68,
        )
        piece(0x575955, 0, 0.2, 1.1, L, 0.4, 2.1)
      } else {
        piece(0xd56d29, L * 0.33, 0.84, 0.16, 4.4, 1.65, 0.25)
      }
      // Additional name boards from the mapped tenants, not a fictional row of glass windows.
      const others = (stores ?? [])
        .filter((a) => !String(a[0]).match(/Maxima|IKI/))
        .slice(0, 4)
      others.forEach(([n, type], i) => {
        const tex = canvas(512, 96)
        tex.fillStyle = type === 'pharmacy' ? '#267945' : '#f3efe0'
        tex.fillRect(0, 0, 512, 96)
        tex.fillStyle = type === 'pharmacy' ? '#fff' : '#3a4850'
        tex.textAlign = 'center'
        tex.font = 'bold 54px Arial'
        tex.fillText(String(n), 256, 67, 485)
        panel(
          tex,
          Math.min(4.4, entry / Math.max(1, others.length)),
          0.67,
          pos + (i - (others.length - 1) / 2) * 4.3,
          3.75,
          0.65,
        )
      })
      continue
    }
    if (stores && !title) {
      const L = Math.min(len - 0.25, stores.length > 1 ? 42 : 16)
      const ordered = stores
        .slice()
        .sort(
          (a, b) =>
            (Number(a[2]) - Number(b[2])) * c +
            (Number(a[3]) - Number(b[3])) * s,
        )
      const W = L / stores.length
      ordered.forEach(([n, type], i) => {
        const l = -L * 0.5 + W * (i + 0.5)
        const color =
          type === 'pharmacy' || /Norfa|IKI/.test(String(n))
            ? '#13844b'
            : type === 'electronics' || /Maxima/.test(String(n))
              ? '#153d82'
              : type === 'bank'
                ? '#d9762a'
                : type === 'restaurant'
                  ? '#8f4031'
                  : type === 'cafe'
                    ? '#67463c'
                    : '#2d434b'
        piece(0x274551, l, 1.55, 0.18, W, 3.03, 0.22)
        piece(white, l, 1.93, 0.305, W, 0.052, 0.044)
        const N = Math.max(2, Math.round(W / 1.82))
        for (let k = 0; k <= N; k++)
          piece(0xa6a39c, l + W * (k / N - 0.5), 1.46, 0.339, 0.084, 2.92, 0.1)
        piece(0x5c7077, l, 1.35, 0.351, Math.min(W, 1.9), 2.7, 0.075)
        piece(0x443832, l, 2.94, 0.76, W, 0.15, 1.52)
        const p = canvas(512, 96)
        p.fillStyle = color
        p.fillRect(0, 0, 512, 96)
        p.textAlign = 'center'
        p.fillStyle = '#fff8e9'
        p.font = 'bold 64px Arial'
        p.fillText(String(n).toUpperCase(), 256, 70, 470)
        panel(p, W - 0.025, 1.14, l, 3.41, 1.55)
        for (const k of [-1, 1])
          piece(0x43443d, l + k * W * 0.473, 1.49, 1.37, 0.094, 2.98, 0.094)
      })
      continue
    }
    if (id === 565363908) {
      panel(aidas(), len + 0.06, 9.87, 0, 4.92, 0.17)
      for (let j = 0; j <= 17; j++)
        piece(0x424e5b, len * (j / 17 - 0.5), 4.97, 0.2, 0.043, 9.92, 0.095)
      for (const k of [-1, 1]) {
        piece(0x202c38, k * (len / 2 - 0.06), 4.96, 0.21, 0.17, 10, 0.21)
        piece(0x344452, k * 1.98, 1.65, 0.42, 0.13, 3.3, 0.34)
        piece(0x42545b, k * 0.72, 1.38, 0.22, 1.39, 2.7, 0.08)
        piece(0xc8cece, k * 0.105, 1.27, 0.33, 0.06, 0.6, 0.05)
        piece(0xe4e1d3, k * 1.89, 0.46, 2.2, 0.13, 0.93, 0.13, 6)
      }
      for (const k of [-1, 1]) {
        piece(0x3c4652, k * 1.73, 1.42, 0.24, 0.47, 2.77, 0.16)
        piece(0xe1e7eb, k * 0.82, 1.43, 0.34, 1.34, 0.04, 0.055)
      }
      piece(0x151b21, 0, 3.42, 0.84, 4.8, 0.14, 1.78)
      piece(0x979fa1, 9, 10.95, -7, 4.3, 5, 6.7)
      piece(0xb3b4ad, 9, 13.43, -7, 4.6, 0.19, 7.1)
      ctx.save()
      ctx.translate(u, v)
      ctx.rotate(-angle)
      ctx.fillStyle = '#eeeae5'
      for (let j = 4; j < 19; j++) ctx.fillRect(-1.22, j, 2.45, 0.46)
      ctx.restore()
      continue
    }
    if (id === 537120852) {
      piece(0xb9a997, 0, 0.2, 2.16, len + 0.65, 0.41, 4.7)
      piece(white, 0, 3.13, 2.27, len + 1, 0.15, 5.25, 0, 0.072)
      piece(white, 0, 3.53, 0.81, len + 0.37, 0.19, 1.82)
      piece(0xded7c6, 0, 3, 4.84, len + 1, 0.32, 0.11)
      for (let j = -3; j <= 3; j++) {
        const l = (j * (len - 0.2)) / 6
        piece(umber, l, 3.47, 1.52, 0.14, 6.43, 0.14)
        piece(white, l, 1.65, 4.56, 0.12, 2.7, 0.12)
        if (j === 0) continue
        piece(0x453b34, l * 0.94, 1.07, 2.67, 1.43, 0.11, 0.86)
        piece(0x382f2a, l * 0.94, 0.73, 2.67, 0.11, 0.77, 0.1)
        for (const k of [-1, 1])
          piece(0x504139, l * 0.94 + k * 0.91, 0.72, 2.67, 0.43, 0.83, 0.47)
      }
      for (let i = 0; i < 4; i++) {
        piece(umber, 0, 3.7 + 0.23 * i, 1.52, len, 0.072, 0.077)
        for (const k of [-1, 1])
          piece(
            white,
            k * len * 0.31,
            0.63 + 0.23 * i,
            4.55,
            len * 0.378,
            0.075,
            0.09,
          )
      }
      label('THE HOUSE', '#fffdf3', '#29251f', 4.1, 3.99, 1.76, 0.92)
      continue
    }
    if (id === 200029866) {
      // Historic verified doorway with its actual school lettering and framing.
      photoPanel(3, Math.min(7.5, len * 0.46), 3.08, 0, 1.58, 0.36)
      continue
    }
    if (id === 596966990) {
      label(
        'Čia',
        '#4b8a52',
        '#fff4ec',
        Math.min(3.4, len * 0.5),
        2.65,
        0.17,
        1.6,
      )
      continue
    }
    if (id === 778771512 || id === 200029992) {
      const wine = id === 778771512
      const h = b[13]?.[0] ?? 4.1
      const entry = Math.min(
        len - 0.5,
        wine ? len * 0.91 : Math.min(7.5, len * 0.44),
      )
      if (entry < 2) continue
      const ym = wine ? 1.65 : 2.65
      piece(wine ? 0x454d4b : 0x303a3e, 0, ym, 0.12, entry, ym * 1.65, 0.21)
      for (let k = 0; k <= Math.max(3, Math.floor(entry / 1.05)); k++) {
        const count = Math.max(3, Math.floor(entry / 1.05))
        piece(
          0xd3d9d3,
          -entry / 2 + (k * entry) / count,
          ym,
          0.27,
          0.11,
          ym * 1.66,
          0.13,
        )
      }
      piece(0xb8c0bc, 0, ym + 0.45, 0.28, entry, 0.1, 0.11)
      if (wine) {
        const doorW = Math.min(3.35, entry * 0.26)
        photoPanel(0, doorW, 2.77, -entry * 0.5 + doorW * 0.54, 1.52, 0.38)
        const remaining = entry - doorW - 0.5
        const n = Math.max(2, Math.round(remaining / 1.3))
        for (let k = 0; k < n; k++)
          photoPanel(
            1,
            remaining / n - 0.035,
            2.62,
            -entry / 2 + doorW + 0.25 + ((k + 0.5) * remaining) / n,
            1.64,
            0.38,
          )
      } else {
        const sideW = (len - entry) / 2
        if (sideW > 0.8)
          for (const side of [-1, 1]) {
            photoPanel(
              2,
              sideW - 0.08,
              Math.max(1, h - 0.68),
              side * (entry / 2 + sideW / 2),
              h * 0.5,
              0.34,
            )
          }
      }
      const board = canvas(1024, 180)
      board.fillStyle = wine ? '#8f2754' : '#969d9e'
      board.fillRect(0, 0, 1024, 180)
      board.textAlign = 'center'
      board.textBaseline = 'middle'
      board.font = wine ? 'bold 117px Arial' : 'italic 900 120px Arial'
      board.fillStyle = wine ? '#fff9f3' : '#14894f'
      if (wine) board.fillText('VYNOTEKA', 512, 91, 985)
      else {
        board.strokeStyle = '#e7e8d9'
        board.lineWidth = 7
        board.strokeText('NORFA', 445, 91, 800)
        board.fillText('NORFA', 445, 91, 800)
        board.fillStyle = '#be3036'
        board.beginPath()
        board.arc(884, 90, 68, 0, Math.PI * 2)
        board.fill()
        board.fillStyle = '#fff'
        board.font = 'bold 83px Arial'
        board.fillText('XL', 884, 91)
      }
      panel(
        board,
        wine ? entry : Math.min(10, entry + 3),
        wine ? 0.76 : 1.75,
        0,
        wine ? Math.min(h - 0.55, 3.35) : Math.min(h - 1.0, 5.9),
        0.55,
      )
      if (!wine) {
        // Photo-observed recessed entrance with raised landing, stairs,
        // central paved access ramp and pale metal handrails.
        const rw = Math.min(2.8, entry * 0.47)
        const rampLength = 4.7
        const rise = 0.85
        const pitch = Math.atan2(rise, rampLength)
        piece(0x858980, 0, 0.76, 0.64, entry, 0.22, 1.3)
        piece(
          0x9c9b92,
          0,
          rise / 2,
          1.25 + rampLength / 2,
          rw,
          0.2,
          Math.hypot(rampLength, rise),
          0,
          pitch,
        )
        for (let k = 0; k < 5; k++)
          piece(
            0x8c8d86,
            entry * 0.29,
            0.1 + k * 0.17,
            1.5 + (4 - k) * 0.28,
            Math.max(1.35, entry * 0.3),
            0.22,
            0.55,
          )
        for (const q of [-1, 1]) {
          for (let k = 0; k <= 4; k++) {
            const f = k / 4
            piece(
              0xe4e5e0,
              q * (rw / 2 + 0.03),
              rise * (1 - f) + 0.53,
              1.25 + rampLength * f,
              0.065,
              1.06,
              0.065,
            )
          }
          piece(
            0xdfe2dd,
            q * (rw / 2 + 0.03),
            rise / 2 + 1.05,
            1.25 + rampLength / 2,
            0.08,
            0.08,
            Math.hypot(rampLength, rise),
            0,
            pitch,
          )
          piece(
            0xdfe2dd,
            q * (rw / 2 + 0.03),
            rise / 2 + 0.48,
            1.25 + rampLength / 2,
            0.045,
            0.045,
            Math.hypot(rampLength, rise),
            0,
            pitch,
          )
        }
        piece(0x819898, 0, 4.6, 0.73, entry + 0.52, 0.16, 1.55)
      }
      continue
    }
    if (id === 537120850) {
      label('MIESTO MUZIEJUS', '#726455', '#fff5dc', 6.5, 3.31, 1.01, 0.67)
      continue
    }
    const aqua = id === 336277172,
      spa = id === 349075658,
      hotel = id === 349075646
    const retail =
      /Maxima|Sicilia|Norfa|Market|Hesburger|Lidl|Vynoteka|Circle K/.test(name)
    const w = Math.min(
      len - 0.4,
      Math.max(4.1, name.length * 0.59 + (spa || aqua ? 5 : 0.85)),
    )
    const col = aqua
      ? '#017987'
      : hotel || spa
        ? '#634b3a'
        : /Norfa/.test(name)
          ? '#11804d'
          : /Sicilia|Vynoteka|Circle/.test(name)
            ? '#933c2b'
            : retail
              ? '#183f7f'
              : '#354044'
    if (aqua || spa || hotel || retail) {
      const L = Math.min(len, spa ? 26 : 18.5)
      piece(0x263e49, 0, 1.74, 0.19, L, 3.4, 0.28)
      const n = Math.floor(L / 1.53)
      for (let i = 0; i <= n; i++)
        piece(0x959ea0, L * (i / n - 0.5), 1.74, 0.38, 0.081, 3.4, 0.13)
      for (const k of [-1, 1]) {
        piece(0x718387, k * 0.86, 1.48, 0.45, 1.66, 2.84, 0.12)
        piece(white, k * 0.13, 1.21, 0.57, 0.066, 0.54, 0.07)
        piece(ink, k * (L * 0.46), 1.62, 1.73, 0.19, 3.24, 0.19)
      }
      piece(0xe6e1d8, 0, 3.23, 1.32, L, 0.18, 2.53)
      if (spa || hotel) {
        for (let j = 1; j < levels; j++)
          piece(0xefe9dc, 0, 3.06 * j + 0.24, 0.44, len, 0.31, 0.89)
        for (let j = -2; j <= 2; j++)
          piece(
            0x86583f,
            (j * len) / 5,
            1.52 * levels + 0.1,
            0.22,
            0.52,
            3.04 * levels,
            0.48,
          )
      }
      if (aqua) {
        // Historical terrace, Commons 55949141. Exact spacing is illustrative.
        for (let i = -2; i <= 2; i++) {
          const side = i * 3.48
          piece(0x665848, side, 1.32, 4.7, 0.07, 2.64, 0.07)
          piece(0xf4bf3a, side, 2.62, 4.7, 3.32, 0.82, 3.32, 7)
          piece(0xffd758, side, 2.22, 4.7, 3.34, 0.15, 3.34, 6)
          piece(0x765844, side, 0.78, 4.7, 1.36, 0.1, 1.36, 6)
        }
      }
      label(
        aqua ? 'AQUA HOTEL' : name.toUpperCase(),
        col,
        '#fffdf4',
        w,
        aqua ? 7.3 : 3.98,
        aqua ? 0.55 : 2.55,
        aqua ? 2.45 : 1.16,
      )
      if (spa || hotel)
        label(
          name.toUpperCase(),
          col,
          '#fff7dd',
          w * 1.44,
          levels * 3.04 + 0.9,
          0.85,
          1.77,
        )
    } else if (observed[id]) {
      if ([76210468, 349075662, 646066540, 406566274, 200029840].includes(id))
        label(
          name.toUpperCase(),
          '#695f51',
          '#f4ebda',
          Math.min(4.4, w),
          2.85,
          0.17,
          0.54,
        )
    } else label(name.toUpperCase(), col, '#fbedd5', w, 2.93, 0.36, 0.78)
    const tenants = (stores ?? [])
      .filter((a) => String(a[0]).toLowerCase() !== name.toLowerCase())
      .slice(0, 3)
    tenants.forEach(([n, type], i) => {
      if (String(n).length > 40) return
      const t = canvas(512, 96)
      t.fillStyle = type === 'pharmacy' ? '#30834e' : '#f4eedf'
      t.fillRect(0, 0, 512, 96)
      t.fillStyle = type === 'pharmacy' ? '#fff' : '#2e3a40'
      t.font = 'bold 51px Arial'
      t.textAlign = 'center'
      t.fillText(String(n), 256, 66, 485)
      const W = Math.min(3.1, (len - 0.4) / Math.max(1, tenants.length))
      panel(t, W, 0.59, (i - (tenants.length - 1) / 2) * W, 2.1, 0.41)
    })
  }
}

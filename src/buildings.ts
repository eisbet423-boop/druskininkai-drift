import * as T from 'three'
import { height, nearest, type House } from './map'
import { S } from './mapConfig'
import { canvas, texture } from './surface'

export type Place = (
  id: number,
  color: number,
  x: number,
  h: number,
  z: number,
  w: number,
  y: number,
  d: number,
  a?: number,
  p?: number,
) => void
const white = 0xfff9e9,
  slate = 0x46505d,
  brick = 0xad5739,
  blue = 0x6298c4
export const nightWindows = { value: 0 }
const facade = Array.from({ length: 7 }, (_, style) => {
  const c = canvas(256)
  c.fillStyle = '#fffcf6'
  c.fillRect(0, 0, 256, 256)
  const gothic = style === 3
  for (let y = 0; y < 256; y += gothic ? 6 : style === 0 ? 10 : 48) {
    c.fillStyle = gothic ? '#ead6bf' : '#e4e0d9'
    c.fillRect(0, y, 256, gothic ? 1 : 2)
    if (gothic) for (let x = y % 12; x < 256; x += 15) c.fillRect(x, y, 1, 6)
  }
  if (style !== 2) {
    const wide = style === 1 || style === 5
    const a = wide ? 7 : style === 6 ? 37 : 61,
      b = wide ? 24 : gothic ? 29 : 51
    c.fillStyle = '#c0bdb5'
    c.fillRect(a - 7, b - 4, 270 - a * 2, 220 - b)
    if (gothic) {
      c.beginPath()
      c.moveTo(64, 213)
      c.lineTo(64, 83)
      c.quadraticCurveTo(64, 50, 128, 20)
      c.quadraticCurveTo(193, 50, 193, 83)
      c.lineTo(193, 213)
      c.closePath()
      c.clip()
    }
    const g = c.createLinearGradient(0, b, 0, 210)
    g.addColorStop(0, gothic ? '#1e2c34' : '#314454')
    g.addColorStop(0.58, gothic ? '#525960' : '#789aaa')
    g.addColorStop(0.78, '#3f5055')
    g.addColorStop(1, '#24333c')
    c.fillStyle = g
    c.fillRect(a, b, 256 - a * 2, 202 - b)
    c.fillStyle = 'rgba(255,255,255,.15)'
    c.beginPath()
    c.moveTo(a, b)
    c.lineTo(200, b)
    c.lineTo(a, 145)
    c.fill()
    c.fillStyle = gothic ? '#362822' : '#ede7da'
    c.fillRect(a, 95, 256 - 2 * a, 4)
    for (let x = wide ? 63 : 126; x < 256 - a; x += 63)
      c.fillRect(x, b, 5, 204 - b)
    c.fillRect(a - 10, 203, 276 - a * 2, 7)
    if (style === 4) {
      c.fillStyle = '#c4beb4'
      c.fillRect(0, 171, 256, 4)
      for (let x = 0; x < 256; x += 9) c.fillRect(x, 175, 3, 44)
      c.fillStyle = '#f6f2e7'
      c.fillRect(0, 214, 256, 22)
    }
  }
  const m = new T.MeshLambertMaterial({
    map: texture(c),
    side: T.DoubleSide,
    vertexColors: true,
  })
  m.onBeforeCompile = (shader) => {
    shader.uniforms.nightWindows = nightWindows
    shader.fragmentShader =
      'uniform float nightWindows;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
    float pane=step(.024,sampledDiffuseColor.b-sampledDiffuseColor.r);
    vec2 cell=floor(vMapUv);
    float randPane=fract(sin(dot(cell+1.,vec2(12.9898,78.233)))*43758.54);
    if(pane>0.){
     diffuseColor.rgb*=.64+.65*randPane;
     if(randPane>.63)totalEmissiveRadiance+=nightWindows*vec3(.88,.52,.19)*(.42+sampledDiffuseColor.g);
    }`,
      )
  }
  m.map!.anisotropy = 4
  return m
})
const roofMat = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
})
const palette = [0xffe6c6, 0xf2e5d7, 0xf0f0e9, 0xc0cfd2, 0xd5c0ae, 0xe3c7b5]
export function architecture(
  group: T.Group,
  rows: House[],
  put: Place,
  near: boolean,
  ctx: CanvasRenderingContext2D,
) {
  const buckets = Array.from({ length: 8 }, () => ({
    p: [] as number[],
    uv: [] as number[],
    c: [] as number[],
  }))
  const col = new T.Color()
  function tri(layer: number, color: number, p: number[], uv: number[]) {
    const f = buckets[layer]
    f.p.push(...p)
    f.uv.push(...uv)
    col.setHex(color)
    for (let k = 0; k < 3; k++) f.c.push(col.r, col.g, col.b)
  }
  const bases: number[][] = []
  for (const [
    x,
    z,
    w,
    d,
    a,
    levels,
    kind,
    rings,
    name,
    id,
    wall,
    roof,
    shape,
  ] of rows) {
    const co = Math.cos(a),
      si = Math.sin(a)
    bases.push([x, z, co, si, w / 2, d / 2])
    const H = height(x, z),
      church = id === 336992740,
      museum = id === 537120850,
      orth = id === 76210482,
      aqua = id === 336277172,
      snow = id === 337028316
    const high =
      id === 625975506
        ? 6.6
        : id === 537120852
          ? 6.62
          : church
            ? 13
            : orth
              ? 7.2
              : museum
                ? 7.5
                : aqua
                  ? 12
                  : snow
                    ? 14
                    : levels * 3.04 + 0.48
    const e = H + high,
      style =
        id === 565364008
          ? 5
          : id === 527640966
            ? 6
            : id === 537120852
              ? 0
              : id === 565363908
                ? 5
                : church
                  ? 3
                  : orth
                    ? 0
                    : museum
                      ? 6
                      : aqua || snow
                        ? 5
                        : kind === 2
                          ? 2
                          : kind === 0
                            ? 0
                            : levels >= 4
                              ? 4
                              : id % 2
                                ? 1
                                : 6
    const c =
      id === 527640966
        ? 0xffddb4
        : id === 537120852
          ? white
          : id === 565363908
            ? 0x8795a1
            : church
              ? brick
              : orth
                ? blue
                : museum
                  ? white
                  : aqua
                    ? 0x99aebd
                    : snow
                      ? 0xd4e0ed
                      : /^#[0-9a-f]{6}$/i.test(wall)
                        ? parseInt(wall.slice(1), 16)
                        : palette[id % palette.length]
    const rc =
      id === 537120852
        ? 0x655a52
        : church
          ? 0x9d3e2c
          : museum
            ? 0x8e9694
            : orth
              ? 0x525861
              : /^#[0-9a-f]{6}$/i.test(roof)
                ? parseInt(roof.slice(1), 16)
                : [0x884a37, 0x444859, 0x874732, 0x595c5c, 0x675751][id % 5]
    // The mapped outer edge of Pušynas includes the projecting balconies.
    const facadeRings =
      id === 527640966
        ? rings.map((r) => r.map((v, i) => 0.827 * v + 0.173 * (i % 2 ? z : x)))
        : rings
    const outline = facadeRings
      .map((r) => {
        const pts: T.Vector2[] = []
        for (let i = 2; i < r.length; i += 2) {
          const u = r[i - 2],
            v = r[i - 1],
            U = r[i],
            V = r[i + 1],
            len = Math.hypot(U - u, V - v)
          if (len < 0.1) continue
          pts.push(new T.Vector2(u, v))
          const n = Math.max(
            1,
            Math.round(len / (church ? 5.8 : style === 0 ? 3.5 : 3.1)),
          )
          function face(
            layer: number,
            base: number,
            top: number,
            color: number,
            repeat: number,
          ) {
            tri(
              layer,
              color,
              [u, base, v, U, base, V, u, top, v],
              [0, 0, n, 0, 0, repeat],
            )
            tri(
              layer,
              color,
              [u, top, v, U, base, V, U, top, V],
              [0, repeat, n, 0, n, repeat],
            )
          }
          face(
            style,
            H + 0.27,
            e,
            c,
            id === 625975506 || id === 537120852
              ? 2
              : church || orth
                ? 1
                : levels,
          )
          face(
            7,
            Math.min(height(u, v), height(U, V), H) - 1,
            H + 0.28,
            0x807d72,
            1,
          )
          face(7, e, e + 0.28, church ? 0x8a4837 : 0xd9d6c9, 1)
        }
        return pts
      })
      .filter((r) => r.length >= 3)
    if (!outline.length) continue
    const indices = T.ShapeUtils.triangulateShape(outline[0], outline.slice(1)),
      points = outline.flat()
    for (const f of indices)
      tri(
        7,
        rc,
        f.flatMap((i) => [points[i].x, e + 0.27, points[i].y]),
        [0, 0, 0, 0, 0, 0],
      )
    ctx.lineWidth = 3.3
    ctx.strokeStyle = 'rgba(33,38,33,.3)'
    ctx.beginPath()
    for (const p of outline[0]) ctx.lineTo(p.x, p.y)
    ctx.closePath()
    ctx.stroke()
    ctx.lineWidth = 1.3
    ctx.stroke()
    // Offset sills, concrete ledges and balcony fronts, batched with the building.
    if (
      near &&
      levels >= 3 &&
      kind === 1 &&
      !church &&
      !aqua &&
      !snow &&
      id !== 527640966 &&
      id !== 565363908 &&
      id !== 625975506
    ) {
      const ring = rings[0]
      let area = 0
      for (let j = 2; j < ring.length; j += 2)
        area += ring[j - 2] * ring[j + 1] - ring[j] * ring[j - 1]
      for (let j = 2; j < ring.length; j += 2) {
        const dx = ring[j] - ring[j - 2],
          dz = ring[j + 1] - ring[j - 1],
          len = Math.hypot(dx, dz)
        if (len < 10) continue
        const normX = (dz / len) * Math.sign(area),
          normZ = (-dx / len) * Math.sign(area),
          rot = -Math.atan2(dz, dx)
        const U = ring[j - 2] + dx / 2,
          V = ring[j - 1] + dz / 2
        put(0, 0xaca396, U, e + 0.1, V, len + 0.22, 0.27, 0.68, rot)
        const stride = len / Math.max(1, Math.round(len / 3.1))
        if (id % 3 === 0 || levels > 5) {
          for (let l = stride * 1.5; l < len - stride * 0.33; l += stride * 3) {
            const X = ring[j - 2] + (dx * l) / len,
              Z = ring[j - 1] + (dz * l) / len
            for (let k = 1; k < levels; k++) {
              const Y = H + 0.39 + k * 3.04
              put(
                0,
                0xddd6c9,
                X + 0.44 * normX,
                Y,
                Z + 0.44 * normZ,
                stride,
                0.17,
                1.06,
                rot,
              )
              put(
                0,
                id % 2 === 0 ? 0xc0b29e : 0x9a8572,
                X + 0.94 * normX,
                Y + 0.49,
                Z + 0.94 * normZ,
                stride,
                0.89,
                0.075,
                rot,
              )
              put(
                0,
                0x4c4947,
                X + 0.94 * normX,
                Y + 0.995,
                Z + 0.94 * normZ,
                stride,
                0.052,
                0.09,
                rot,
              )
            }
          }
        } else put(0, 0xc3b7a4, U, H + 3.44, V, len + 0.45, 0.37, 0.67, rot)
      }
    }
    function part(
      t: number,
      color: number,
      l: number,
      y: number,
      b: number,
      W: number,
      Y: number,
      D: number,
      turn = 0,
      pitch = 0,
    ) {
      put(
        t,
        color,
        x + l * co - b * si,
        H + y,
        z + l * si + b * co,
        W,
        Y,
        D,
        -a + turn,
        pitch,
      )
    }
    function box(
      color: number,
      l: number,
      y: number,
      b: number,
      W: number,
      Y: number,
      D: number,
    ) {
      part(0, color, l, y, b, W, Y, D)
    }
    function gable(width: number, depth: number, y: number, rise: number) {
      for (const s of [-1, 1])
        part(
          0,
          rc,
          0,
          y + rise / 2,
          s * depth * 0.25,
          width + 0.55,
          0.27,
          Math.hypot(depth / 2, rise) + 0.45,
          0,
          s * Math.atan2(rise, depth / 2),
        )
      for (const s of [-1, 1]) {
        const l = s * width * 0.5
        tri(
          7,
          c,
          [-depth * 0.5, 0, depth * 0.5].flatMap((b) => [
            x + l * co - b * si,
            H + y + (b === 0 ? rise : 0),
            z + l * si + b * co,
          ]),
          [0, 0, 0, 0, 0, 0],
        )
      }
    }
    if (church) {
      gable(w * 0.84, d * 0.9, high + 0.22, 6.4)
      const front = si < 0 ? 1 : -1
      const l = front * w * 0.385
      part(6, brick, l, 21, 0, 6.9, 14, 6.9)
      for (let k = 0; k < 8; k++) {
        const ang = (k * Math.PI) / 4
        part(
          0,
          0x383537,
          l + Math.sin(ang) * 3.17,
          23,
          Math.cos(ang) * 3.17,
          1.15,
          5.1,
          0.16,
          ang,
        )
        part(
          1,
          slate,
          l + Math.sin(ang) * 3.3,
          29,
          Math.cos(ang) * 3.3,
          0.83,
          4.2,
          0.83,
        )
      }
      for (const y of [16, 18.3, 26.8, 28.2])
        part(6, 0x92442e, l, y, 0, 7.85, 0.56, 7.85)
      part(1, slate, l, 33.6, 0, 7, 11, 7)
      box(0x262925, l, 39.8, 0, 0.18, 2.7, 0.18)
      box(0x262925, l, 40.2, 0, 1.4, 0.15, 0.15)
      for (const side of [-1, 1]) {
        for (let k = -2; k <= 2; k++)
          box(0x94452f, k * 6.2, 6.2, side * d * 0.476, 0.79, 12.7, 1.3)
        part(6, brick, -front * w * 0.32, 7.1, side * d * 0.408, 3.2, 14.4, 3.2)
        part(
          1,
          slate,
          -front * w * 0.32,
          16.9,
          side * d * 0.408,
          3.55,
          5.8,
          3.55,
        )
      }
    } else if (orth) {
      for (const [l, b, f] of [
        [0, 0, 1.1],
        [w * 0.32, 0, 0.85],
        [-w * 0.33, 0, 0.86],
        [0, d * 0.37, 0.59],
        [0, -d * 0.37, 0.59],
      ]) {
        part(6, white, l, high + f * 1.52, b, f * 4, f * 3.5, f * 4)
        part(6, blue, l, high + f * 1.6, b, f * 4.12, f * 2.7, f * 4.12)
        part(7, slate, l, high + f * 4, b, 4 * f, 3.9 * f, 4 * f)
        part(1, slate, l, high + f * 6, b, f * 3.3, f * 3.6, f * 3.3)
        box(0xf4cf80, l, high + f * 8, b, 0.12, 2, 0.12)
        box(0xf4cf80, l, high + f * 8.3, b, 1, 0.13, 0.13)
      }
      for (const side of [-1, 1])
        for (let n = -2; n <= 2; n++)
          box(white, n * 2.9, 3.6, side * d * 0.33, 0.28, 7.2, 0.33)
    } else if (museum) {
      const side = co > 0 ? 1 : -1
      box(white, side * 7.1, 8.5, 0, 6.4, 5, 6.5)
      box(0xe4ddca, side * 7.1, 11, 0, 7, 0.6, 7)
      part(4, slate, side * 7.1, 12.25, 0, 8.5, 2.35, 8.5)
      for (const q of [-1, 1]) {
        box(white, 0, 7.61, q * d * 0.5, w + 0.5, 0.7, 1.3)
        for (let k = -2; k <= 2; k++)
          part(6, white, k * 2.44, 3.73, q * d * 0.51, 0.51, 7.4, 0.51)
        for (let k = 0; k < 5; k++)
          box(0xc3b5a2, 0, 0.14 * k, q * (d * 0.5 + 2 - k * 0.48), 8, 0.29, 0.8)
      }
    } else if (aqua) {
      for (const [u, v, r] of [
        [-437, -951, 19],
        [-360, -940, 21],
        [-409, -877, 20],
      ]) {
        put(6, 0x536673, u * S, e + 1, v * S, r * 2 * S, 3, r * 2 * S)
        put(7, 0x839fb7, u * S, e + 2, v * S, r * 1.81 * S, 17, r * 1.81 * S)
        put(6, 0xc6deec, u * S, e + 9.3, v * S, r * 0.74 * S, 1, r * 0.74 * S)
      }
      // East slide tower and three steel-supported flumes beside the glazed pool hall.
      const towerX = -318 * S,
        towerZ = -954 * S
      put(6, 0xaab4b6, towerX, H + 10.9, towerZ, 18.55 * S, 22, 18.55 * S)
      put(6, 0x747f89, towerX, H + 22, towerZ, 18.9 * S, 0.45, 18.9 * S)
      for (let j = 0; j < 5; j++)
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4
          put(
            0,
            0x344557,
            towerX + Math.sin(a) * 9.25 * S,
            H + 3.46 * j + 4.25,
            towerZ + Math.cos(a) * 9.25 * S,
            1.45,
            1.84,
            0.12,
            a,
          )
        }
      for (const [color, X, Z, r, yaw, high] of [
        [0x168d80, -302, -959, 10.4, 0.15, 19.5],
        [0xdac27a, -299, -940, 11.3, 0.28, 16],
        [0x26559e, -303, -929, 8, 0.35, 12.4],
      ]) {
        const count = near ? 86 : 44
        const position = (t: number) => {
          const a = t * Math.PI * 4.76 + yaw
          return [
            (X - r * Math.cos(a) - t * t * t * 17) * S,
            H + high - (high - 3.1) * t,
            (Z + r * Math.sin(a) + t * 5) * S,
          ]
        }
        for (let j = 0; j < count; j++) {
          const [x, y, z] = position(j / count),
            [u, h, v] = position((j + 1) / count)
          const length = Math.hypot(u - x, h - y, v - z)
          put(
            6,
            color,
            (x + u) / 2,
            (h + y) / 2,
            (v + z) / 2,
            1.54,
            length + 0.22,
            1.54,
            Math.atan2(u - x, v - z),
            Math.acos((h - y) / length),
          )
          if (j % 7 === 0) {
            put(
              6,
              0x859195,
              x,
              y,
              z,
              1.67,
              0.128,
              1.67,
              Math.atan2(u - x, v - z),
              Math.acos((h - y) / length),
            )
            put(6, 0x808a92, x, (H + y) / 2, z, 0.24, y - H, 0.24)
          }
        }
      }
    } else if (snow) {
      part(
        0,
        0xe4e9ec,
        0,
        32,
        0,
        w,
        0.9,
        d * 0.75,
        Math.PI / 2,
        co > 0 ? -0.086 : 0.086,
      )
      for (const side of [-1, 1])
        for (let k = -9; k <= 9; k++) {
          const y = 32 - 1.6 * k * Math.sign(co)
          box(0x8cabbf, k * 19, y / 2, side * d * 0.34, 1, y, 1)
        }
    } else if (id === 527640966) {
      // Four ribbons of waved balcony slabs and bronze vertical rails.
      const sectors = 18,
        steps = near ? 8 : 4
      part(6, 0x563e31, 0, 1.62, 0, 27.5 * S, 3.38, 27.5 * S)
      for (let j = 0; j < sectors; j++) {
        const angle = (j * Math.PI * 2) / sectors,
          sn = Math.sin(angle),
          cs = Math.cos(angle)
        part(
          0,
          0x334049,
          13.82 * S * sn,
          1.64,
          13.82 * S * cs,
          4.92 * S,
          2.95,
          0.16,
          angle,
        )
        part(
          0,
          0x382a1e,
          13.94 * S * sn,
          1.64,
          13.94 * S * cs,
          0.081,
          2.95,
          0.18,
          angle,
        )
        for (let level = 0; level < 5; level++) {
          const Y = 3.31 + level * 3.12
          if (level === 4) {
            part(
              0,
              0xf2d6af,
              14.2 * S * sn,
              Y + 1.23,
              14.2 * S * cs,
              4.97 * S,
              2.39,
              0.4,
              angle,
            )
            part(
              6,
              0x495767,
              14.48 * S * sn,
              Y + 1.29,
              14.48 * S * cs,
              1.97 * S,
              0.15,
              1.97 * S,
              angle,
              Math.PI / 2,
            )
          }
          for (let i = 0; i < steps; i++) {
            const V = (i: number, r: number, y: number) => {
              const a = ((j + i / steps) * Math.PI * 2) / sectors
              return [x + r * S * Math.sin(a), H + y, z + r * S * Math.cos(a)]
            }
            const radius = (i: number) =>
              14.27 + Math.sin((Math.PI * i) / steps) * 1.9
            const strip = (
              r: number,
              R: number,
              r2: number,
              R2: number,
              y: number,
              t: number,
              color: number,
            ) => {
              const p = V(i, r, y),
                q = V(i + 1, R, y),
                a = V(i, r2, t),
                b = V(i + 1, R2, t)
              tri(7, color, [...p, ...q, ...a], [0, 0, 0, 0, 0, 0])
              tri(7, color, [...q, ...a, ...b], [0, 0, 0, 0, 0, 0])
            }
            const r = radius(i),
              R = radius(i + 1)
            strip(12, 12, r, R, Y, Y, 0xc0ad93)
            strip(12, 12, r, R, Y - 0.24, Y - 0.24, 0xc7ab85)
            strip(r, R, r, R, Y - 0.24, Y + 0.02, 0xffe6c6)
            if (level < 4) {
              strip(r, R, r, R, Y + 0.03, Y + 0.87, 0x957556)
              strip(r, R, r, R, Y + 0.86, Y + 0.94, 0x392d28)
              if (near) {
                const [u, h, v] = V(i, r + 0.026, Y + 0.47)
                put(0, 0x4c3b2b, u, h, v, 0.05, 0.91, 0.05)
              }
            }
          }
        }
      }
    } else if (id === 537120852) {
      gable(w, d, high + 0.21, 3.65)
      for (const side of [-1, 1]) {
        for (let i = -2; i <= 2; i++) {
          box(
            0x584840,
            i * w * 0.228,
            3.54,
            side * (d / 2 + 0.24),
            0.17,
            6.93,
            0.19,
          )
          box(0x645344, side * w * 0.506, 3.51, i * d * 0.23, 0.17, 6.88, 0.18)
        }
        box(0x695b4a, side * w * 0.54, 3.43, 0, 2, 0.19, d + 0.55)
        for (let i = 0; i < 4; i++)
          box(
            0x775e47,
            side * w * 0.58,
            3.65 + i * 0.23,
            0,
            0.068,
            0.071,
            d + 0.58,
          )
      }
    } else if (
      (id === 537120852 || kind === 0 || shape === 'gabled') &&
      rings[0].length <= 20 &&
      w < 35
    ) {
      gable(w * 0.97, d * 0.95, high + 0.2, Math.min(d * 0.34, 4))
      if (near) box(0x9b684d, w * 0.29, high + 2, 0, 0.62, 3.2, 0.72)
    }
    if (
      near &&
      id !== 537120852 &&
      id !== 2179672716 &&
      kind !== 2 &&
      !church &&
      !orth &&
      !museum &&
      w < 50 &&
      d < 26 &&
      w > 6 &&
      rings[0].length <= 14
    ) {
      const n = nearest(x, z),
        side = (n.z - z) * co - (n.x - x) * si > 0 ? 1 : -1
      box(0x413b32, 0, 1.28, side * d * 0.5, 1.6, 2.49, 0.28)
      box(0xe7d9c0, 0, 2.59, side * (d / 2 + 0.63), 3.1, 0.18, 1.55)
      if (kind === 0)
        for (const l of [-1, 1])
          box(white, l * 1.27, 1.26, side * (d / 2 + 1.09), 0.16, 2.49, 0.16)
    }
  }
  buckets.forEach(({ p, uv, c }, i) => {
    if (!p.length) return
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    const obj = new T.Mesh(g, i === 7 ? roofMat : facade[i])
    obj.castShadow = near
    obj.receiveShadow = true
    group.add(obj)
  })
  return bases
}

import { fieldSite, fieldFacade } from './field8'
import { cityBatch, frontageOf, landmark } from './gis7'
import * as T from 'three'
import { height, nearest, type House } from './map'
import { S } from './mapConfig'
import { canvas, texture } from './surface'
import {
  buildingProfile,
  bayUV,
  detailedFacade,
  detailedRoof,
  hash,
  observed,
} from './facadeV3'
import { roofField } from './roofV3'
import schoolBayURL from './assets/facades/atgimimo-window.webp?inline'
const schoolBayMap = new T.TextureLoader().load(schoolBayURL)
schoolBayMap.colorSpace = T.SRGBColorSpace
schoolBayMap.anisotropy = 4
const schoolBayMaterial = new T.MeshLambertMaterial({
  map: schoolBayMap,
  side: T.DoubleSide,
})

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
const jitter = (x: number, z: number) => Math.round(x * 171 + z * 79)
const palette = [0xffe6c6, 0xf2e5d7, 0xf0f0e9, 0xc0cfd2, 0xd5c0ae, 0xe3c7b5]
export function architecture(
  group: T.Group,
  rows: House[],
  put: Place,
  near: boolean,
  ctx: CanvasRenderingContext2D,
) {
  const buckets = Array.from({ length: 11 }, () => ({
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
  const plaques: {
    name: string
    x: number
    y: number
    z: number
    angle: number
  }[] = []

  const batch = cityBatch(group)
  for (const row of rows) {
    const [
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
      meta,
    ] = row
    const co = Math.cos(a),
      si = Math.sin(a)
    bases.push([x, z, co, si, w / 2, d / 2])
    const H = id === 7505495 ? height(-1084 * S, -505 * S) : height(x, z),
      church = id === 336992740,
      museum = id === 537120850,
      orth = id === 76210482,
      aqua = id === 336277172,
      snow = id === 337028316
    if (!near || landmark(row)) {
      batch.add(row, H)
      if (near && museum) {
        // GLB models the lake elevation. Street-side joinery is an interpretation.
        function trim(
          l: number,
          y: number,
          o: number,
          width: number,
          h: number,
          depth: number,
          color: number,
        ) {
          put(
            0,
            color,
            x + S * (co * l + si * o),
            H + y,
            z + S * (si * l - co * o),
            width * S,
            h,
            depth * S,
            -a,
          )
        }
        for (const y of [2.16, 6.84, 7.19])
          trim(-0.46, y, 5.44, 22.94, 0.17, 0.27, 0xfffcf1)
        for (let i = -4; i <= 4; i++) {
          const l = i * 2.52 - 0.46
          for (const [y, h] of [
            [1.12, 1.12],
            [4.51, 2.64],
          ]) {
            trim(l, y, 5.43, 1.52, h + 0.19, 0.19, 0xfdf9ee)
            trim(l, y, 5.54, 1.27, h, 0.06, 0x33474e)
            trim(l, y, 5.59, 0.07, h, 0.06, 0xf1eddf)
            trim(l, y + h * 0.17, 5.59, 1.32, 0.08, 0.06, 0xf1eddf)
            trim(l, y - h * 0.5 - 0.08, 5.58, 1.72, 0.13, 0.31, 0xfffdf4)
          }
          if (i !== 4) trim(l + 1.26, 4.54, 5.46, 0.21, 4.68, 0.22, 0xfffbec)
        }
      }
      ctx.beginPath()
      const ring = rings[0]
      for (let j = 0; j < ring.length; j += 2) ctx.lineTo(ring[j], ring[j + 1])
      ctx.closePath()
      ctx.lineWidth = 3.3
      ctx.strokeStyle = '#403e383b'
      ctx.stroke()
      continue
    }
    const legacy = [
      337028316, 527640966, 537120852, 565363908, 625975506, 565364008,
      2179672716,
    ].includes(id)
    const profile = buildingProfile(row),
      known = observed[id]
    const shape3 = profile.shape ?? shape ?? 'flat'
    let peak = profile.peak ?? meta?.[1] ?? levels * 3.04 + 0.48
    let eaves = profile.eave ?? meta?.[0] ?? levels * 3.04 + 0.48
    if (shape3 !== 'flat' && peak - eaves < 0.25) {
      eaves = Math.max(2.2, peak - Math.min(d * 0.24, 3.8, peak * 0.38))
    }
    if (shape3 === 'flat') eaves = peak
    const floors = Math.max(1, profile.floors ?? levels)
    const high = !legacy
      ? eaves
      : id === 625975506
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
    const c = !legacy
      ? profile.color
      : id === 527640966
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
    const rc = !legacy
      ? profile.roof
      : id === 537120852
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
    const field = roofField(
      facadeRings,
      x,
      z,
      a,
      shape3,
      Math.max(0, peak - eaves),
    )
    // Choose a front edge facing the nearest actual street. This placement is
    // inferred, but the address itself is sourced from OSM.
    let frontage = -1,
      frontScore = Infinity
    if (!legacy && near && kind !== 2 && !known && facadeRings[0]) {
      const r = facadeRings[0]
      let area = 0
      for (let j = 2; j < r.length; j += 2)
        area += r[j - 2] * r[j + 1] - r[j] * r[j - 1]
      for (let j = 2; j < r.length; j += 2) {
        const dx = r[j] - r[j - 2],
          dz = r[j + 1] - r[j - 1],
          len = Math.hypot(dx, dz)
        if (len < 2.8) continue
        const u = (r[j] + r[j - 2]) / 2,
          v = (r[j + 1] + r[j - 1]) / 2,
          side = area > 0 ? 1 : -1,
          nx = (side * dz) / len,
          nz = (-side * dx) / len
        const road = nearest(u + nx * 1.5, v + nz * 1.5)
        const dot = (road.x - u) * nx + (road.z - v) * nz
        const score = road.dist + (dot < 0 ? 65 : 0) - Math.min(len, 20) * 0.4
        if (score < frontScore) {
          frontScore = score
          frontage = j
        }
      }
    }
    const chosen = frontageOf(row)
    if (
      chosen &&
      !known &&
      !legacy &&
      kind !== 2 &&
      facadeRings[0] === rings[0]
    )
      frontage = chosen
    const outline = facadeRings
      .map((r, ringIndex) => {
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
          if (legacy) {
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
          } else {
            // Use one UV cell per real-height floor/bay. Far tiles retain the same
            // silhouette and texture detail while limiting wall subdivisions.
            const count = Math.max(
              1,
              Math.min(near ? 42 : 28, Math.round(len / (profile.bay ?? 3.2))),
            )
            const floorCount = Math.max(1, Math.min(26, floors))
            const seed = hash(id + jitter(u, v))
            for (let f = 0; f < floorCount; f++)
              for (let k = 0; k < count; k++) {
                const r = hash(seed + f * 97 + k * 1481),
                  variant =
                    f === 0 &&
                    k === Math.floor(count / 2) &&
                    ((ringIndex === 0 && i === frontage) ||
                      ((known || !near) && r % 3 === 0))
                      ? 2
                      : len < 2.1 ||
                          [244061888, 200030124].includes(id) ||
                          (profile.style === 6 && r % 5 !== 0)
                        ? 3
                        : r % 3 === 0
                          ? 1
                          : 0
                const U0 = u + ((U - u) * k) / count,
                  V0 = v + ((V - v) * k) / count,
                  U1 = u + ((U - u) * (k + 1)) / count,
                  V1 = v + ((V - v) * (k + 1)) / count
                const y = H + 0.27 + ((high - 0.27) * f) / floorCount,
                  Y = H + 0.27 + ((high - 0.27) * (f + 1)) / floorCount
                const drawBay = (
                  low: number,
                  top: number,
                  v: number,
                  school = false,
                ) => {
                  if (top - low < 0.02) return
                  const [l, b, rgt, t] = school
                    ? [0, 0, 1, 1]
                    : bayUV(profile.style, v)
                  const layer = school ? 10 : 8
                  tri(
                    layer,
                    c,
                    [U0, low, V0, U1, low, V1, U0, top, V0],
                    [l, b, rgt, b, l, t],
                  )
                  tri(
                    layer,
                    c,
                    [U0, top, V0, U1, low, V1, U1, top, V1],
                    [l, t, rgt, b, rgt, t],
                  )
                }
                // A church nave is not an office floor: preserve substantial
                // masonry above and below windows instead of 10m-tall glazing.
                if (
                  [336992740, 353538734].includes(id) &&
                  high > 7 &&
                  floors === 1
                ) {
                  const base = H + Math.min(2.0, high * 0.2)
                  const top = H + Math.min(7.7, high * 0.7)
                  drawBay(y, base, 3)
                  drawBay(base, top, variant === 2 ? 0 : variant)
                  drawBay(top, Y, 3)
                } else
                  drawBay(
                    y,
                    Y,
                    variant,
                    id === 200029866 && variant !== 2 && len > 2.1,
                  )
              }
            if (near && kind !== 2 && !known && ringIndex === 0) {
              const dX = U - u,
                dZ = V - v,
                angle = Math.atan2(dZ, dX),
                mx = (u + U) / 2,
                mz = (v + V) / 2
              let area = 0
              for (let j = 2; j < r.length; j += 2)
                area += r[j - 2] * r[j + 1] - r[j] * r[j - 1]
              const side = area > 0 ? 1 : -1,
                nx = (side * dZ) / len,
                nz = (-side * dX) / len
              // A sill/coping band gives depth to residential facade, with a
              // different front entrance width, canopy and trim by building ID.
              if (
                len > 2.8 &&
                profile.style !== 6 &&
                profile.style !== 5 &&
                high > 2.3
              ) {
                put(
                  0,
                  0xafa99a,
                  mx + nx * 0.035,
                  H + 0.38,
                  mz + nz * 0.035,
                  len,
                  0.17,
                  0.13,
                  -angle,
                )
                if (i === frontage) {
                  const seed = hash(id),
                    doorW = Math.min(
                      1.43,
                      Math.max(0.84, (len / count) * 0.49),
                    ),
                    entryX = u + (dX * (Math.floor(count / 2) + 0.5)) / count,
                    entryZ = v + (dZ * (Math.floor(count / 2) + 0.5)) / count
                  const hw = Math.min(high * 0.75, 2.4)
                  put(
                    0,
                    0x72695e,
                    entryX + nx * 0.055,
                    H + hw / 2 + 0.24,
                    entryZ + nz * 0.055,
                    doorW,
                    0.0 + hw,
                    0.09,
                    -angle,
                  )
                  put(
                    0,
                    0x374b51,
                    entryX + nx * 0.109,
                    H + hw * 0.71,
                    entryZ + nz * 0.109,
                    doorW * 0.78,
                    hw * 0.34,
                    0.02,
                    -angle,
                  )
                  put(
                    0,
                    0xb9b5a5,
                    entryX + nx * 0.3,
                    H + 0.16,
                    entryZ + nz * 0.3,
                    doorW + 0.45,
                    0.31,
                    0.64,
                    -angle,
                  )
                  if (seed % 3 !== 0)
                    put(
                      0,
                      profile.roof,
                      entryX + nx * 0.36,
                      H + hw + 0.28,
                      entryZ + nz * 0.36,
                      doorW + 0.72,
                      0.13,
                      0.86,
                      -angle,
                    )
                  const number = row[15]?.['addr:housenumber']
                  if (number && plaques.length < 125) {
                    const e = entryX + (dX / len) * (doorW * 0.5 + 0.35),
                      f = entryZ + (dZ / len) * (doorW * 0.5 + 0.35)
                    plaques.push({
                      name: number,
                      x: e + nx * 0.095,
                      y: H + 1.95,
                      z: f + nz * 0.095,
                      angle: Math.atan2(nx, nz),
                    })
                  }
                }
              }
              if (len > 3.2 && high > 3.1)
                put(
                  0,
                  0x8e8f86,
                  u + dX * 0.06 + nx * 0.08,
                  H + high * 0.5,
                  v + dZ * 0.06 + nz * 0.08,
                  0.075,
                  high,
                  0.075,
                )
            }
            // Close gable/skillion end walls precisely under the polygonal roof.
            const A: [number, number] = [u, v],
              B: [number, number] = [U, V],
              cuts = field.breaks(A, B)
            const segments = cuts.slice(1).map((Q, i) => [cuts[i], Q])
            for (const [P, Q] of segments) {
              const h0 = field.level(P),
                h1 = field.level(Q)
              if (h0 + h1 < 0.001) continue
              const [l, b, r, t] = bayUV(profile.style, 3)
              tri(
                8,
                c,
                [P[0], e, P[1], Q[0], e, Q[1], P[0], e + h0, P[1]],
                [l, b, r, b, l, t],
              )
              tri(
                8,
                c,
                [P[0], e + h0, P[1], Q[0], e, Q[1], Q[0], e + h1, Q[1]],
                [l, t, r, b, r, t],
              )
            }
          }
          face(
            7,
            Math.min(height(u, v), height(U, V), H) - 1,
            H + 0.28,
            0x807d72,
            1,
          )
          if (legacy || shape3 === 'flat')
            face(7, e, e + 0.14, church ? 0x8a4837 : legacy ? 0xd9d6c9 : rc, 1)
        }
        return pts
      })
      .filter((r) => r.length >= 3)
    if (!outline.length) continue
    const indices = T.ShapeUtils.triangulateShape(outline[0], outline.slice(1)),
      points = outline.flat()
    if (legacy)
      for (const f of indices)
        tri(
          7,
          rc,
          f.flatMap((i) => [points[i].x, e + 0.27, points[i].y]),
          [0, 0, 0, 0, 0, 0],
        )
    if (!legacy) {
      for (const f of field.faces(points, indices)) {
        tri(
          9,
          rc,
          f.flatMap((p) => [p[0], e + 0.16 + field.level(p), p[1]]),
          f.flatMap((p) => [
            (p[0] * co + p[1] * si) * 0.26,
            (-p[0] * si + p[1] * co) * 0.26,
          ]),
        )
      }
    }
    if (id === 565363918) {
      const at = (l: number, b: number) => {
        const X = x + l * co - b * si,
          Z = z + l * si + b * co
        return [X, e + 0.21 + field.level([X, Z]), Z]
      }
      // Groups of glazed roof lights follow the barrel curvature, with narrow
      // white mullions. Location along the roof is interpreted from photographs.
      for (const mid of [-w * 0.3, -w * 0.01, w * 0.28])
        for (const side of [-1, 1]) {
          for (let j = 0; j < 4; j++)
            for (let k = 0; k < 4; k++) {
              const a0 = mid - 4.1 + j * 2.08,
                a1 = a0 + 1.97,
                b0 = side * d * (0.12 + k * 0.062),
                b1 = side * d * (0.12 + (k + 0.91) * 0.062)
              const A = at(a0, b0),
                B = at(a1, b0),
                C = at(a0, b1),
                D = at(a1, b1)
              tri(7, 0xa0bac7, [...A, ...B, ...C], [0, 0, 1, 0, 0, 1])
              tri(7, 0x829eaf, [...C, ...B, ...D], [0, 1, 1, 0, 1, 1])
            }
        }
    }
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
      floors >= 3 &&
      kind === 1 &&
      (legacy ||
        meta?.[6] === 'apartments' ||
        profile.feature === 'balconies') &&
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
        if (id % 3 === 0 || floors > 5 || profile.feature === 'balconies') {
          for (
            let l = id === 723355796 ? stride * 0.5 : stride * 1.5;
            l < len - stride * 0.33;
            l += stride * (id === 723355796 ? 1 : 3)
          ) {
            const X = ring[j - 2] + (dx * l) / len,
              Z = ring[j - 1] + (dz * l) / len
            for (let k = 1; k < floors; k++) {
              const Y = H + 0.39 + (k * (high - 0.48)) / floors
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
                id === 723355796
                  ? 0xa2bec6
                  : id % 2 === 0
                    ? 0xc0b29e
                    : 0x9a8572,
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
    if (near && fieldSite(id)) fieldFacade(group, id, put, H, high)
    if (known && near && !fieldSite(id)) {
      // Find the prominent mapped edge facing a road. Keep individual columns,
      // pilasters and ledges attached to the real building, not a rotated box.
      const ring = rings[0]
      let best: number[] | undefined,
        rank = -Infinity
      let area = 0
      for (let j = 2; j < ring.length; j += 2)
        area += ring[j - 2] * ring[j + 1] - ring[j] * ring[j - 1]
      for (let j = 2; j < ring.length; j += 2) {
        const A = ring[j - 2],
          B = ring[j - 1],
          U = ring[j],
          V = ring[j + 1],
          dx = U - A,
          dz = V - B,
          len = Math.hypot(dx, dz)
        if (len < 5) continue
        const nx = (dz / len) * Math.sign(area),
          nz = (-dx / len) * Math.sign(area),
          X = (A + U) / 2,
          Z = (B + V) / 2
        const road = nearest(X, Z),
          score =
            (id === 76210470 &&
            X < -315 * S &&
            Z < -790 * S &&
            Z > -855 * S &&
            len > 25
              ? 150
              : 0) +
            Math.min(28, len) -
            road.dist * 0.27 +
            ((nx * (road.x - X) + nz * (road.z - Z)) / (1 + road.dist)) * 12
        if (score > rank) {
          rank = score
          best = [A, B, U, V, nx, nz, len]
        }
      }
      if (best) {
        const [A, B, U, V, nx, nz, len] = best,
          dx = (U - A) / len,
          dz = (V - B) / len,
          rot = -Math.atan2(dz, dx),
          X = (A + U) / 2,
          Z = (B + V) / 2
        const local = (
          type: number,
          col: number,
          l: number,
          yy: number,
          o: number,
          W: number,
          Y: number,
          D: number,
        ) =>
          put(
            type,
            col,
            X + dx * l + nx * o,
            H + yy,
            Z + dz * l + nz * o,
            W,
            Y,
            D,
            rot,
          )
        const L = Math.min(len - 1, known.feature === 'columns' ? 22 : len - 1)
        if (
          id !== 200029970 &&
          (known.feature === 'columns' || known.feature === 'pediment')
        ) {
          const colHeight = Math.min(
              high * 0.76,
              known.feature === 'columns' ? 9.5 : 5.7,
            ),
            dep = known.feature === 'columns' ? 1.8 : 0.72
          for (let k = 0; k < 6; k++) {
            const l = -L * 0.43 + k * L * 0.172
            local(
              6,
              0xe9e5d4,
              l,
              colHeight * 0.5 + 0.15,
              dep,
              0.46,
              colHeight,
              0.46,
            )
            local(0, 0xeae3d2, l, colHeight + 0.07, dep, 0.75, 0.32, 0.75)
            local(0, 0xd4c9b2, l, 0.18, dep, 0.75, 0.36, 0.75)
          }
          local(0, 0xd8d1bd, 0, colHeight + 0.21, dep, L, 0.45, dep * 1.35)
          local(0, 0xbcb2a0, 0, 0.12, dep * 0.7, L + 0.45, 0.24, dep * 1.8)
          if (known.feature === 'pediment') {
            tri(
              7,
              c,
              [
                X - dx * L * 0.5 + nx * dep,
                H + colHeight + 0.42,
                Z - dz * L * 0.5 + nz * dep,
                X + dx * L * 0.5 + nx * dep,
                H + colHeight + 0.42,
                Z + dz * L * 0.5 + nz * dep,
                X + nx * dep,
                H + colHeight + 1.9,
                Z + nz * dep,
              ],
              [0, 0, 1, 0, 0.5, 1],
            )
          }
        }
        if (known.feature === 'timber') {
          const n = Math.max(2, Math.round(len / (known.bay ?? 2.6)))
          for (let k = 0; k <= n; k++)
            local(
              0,
              0xe5ddd0,
              -len / 2 + (k * len) / n,
              high * 0.5,
              0.035,
              0.075,
              high,
              0.095,
            )
          local(0, 0xe2d6c4, 0, high * 0.49, 0.04, len, 0.17, 0.12)
          local(0, 0x645b51, 0, high + 0.05, 0.06, len, 0.19, 0.3)
        }
        if (
          known.feature === 'timber' &&
          [493359352, 337359986, 646066540].includes(id)
        ) {
          // Photo-specific front motifs: triple small gables on Art Hotel;
          // one projecting timber bay and balcony on Arnika/Dalija.
          const nG = id === 493359352 ? 3 : 1
          const spacing = len / (nG + 0.4),
            W = Math.min(5.6, spacing * 0.85)
          const ridge = Math.max(0.85, Math.min(peak - high, 2.9))
          const at = (l: number, o: number, y: number) => [
            X + dx * l + nx * o,
            H + y,
            Z + dz * l + nz * o,
          ]
          const quad = (
            layer: number,
            col: number,
            p: number[],
            q: number[],
            r: number[],
            u: number[],
          ) => {
            tri(layer, col, [...p, ...q, ...r], [0, 0, 1, 0, 0, 1])
            tri(layer, col, [...r, ...q, ...u], [0, 1, 1, 0, 1, 1])
          }
          for (let k = 0; k < nG; k++) {
            const l = (k - (nG - 1) / 2) * spacing
            const left = at(l - W / 2, 0.27, high - 0.06),
              right = at(l + W / 2, 0.27, high - 0.06),
              tip = at(l, 0.27, high + ridge)
            tri(7, c, [...left, ...right, ...tip], [0, 0, 1, 0, 0.5, 1])
            quad(
              9,
              rc,
              left,
              tip,
              at(l - W / 2, -3.0, high + 0.05),
              at(l, -3.0, high + ridge),
            )
            quad(
              9,
              rc,
              tip,
              right,
              at(l, -3.0, high + ridge),
              at(l + W / 2, -3.0, high + 0.05),
            )
            // White border follows the cross gable pitch, including scalloped trim.
            for (const sign of [-1, 1]) {
              const edge = at(l + (sign * W) / 2, 0.34, high - 0.04),
                inner = at(l + sign * (W / 2 - 0.16), 0.35, high + 0.18)
              quad(
                7,
                0xf0e9d8,
                edge,
                tip,
                inner,
                at(l, 0.35, high + ridge - 0.22),
              )
            }
            local(0, 0xe8e3d8, l, high + 0.55, 0.32, 1.22, 1.06, 0.07)
            local(0, 0x354752, l, high + 0.55, 0.37, 0.99, 0.86, 0.06)
            local(0, 0xf0e9d8, l, high + 0.55, 0.41, 0.07, 0.87, 0.035)
            if (id !== 337359986) {
              const by = high / floors
              local(0, 0xdacdb9, l, by, 0.75, W, 0.18, 1.48)
              local(0, 0xe5ddcc, l, by + 0.93, 1.47, W, 0.08, 0.08)
              for (let j = 0; j <= 12; j++)
                local(
                  0,
                  0xece4d0,
                  l - W / 2 + (j * W) / 12,
                  by + 0.49,
                  1.47,
                  0.055,
                  0.92,
                  0.07,
                )
              for (const sign of [-1, 1])
                local(
                  0,
                  0xe6dcc8,
                  l + sign * (W / 2 - 0.1),
                  by / 2,
                  1.37,
                  0.13,
                  by,
                  0.13,
                )
            }
          }
        }
        if (known.feature === 'veranda') {
          const W = Math.min(8.7, len * 0.58),
            dep = 1.35,
            Ht = Math.min(3.2, high - 0.35)
          local(0, 0x40525e, 0, 0.24, dep * 0.45, W + 0.3, 0.36, dep * 1.35)
          for (let st = 0; st < 3; st++)
            local(
              0,
              0x4c555c,
              0,
              0.055 + st * 0.095,
              dep + 0.21 * (2 - st),
              2.0,
              0.13,
              0.3,
            )
          local(
            0,
            0x656d6e,
            0,
            Ht + 0.24,
            dep * 0.44,
            W + 0.45,
            0.15,
            dep * 1.6,
          )
          local(0, 0xa9bdc2, 0, Ht - 0.11, dep, W, 0.22, 0.11)
          for (let k = 0; k < 4; k++) {
            const l = -W * 0.49 + k * W * 0.326
            local(0, 0x96aab5, l, Ht * 0.5 + 0.2, dep, 0.16, Ht, 0.16)
            if (k !== 1 && k !== 2)
              local(
                0,
                0xa2b4bc,
                l + (k === 0 ? 1 : -1) * W * 0.155,
                0.92,
                dep,
                W * 0.31,
                0.065,
                0.09,
              )
          }
          // Repeated original geometric openwork captures the carved valance.
          for (let k = 0; k < Math.floor(W / 0.27); k++) {
            const l = -W / 2 + (k + 0.5) * 0.27
            local(6, 0xc0c9cd, l, Ht - 0.29, dep, 0.115, 0.22, 0.095)
            local(6, 0xc0c9cd, l, Ht - 0.02, dep, 0.12, 0.12, 0.1)
          }
          local(0, 0xe3e1d3, -W * 0.38, 1.93, 0.11, 1.25, 1.78, 0.09)
          local(0, 0x3f5157, -W * 0.38, 1.93, 0.17, 1.05, 1.57, 0.035)
          local(0, 0xe2e1d7, -W * 0.38, 1.93, 0.2, 0.045, 1.55, 0.025)
          local(0, 0xe3e1d3, W * 0.38, 1.93, 0.11, 1.25, 1.78, 0.09)
          local(0, 0x3f5157, W * 0.38, 1.93, 0.17, 1.05, 1.57, 0.035)
          local(0, 0xe2e1d7, W * 0.38, 1.93, 0.2, 0.045, 1.55, 0.025)
        }
        if (
          [
            781894982, 200030398, 200029866, 247443888, 312173776, 353538722,
          ].includes(id)
        ) {
          // School entrances: photo-reviewed canopy, glazing, and entrance frame.
          const W = Math.min(len * 0.48, 9.2)
          const portalH = Math.min(3.35, high * 0.48)
          const entranceColor =
            id === 200029866
              ? 0xd4b474
              : id === 200030398
                ? 0xd9d7cd
                : id === 312173776
                  ? 0xb9775c
                  : 0xdbd6c6
          local(0, entranceColor, 0, portalH + 0.18, 0.65, W + 0.6, 0.4, 1.35)
          local(0, 0x40525d, 0, portalH * 0.5, 0.1, W * 0.85, portalH, 0.14)
          for (let k = 0; k <= 5; k++)
            local(
              0,
              0xe3e4db,
              -W * 0.425 + k * W * 0.17,
              portalH * 0.5,
              0.2,
              0.1,
              portalH,
              0.12,
            )
          local(0, 0xb6b8af, 0, 0.13, 0.62, W + 0.5, 0.25, 1.4)
          if (id === 200030398) {
            local(0, 0xd7d5cd, -len * 0.24, 1.85, 0.08, len * 0.43, 3.55, 0.18)
            local(0, 0x394d58, -len * 0.24, 1.68, 0.22, len * 0.36, 2.18, 0.1)
          }
        }
        if (known.feature === 'curtain') {
          for (let k = 1; k < floors; k++)
            local(0, 0x565c60, 0, (k * high) / floors, 0.045, len, 0.12, 0.13)
          const n = Math.max(2, Math.round(len / 2.5))
          for (let k = 1; k < n; k++)
            local(
              0,
              0x4e5659,
              -len / 2 + (k * len) / n,
              high * 0.5,
              0.06,
              0.085,
              high,
              0.12,
            )
        }
      }
    }
    if (id === 257551266 && near) {
      // Confirmed refurbishment of Ateities g. 9 includes rooftop solar
      // generation; precise panel layout is interpreted, not a survey.
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 6; k++) {
          part(
            0,
            0x293d53,
            (k - 2.5) * 1.62,
            high + 0.48,
            (j - 1.5) * 1.68,
            1.45,
            0.09,
            1.34,
            0,
            0.18,
          )
        }
    }
    if (id === 200029970) {
      // The cadastral central bow identifies the circular portico visible in
      // the historical sanatorium photograph (front to the south).
      const px = 277 * S,
        pz = -195 * S,
        R = 8.5 * S,
        ht = Math.min(10.7, high * 0.82)
      for (let j = 0; j < 9; j++) {
        const a = -1.42 + (j * 2.84) / 8,
          U = px + R * Math.sin(a),
          V = pz + R * Math.cos(a)
        put(6, 0xe6d6ad, U, H + ht * 0.5 + 0.25, V, 0.62, ht, 0.62)
        put(6, 0xe6ddc9, U, H + ht + 0.31, V, 0.9, 0.42, 0.9)
        put(6, 0xc0ad8e, U, H + 0.24, V, 0.88, 0.42, 0.88)
        if (j < 8) {
          const b = a + 2.84 / 8,
            X = px + R * Math.sin(b),
            Z = pz + R * Math.cos(b)
          put(
            0,
            0xe1cfa8,
            (U + X) / 2,
            H + ht + 0.68,
            (V + Z) / 2,
            0.98,
            0.46,
            Math.hypot(X - U, Z - V) + 0.09,
            Math.atan2(X - U, Z - V),
          )
        }
      }
      put(6, 0x4c5352, px, H + ht + 1.05, pz, R * 2.12, 0.35, R * 2.12)
    }
    if (id === 216192282) {
      // Distinct Ratnyčia parish church (not a clone of the central church):
      // two small tower volumes on the square west end, metal-clad octagonal spires.
      const l = -w * 0.385,
        bw = Math.min(5.1, d * 0.39)
      for (const side of [-1, 1]) {
        const b = side * (d * 0.5 - bw * 0.5)
        part(0, 0xbca87c, l, 12.6, b, bw, 11.8, bw)
        for (const shift of [-1, 1]) {
          part(
            0,
            0xa87554,
            l - bw * 0.47,
            12.6,
            b + shift * bw * 0.46,
            0.2,
            11.8,
            0.22,
          )
          part(
            0,
            0xa87554,
            l + bw * 0.47,
            12.6,
            b + shift * bw * 0.46,
            0.2,
            11.8,
            0.22,
          )
        }
        part(0, 0xa47c59, l, 18.42, b, bw + 0.28, 0.24, bw + 0.28)
        part(4, 0x657785, l, 22.94, b, bw * 1.03, 9.3, bw * 1.03, Math.PI / 4)
        part(0, 0x3d4748, l, 27.75, b, 0.1, 1.05, 0.1)
        part(0, 0x3d4748, l, 27.94, b, 0.7, 0.08, 0.08)
        for (const q of [-1, 1]) {
          part(
            0,
            0x454e50,
            l + q * (bw * 0.5 + 0.035),
            14.9,
            b,
            1.0,
            3.8,
            0.09,
            Math.PI / 2,
          )
          part(0, 0x454e50, l, 14.9, b + q * (bw * 0.5 + 0.035), 1.0, 3.8, 0.09)
        }
      }
      for (const side of [-1, 1]) {
        for (let l = -w * 0.38; l < w * 0.47; l += 5.2)
          part(0, 0xa47c59, l, 5.55, side * (d * 0.48), 0.24, 11.1, 0.38)
        part(0, 0xa47c59, 0, 10.85, side * d * 0.49, w * 0.88, 0.21, 0.23)
      }
      part(0, 0x765741, -w * 0.49, 1.75, 0, 0.12, 3.5, 2.1)
    } else if (id === 357629488) {
      // The distinctive timber ridge bell turret and entry canopy visible in the
      // retrieved chapel reference. Exact cross/roof dimensions are estimates.
      box(
        0x5c483b,
        0,
        peak + 0.65,
        0,
        Math.min(2.2, w * 0.25),
        1.8,
        Math.min(2.1, d * 0.4),
      )
      part(4, 0x747d81, 0, peak + 1.85, 0, 2.45, 1.5, 2.45)
      box(0x454947, 0, peak + 2.9, 0, 0.09, 1, 0.09)
      box(0x454947, 0, peak + 3.03, 0, 0.63, 0.1, 0.1)
      const n = nearest(x, z)
      const s = (n.x - x) * co + (n.z - z) * si > 0 ? 1 : -1
      const l = (s * w) / 2
      box(0x5c4030, l, 1.28, 0, 0.12, 2.56, 1.65)
      for (const b of [-1.12, 1.12])
        box(0xf0eee7, l + s * 1.12, 1.42, b, 0.2, 2.84, 0.2)
      box(0x788087, l + s * 0.64, 2.94, 0, 1.75, 0.2, 2.8)
    } else if (id === 460676644) {
      // Leipalingis bell tower, independent mapped footprint beside the church.
      part(4, 0x6a747a, 0, peak - 0.15, 0, d * 0.92, 1.15, d * 0.92)
      box(0x484e50, 0, peak + 1.05, 0, 0.1, 1.55, 0.1)
      box(0x484e50, 0, peak + 1.3, 0, 0.72, 0.1, 0.1)
    } else if (id === 311772580) {
      // Liškiava: large plated dome, lantern and paired smaller front towers.
      // Height and roof curvature interpreted from exterior photographs.
      const dia = Math.min(d * 0.76, 11.8)
      part(6, 0xd7cfb6, 0, high + 1.55, 0, dia, 3.1, dia)
      part(7, 0x737e88, 0, high + 3.45, 0, dia * 1.06, dia * 0.79, dia * 1.06)
      part(
        6,
        0xd0c8b7,
        0,
        high + dia * 0.58 + 3.4,
        0,
        dia * 0.19,
        2.5,
        dia * 0.19,
      )
      part(
        7,
        0x5c6468,
        0,
        high + dia * 0.58 + 5.0,
        0,
        dia * 0.21,
        1.85,
        dia * 0.21,
      )
      box(0x484b4b, 0, high + dia * 0.58 + 6.3, 0, 0.12, 1.4, 0.12)
      const front = nearest(x, z)
      const side = (front.x - x) * co + (front.z - z) * si > 0 ? 1 : -1
      for (const b of [-d * 0.34, d * 0.34]) {
        const l = side * w * 0.34
        part(0, 0xe3d8b8, l, high + 1.6, b, 3.8, 3.2, 3.8)
        part(6, 0xcac1aa, l, high + 3.75, b, 2.4, 1.2, 2.4)
        part(7, 0x69757c, l, high + 4.8, b, 2.8, 2.25, 2.8)
        box(0x494c49, l, high + 6.05, b, 0.1, 1.35, 0.1)
      }
    } else if (id === 766152604) {
      // The central projecting balcony and steep white gable from the parish photo.
      const nearRoad = nearest(x, z)
      const side = (nearRoad.z - z) * co - (nearRoad.x - x) * si > 0 ? 1 : -1
      const dep = side * (d / 2 + 0.5)
      const bw = Math.min(4.5, w * 0.38)
      // Parish house: glazing, metal balcony uprights and the narrow gable cross.
      box(0x46534f, 0, 1.34, dep, bw * 0.86, 2.52, 0.12)
      for (let j = -2; j <= 2; j++)
        box(0xfaf8ef, j * bw * 0.21, 1.34, dep + side * 0.09, 0.085, 2.54, 0.1)
      box(0xfaf8ef, 0, 2.07, dep + side * 0.09, bw * 0.9, 0.09, 0.1)
      box(0x714431, 0, high * 0.92, dep + side * 0.15, 0.1, 1.03, 0.12)
      box(0x714431, 0, high * 0.94, dep + side * 0.15, 0.52, 0.085, 0.12)
      box(0xe4e1d7, 0, high * 0.52, dep, bw, 0.26, 1.65)
      box(0xf0eee5, 0, high * 0.52 + 1.05, dep + side * 0.68, bw, 0.1, 0.12)
      for (let k = 0; k <= 9; k++)
        box(
          0xd0cfc8,
          -bw / 2 + (bw * k) / 9,
          high * 0.52 + 0.56,
          dep + side * 0.68,
          0.065,
          0.97,
          0.075,
        )
      box(0x5b625e, 0, high * 0.72, side * (d / 2 + 0.05), bw * 0.38, 1.5, 0.1)
      for (const l of [-bw * 0.43, bw * 0.43])
        box(0xe5e3d8, l, high * 0.25, dep, 0.19, high * 0.5, 0.19)
    } else if (church) {
      const front = si < 0 ? 1 : -1
      const l = front * w * 0.385
      part(6, 0x9e5139, l, 21, 0, 6.9, 14, 6.9)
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
        part(6, 0x6699c5, l, high + f * 1.6, b, f * 4.12, f * 2.7, f * 4.12)
        part(7, 0x292c32, l, high + f * 4, b, 4.2 * f, 3.5 * f, 4.2 * f)
        part(7, 0x292c32, l, high + f * 5.55, b, f * 2.5, f * 2.9, f * 2.5)
        part(1, 0x292c32, l, high + f * 6.6, b, f * 1.65, f * 2.0, f * 1.65)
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
    }
    if (
      near &&
      legacy &&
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
    const obj = new T.Mesh(
      g,
      i === 10
        ? schoolBayMaterial
        : i === 9
          ? detailedRoof
          : i === 8
            ? detailedFacade
            : i === 7
              ? roofMat
              : facade[i],
    )
    obj.castShadow = near
    obj.receiveShadow = true
    group.add(obj)
  })
  if (plaques.length) {
    const c = canvas(1024, Math.ceil(plaques.length / 8) * 64),
      p: number[] = [],
      uv: number[] = []
    for (let i = 0; i < plaques.length; i++) {
      const a = plaques[i],
        X = (i % 8) * 128,
        Y = Math.floor(i / 8) * 64
      c.fillStyle = '#194775'
      c.fillRect(X + 2, Y + 2, 124, 60)
      c.strokeStyle = '#e7e8e4'
      c.lineWidth = 3
      c.strokeRect(X + 5, Y + 5, 118, 54)
      c.font = 'bold 41px Arial'
      c.fillStyle = '#fff'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(a.name, X + 64, Y + 32, 111)
      const w = 0.43,
        h = 0.23,
        s = Math.cos(a.angle),
        t = Math.sin(a.angle)
      const A = [a.x - (s * w) / 2, a.y - h / 2, a.z + (t * w) / 2],
        B = [a.x + (s * w) / 2, a.y - h / 2, a.z - (t * w) / 2],
        C = [A[0], a.y + h / 2, A[2]],
        E = [B[0], a.y + h / 2, B[2]]
      p.push(...A, ...B, ...C, ...C, ...B, ...E)
      const l = (X + 2) / 1024,
        r = (X + 126) / 1024,
        b = 1 - (Y + 62) / c.canvas.height,
        top = 1 - (Y + 2) / c.canvas.height
      uv.push(l, b, r, b, l, top, l, top, r, b, r, top)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    const m = new T.Mesh(
      g,
      new T.MeshBasicMaterial({ map: texture(c), side: T.DoubleSide }),
    )
    m.userData.board = true
    group.add(m)
  }
  batch.flush()
  return bases
}

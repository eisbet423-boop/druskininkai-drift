import * as T from 'three'
import { canvas, texture } from './surface'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Two intersecting canopy profiles share a trunk. The outer twigs remain transparent.
const blade = new T.PlaneGeometry(1, 1)
export const treeMesh = mergeGeometries([
  blade,
  blade.clone().rotateY(Math.PI / 3),
  blade.clone().rotateY((2 * Math.PI) / 3),
])
function profile(pine: boolean, type = 0) {
  const c = canvas(512, 768)
  let state = 711 + type * 787
  const rand = () => (state = (state * 1664525 + 1013904223) >>> 0) / 4294967296
  function branch(x: number, y: number, u: number, v: number, r: number) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.lineCap = 'round'
    c.lineWidth = r
    c.strokeStyle = type === 3 ? '#d1d1b9' : '#594837'
    c.stroke()
  }
  branch(256, 768, 255, type === 2 ? 30 : 162, type === 3 ? 13 : 11)
  if (type === 3) {
    for (let i = 0; i < 15; i++) {
      c.fillStyle = '#584e44'
      c.fillRect(251, 735 - i * 32, 7 + rand() * 5, 3 + rand() * 4)
    }
  }
  branch(254, 765, 252, 238, 3)
  function foliage(x: number, y: number, r: number, light: number) {
    for (let k = 0; k < 88; k++) {
      const a = rand() * 6.28,
        dist = Math.sqrt(rand()) * r
      const u = x + Math.sin(a) * dist,
        v = y + Math.cos(a) * dist * 0.8
      const lum = Math.max(13, light + rand() * 26 - (v - y) * 0.3)
      c.fillStyle =
        'hsl(' +
        (type === 3
          ? 82 + rand() * 25
          : type === 4
            ? 95 + rand() * 22
            : pine
              ? 92 + rand() * 30
              : 83 + rand() * 30) +
        ' 34% ' +
        lum +
        '%)'
      c.beginPath()
      c.ellipse(
        u,
        v,
        1.4 + rand() * r * 0.23,
        1.2 + rand() * r * 0.17,
        a,
        0,
        6.29,
      )
      c.fill()
    }
  }
  if (type === 2) {
    // Spruce has a slender conical crown reaching well below the pine crown.
    for (let n = 0; n < 28; n++) {
      const y = 640 - n * 21,
        r = 12 + 190 * (1 - n / 28)
      for (const s of [-1, 1]) {
        branch(256, y, 256 + s * r, y + 21, 4)
        for (let j = 0; j < 7; j++)
          foliage(
            256 + (s * j * r) / 6,
            y + (12 * j) / 6,
            Math.min(32, r * 0.45),
            14 + n * 0.2,
          )
      }
    }
    foliage(256, 45, 19, 24)
  } else if (pine) {
    for (let n = 0; n < 25; n++) {
      const y = 397 - n * 14,
        r =
          (34 + 151 * Math.sin((Math.PI * (n + 1)) / 27)) *
          (0.55 + rand() * 0.45)
      for (const s of [-1, 1]) {
        const rise = rand() * 44 - 14
        branch(256, y, 256 + s * r, y + rise, 4)
        for (let j = 0; j < 7; j++)
          foliage(
            256 + (s * j * r) / 6,
            y + (rise * j) / 6 - 14,
            Math.min(33, r * 0.5),
            14 + n * 0.14,
          )
      }
    }
    foliage(256, 58, 31, 26)
  } else {
    for (let k = 0; k < 44; k++) {
      const a = rand() * 6.28,
        r = Math.sqrt(rand()),
        x = 256 + Math.cos(a) * (type === 3 ? 146 : 187) * r,
        y = 310 + Math.sin(a) * (type === 4 ? 199 : 228) * r
      branch(256, 530, x, y, 5)
      foliage(x, y, 36 + rand() * 30, 16)
    }
    for (let k = 0; k < 270; k++) {
      const a = rand() * 6.28,
        r = Math.sqrt(rand()),
        x =
          256 +
          Math.cos(a) *
            ((type === 3 ? 143 : type === 4 ? 206 : 180) +
              37 * Math.sin(5 * a)) *
            r,
        y = 326 + Math.sin(a) * (205 + 26 * Math.cos(3 * a)) * r
      foliage(
        x,
        y,
        18 + rand() * 31,
        21 + (304 - y) * 0.035 + Math.cos(x * 0.033) * 5,
      )
    }
  }
  const map = texture(c)
  map.wrapS = map.wrapT = T.ClampToEdgeWrapping
  return new T.MeshLambertMaterial({
    map,
    alphaTest: 0.47,
    side: T.DoubleSide,
  })
}
export const pine = profile(true),
  leaf = profile(false)

export const spruce = profile(true, 2),
  birch = profile(false, 3),
  broadleaf = profile(false, 4)

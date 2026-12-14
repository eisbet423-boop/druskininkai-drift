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
function profile(pine: boolean) {
  const c = canvas(512, 768)
  let state = 711
  const rand = () => (state = (state * 1664525 + 1013904223) >>> 0) / 4294967296
  function branch(x: number, y: number, u: number, v: number, r: number) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.lineCap = 'round'
    c.lineWidth = r
    c.strokeStyle = '#594837'
    c.stroke()
  }
  branch(256, 768, 255, 162, 11)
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
        (pine ? 92 + rand() * 30 : 83 + rand() * 30) +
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
  if (pine) {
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
        x = 256 + Math.cos(a) * 187 * r,
        y = 310 + Math.sin(a) * 228 * r
      branch(256, 530, x, y, 5)
      foliage(x, y, 36 + rand() * 30, 16)
    }
    for (let k = 0; k < 270; k++) {
      const a = rand() * 6.28,
        r = Math.sqrt(rand()),
        x = 256 + Math.cos(a) * (180 + 37 * Math.sin(5 * a)) * r,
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

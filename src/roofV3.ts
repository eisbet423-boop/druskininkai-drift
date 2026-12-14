import * as T from 'three'
type P = [number, number]
type Poly = P[]
// A gable is split at the actual crossing of the footprint and ridge.
// Hip/round shapes use a continuous distance-to-boundary height field; this
// preserves re-entrant corners and holes (a roof estimate, not LiDAR roof mesh).
export function roofField(
  rings: number[][],
  x: number,
  z: number,
  a: number,
  shape: string,
  rise: number,
) {
  const co = Math.cos(a),
    si = Math.sin(a)
  const side = (p: P) => (p[1] - z) * co - (p[0] - x) * si
  const outline: Poly[] = rings.map((r) =>
    Array.from({ length: Math.floor(r.length / 2) - 1 }, (_, i) => [
      r[i * 2],
      r[i * 2 + 1],
    ]),
  )
  const values = outline[0].map(side),
    lo = Math.min(...values),
    hi = Math.max(...values),
    middle = (hi + lo) / 2,
    half = Math.max(0.1, (hi - lo) / 2)
  const gable = ['gabled', 'half-hipped', 'gambrel', 'saltbox'].includes(shape),
    mono = shape === 'skillion',
    barrel = shape === 'barrel'
  const flat = shape === 'flat' || rise < 0.05
  const dist = (p: P) => {
    let min = Infinity
    for (const r of outline)
      for (let i = 0; i < r.length; i++) {
        const A = r[i],
          B = r[(i + 1) % r.length],
          dx = B[0] - A[0],
          dz = B[1] - A[1]
        const f = Math.max(
          0,
          Math.min(
            1,
            ((p[0] - A[0]) * dx + (p[1] - A[1]) * dz) /
              Math.max(0.0001, dx * dx + dz * dz),
          ),
        )
        min = Math.min(
          min,
          Math.hypot(p[0] - A[0] - f * dx, p[1] - A[1] - f * dz),
        )
      }
    return min
  }
  function level(p: P) {
    if (flat) return 0
    if (barrel)
      return rise * Math.sqrt(Math.max(0, 1 - ((side(p) - middle) / half) ** 2))
    if (mono)
      return (
        rise * Math.max(0, Math.min(1, (side(p) - lo) / Math.max(0.1, hi - lo)))
      )
    const slope = Math.max(0, 1 - Math.abs(side(p) - middle) / half)
    if (gable)
      return rise * (shape === 'gambrel' ? Math.pow(slope, 0.64) : slope)
    const f = Math.max(0, Math.min(1, dist(p) / Math.max(0.45, half)))
    return (
      rise *
      (['dome', 'round', 'onion'].includes(shape)
        ? Math.sqrt(1 - (1 - f) ** 2)
        : f)
    )
  }
  const cut = (A: P, B: P): P | undefined => {
    const u = side(A) - middle,
      v = side(B) - middle
    if (!gable || flat || u * v >= 0) return
    const f = u / (u - v)
    return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]
  }
  function clip(poly: Poly, sgn: number, offset = middle) {
    const res: Poly = []
    for (let i = 0; i < poly.length; i++) {
      const A = poly[i],
        B = poly[(i + 1) % poly.length],
        u = (side(A) - offset) * sgn,
        v = (side(B) - offset) * sgn
      if (u >= -1e-6) res.push(A)
      if (u * v < -1e-10) {
        const f = u / (u - v)
        res.push([A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f])
      }
    }
    return res
  }
  const emit = (poly: Poly, out: Poly[]) => {
    for (let i = 1; i < poly.length - 1; i++)
      out.push([poly[0], poly[i], poly[i + 1]])
  }
  function faces(points: T.Vector2[], indices: number[][]) {
    const out: Poly[] = []
    for (const f of indices) {
      const p = f.map((i) => [points[i].x, points[i].y] as P)
      if (flat || mono) out.push(p)
      else if (barrel) {
        for (let j = 0; j < 12; j++)
          emit(
            clip(
              clip(p, 1, lo + ((hi - lo) * j) / 12),
              -1,
              lo + ((hi - lo) * (j + 1)) / 12,
            ),
            out,
          )
      } else if (gable) {
        emit(clip(p, 1), out)
        emit(clip(p, -1), out)
      } else {
        // Conforming subdivision: shared edges have identical samples, hence no cracks.
        const [A, B, C] = p,
          mid = (u: P, v: P): P => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]
        const ab = mid(A, B),
          bc = mid(B, C),
          ca = mid(C, A)
        const center: P = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3]
        out.push(
          [A, ab, ca],
          [B, bc, ab],
          [C, ca, bc],
          [ab, bc, center],
          [bc, ca, center],
          [ca, ab, center],
        )
      }
    }
    return out
  }
  function breaks(A: P, B: P): P[] {
    if (!barrel) {
      const p = cut(A, B)
      return p ? [A, p, B] : [A, B]
    }
    const a = side(A),
      b = side(B),
      ns = [0, 1]
    if (Math.abs(b - a) > 1e-8)
      for (let j = 1; j < 12; j++) {
        const f = (lo + ((hi - lo) * j) / 12 - a) / (b - a)
        if (f > 0 && f < 1) ns.push(f)
      }
    return ns
      .sort((a, b) => a - b)
      .map((f) => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f])
  }
  return { level, cut, breaks, faces }
}

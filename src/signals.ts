import { tiles, D, tileAt, nearest } from './map'
export type SignalPhase = 0 | 1 | 2 // red, yellow, green
export type Signal = {
  x: number
  z: number
  cx: number
  cz: number
  angle: number
  direction: string
}
export const signals: Signal[] = []
export function initSignals() {
  signals.length = 0
  for (const t of Object.values(tiles))
    for (const [kind, x, z, direction] of t[7])
      if (kind === 'v4_signal') {
        const n = nearest(x, z)
        signals.push({ x, z, cx: x, cz: z, angle: n.angle, direction })
      }
  // Nearby signal heads are one junction, using a common simulated timing cycle.
  const seen = new Set<Signal>()
  for (const s of signals) {
    if (seen.has(s)) continue
    const cluster = [s]
    seen.add(s)
    for (let i = 0; i < cluster.length; i++)
      for (const p of signals)
        if (
          !seen.has(p) &&
          Math.hypot(p.x - cluster[i].x, p.z - cluster[i].z) < 34
        ) {
          seen.add(p)
          cluster.push(p)
        }
    const cx = cluster.reduce((a, p) => a + p.x, 0) / cluster.length,
      cz = cluster.reduce((a, p) => a + p.z, 0) / cluster.length
    for (const p of cluster) {
      p.cx = cx
      p.cz = cz
    }
  }
}
export function phase(s: Signal, a: number, time: number): SignalPhase {
  const group = Math.abs(Math.cos(a)) >= Math.abs(Math.sin(a)) ? 0 : 1
  const offset = ((Math.round(s.cx * 0.11 + s.cz * 0.17) % 45) + 45) % 45
  const p = (((time + offset + group * 23) % 46) + 46) % 46
  return p < 19 ? 2 : p < 22 ? 1 : 0
}
export function signalAt(x: number, z: number, r = 11) {
  let best: Signal | undefined,
    dist = r
  for (const s of signals) {
    const d = Math.hypot(x - s.x, z - s.z)
    if (d < dist) {
      dist = d
      best = s
    }
  }
  return best
}

export const mapConfig = {
  origin: [54.015, 23.98],
  worldScale: 0.65,
  roadWidth: 1.18,
  activeZone: 'full' as 'center' | 'full',
  radius: { center: 3000, full: 15000 },
  terrainStrength: 0.55,
  tileMeters: 384,
}
export const S = mapConfig.worldScale
export const quality = [
  { name: 'Low', dpr: 1, radius: 290, trees: 0.38, shadow: 0, smoke: 16 },
  {
    name: 'Medium',
    dpr: 1.35,
    radius: 450,
    trees: 0.67,
    shadow: 1024,
    smoke: 32,
  },
  { name: 'High', dpr: 1.8, radius: 640, trees: 1, shadow: 2048, smoke: 56 },
]

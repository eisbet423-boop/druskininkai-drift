export const mapConfig = {
  origin: [54.015, 23.98],
  worldScale: 1,
  roadWidth: 1.09,
  activeZone: 'full' as 'center' | 'full',
  radius: { center: 3000, full: 15000 },
  terrainStrength: 1,
  tileMeters: 384,
}
export const S = mapConfig.worldScale
export const quality = [
  { name: 'Low', dpr: 0.85, radius: 265, trees: 0.29, shadow: 0, smoke: 16 },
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

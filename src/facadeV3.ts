import * as T from 'three'
import { canvas, texture } from './surface'
import type { House } from './map'

export type Profile = {
  style: number
  color: number
  roof: number
  shape?: string
  floors?: number
  eave?: number
  peak?: number
  bay?: number
  feature?:
    'columns' | 'pediment' | 'timber' | 'balconies' | 'curtain' | 'veranda'
}
// Profiles reflect visually reviewed exterior photographs, with heights from the
// map where usable. They are reconstructions, not scans of the original facade.
export const observed: Record<number, Profile> = {
  337359994: {
    style: 10,
    color: 0xbd702c,
    roof: 0xba392d,
    shape: 'gabled',
    floors: 1,
    bay: 2.6,
    eave: 4.31,
    peak: 8.06,
  },
  782281006: {
    style: 2,
    color: 0xb36447,
    roof: 0x5b5751,
    shape: 'flat',
    floors: 2,
    bay: 3.65,
  },
  200030414: {
    style: 5,
    color: 0x555453,
    roof: 0x515663,
    shape: 'flat',
    floors: 1,
    bay: 2.86,
    peak: 3.9,
  },
  7505495: {
    style: 2,
    color: 0xdfcead,
    roof: 0x685f54,
    shape: 'flat',
    floors: 3,
    bay: 2.7,
  },
  200030196: {
    style: 2,
    color: 0xe5d6b7,
    roof: 0xb85436,
    shape: 'hipped',
    floors: 2,
    bay: 3.38,
  },
  1804560350: {
    style: 2,
    color: 0xd9cec4,
    roof: 0x5c5956,
    shape: 'flat',
    floors: 3,
    bay: 3.7,
  },
  968151220: {
    style: 10,
    color: 0xe1ceb4,
    roof: 0xb33928,
    shape: 'gabled',
    floors: 1,
    bay: 3.02,
  },
  227875462: {
    style: 2,
    color: 0xd9cebb,
    roof: 0x484441,
    shape: 'gabled',
    floors: 1,
    bay: 4,
  },

  // V6 Digital Twin: individually inspected exterior references.
  // Source links, evidence levels and identity correction in research/v6.
  778771512: {
    style: 5,
    color: 0xe2dfd5,
    roof: 0x66686b,
    shape: 'flat',
    floors: 1,
    bay: 2.85,
  },
  200029992: {
    style: 6,
    color: 0x969da0,
    roof: 0x646b71,
    shape: 'flat',
    bay: 3.6,
  },
  336992740: {
    style: 13,
    color: 0x9e5139,
    roof: 0xb15a36,
    shape: 'gabled',
    floors: 1,
    eave: 13,
    peak: 19.4,
    bay: 5.2,
  },
  76210482: {
    style: 11,
    color: 0x6699c5,
    roof: 0x292c32,
    shape: 'gabled',
    floors: 1,
    eave: 7.2,
    peak: 11.6,
    bay: 3.0,
  },
  537120850: {
    style: 9,
    color: 0xe8ddbd,
    roof: 0x6c6860,
    shape: 'hipped',
    floors: 2,
    eave: 7.5,
    peak: 10.1,
    bay: 3.25,
  },
  336277172: {
    style: 4,
    color: 0x81949e,
    roof: 0x536673,
    shape: 'flat',
    floors: 4,
    eave: 14.48,
    peak: 14.48,
    bay: 2.6,
    feature: 'curtain',
  },
  311772580: {
    style: 13,
    color: 0xe3d8b8,
    roof: 0x6c757d,
    shape: 'flat',
    floors: 2,
    eave: 12.5,
    peak: 12.5,
    bay: 4.5,
    feature: 'pediment',
  },
  460138014: {
    style: 9,
    color: 0xe9dfc8,
    roof: 0x494a4a,
    shape: 'hipped',
    floors: 2,
    bay: 3.35,
    feature: 'columns',
  },
  766152604: {
    style: 9,
    color: 0xe5e5dd,
    roof: 0x494e55,
    shape: 'gabled',
    floors: 2,
    bay: 3.1,
    feature: 'pediment',
  },
  // Additional reviewed Commons references, matched to an identified footprint.
  781894982: {
    style: 3,
    color: 0xe4e5e0,
    roof: 0x75786c,
    shape: 'hipped',
    floors: 2,
    bay: 2.45,
  },
  596966990: {
    style: 2,
    color: 0x8e5148,
    roof: 0x69504b,
    shape: 'hipped',
    floors: 1,
    bay: 3.2,
  },
  353538734: {
    style: 13,
    color: 0xe8e5da,
    roof: 0x70797f,
    shape: 'gabled',
    floors: 1,
    eave: 10.1,
    peak: 15.21,
    bay: 5.9,
    feature: 'pediment',
  },
  460676644: {
    style: 13,
    color: 0xe5e2d9,
    roof: 0x636e75,
    shape: 'hipped',
    floors: 2,
    eave: 9.1,
    peak: 11.59,
    bay: 3.5,
  },
  200030398: {
    style: 2,
    color: 0xa4553e,
    roof: 0x686b6b,
    shape: 'flat',
    floors: 3,
    bay: 3.15,
  },
  200029866: {
    style: 3,
    color: 0xe2c472,
    roof: 0x71777a,
    shape: 'flat',
    floors: 2,
    bay: 2.7,
  },
  247443888: {
    style: 3,
    color: 0xc3c7c5,
    roof: 0x707779,
    shape: 'flat',
    floors: 3,
    bay: 3.15,
  },
  357629488: {
    style: 13,
    color: 0xece9e3,
    roof: 0x747f85,
    shape: 'gabled',
    floors: 1,
    bay: 3.0,
  },
  312173776: {
    style: 2,
    color: 0xac624a,
    roof: 0x686d70,
    shape: 'flat',
    floors: 2,
    bay: 2.8,
  },
  353538722: {
    style: 3,
    color: 0xdec89e,
    roof: 0x696e70,
    shape: 'flat',
    floors: 3,
    bay: 2.9,
  },
  // 2024 restored Markiewicz villa, KPD/Pilotas exterior: dark grey-blue
  // timber, white mullions, hipped standing-seam roof, carved open veranda.
  625974974: {
    style: 11,
    color: 0x566774,
    roof: 0x777777,
    shape: 'hipped',
    floors: 1,
    eave: 3.85,
    peak: 7.3,
    bay: 2.55,
    feature: 'veranda',
  },

  // Public photo reviewed: Ratnyčia has pale buff brick, rust-red trim, twin metal spires.
  216192282: {
    style: 13,
    color: 0xbba67c,
    roof: 0x697b86,
    shape: 'gabled',
    floors: 1,
    eave: 11.02,
    peak: 16.6,
    bay: 3.75,
  },
  // Eglė+ older public exterior photo: pale cream and full rows of glass balconies.
  723355796: {
    style: 8,
    color: 0xe9e5ca,
    roof: 0x737d85,
    shape: 'flat',
    floors: 5,
    bay: 3.15,
    feature: 'balconies',
  },
  // Hospital 2023 annual report exterior photo; the exact sub-wing heights are unverified.
  200030024: {
    style: 3,
    color: 0xdddad1,
    roof: 0x727d86,
    shape: 'flat',
    floors: 2,
    bay: 3.4,
  },
  // Retailer exterior description specifies fibre cement/HPL panels.
  244051320: {
    style: 5,
    color: 0xa2a7a4,
    roof: 0x71777a,
    shape: 'flat',
    floors: 1,
    bay: 3.6,
  },

  // August 2026 street-level visual inspection; original geometry is retained.
  244061888: {
    style: 6,
    color: 0x545b60,
    roof: 0x777e84,
    shape: 'flat',
    floors: 1,
    bay: 3.2,
  },
  200030124: {
    style: 6,
    color: 0x37484e,
    roof: 0x777e85,
    shape: 'flat',
    floors: 1,
    bay: 3.8,
  },
  565363918: {
    style: 15,
    color: 0x697887,
    roof: 0x647180,
    shape: 'barrel',
    floors: 1,
    bay: 3.6,
  },
  528596590: {
    style: 9,
    color: 0xd9c38b,
    roof: 0x596068,
    shape: 'hipped',
    floors: 3,
    bay: 2.8,
    feature: 'pediment',
  },
  200030388: {
    style: 3,
    color: 0xe9dcb6,
    roof: 0x626568,
    shape: 'flat',
    floors: 3,
    bay: 4.15,
  },

  337360002: {
    style: 8,
    color: 0xbb895e,
    roof: 0x57534c,
    shape: 'flat',
    floors: 3,
    bay: 3.3,
    feature: 'balconies',
  }, // Dainava
  200029970: {
    style: 9,
    color: 0xd9b86f,
    roof: 0x474b4d,
    shape: 'hipped',
    floors: 4,
    bay: 3.15,
    feature: 'columns',
  }, // Draugystė
  76210470: {
    style: 13,
    color: 0x9dbc91,
    roof: 0x626568,
    shape: 'hipped',
    floors: 1,
    bay: 4.7,
    feature: 'columns',
  }, // Gydykla
  76210468: {
    style: 13,
    color: 0xd4c19b,
    roof: 0x52575d,
    shape: 'hipped',
    floors: 1,
    bay: 4.6,
    feature: 'pediment',
  }, // Europa Royale
  349075658: {
    style: 4,
    color: 0xc2a79c,
    roof: 0x4c5558,
    shape: 'flat',
    floors: 7,
    bay: 3.6,
    feature: 'curtain',
  }, // Lietuva
  337027226: {
    style: 12,
    color: 0xb76d54,
    roof: 0x6e7478,
    shape: 'flat',
    floors: 4,
    bay: 3.5,
    feature: 'curtain',
  }, // Mineral SPA
  337359998: {
    style: 8,
    color: 0xd1b47b,
    roof: 0x5c6872,
    shape: 'flat',
    bay: 3.35,
    feature: 'balconies',
  }, // Belorus complex
  2861245: {
    style: 7,
    color: 0xc9bdab,
    roof: 0x68707a,
    shape: 'flat',
    floors: 3,
    bay: 3.15,
  }, // Saulutė
  200029840: {
    style: 12,
    color: 0xb8775a,
    roof: 0x686b68,
    shape: 'flat',
    floors: 4,
    bay: 3.2,
    feature: 'curtain',
  }, // UPA
  493359352: {
    style: 10,
    color: 0xc9ccca,
    roof: 0x41494e,
    shape: 'gabled',
    floors: 2,
    eave: 6.65,
    peak: 10.65,
    bay: 2.55,
    feature: 'timber',
  }, // Art
  382462634: {
    style: 9,
    color: 0xc5ac85,
    roof: 0x515b61,
    shape: 'hipped',
    floors: 2,
    eave: 8.5,
    peak: 11.2,
    bay: 3.0,
    feature: 'pediment',
  }, // Best Baltic
  337359986: {
    style: 10,
    color: 0xb8bec0,
    roof: 0x464d54,
    shape: 'gabled',
    floors: 2,
    eave: 6.5,
    peak: 11.06,
    bay: 2.55,
    feature: 'timber',
  }, // Dalija
  406566270: {
    style: 10,
    color: 0xa95840,
    roof: 0x50565c,
    shape: 'hipped',
    floors: 2,
    bay: 2.65,
    feature: 'timber',
  }, // Galia
  406566274: {
    style: 10,
    color: 0xa95840,
    roof: 0x50565c,
    shape: 'hipped',
    floors: 2,
    bay: 2.65,
    feature: 'timber',
  },
  349075662: {
    style: 0,
    color: 0xf0dfc0,
    roof: 0x624f42,
    shape: 'flat',
    floors: 3,
    bay: 2.75,
  }, // Regina
  646066540: {
    style: 10,
    color: 0xb4793e,
    roof: 0x535052,
    shape: 'gabled',
    floors: 2,
    bay: 2.7,
    feature: 'timber',
  }, // Arnika
}
const colors = [
  0xe3d8c2, 0xd3c7b5, 0xdcd9ce, 0xbcbeb7, 0xcbbb9e, 0xd3b9a2, 0xb6b8ae,
  0xe5e0d1,
]
const roofColors = [0x625e57, 0x575d63, 0x79584b, 0x68635d, 0x434a4d, 0x866154]
export function hash(n: number) {
  let x = Math.imul((Math.abs(n) | 0) ^ 0x9e3779b9, 0x85ebca6b)
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35)
  return (x ^ (x >>> 16)) >>> 0
}
function color(s: string, fallback: number) {
  if (/^#[0-9a-f]{6}$/i.test(s)) return parseInt(s.slice(1), 16)
  const names: Record<string, number> = {
    white: 0xeee9df,
    grey: 0x9ba1a0,
    gray: 0x9ba1a0,
    brown: 0x85694d,
    red: 0xa35542,
    yellow: 0xd6c284,
    green: 0x879a73,
    black: 0x41474c,
    beige: 0xd7c7aa,
  }
  return names[s.toLowerCase()] ?? fallback
}
export function buildingProfile(b: House): Profile {
  if (observed[b[9]]) return observed[b[9]]
  const meta = b[13],
    n = hash(b[9]),
    use = meta?.[6] || meta?.[5] || b[15]?.building || '',
    mat = meta?.[7] ?? ''
  let style = 0,
    c = colors[n % colors.length]
  if (mat === 'wood' || mat === 'timber') {
    style = 1
    c = [0xa98863, 0xcaad85, 0xb8b9b2][n % 3]
  } else if (mat === 'brick') {
    style = 2
    c = 0xb78469
  } else if (
    b[6] === 2 ||
    /warehouse|garage|industrial|shed|barn|hangar/.test(use)
  ) {
    style = 6
    c = [0xb3b4ad, 0x9ba4a6, 0xc3b7a4][n % 3]
  } else if (/retail|commercial|supermarket|transportation/.test(use)) {
    style = 5
    c = 0xc3c3bb
  } else if (
    use === 'apartments' ||
    (b[5] >= 3 && /residential|yes|house/.test(use)) ||
    b[5] >= 4
  ) {
    style = 7
    c = [0xd1c2a8, 0xb9b5ad, 0xc7c2b5, 0xe4ddca][n % 4]
  } else if (/school|kindergarten|hospital/.test(use)) style = 3
  else if (/hotel|office/.test(use)) {
    style = 3
  }
  // Small outbuildings get modest solid walls without fictitious storefront windows.
  else if (b[2] * b[3] < 52) {
    style = 6
    c = 0xb7b0a1
  } else if (b[6] === 0 && b[12] !== 'flat') {
    // Individual deterministic alternatives for unsurveyed residential facades.
    // Source materials and observed architectural profiles always win.
    style = [0, 1, 2, 11, 15, 0][n % 6]
    c =
      style === 1 || style === 11
        ? [0xceae8b, 0xb5b8a2, 0xdfd5bd, 0x92755b][n % 4]
        : style === 2 || style === 15
          ? [0xc7ab94, 0xaf8066, 0xc0ad8e][n % 3]
          : c
  } else if (b[6] === 0) {
    style = [0, 2, 3, 0, 15][n % 5]
  }
  if (!b[10]) {
    const tint = new T.Color(c)
    const hsl = { h: 0, s: 0, l: 0 }
    tint.getHSL(hsl)
    tint.setHSL(
      hsl.h,
      Math.max(0, Math.min(1, hsl.s + (((n >>> 8) % 19) - 9) * 0.004)),
      Math.max(0.26, Math.min(0.88, hsl.l + (((n >>> 16) % 19) - 9) * 0.003)),
    )
    c = tint.getHex()
  }
  return {
    style,
    color: color(b[10], c),
    roof: color(b[11] || b[14]?.[0] || '', roofColors[n % roofColors.length]),
    bay:
      style === 6
        ? 4.6
        : (style === 11 ? 2.9 : 3.15) * (0.87 + ((n >>> 14) % 31) / 100),
  }
}
// 64 individual bays in a 2048² atlas: no per-building texture allocations.
// Neutral wall pigment can be recolored via the vertex color; glass remains cool.
const C = 256,
  N = 8
const atlas = canvas(C * N)
const random = (seed: number) => {
  let a = seed >>> 0
  return () => (a = (Math.imul(a, 1664525) + 1013904223) >>> 0) / 4294967296
}
function unit(style: number, variant: number, cx: number, cy: number) {
  const c = atlas,
    rand = random(1731 + style * 837 + variant * 29)
  c.save()
  c.translate(cx, cy)
  c.beginPath()
  c.rect(0, 0, C, C)
  c.clip()
  c.fillStyle = '#dedbd4'
  c.fillRect(0, 0, C, C)
  // Layered wall grain, masonry joints, micro-weathering and recessed courses.
  for (let i = 0; i < 2600; i++) {
    let shade = rand() > 0.52 ? 255 : 24
    c.fillStyle =
      'rgba(' +
      shade +
      ',' +
      shade +
      ',' +
      shade +
      ',' +
      (0.018 + rand() * 0.1) +
      ')'
    c.fillRect(rand() * 256, rand() * 256, 1 + rand() * 2.2, 1 + rand() * 2.5)
  }
  for (let i = 0; i < 28; i++) {
    let x = rand() * 256,
      y = rand() * 256,
      r = 8 + rand() * 40,
      g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, 'rgba(73,62,47,' + (0.02 + rand() * 0.055) + ')')
    g.addColorStop(1, 'rgba(73,62,47,0)')
    c.fillStyle = g
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  if ([1, 10, 11].includes(style)) {
    for (let j = 0; j < 256; j += 12) {
      c.fillStyle = '#514c403a'
      c.fillRect(0, j, 256, 1.3)
      c.fillStyle = '#ffffff38'
      c.fillRect(0, j + 2, 256, 1)
    }
  } else if (style === 2) {
    for (let j = 0; j < 256; j += 16) {
      c.fillStyle = '#eee8db'
      c.fillRect(0, j, 256, 1.2)
      for (let x = j % 32 ? 0 : 30; x < 256; x += 60) {
        c.fillRect(x, j, 1.5, 16)
        c.fillStyle = '#6e6c6030'
        c.fillRect(x + 2, j + 3, 57, 12)
        c.fillStyle = '#eee8db'
      }
    }
  } else if ([3, 5, 7, 9, 12, 13].includes(style)) {
    for (let j = 0; j < 256; j += style === 9 ? 32 : 64) {
      c.fillStyle = '#79776d55'
      c.fillRect(0, j, 256, 1.3)
      c.fillStyle = '#ffffff5c'
      c.fillRect(0, j + 2, 256, 1)
    }
    if (style === 12) {
      for (let j = 0; j < 256; j += 64) {
        c.fillStyle = '#484a4652'
        c.fillRect(j, 0, 2, 256)
      }
    }
  } else if (style === 6) {
    for (let j = 0; j < 256; j += 12) {
      c.fillStyle = '#797c7655'
      c.fillRect(j, 0, 2, 256)
      c.fillStyle = '#ffffff59'
      c.fillRect(j + 3, 0, 2, 256)
    }
  }
  if (style === 15) {
    for (let y = 0; y < 256; y += 9) {
      c.fillStyle = '#484b4f53'
      c.fillRect(0, y, 256, 1.25)
      for (let x = y % 18 ? 0 : 15; x < 256; x += 28) c.fillRect(x, y, 1, 9)
    }
  }
  // Ground moisture and sill drips create fine contrast even on white render.
  const floor = c.createLinearGradient(0, 188, 0, 256)
  floor.addColorStop(0, '#2c271900')
  floor.addColorStop(1, '#2c271923')
  c.fillStyle = floor
  c.fillRect(0, 188, 256, 68)
  const glass = style === 4 || style === 5
  const library = style === 15
  const balcony = style === 8
  const classic = style === 9 || style === 13
  const arch = style === 13
  const timber = style === 10
  const blank = variant === 3 || (style === 6 && variant !== 2)
  const door = variant === 2
  let a = library
    ? 10
    : glass
      ? 8
      : style === 12
        ? 22
        : classic
          ? 55
          : timber
            ? 52
            : style === 7
              ? 30
              : balcony
                ? 14
                : 48
  let b = library ? 117 : glass ? 8 : classic ? 31 : balcony ? 18 : 38
  let w = 256 - 2 * a,
    h = library ? 105 : glass ? 222 : balcony ? 210 : classic ? 177 : 153
  if (door) {
    a = glass ? 8 : 75
    b = 36
    w = 256 - 2 * a
    h = 220
  }
  if (!blank) {
    const drip = c.createLinearGradient(0, b + h, 0, 256)
    drip.addColorStop(0, '#38352b30')
    drip.addColorStop(1, '#38352b00')
    c.fillStyle = drip
    c.fillRect(a - 4, b + h, w + 8, 78)
    const shape = () => {
      c.beginPath()
      c.moveTo(a, b + h)
      c.lineTo(a, b + (arch ? 18 : 0))
      if (arch) c.quadraticCurveTo(a + w / 2, b - 32, a + w, b + 18)
      else c.lineTo(a + w, b)
      c.lineTo(a + w, b + h)
      c.closePath()
    }
    c.fillStyle = '#727269'
    c.fillRect(a - 6, b - 4, w + 12, h + 9)
    c.fillStyle = '#f6f1e7'
    c.fillRect(a - 3, b - 1, w + 6, h + 5)
    c.save()
    shape()
    c.clip()
    const g = c.createLinearGradient(0, b, 0, b + h)
    g.addColorStop(0, '#45647c')
    g.addColorStop(0.42, '#8ba4b4')
    g.addColorStop(0.59, '#5e7b90')
    g.addColorStop(0.68, '#465961')
    g.addColorStop(1, '#26383c')
    c.fillStyle = g
    c.fillRect(a, b, w, h)
    // Reflected tree silhouettes and cloud gradients, hand-painted procedural.
    for (let i = 0; i < 44; i++) {
      const x = a + rand() * w,
        y = b + h * 0.62 + rand() * h * 0.44,
        r = 3 + rand() * 17
      c.fillStyle = rand() > 0.6 ? '#49625438' : '#233c3c4a'
      c.beginPath()
      c.ellipse(x, y, r, r * 0.75, 0, 0, Math.PI * 2)
      c.fill()
    }
    const reflected = c.createLinearGradient(a, b, a + w, b + h)
    reflected.addColorStop(0, '#ffffff00')
    reflected.addColorStop(0.37, '#ecf5f75e')
    reflected.addColorStop(0.43, '#ffffff00')
    c.fillStyle = reflected
    c.fillRect(a, b, w, h)
    if (variant === 1 && !glass) {
      c.fillStyle = '#d5cec2c9'
      c.fillRect(a + 2, b + 4, w * 0.42, h - 4)
      for (let j = 0; j < 13; j++) {
        c.fillStyle = '#766c6155'
        c.fillRect(a + 3 + j * w * 0.031, b + 4, 2, h - 4)
      }
    }
    if (door && !glass) {
      c.fillStyle = '#594d3edc'
      c.fillRect(a, b + h * 0.63, w, h * 0.37)
      c.fillStyle = '#d4c3a5'
      c.fillRect(a + w * 0.8, b + h * 0.62, 4, 19)
    }
    c.restore()
    const frame = glass ? '#5c6870' : style === 11 ? '#e1d6bb' : '#f1ede4'
    c.strokeStyle = frame
    c.lineWidth = classic ? 7 : 4
    shape()
    c.stroke()
    c.fillStyle = frame
    c.fillRect(a + w / 2 - 2, b + 1, 4, h - 1)
    if (!glass && !door) c.fillRect(a, b + h * 0.3, w, 4)
    if (glass) {
      c.fillRect(a + w / 4 - 1, b, 2, h)
      c.fillRect(a + w * 0.75 - 1, b, 2, h)
    }
    if (!door) {
      c.fillStyle = '#f2eee1'
      c.fillRect(a - 9, b + h, w + 18, 5)
      c.fillStyle = '#7d7a70'
      c.fillRect(a - 9, b + h + 5, w + 18, 2)
    }
  }
  if (timber) {
    c.fillStyle = '#e7e2d6'
    c.fillRect(8, 0, 4, 256)
    c.fillRect(244, 0, 4, 256)
    if (!door && !blank) {
      c.strokeStyle = '#eee9dd'
      c.lineWidth = 4
      c.beginPath()
      c.moveTo(a, b + h + 12)
      c.lineTo(a + w, b + h + 55)
      c.moveTo(a + w, b + h + 12)
      c.lineTo(a, b + h + 55)
      c.stroke()
    }
  }
  if (classic) {
    c.fillStyle = '#f6f0dc'
    c.fillRect(8, 0, 13, 256)
    c.fillRect(235, 0, 13, 256)
    c.fillStyle = '#9d95847a'
    c.fillRect(22, 0, 5, 256)
    c.fillRect(231, 0, 4, 256)
  }
  if (balcony && !blank && !door) {
    c.fillStyle = '#a5a6a2'
    c.fillRect(0, 192, 256, 6)
    for (let j = 6; j < 256; j += 13) c.fillRect(j, 198, 2, 45)
    c.fillStyle = '#a6a093'
    c.fillRect(0, 241, 256, 13)
    c.fillStyle = '#eae6d9'
    c.fillRect(0, 237, 256, 4)
  }
  if (!door && [3, 7, 8, 9, 13].includes(style)) {
    c.fillStyle = '#a5a39a'
    c.fillRect(0, 252, 256, 4)
    c.fillStyle = '#ebe7dc'
    c.fillRect(0, 248, 256, 4)
  }
  c.restore()
}
for (let s = 0; s < 16; s++)
  for (let v = 0; v < 4; v++) {
    let i = s * 4 + v
    unit(s, v, (i % N) * C, Math.floor(i / N) * C)
  }
const map = texture(atlas)
map.wrapS = map.wrapT = T.ClampToEdgeWrapping
map.anisotropy = 4
export const detailedFacade = new T.MeshLambertMaterial({
  map,
  vertexColors: true,
  side: T.DoubleSide,
})
export const facadeNight = { value: 0 }
detailedFacade.onBeforeCompile = (shader) => {
  shader.uniforms.facadeNight = facadeNight
  shader.fragmentShader =
    'uniform float facadeNight;\n' +
    shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
 float windowPane=smoothstep(.018,.075,sampledDiffuseColor.b-sampledDiffuseColor.r);
 diffuseColor.rgb=mix(diffuseColor.rgb,sampledDiffuseColor.rgb*.94,windowPane);
 float lit=step(.49,fract(sin(dot(floor(vMapUv*8.),vec2(12.9898,78.233)))*43758.54));
 totalEmissiveRadiance+=facadeNight*windowPane*lit*vec3(.62,.42,.18)*.5;
 `,
    )
}
// Half-texel inset plus a 3px gutter stops adjacent facade cells bleeding at LOD.
export function bayUV(style: number, variant: number) {
  const idx = style * 4 + variant,
    x = idx % N,
    y = Math.floor(idx / N),
    o = 3 / 2048,
    delta = 1 / N
  return [
    x * delta + o,
    1 - (y + 1) * delta + o,
    (x + 1) * delta - o,
    1 - y * delta - o,
  ] as const
}
const rc = canvas(512),
  rr = random(2938)
rc.fillStyle = '#dddcd4'
rc.fillRect(0, 0, 512, 512)
for (let i = 0; i < 26000; i++) {
  const v = 90 + rr() * 130
  rc.fillStyle =
    'rgba(' + v + ',' + v + ',' + v + ',' + (0.05 + rr() * 0.25) + ')'
  rc.fillRect(rr() * 512, rr() * 512, 0.8 + rr() * 3, 0.8 + rr() * 2.6)
}
for (let i = 0; i < 512; i += 64) {
  rc.fillStyle = '#353b3b58'
  rc.fillRect(i, 0, 2, 512)
  rc.fillStyle = '#eee9d95e'
  rc.fillRect(i + 2, 0, 1.4, 512)
}
for (let j = 0; j < 512; j += 80) {
  rc.fillStyle = '#55554e25'
  rc.fillRect(0, j, 512, 1.3)
}
const roofTex = texture(rc)
roofTex.anisotropy = 4
export const detailedRoof = new T.MeshLambertMaterial({
  map: roofTex,
  vertexColors: true,
  side: T.DoubleSide,
})

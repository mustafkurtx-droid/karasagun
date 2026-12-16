import * as T from 'three'
import { fbm, hash, rng, voronoi, wrap } from './noise'

const palette = {
  plaster: [172, 162, 133],
  cobble: [91, 89, 79],
  iron: [100, 62, 40],
  school: [69, 103, 85],
  cistern: [130, 114, 92],
  stone: [151, 144, 122],
  coat: [56, 60, 55],
  wool: [82, 78, 65],
  leather: [45, 35, 28],
  skin: [167, 119, 86],
  paper: [201, 184, 141],
  wood: [85, 55, 35],
  glass: [134, 163, 158],
  cloth: [108, 47, 34],
} as const
export type Surface = keyof typeof palette
type Paint = (c: CanvasRenderingContext2D, s: number) => void
export function canvas(s: number) {
  const el = document.createElement('canvas')
  el.width = el.height = s
  return el.getContext('2d')!
}
function map(c: CanvasRenderingContext2D, srgb = false) {
  const tex = new T.CanvasTexture(c.canvas)
  if (srgb) tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 4
  return tex
}
const clamp = (x: number) => Math.min(1, Math.max(0, x))
function pixel(buf: Uint8ClampedArray, i: number, r: number, g = r, b = r) {
  buf[i] = r
  buf[i + 1] = g
  buf[i + 2] = b
  buf[i + 3] = 255
}
function fields(n: number) {
  const grain = new Float32Array(n * n),
    run = grain.slice(),
    chip = grain.slice(),
    crack = grain.slice()
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = x / n,
        v = y / n,
        i = y * n + x
      grain[i] = fbm(u * 5, v * 5, 5, 119, 7)
      run[i] = fbm(u * 52, v * 3, 1, 61, 4)
      chip[i] = fbm(u * 18, v * 18, 18, 915, 5)
      crack[i] = voronoi(u * 7 + chip[i] * 0.24, v * 7 + grain[i] * 0.13, 7)
    }
  return { grain, run, chip, crack }
}
function stamp(s: number) {
  const c = canvas(s)
  c.scale(s, s)
  c.lineWidth = 0.034
  c.strokeStyle = 'white'
  c.lineJoin = 'bevel'
  c.beginPath()
  for (const [x, y] of [
    [0.29, 0.25],
    [0.29, 0.44],
    [0.5, 0.58],
    [0.71, 0.44],
    [0.71, 0.25],
  ])
    c.lineTo(x, y)
  c.moveTo(0.5, 0.13)
  c.lineTo(0.5, 0.85)
  c.moveTo(0.36, 0.75)
  c.lineTo(0.64, 0.75)
  c.stroke()
  return c.getImageData(0, 0, s, s).data
}
export class PbrFactory {
  private pool = new Map<string, T.MeshStandardMaterial>()
  private base = new Map<number, ReturnType<typeof fields>>()
  materials() {
    return this.pool.values()
  }
  clearFields() {
    this.base.clear()
  }
  dispose() {
    const textures = new Set<T.Texture>()
    for (const m of this.pool.values()) {
      for (const t of [m.map, m.bumpMap, m.roughnessMap, m.alphaMap]) if (t) textures.add(t)
      m.dispose()
    }
    textures.forEach((t) => t.dispose())
    this.pool.clear()
    this.clearFields()
  }
  variant(id: string, k: Surface, params: T.MeshStandardMaterialParameters = {}, paint?: Paint) {
    const prev = this.pool.get(id)
    if (prev) return prev
    const m = this.get(k).clone()
    m.name = id
    m.setValues(params)
    if (paint) {
      const s = m.map!.image.width,
        c = canvas(s)
      c.drawImage(m.map!.image, 0, 0)
      paint(c, s)
      m.map = map(c, true)
    }
    this.pool.set(id, m)
    return m
  }
  get(k: Surface) {
    const prev = this.pool.get(k)
    if (prev) return prev
    const s = ['plaster', 'cobble', 'school', 'cistern', 'stone'].includes(k) ? 1024 : 512
    if (!this.base.has(s)) this.base.set(s, fields(s))
    const { grain, run, chip, crack } = this.base.get(s)!
    const [r, g, b] = palette[k],
      seed = Object.keys(palette).indexOf(k) * 133
    const arr = Array.from({ length: 4 }, () => new ImageData(s, s))
    const [color, height, rough, alpha] = arr.map((a) => a.data)
    const seal = k === 'cistern' ? stamp(s) : null
    const fabric = k === 'cloth' || k === 'coat' || k === 'wool'
    const masonry = k === 'plaster' || k === 'school' || k === 'stone' || k === 'cistern'
    for (let y = 0; y < s; y++)
      for (let x = 0; x < s; x++) {
        const u = x / s,
          v = y / s,
          i = y * s + x,
          j = i * 4
        // Grain, pores and the staggered joints of rounded, uneven paving stones.
        const a = grain[i],
          d = chip[i],
          f = run[i],
          noise = hash(x, y, seed) - 0.5
        let light = 1 + a * 0.6 + d * 0.35,
          relief = 132 + a * 75 + d * 80,
          gloss = 0.86,
          rust = 0,
          grey = 0
        if (k === 'cobble') {
          const cy = v * 14 + a * 0.31 + d * 0.131,
            row = Math.floor(cy)
          const cx = u * 9 + row * 0.5 + hash(0, wrap(row, 14)) * 0.24 + a * 0.33 + d * 0.145
          const dx = Math.abs(wrap(cx, 1) - 0.5),
            dy = Math.abs(wrap(cy, 1) - 0.5)
          const joint = clamp((0.492 - Math.pow(dx ** 6 + dy ** 6, 1 / 6)) * 16)
          const tint = hash(wrap(Math.floor(cx), 9), wrap(row, 14))
          light *= (0.45 + 0.55 * joint) * (0.69 + tint * 0.59)
          relief = 50 + joint * 105 + tint * 37 + a * 46 + d * 54 + noise * 13
          gloss = 0.17 + 0.53 * clamp(0.45 + a * 2 + d * 0.4)
        }
        // Capillary damp and long oxidised runs from pipe fittings.
        const damp = clamp((v - 0.68 + a * 0.41 + f * 0.25) * 4)
        if (masonry || k === 'iron' || k === 'wood') {
          light *= 1 - 0.64 * damp + 0.42 * f
          rust = clamp((f + 0.36 * a - 0.2) * 4) * (0.25 + v * 0.75)
          gloss = 0.94 - 0.33 * damp
          if (k === 'wood') relief += f * 135
        }
        // Paint loss and incisions are also mapped into the height field.
        const worn = clamp((a + d * 0.8 + noise * 0.17 - 0.19) * 13)
        if (masonry) {
          grey = worn * 0.93
          const split = clamp((0.038 - crack[i]) * 52) * clamp(0.39 + d * 3.4)
          relief -= worn * 58 + split * 74
          light *= 1 - split * 0.75 - worn * 0.36
          if (k === 'school') gloss = 0.51 + worn * 0.4
          if (seal) {
            const mark = (seal[j + 3] / 255) * clamp(0.88 + d + noise * 0.33)
            rust += mark * 2.1
            relief -= mark * 80
            light *= 1 - mark * 0.48
          }
        } else if (k === 'iron') {
          grey = 1 - worn
          relief += worn * 64 + noise * 32
          rust += worn * 0.57
          gloss = 0.46 + 0.49 * worn
        } else if (fabric) {
          const weave = ((x % 3 === 0 ? 1 : 0) + (y % 3 === 0 ? 1 : 0)) * 0.5
          light += weave * 0.12 + f * 0.18
          relief += weave * 54
          gloss = 0.88
        } else if (k === 'skin') {
          light = 0.99 + a * 0.16 + d * 0.13
          gloss = 0.68
        } else if (k === 'glass') {
          light *= 0.82 + f * 0.72 - damp * 0.6
          gloss = 0.26
        }
        // Soot, edge wear and fibres. Only cutout fabrics discard fragments.
        const grit = noise * (k === 'skin' ? 0.09 : 0.29)
        light += grit - (noise < -0.473 ? 0.13 : 0)
        const luma = (r + g + b) / 3
        pixel(
          color,
          j,
          light * (r + (luma - r) * grey + rust * 37),
          light * (g + (luma - g) * grey - rust * 28),
          light * (b + (luma - b) * grey - rust * 27),
        )
        pixel(height, j, relief + grit * 126)
        pixel(rough, j, 255 * clamp(gloss + grit * 0.39))
        const edge = Math.min(u, 1 - u, 1 - v)
        pixel(
          alpha,
          j,
          fabric ? 255 * clamp((edge - 0.026 + a * 0.071 + f * 0.079 + noise * 0.018) * 140) : 255,
        )
      }
    const [albedo, bumpMap, roughnessMap, alphaMap] = arr.map((image, i) => {
      const c = canvas(s)
      c.putImageData(image, 0, 0)
      return map(c, i === 0)
    })
    const m = new T.MeshStandardMaterial({
      map: albedo,
      bumpMap,
      roughnessMap,
      alphaMap,
      bumpScale: k === 'cobble' ? 0.074 : masonry ? 0.037 : k === 'skin' ? 0.001 : 0.008,
      roughness: 1,
      metalness: k === 'iron' ? 0.57 : 0.025,
      side: T.DoubleSide,
      alphaTest: k === 'cloth' ? 0.48 : 0,
    })
    m.name = k
    this.pool.set(k, m)
    return m
  }
}
export function speckle(c: CanvasRenderingContext2D, s: number) {
  const rand = rng(1974)
  for (let i = 0; i < 10500; i++) {
    c.fillStyle = rand() < 0.6 ? '#17170f4a' : '#e8d09f3a'
    c.fillRect(rand() * s, rand() * s, rand() * 4, rand() * 3)
  }
}

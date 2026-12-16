import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { extrude, mesh, put, tube, type XYZ } from './organicGeo'
import { rng } from '../textures/noise'
import { PbrFactory, speckle } from '../textures/pbrFactory'

// All wall bays face local +Z. The openings are gaps between solids.
export class ArchitectureKit {
  rand = rng(729)
  constructor(readonly p: PbrFactory) {}
  block(parent: T.Object3D, m: T.Material, size: XYZ, at: XYZ, r = 0.008) {
    const g = r ? new RoundedBoxGeometry(...size, 1, r) : new T.BoxGeometry(...size)
    return mesh(parent, g, m, ...at)
  }
  pipe(parent: T.Object3D, points: XYZ[], r = 0.024, m = this.p.get('iron')) {
    return mesh(parent, tube(points, r, Math.max(8, points.length * 5)), m, 0, 0, 0)
  }
  cable(parent: T.Object3D, a: XYZ, b: XYZ, drop: number, r = 0.009) {
    const mid = (t: number, k: number): XYZ => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t - k * drop,
      a[2] + (b[2] - a[2]) * t,
    ]
    return this.pipe(
      parent,
      [a, mid(0.28, 0.79), mid(0.54, 1), mid(0.84, 0.51), b],
      r,
      this.p.get('leather'),
    )
  }
  wall(parent: T.Object3D, at: XYZ, rot: number, opening: 'door' | 'window' | 'solid', bay: number) {
    const wall = put(parent, new T.Group(), ...at)
    wall.rotation.y = rot
    const width = 4.6,
      h = 4.15,
      windowed = opening === 'window'
    const w = windowed ? 1.56 : 1.22,
      bottom = windowed ? 1.29 : 0,
      top = windowed ? 3.24 : 2.52
    const wood = this.p.get('wood'),
      stone = this.p.get('stone'),
      school = this.p.get('school'),
      plaster = this.p.get('plaster')
    const panel = (x: number, l: number, low: number, high: number) => {
      const slab = (a: number, b: number, m: T.Material) => {
        if (b > a) this.block(wall, m, [l, b - a, 0.24], [x, (a + b) / 2, -0.12], 0)
      }
      slab(low, Math.min(1.22, high), school)
      slab(Math.max(low, 1.22), high, plaster)
      if (low < 1.22 && high >= 1.22) this.block(wall, wood, [l, 0.047, 0.048], [x, 1.22, 0.015])
      if (low === 0) {
        this.block(wall, stone, [l, 0.185, 0.11], [x, 0.09, 0.035])
        this.block(wall, wood, [l, 0.037, 0.102], [x, 0.187, 0.051])
      }
    }
    if (opening === 'solid') panel(0, width, 0, h)
    else {
      for (const sign of [-1, 1]) panel((sign * (width + w)) / 4, (width - w) / 2, 0, h)
      if (bottom) panel(0, w, 0, bottom)
      panel(0, w, top, h)
      this.frame(wall, w, bottom, top, windowed, bay)
    }
    this.block(wall, stone, [width, 0.16, 0.23], [0, 3.91, 0.04])
    this.block(wall, wood, [width, 0.23, 0.27], [0, 4.06, 0.12])
    this.block(wall, stone, [0.24, 3.95, 0.2], [-width / 2, 1.96, 0.09])
    return wall
  }
  frame(wall: T.Group, w: number, b: number, t: number, win: boolean, bay: number) {
    const trim = this.p.get('wood'),
      iron = this.p.get('iron')
    const paint = this.p.variant('enamel', 'school', { color: 0x998464 })
    const h = t - b,
      y = (t + b) / 2
    for (const s of [-1, 1]) {
      this.block(wall, trim, [0.103, h, 0.31], [s * (w / 2 - 0.042), y, -0.063])
      this.block(wall, paint, [0.144, h + 0.11, 0.062], [(s * w) / 2, y, 0.09])
      this.block(wall, trim, [0.026, h + 0.11, 0.03], [s * (w / 2 + 0.064), y, 0.13])
    }
    this.block(wall, trim, [w + 0.22, 0.146, 0.34], [0, t, -0.025])
    this.block(wall, paint, [w + 0.27, 0.062, 0.075], [0, t + 0.061, 0.133])
    this.block(wall, this.p.get('stone'), [w + 0.2, 0.092, 0.47], [0, b + 0.026, -0.023])
    if (win) {
      const glass = this.p.variant('dirty panes', 'glass', {
        emissive: 0xb2cfdb,
        emissiveIntensity: 1.84,
        emissiveMap: this.p.get('glass').map,
      })
      this.block(wall, glass, [w, h, 0.029], [0, y, -0.215], 0)
      for (const s of [-1, 1]) this.block(wall, trim, [0.049, h, 0.08], [(w * s) / 6, y, -0.12])
      for (const d of [0.29, 0.69]) this.block(wall, trim, [w, 0.057, 0.083], [0, b + h * d, -0.12])
      for (let i = -3; i < 4; i++)
        this.pipe(
          wall,
          [
            [i * 0.194, b, 0.047],
            [i * 0.193, y, 0.053],
            [i * 0.194, t, 0.047],
          ],
          0.013,
          iron,
        )
      for (const dy of [-0.57, 0.5]) this.block(wall, iron, [w, 0.035, 0.035], [0, y + dy, 0.046])
      this.pipe(
        wall,
        [
          [-1.02, 0, 0.14],
          [-1.03, 2, 0.14],
          [-1.01, 3.39, 0.14],
          [-0.96, 3.54, 0.14],
          [-0.81, 3.57, 0.14],
          [2.3, 3.57, 0.14],
        ],
        0.046,
      )
      for (const a of [0.28, 1.83, 3.15]) this.block(wall, iron, [0.14, 0.07, 0.18], [-1.02, a, 0.1])
    } else {
      this.block(wall, paint, [w - 0.1, h, 0.101], [0, y, -0.132])
      for (const s of [-1, 1])
        for (const [yc, hc] of [
          [0.6, 0.79],
          [1.72, 1.08],
        ]) {
          this.block(wall, trim, [0.422, hc, 0.052], [s * 0.234, yc, -0.061])
          this.block(wall, paint, [0.368, hc - 0.068, 0.064], [s * 0.234, yc, -0.037])
        }
      this.block(wall, iron, [0.085, 0.28, 0.041], [0.446, 1.05, 0.024])
      this.pipe(
        wall,
        [
          [0.45, 1.12, 0.032],
          [0.45, 1.12, 0.124],
          [0.293, 1.116, 0.13],
        ],
        0.019,
      )
      const name = ['ARŞİV', 'DEPO', 'KAZAN DAİRESİ', 'KAPALI'][bay]
      this.sign(wall, name, [0, 1.935, 0.018], 0.76, 0.176)
    }
  }
  sign(parent: T.Object3D, text: string, at: XYZ, w: number, h: number) {
    const m = this.p.variant('sign ' + text, 'iron', { metalness: 0.13 }, (c, s) => {
      c.fillStyle = '#233c38cc'
      c.fillRect(0, 0, s, s)
      c.strokeStyle = c.fillStyle = '#e4d9b9'
      c.lineWidth = 6
      c.strokeRect(9, 18, s - 18, s - 36)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'bold 200px Arial'
      c.fillText(text, s / 2, s / 2 + 9, s * 0.88)
      speckle(c, s)
    })
    return this.block(parent, m, [w, h, 0.035], at, 0.003)
  }
  arch(parent: T.Group, z: number) {
    const group = put(parent, new T.Group(), 0, 0, z)
    const m = this.p.get('stone'),
      r = 1.52,
      spring = 1.96
    const count = 15
    const point = (a: number, rad: number): [number, number] => [
      Math.cos(a) * rad,
      spring + Math.sin(a) * rad,
    ]
    for (let i = 0; i < count; i++) {
      const a = (i * Math.PI) / count + 0.003,
        b = ((i + 1) * Math.PI) / count - 0.003,
        mid = (a + b) / 2,
        key = i === 7
      const outer = r + (key ? 0.535 : 0.398) + 0.035 * this.rand(),
        inner = key ? r - 0.082 : r
      const g = extrude(
        [
          point(a, inner),
          point(mid, inner),
          point(b, inner),
          point(b, outer),
          point(mid, outer),
          point(a, outer),
        ],
        key ? 0.68 : 0.53 + this.rand() * 0.075,
        0.009,
      )
      const mat = this.p.variant('ashlar' + (i % 4), 'stone', {
        color: [0xcfbfa6, 0xe0dfcf, 0xf1dfc9, 0xafa48d][i % 4],
      })
      mesh(group, g, mat, 0, 0, this.rand() * 0.023)
    }
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const mat = this.p.variant('ashlar' + ((i + 1) % 4), 'stone')
        this.block(
          group,
          mat,
          [0.775, 0.323, 0.553 + this.rand() * 0.038],
          [sign * 1.91, 0.164 + i * 0.327, 0],
          0.015,
        )
      }
      for (const [y, w, h, d] of [
        [0.103, 0.94, 0.206, 0.79],
        [0.25, 0.858, 0.091, 0.709],
        [1.813, 0.854, 0.13, 0.646],
        [1.928, 0.953, 0.109, 0.786],
        [2.02, 0.864, 0.065, 0.679],
      ]) {
        this.block(group, m, [w, h, d], [sign * 1.89, y, 0], 0.014)
      }
      const shape: [number, number][] = [
        [sign * 2.31, spring],
        [sign * 2.31, 4.16],
        [0, 4.16],
      ]
      for (let j = 0; j <= 15; j++)
        shape.push([
          sign * 1.92 * Math.sin((j * Math.PI) / 30),
          spring + 1.92 * Math.cos((j * Math.PI) / 30),
        ])
      mesh(group, extrude(shape, 0.4, 0.004), this.p.get('plaster'), 0, 0, 0)
    }
    return group
  }
}
// Bake static transforms into material batches. Keep moving fittings and actors separate.
export function batch(root: T.Group) {
  root.updateMatrixWorld(true)
  const buckets = new Map<T.Material, T.BufferGeometry[]>()
  const inverse = root.matrixWorld.clone().invert()
  root.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return
    const g: T.BufferGeometry = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, obj.matrixWorld))
    if (!buckets.has(obj.material)) buckets.set(obj.material, [])
    buckets.get(obj.material)!.push(g)
    obj.geometry.dispose()
  })
  root.clear()
  for (const [m, parts] of buckets) {
    const g = mergeGeometries(parts)
    mesh(root, g, m, 0, 0, 0)
    parts.forEach((part) => part.dispose())
  }
}

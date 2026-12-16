import { lathe, type Profile } from '../world/organicGeo'
import { hash } from '../textures/noise'
import type { PbrFactory } from '../textures/pbrFactory'

// Sculpt in metres. The facial pigmentation uses the same landmarks as the relief.
export function portrait(factory: PbrFactory) {
  const profile: Profile = [
    [0, 0],
    [0.004, 0.046],
    [0.019, 0.066],
    [0.04, 0.077],
    [0.062, 0.082],
    [0.09, 0.086],
    [0.11, 0.087],
    [0.122, 0.086],
    [0.143, 0.092],
    [0.174, 0.093],
    [0.202, 0.079],
    [0.228, 0.052],
    [0.24, 0],
  ]
  const rows: Profile = []
  for (let i = 1; i < profile.length; i++) {
    const [y, r] = profile[i - 1],
      [v, w] = profile[i]
    for (let j = 0; j < 5; j++) rows.push([y + ((v - y) * j) / 5, r + ((w - r) * j) / 5])
  }
  rows.push([0.24, 0])
  const geo = lathe(rows, 1.23, 0.0016, 76),
    pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const bump = (a: number, b: number, w: number, h: number) =>
      Math.exp(-(((Math.abs(x) - a) / w) ** 2 + ((y - b) / h) ** 2))
    if (z <= 0) {
      const relief =
        0.016 * bump(0, 0.116, 0.011, 0.032) +
        0.032 * bump(0, 0.088, 0.014, 0.014) +
        0.014 * bump(0.012, 0.082, 0.011, 0.006) +
        0.01 * bump(0.047, 0.092, 0.029, 0.019) -
        0.012 * bump(0.033, 0.118, 0.023, 0.014) +
        0.009 * bump(0.033, 0.134, 0.036, 0.012) +
        0.011 * bump(0, 0.052, 0.03, 0.01) +
        0.02 * bump(0, 0.019, 0.044, 0.02) +
        0.008 * bump(0.065, 0.041, 0.019, 0.04)
      pos.setZ(i, z - relief * Math.min(1, -z * 30))
    } else if (y < 0.08) pos.setZ(i, (z * y) / 0.08)
    geo.attributes.uv.setXY(i, z < 0 ? 0.5 + x / 0.21 : 0.03, y / 0.25)
  }
  geo.computeVertexNormals()
  const mat = factory.variant('Kerem', 'skin', { bumpScale: 0.0005 }, (c, s) => {
    const img = c.getImageData(0, 0, s, s),
      buf = img.data
    for (let i = 0; i < s * s; i++) {
      const x = Math.abs(((i % s) / s - 0.5) * 210),
        y = (1 - Math.floor(i / s) / s) * 250
      const spot = (a: number, b: number, w: number, h: number) =>
        Math.exp(-(((x - a) / w) ** 2 + ((y - b) / h) ** 2))
      const pore = hash(i % s, Math.floor(i / s))
      let value =
        1 - 0.49 * spot(34, 117, 31, 18) - 0.15 * spot(53, 69, 20, 24) - 0.2 * spot(20, 77, 8, 12)
      value -= 0.75 * spot(10, 79, 4, 2.6) + 0.35 * spot(0, 76, 19, 3)
      value -= 0.85 * spot(36, 132 + 4 * Math.sin((x - 19) * 0.082), 26, 3.8 + pore * 2)
      value -= 0.27 * spot(32, 106 + (x - 33) ** 2 * 0.009, 20, 1.6)
      const beard = Math.max(0, Math.min(1, (39 + x * 0.67 - y) / 18))
      value *= 1 - (0.51 + pore * 0.25) * Math.max(beard, spot(13, 65 - x * 0.125, 18, 6))
      value -= 0.62 * spot(0, 53 - 0.004 * x * x, 25, 1.7) + 0.16 * spot(0, 50, 24, 5)
      const eyeY = 117 + 0.063 * (x - 32)
      if (x > 19 && x < 48) {
        const height = 4.4 * Math.sin(((x - 19) * Math.PI) / 29)
        if (Math.abs(y - eyeY) < height + 1.6) value = 0.12
        if (Math.abs(y - eyeY) < height) {
          value = Math.abs(x - 32) < 5.7 ? 0.15 : 1.02
          if (Math.abs(x - 32) < 3.5) value = 0.048
          if (Math.abs(x - 34) < 1.3 && Math.abs(y - 118) < 1.1) value = 1.78
        }
      }
      for (let k = 0; k < 3; k++) buf[4 * i + k] *= Math.max(0.04, value)
    }
    c.putImageData(img, 0, 0)
  })
  return { geo, mat }
}

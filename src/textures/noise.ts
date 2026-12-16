export function rng(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function hash(x: number, y: number, seed = 73) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export const wrap = (x: number, n: number) => ((x % n) + n) % n
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
function gradient(ix: number, iy: number, x: number, y: number, period: number, seed: number) {
  const h = (hash(wrap(ix, period), wrap(iy, period), seed) * 8) | 0
  const a = h < 4 ? x : y,
    b = h < 4 ? y : x
  return (h & 1 ? -a : a) + (h & 2 ? -0.5 * b : 0.5 * b)
}
export function perlin(x: number, y: number, period = 256, seed = 27) {
  const i = Math.floor(x),
    j = Math.floor(y)
  x -= i
  y -= j
  return mix(
    mix(gradient(i, j, x, y, period, seed), gradient(i + 1, j, x - 1, y, period, seed), fade(x)),
    mix(
      gradient(i, j + 1, x, y - 1, period, seed),
      gradient(i + 1, j + 1, x - 1, y - 1, period, seed),
      fade(x),
    ),
    fade(y),
  )
}
export function fbm(x: number, y: number, period = 256, seed = 27, octaves = 5) {
  let sum = 0,
    amp = 0.6
  for (let i = 0; i < octaves; i++) {
    sum += amp * perlin(x, y, period, seed + i)
    x *= 2
    y *= 2
    period *= 2
    amp *= 0.54
  }
  return sum
}
// F2-F1 approaches zero at cell edges. Tile the hashes, not the sample positions.
export function voronoi(x: number, y: number, period = 32, seed = 19) {
  let first = 10,
    second = 10
  const a = Math.floor(x),
    b = Math.floor(y)
  for (let j = b - 1; j <= b + 1; j++)
    for (let i = a - 1; i <= a + 1; i++) {
      const px = wrap(i, period),
        py = wrap(j, period)
      const dx = i + 0.15 + 0.7 * hash(px, py, seed) - x,
        dy = j + 0.15 + 0.7 * hash(px, py, seed + 1) - y
      const d = dx * dx + dy * dy
      if (d < first) {
        second = first
        first = d
      } else if (d < second) second = d
    }
  return Math.sqrt(second) - Math.sqrt(first)
}

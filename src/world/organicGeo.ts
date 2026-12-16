import * as T from 'three'
import { fbm, rng } from '../textures/noise'
export type XYZ = [number, number, number]
export type Profile = [number, number][]
export function deform<G extends T.BufferGeometry>(geo: G, strength = 0.006, scale = 7, seed = 32) {
  const p = geo.getAttribute('position'),
    n = geo.getAttribute('normal')
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const s = strength * fbm((x + z * 0.38) * scale, (y - z * 0.7) * scale, 256, seed, 4)
    p.setXYZ(i, x + n.getX(i) * s, y + n.getY(i) * s, z + n.getZ(i) * s)
  }
  p.needsUpdate = true
  geo.computeVertexNormals()
  return geo
}
export function lathe(profile: Profile, depth = 1, noise = 0.006, segments = 20) {
  const g = new T.LatheGeometry(
    profile.map(([y, r]) => new T.Vector2(r, y)),
    segments,
  )
  g.scale(1, 1, depth)
  return deform(g, noise, 13)
}
export function tube(points: XYZ[], radius: number, steps = 18, sides = 8) {
  return new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
    steps,
    radius,
    sides,
  )
}
export function strip(w: number, h: number, seed = 9) {
  const g = new T.PlaneGeometry(w, h, 12, 14),
    p = g.attributes.position,
    rand = rng(seed)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i) - h / 2,
      t = -y / h
    p.setXYZ(
      i,
      x + w * 0.08 * Math.sin(t * 7),
      y + (t > 0.99 ? rand() * h * 0.11 : 0),
      w * (0.11 * Math.sin(x * 23 + t * 6) + 0.05 * Math.sin(x * 74 + t * 2) + 0.22 * t * t),
    )
  }
  return deform(g, 0.009, 12, seed)
}
export function extrude(path: Profile, depth: number, bevel = 0.008) {
  const shape = new T.Shape(path.map(([x, y]) => new T.Vector2(x, y)))
  shape.closePath()
  const geo = new T.ExtrudeGeometry(shape, {
    depth,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
  })
  geo.translate(0, 0, -depth / 2)
  return geo
}
export function put<G extends T.Object3D>(parent: T.Object3D, obj: G, x = 0, y = 0, z = 0) {
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}
export function mesh(parent: T.Object3D, g: T.BufferGeometry, m: T.Material, ...at: XYZ) {
  const o = put(parent, new T.Mesh(g, m), ...at)
  o.castShadow = o.receiveShadow = true
  return o
}

import { Vector3 } from 'three'
export interface Bounds {
  x0: number
  x1: number
  z0: number
  z1: number
}
export class GridCollision {
  private cells = new Map<string, Bounds[]>()
  private keys(b: Bounds) {
    const list = []
    for (let x = Math.floor(b.x0); x <= b.x1; x++)
      for (let z = Math.floor(b.z0); z <= b.z1; z++) list.push(x + ',' + z)
    return list
  }
  add(x: number, z: number, width: number, depth: number) {
    const b = { x0: x - width / 2, x1: x + width / 2, z0: z - depth / 2, z1: z + depth / 2 }
    for (const k of this.keys(b)) {
      if (!this.cells.has(k)) this.cells.set(k, [])
      this.cells.get(k)!.push(b)
    }
  }
  blocked(x: number, z: number, r = 0.25) {
    const b = { x0: x - r, x1: x + r, z0: z - r, z1: z + r }
    for (const key of this.keys(b))
      for (const o of this.cells.get(key) ?? []) {
        if (b.x1 > o.x0 && b.x0 < o.x1 && b.z1 > o.z0 && b.z0 < o.z1) return true
      }
    return false
  }
  move(p: Vector3, dx: number, dz: number, r = 0.25) {
    const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / (r * 0.5))
    for (let i = 0; i < steps; i++) {
      if (!this.blocked(p.x + dx / steps, p.z, r)) p.x += dx / steps
      if (!this.blocked(p.x, p.z + dz / steps, r)) p.z += dz / steps
    }
  }
  // Sweep from the target to the camera after interpolation, even on fast cuts.
  constrain(target: Vector3, eye: Vector3, radius = 0.15) {
    const steps = Math.ceil(target.distanceTo(eye) / 0.05),
      probe = new Vector3()
    for (let i = 1; i <= steps; i++) {
      probe.lerpVectors(target, eye, i / steps)
      if (this.blocked(probe.x, probe.z, radius)) {
        eye.lerpVectors(target, eye.clone(), (i - 1) / steps)
        break
      }
    }
  }
}

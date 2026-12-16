import * as T from 'three'
import type { PbrFactory } from '../textures/pbrFactory'

export class AtmosphereFX {
  private flakes: T.InstancedMesh
  private matrix = new T.Matrix4()
  constructor(scene: T.Scene, p: PbrFactory) {
    this.flakes = new T.InstancedMesh(
      new T.TetrahedronGeometry(0.006),
      p.variant('cinders', 'paper', { emissive: 0x898570 }),
      1350,
    )
    this.flakes.frustumCulled = false
    scene.add(this.flakes)
  }
  update(t: number, dark: boolean) {
    for (let i = 0; i < this.flakes.count; i++) {
      const y = (i * 2.399 + t * 0.286) % 5.7
      this.matrix.makeTranslation(
        Math.sin(i * 313.25) * 4 + 0.28 * Math.sin(t + i),
        dark ? y : 5.7 - y,
        ((i * 19.433) % 26) - 14 + 0.16 * Math.sin(i + t * 0.75),
      )
      this.flakes.setMatrixAt(i, this.matrix)
    }
    this.flakes.instanceMatrix.needsUpdate = true
  }
}

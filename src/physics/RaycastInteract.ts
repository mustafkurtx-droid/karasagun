import { Raycaster, Vector3, Object3D } from 'three'
import type { GameState } from '../core/GameState'
export interface Interactable {
  id: string
  position: Vector3
  label: string
  requiredItem?: string
  onInteract(state: GameState): void
}
export class RaycastInteract {
  private ray = new Raycaster()
  targets: Interactable[] = []
  blockers: Object3D[] = []
  focus(eye: Vector3, direction: Vector3, range = 2.15) {
    let hit: Interactable | undefined
    for (const t of this.targets) {
      const d = t.position.clone().sub(eye),
        l = d.length()
      if (l > range || direction.dot(d.normalize()) < 0.55) continue
      this.ray.set(eye, d)
      this.ray.far = l - 0.06
      if (this.ray.intersectObjects(this.blockers, false).length) continue
      hit = t
      range = l
    }
    return hit
  }
  use(t: Interactable, state: GameState) {
    if (t.requiredItem && !state.inventory.has(t.requiredItem)) return false
    t.onInteract(state)
    return true
  }
}

import { Group, Vector3, MathUtils } from 'three'
import { AStarGrid, type Cell } from '../ai/AStarGrid'
import type { GridCollision } from '../physics/GridCollision'

export class EnemyBase {
  readonly root = new Group()
  hp = 100
  stun = 0
  private path: Cell[] = []
  private refresh = 0
  private wait = 0.95
  private windup = 0
  private navigation: AStarGrid
  constructor(private grid: GridCollision) {
    this.navigation = new AStarGrid(33, 105, (x, z) =>
      grid.blocked(x / 4 - 4, z / 4 - 14, 0.224) ? Infinity : 1,
    )
  }
  reset(position: number[], hp: number) {
    this.root.position.fromArray(position)
    this.hp = hp
    this.path = []
    this.refresh = this.stun = this.windup = 0
    this.wait = 0.95
    this.root.rotation.y = Math.PI
  }
  private cell(p: Vector3): Cell {
    return [Math.round((p.x + 4) * 4), Math.round((p.z + 14) * 4)]
  }
  clearLine(target: Vector3) {
    const p = this.root.position,
      d = p.distanceTo(target)
    for (let i = 0.09; i < d; i += 0.09) {
      if (
        this.grid.blocked(
          MathUtils.lerp(p.x, target.x, i / d),
          MathUtils.lerp(p.z, target.z, i / d),
          0.04,
        )
      )
        return false
    }
    return true
  }
  hit(damage: number) {
    this.hp = Math.max(0, this.hp - damage)
    this.stun = 0.48
    this.windup = 0
    this.wait = 0.64
  }
  protected pursue(dt: number, t: number, target: Vector3) {
    this.stun = Math.max(0, this.stun - dt)
    if (!this.hp || this.stun > 0) return 0
    const p = this.root.position,
      d = p.distanceTo(target)
    this.wait -= dt
    this.refresh -= dt
    if (this.refresh <= 0) {
      this.refresh = 0.34
      this.path = this.navigation.find(this.cell(p), this.cell(target)).slice(1)
    }
    const next = this.path[0]
    const goal = next && d > 1 ? new Vector3(next[0] / 4 - 4, 0, next[1] / 4 - 14) : target.clone()
    const v = goal.sub(p)
    if (v.length() < 0.107) this.path.shift()
    const delta = Math.atan2(-v.x, -v.z) - this.root.rotation.y
    this.root.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * 11))
    if (this.windup > 0) {
      this.windup -= dt
      if (this.windup <= 0 && d < 1.51 && this.clearLine(target)) return 19
    } else if (d > 1.04) {
      v.normalize().multiplyScalar(dt * (1.02 + 0.42 * Math.sin(t * 7) + 0.25 * Math.sin(t * 13)))
      this.grid.move(p, v.x, v.z, 0.215)
    } else if (this.wait <= 0 && this.clearLine(target)) {
      this.windup = 0.51
      this.wait = 2.04
    }
    return 0
  }
  get striking() {
    return this.windup > 0
  }
}

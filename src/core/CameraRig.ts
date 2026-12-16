import { Euler, MathUtils, PerspectiveCamera, Vector3 } from 'three'
import type { GridCollision } from '../physics/GridCollision'

const up = new Vector3(0, 1, 0)

export class CameraRig {
  yaw = 0
  pitch = -0.05
  distance = 1.14
  private targetYaw = 0
  private targetPitch = -0.05
  private targetDistance = 1.14
  private first = true
  private readonly anchor = new Vector3()
  private readonly desired = new Vector3()
  private readonly rotation = new Euler(0, 0, 0, 'YXZ')

  constructor(
    private camera: PerspectiveCamera,
    private grid: GridCollision,
  ) {}

  reset(yaw = 0) {
    this.yaw = this.targetYaw = yaw
    this.targetPitch = this.pitch = -0.05
    this.targetDistance = this.distance = 1.14
    this.first = true
  }

  look(dx: number, dy: number) {
    this.targetYaw -= dx * 0.0038
    this.targetPitch = MathUtils.clamp(this.targetPitch - dy * 0.0032, -0.58, 0.46)
  }

  zoom(deltaY: number) {
    if (!deltaY) return
    this.targetDistance = MathUtils.clamp(
      this.targetDistance + MathUtils.clamp(deltaY * 0.0012, -0.46, 0.46),
      0.86,
      1.32,
    )
  }

  orient(move: Vector3, dt: number) {
    this.yaw = MathUtils.damp(this.yaw, this.targetYaw, 16, dt)
    this.pitch = MathUtils.damp(this.pitch, this.targetPitch, 16, dt)
    this.distance = MathUtils.damp(this.distance, this.targetDistance, 12, dt)
    move.applyAxisAngle(up, this.yaw)
  }

  update(p: Vector3, dt = 1 / 60) {
    this.anchor.set(p.x, p.y + 1.54, p.z)
    const cosYaw = Math.cos(this.yaw),
      sinYaw = Math.sin(this.yaw)
    const downT = MathUtils.clamp(-this.pitch / 0.52, 0, 1)
    const upT = MathUtils.clamp(this.pitch / 0.46, 0, 1)
    const effBack = MathUtils.lerp(this.distance, 0.16, Math.pow(downT, 0.8))
    const shoulder =
      MathUtils.lerp(0.5, 0.58, downT) * MathUtils.clamp((this.distance - 0.5) / 0.64, 0.72, 1.08)
    const desiredY = MathUtils.clamp(
      p.y + 1.66 + downT * 0.12 - upT * 0.1,
      p.y + 1.54,
      Math.min(3.65, p.y + 1.82),
    )
    this.desired.set(
      p.x + cosYaw * shoulder + sinYaw * effBack,
      desiredY,
      p.z - sinYaw * shoulder + cosYaw * effBack,
    )
    this.grid.constrain(this.anchor, this.desired, 0.16)
    if (this.first) {
      this.camera.position.copy(this.desired)
      this.first = false
    } else {
      const targetDistSq = this.anchor.distanceToSquared(this.desired)
      const currentDistSq = this.anchor.distanceToSquared(this.camera.position)
      const rate = targetDistSq < currentDistSq ? 24 : 14
      const alpha = 1 - Math.exp(-rate * dt)
      this.camera.position.lerp(this.desired, alpha)
    }
    this.camera.quaternion.setFromEuler(this.rotation.set(this.pitch, this.yaw, 0))
  }
}

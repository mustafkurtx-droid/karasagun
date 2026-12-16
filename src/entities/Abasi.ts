import * as T from 'three'
import { EnemyBase } from './EnemyBase'
import { mesh, put, lathe, tube, strip, type Profile, type XYZ } from '../world/organicGeo'
import type { PbrFactory } from '../textures/pbrFactory'
import type { GridCollision } from '../physics/GridCollision'
import { carsi } from '../data/levels.json'
import { rng } from '../textures/noise'

export class Abasi extends EnemyBase {
  private spine = put(this.root, new T.Group(), 0, 1, 0)
  private neck = put(this.spine, new T.Group(), -0.069, 0.724, -0.066)
  private shoulder = put(this.spine, new T.Group(), 0.244, 0.551, 0)
  private legs: T.Group[] = []
  private next = 1
  private jerk = 0
  private random = rng(461)
  constructor(grid: GridCollision, p: PbrFactory) {
    super(grid)
    this.root.name = 'Abası'
    this.root.position.fromArray(carsi.enemy)
    this.root.visible = false
    this.root.rotation.y = Math.PI
    const ash = p.variant('sickly', 'stone', { color: 0xb3b6af, bumpScale: 0.006 }, (c, s) => {
      const rand = rng(13)
      for (let i = 0; i < 32; i++) {
        const x = rand() * s
        c.beginPath()
        c.strokeStyle = '#451b1c70'
        c.lineWidth = rand() * 5
        c.moveTo(x, 0)
        for (let j = 1; j <= 25; j++) c.lineTo(x + rand() * 55, (j * s) / 25)
        c.stroke()
      }
    })
    const bone = p.variant('calcified', 'paper', { color: 0xc7beab, bumpScale: 0.003 })
    const dark = p.variant('hollows', 'leather', { color: 0x301e1a })
    const sculpt = (parent: T.Group, profile: Profile, depth: number, at: XYZ, m = ash) =>
      mesh(parent, lathe(profile, depth, 0.026, 15), m, ...at)
    const strand = (parent: T.Group, points: XYZ[], r: number, m = bone) =>
      mesh(parent, tube(points, r, 14, 7), m, 0, 0, 0)
    sculpt(
      this.spine,
      [
        [-0.147, 0],
        [-0.076, 0.149],
        [0, 0.162],
        [0.151, 0.095],
        [0.234, 0.101],
        [0.31, 0.166],
        [0.45, 0.222],
        [0.551, 0.256],
        [0.61, 0.205],
        [0.67, 0.078],
        [0.754, 0.052],
        [0.79, 0],
      ],
      0.68,
      [0, 0, 0],
    )
    for (let i = 0; i < 7; i++) {
      const y = 0.282 + i * 0.043,
        w = 0.153 + i * 0.012
      strand(
        this.spine,
        [
          [-w, y + 0.04, 0],
          [-w * 0.68, y - 0.025, -0.095],
          [0, y + 0.007, -0.118 - 0.006 * i],
          [w * 0.62, y - 0.023, -0.107],
          [w, y + 0.049, 0.02],
        ],
        0.011 + i * 0.0007,
      )
    }
    strand(
      this.spine,
      [
        [0.033, 0.19, -0.074],
        [0.006, 0.4, -0.153],
        [-0.03, 0.62, -0.117],
        [-0.069, 0.744, -0.082],
      ],
      0.017,
    )
    sculpt(
      this.neck,
      [
        [-0.049, 0],
        [-0.033, 0.046],
        [0.014, 0.057],
        [0.055, 0.085],
        [0.093, 0.106],
        [0.139, 0.078],
        [0.164, 0.106],
        [0.225, 0.103],
        [0.267, 0.074],
        [0.294, 0],
      ],
      1.26,
      [0, 0.041, -0.067],
    )
    for (const side of [-1, 1]) {
      const socket = sculpt(
        this.neck,
        [
          [-0.033, 0],
          [0, 0.031],
          [0.019, 0.026],
          [0.039, 0],
        ],
        0.69,
        [side * 0.041, 0.174, -0.17],
        dark,
      )
      socket.rotation.z = side * 0.45
      strand(
        this.neck,
        [
          [side * 0.079, 0.13, -0.13],
          [side * 0.063, 0.039, -0.16],
          [0, 0.012, -0.18],
        ],
        0.013,
      )
      const hip = put(this.root, new T.Group(), side * 0.103, 0.99, 0.016)
      this.legs.push(hip)
      sculpt(
        hip,
        [
          [-0.52, 0],
          [-0.49, 0.066],
          [-0.426, 0.058],
          [-0.32, 0.079],
          [-0.132, 0.092],
          [0.021, 0.069],
          [0.04, 0],
        ],
        0.91,
        [0, 0, 0],
      )
      strand(
        hip,
        [
          [0, -0.418, 0.015],
          [side * 0.04, -0.56, 0.125],
          [side * 0.066, -0.809, 0.039],
          [side * 0.081, -0.927, -0.036],
        ],
        0.041,
        ash,
      )
      strand(
        hip,
        [
          [side * 0.082, -0.925, -0.028],
          [side * 0.083, -0.947, -0.086],
          [side * 0.119, -0.942, -0.21],
        ],
        0.037,
        dark,
      )
      for (let i = 0; i < 4; i++) {
        const rag = mesh(
          this.spine,
          strip(0.126, 0.24 + this.random() * 0.337, i + 13),
          p.get('cloth'),
          side * (0.034 + 0.041 * i),
          0.02,
          -0.109,
        )
        rag.rotation.z = side * 0.162
        rag.rotation.y = side * i * 0.37
      }
    }
    sculpt(
      this.neck,
      [
        [-0.044, 0],
        [-0.017, 0.035],
        [0.027, 0.033],
        [0.056, 0],
      ],
      0.43,
      [0, 0.071, -0.173],
      dark,
    )
    sculpt(
      this.spine,
      [
        [-0.129, 0.019],
        [-0.105, 0.054],
        [0.02, 0.073],
        [0.079, 0],
      ],
      0.82,
      [-0.216, 0.531, 0],
    )
    strand(
      this.shoulder,
      [
        [0, 0, 0],
        [0.092, -0.239, 0.034],
        [0.185, -0.48, 0.227],
        [0.202, -0.516, 0.223],
      ],
      0.063,
      ash,
    )
    strand(
      this.shoulder,
      [
        [0.185, -0.48, 0.226],
        [0.153, -0.73, -0.007],
        [0.094, -1.065, -0.271],
      ],
      0.049,
      ash,
    )
    for (let i = 0; i < 5; i++)
      strand(
        this.shoulder,
        [
          [0.091, -1.024, -0.25],
          [0.016 + i * 0.034, -1.158, -0.314],
          [i * 0.032, -1.265, -0.414],
        ],
        0.012,
      )
  }
  update(dt: number, t: number, target: T.Vector3) {
    const damage = this.pursue(dt, t, target)
    if (t > this.next) {
      this.next = t + 0.41 + this.random() * 1.71
      this.jerk = 0.167
    }
    this.jerk = Math.max(0, this.jerk - dt)
    const spasm = this.jerk * Math.sin(t * 54),
      step = Math.sin(t * 6 + 0.47 * Math.cos(t * 3.4))
    this.root.position.y = this.hp ? 0 : Math.max(-1.17, this.root.position.y - dt * 1.72)
    this.spine.rotation.set(
      -0.282 + 0.047 * step + this.stun * 1.41,
      0.204 * step,
      0.162 + 0.071 * step + spasm,
    )
    this.neck.rotation.set(-0.27 + spasm * 3, 0.233 + spasm * 5, -0.37 + spasm * 4)
    this.shoulder.rotation.set(this.striking ? 1.36 : 0.17 - 0.26 * step, spasm, 0.184 + spasm)
    this.legs[0].rotation.x = 0.34 * step
    this.legs[1].rotation.x = -0.213 * step
    if (!this.hp && this.root.position.y <= -1.16) this.root.visible = false
    return damage
  }
}

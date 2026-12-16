import * as T from 'three'
import { ArchitectureKit, batch } from './architectureKit'
import { deform, mesh, put, type XYZ } from './organicGeo'
import { PbrFactory, speckle } from '../textures/pbrFactory'
import { rng } from '../textures/noise'
import { GridCollision } from '../physics/GridCollision'
import { RaycastInteract } from '../physics/RaycastInteract'
import { passage } from '../data/levels.json'

export class Passage {
  readonly grid = new GridCollision()
  readonly interact = new RaycastInteract()
  readonly kit: ArchitectureKit
  readonly masonry = new T.Group()
  readonly fixture = new T.Group()
  private rand = rng(1997)
  private cinders: T.InstancedMesh
  private bulb: T.PointLight
  constructor(
    readonly scene: T.Scene,
    readonly p: PbrFactory,
  ) {
    const kit = (this.kit = new ArchitectureKit(p)),
      g = this.masonry
    scene.add(g)
    scene.background = new T.Color(0x566164)
    scene.fog = new T.FogExp2(0x566164, 0.112)
    scene.add(new T.HemisphereLight(0xffebcc, 0x6f7876, 0.24))
    const floor = p.get('cobble'),
      iron = p.get('iron'),
      stone = p.get('stone')
    for (const z of passage.bays) {
      kit.block(g, floor, [4.62, 0.12, 4.6], [0, -0.061, z], 0)
      kit.block(g, p.get('plaster'), [4.62, 0.19, 4.6], [0, 4.218, z], 0)
      for (const s of [-1, 1]) {
        kit.wall(
          g,
          [s * 2.3, 0, z],
          (-s * Math.PI) / 2,
          s === 1 ? 'window' : 'door',
          passage.bays.indexOf(z),
        )
        kit.block(g, p.get('wood'), [0.186, 0.24, 4.6], [s * 1.33, 4.015, z])
      }
      kit.block(g, p.get('wood'), [4.58, 0.25, 0.24], [0, 3.987, z + 0.57])
      kit.cable(g, [-1.16, 3.48, z + 2.32], [0.46, 3.45, z - 2.32], 0.85)
      kit.cable(g, [-1.1, 3.4, z + 2.32], [0.42, 3.45, z - 2.32], 0.96, 0.014)
      kit.pipe(
        g,
        [
          [-2.18, 3.6, z + 2.3],
          [-2.18, 3.6, z],
          [-2.18, 3.6, z - 2.3],
        ],
        0.069,
      )
      kit.pipe(
        g,
        [
          [-1.96, 3.6, z + 2.3],
          [-1.96, 3.6, z],
          [-1.96, 3.6, z - 2.3],
        ],
        0.031,
      )
      kit.cable(g, [-2.14, 3.55, z + 2.3], [-2.14, 3.59, z - 2.3], 0.54, 0.019)
      put(scene, new T.PointLight(0xb7e3ff, 13, 5.8), 1.83, 2.17, z - 0.12)
      const id = 'door' + z
      this.interact.targets.push({
        id,
        position: new T.Vector3(-2.16, 1.36, z),
        label: 'Kapıyı yokla',
        onInteract: (s) => {
          s.flags[id] = true
        },
      })
    }
    for (const x of [-2.5, 2.5]) this.grid.add(x, 0, 0.88, 24)
    this.grid.add(0, 8.72, 5, 0.52)
    this.grid.add(0, -10.39, 5, 0.58)
    this.grid.add(0, -10.045, 2, 0.67)
    for (const z of passage.arches) {
      kit.arch(g, z)
      for (const s of [-1, 1]) this.grid.add(1.928 * s, z, 1.04, 0.81)
    }
    for (const z of [-10.4, 8.72]) kit.wall(g, [0, 0, z], z > 0 ? Math.PI : 0, 'solid', 0)
    kit.block(g, p.get('cistern'), [1.51, 2.37, 0.25], [0, 1.197, -10.23], 0.037)
    for (let i = 0; i < 3; i++) {
      kit.block(g, stone, [1.95 - i * 0.14, 0.11, 0.51], [0, 0.053 + i * 0.107, -9.97 - i * 0.087])
    }
    this.interact.targets.push({
      id: 'seal',
      label: 'Damgayı incele',
      position: new T.Vector3(0, 1.46, -10.06),
      onInteract: (s) => {
        s.flags.seal = true
      },
    })
    // A hand-painted municipal sign and the chipped inscription on the pier.
    kit.sign(g, 'TAŞ GEÇİT', [-1.887, 1.553, 3.731], 0.677, 0.212).rotation.z = 0.035
    const number = p.variant('inscription', 'stone', {}, (c, s) => {
      c.fillStyle = '#642919dc'
      c.textAlign = 'center'
      c.font = 'bold 246px Georgia'
      c.fillText('17', s / 2, 335)
      speckle(c, s)
    })
    kit.block(g, number, [0.322, 0.29, 0.071], [-1.858, 1.222, 3.726]).rotation.z = -0.073
    kit.block(g, p.get('cistern'), [0.54, 0.71, 0.076], [1.902, 1.316, 3.715]).rotation.z = 0.034
    this.interact.targets.push({
      id: 'mark',
      label: 'Damgayı incele',
      position: new T.Vector3(1.9, 1.32, 3.8),
      onInteract: (s) => {
        s.flags.mark = true
      },
    })
    this.bulb = this.sconce([-1.63, 2.31, 3.88])
    this.sconce([1.66, 2.24, -5.24])
    this.fluorescent()
    this.radiator(5.58)
    this.bench(0.85)
    this.debris()
    const wire = kit.pipe(
      g,
      [
        [1.96, 3.67, 3.83],
        [1.85, 3.24, 3.82],
        [1.53, 3.21, 3.82],
        [1.18, 2.94, 3.75],
        [1.04, 2.38, 3.73],
        [1.09, 2.06, 3.74],
      ],
      0.019,
      iron,
    )
    wire.rotation.z = -0.054
    kit.cable(g, [-1.89, 3.86, 3.83], [1.93, 3.72, 3.79], 0.66, 0.014)
    kit.cable(g, [-1.94, 3.69, 3.79], [1.93, 3.71, 3.79], 0.58, 0.009)
    kit.cable(g, [-1.95, 3.61, 3.79], [1.84, 3.76, 3.79], 0.42, 0.012)
    kit.pipe(
      g,
      [
        [-2.14, 0.12, 4.08],
        [-2.1, 1.72, 4.08],
        [-2.12, 2.55, 4.08],
        [-2.08, 3.36, 4.04],
        [-1.91, 3.56, 3.97],
      ],
      0.056,
    )
    for (const y of [0.24, 0.81, 2.34, 3.1]) kit.block(g, iron, [0.178, 0.085, 0.178], [-2.1, y, 4.08])
    const poster = p.variant('notice', 'paper', {}, (c, s) => {
      c.textAlign = 'center'
      c.fillStyle = '#452920'
      c.font = 'bold 65px Georgia'
      c.fillText('DİKKAT', 256, 84)
      c.font = 'bold 30px Arial'
      c.fillText('SU BASKINI TEHLİKESİ', 256, 147)
      c.font = '23px Georgia'
      c.fillText('Geçit ikinci bir emre kadar', 256, 220)
      c.fillText('kullanıma kapatılmıştır.', 256, 254)
      c.fillText('BELEDİYE REİSLİĞİ', 256, 395)
      c.strokeStyle = '#7b301f'
      c.lineWidth = 6
      c.beginPath()
      c.arc(358, 412, 63, 0, 7)
      c.stroke()
      speckle(c, s)
    })
    const note = kit.block(g, poster, [0.5, 0.68, 0.008], [-1.896, 0.905, -0.854], 0)
    note.rotation.z = -0.098
    batch(g)
    this.interact.blockers = g.children
    this.cinders = new T.InstancedMesh(
      new T.TetrahedronGeometry(0.0055),
      p.variant('ash', 'paper', { emissive: 0x877b60 }),
      480,
    )
    this.cinders.frustumCulled = false
    scene.add(this.cinders)
  }
  private sconce([x, y, z]: XYZ) {
    const g = this.masonry,
      k = this.kit,
      m = this.p.get('iron')
    const glass = this.p.variant('amber lamp', 'glass', { emissive: 0xffae53, emissiveIntensity: 4 })
    k.block(g, m, [0.21, 0.4, 0.09], [x, y, z - 0.167])
    k.block(g, glass, [0.125, 0.253, 0.088], [x, y, z - 0.093], 0.04)
    for (let i = -2; i <= 2; i++)
      k.pipe(
        g,
        [
          [x - 0.09, y + i * 0.054, z - 0.14],
          [x - 0.071, y + i * 0.054, z - 0.041],
          [x + 0.063, y + i * 0.054, z - 0.041],
          [x + 0.09, y + i * 0.054, z - 0.14],
        ],
        0.008,
      )
    for (const dx of [-0.034, 0.034])
      k.pipe(
        g,
        [
          [x + dx, y - 0.149, z - 0.06],
          [x + dx, y, z - 0.033],
          [x + dx, y + 0.149, z - 0.06],
        ],
        0.006,
      )
    k.block(g, m, [0.263, 0.045, 0.241], [x, y + 0.171, z - 0.103])
    return put(this.scene, new T.PointLight(0xffa153, 10, 4.75), x, y, z + 0.122)
  }
  private fluorescent() {
    const k = this.kit,
      g = put(this.scene, this.fixture, 0.34, 3.9, 0.24),
      m = this.p.get('iron')
    for (const side of [-1, 1])
      k.pipe(
        g,
        [
          [side * 0.56, 0, 0],
          [side * 0.56, -0.52, 0],
          [side * 0.56, -0.91, 0],
        ],
        0.008,
      )
    k.block(g, m, [1.41, 0.095, 0.216], [0, -0.927, 0])
    k.pipe(
      g,
      [
        [-0.648, -0.996, 0.05],
        [0, -0.996, 0.05],
        [0.648, -0.996, 0.05],
      ],
      0.026,
      this.p.variant('fluorescent', 'glass', { emissive: 0xcde8dc, emissiveIntensity: 2.2 }),
    )
    k.pipe(
      g,
      [
        [-0.65, -0.993, -0.044],
        [-0.54, -1.09, -0.044],
        [-0.31, -1.33, -0.04],
      ],
      0.021,
      this.p.get('glass'),
    )
    put(g, new T.PointLight(0xa5e4d7, 5, 4.42), 0, -1.12, 0)
  }
  private radiator(z: number) {
    const g = this.masonry,
      k = this.kit,
      m = this.p.variant('oxidised', 'iron', { color: 0xbcaa92 })
    for (let i = -7; i <= 7; i++) k.block(g, m, [0.193, 0.81, 0.078], [2.059, 0.567, z + i * 0.1], 0.036)
    for (const y of [0.27, 0.86])
      k.pipe(
        g,
        [
          [2.09, y, z - 0.93],
          [2.09, y, z],
          [2.09, y, z + 0.93],
          [2.09, y - 0.12, z + 1.07],
          [2.09, 0.04, z + 1.07],
        ],
        0.037,
      )
    this.grid.add(2.1, z, 0.4, 1.85)
  }
  private bench(z: number) {
    const g = put(this.masonry, new T.Group(), 1.724, 0.061, z),
      k = this.kit,
      m = this.p.get('wood')
    g.rotation.set(0.016, 0.137, -0.078)
    for (let j = -1; j <= 1; j++)
      k.block(g, m, [0.137, 0.046, 1.9], [j * 0.15, 0.44, 0]).rotation.x = 0.017 * j
    for (const s of [-1, 1]) {
      k.pipe(
        g,
        [
          [-0.22, 0, s * 0.7],
          [-0.186, 0.376, s * 0.7],
          [0, 0.4, s * 0.7],
          [0.18, 0.368, s * 0.7],
          [0.22, 0, s * 0.7],
        ],
        0.027,
      )
      k.pipe(
        g,
        [
          [0.187, 0.24, s * 0.7],
          [0.21, 0.58, s * 0.7],
          [0.282, 1, s * 0.7],
        ],
        0.02,
      )
    }
    for (const y of [0.68, 0.88])
      k.block(g, m, [0.058, 0.167, 1.94], [0.16 + (y - 0.6) * 0.155, y, 0]).rotation.z = -0.154
    this.grid.add(1.8, z, 0.749, 2.09)
  }
  private debris() {
    const m = this.p.get('stone'),
      random = this.rand
    const rubble = new T.InstancedMesh(deform(new T.DodecahedronGeometry(1), 0.25), m, 246)
    const dummy = new T.Object3D()
    for (let i = 0; i < rubble.count; i++) {
      const scale = 0.015 + random() ** 3 * 0.117
      dummy.position.set(
        (random() < 0.5 ? -1 : 1) * (2.21 - random() ** 2 * 1.04),
        0.015,
        random() * 17 - 10,
      )
      dummy.scale.set(scale, 0.52 * scale, scale * 1.42)
      dummy.rotation.set(random(), random() * 7, random())
      dummy.updateMatrix()
      rubble.setMatrixAt(i, dummy.matrix)
    }
    this.scene.add(rubble)
    rubble.receiveShadow = rubble.castShadow = true
    const wet = this.p.variant('standing water', 'cobble', {
      roughness: 0.32,
      bumpScale: 0.007,
      color: 0xc6caca,
      metalness: 0.08,
    })
    for (let i = 0; i < 22; i++) {
      const geo = new T.CircleGeometry(1, 44),
        pos = geo.attributes.position
      for (let j = 1; j < pos.count; j++) {
        const s = 0.82 + random() * 0.13 + 0.079 * Math.sin(j * 0.67)
        pos.setXYZ(j, pos.getX(j) * s, pos.getY(j) * s, 0)
      }
      const pool = mesh(
        this.masonry,
        geo,
        wet,
        random() * 3.8 - 1.9,
        0.002 + i * 0.00008,
        random() * 16 - 9,
      )
      pool.rotation.x = -Math.PI / 2
      pool.scale.set(0.26 + random() * 0.46, 0.21 + random() * 0.77, 1)
      // Continue the adjacent stone courses under the water film.
      for (let j = 0; j < pos.count; j++) {
        geo.attributes.uv.setXY(
          j,
          0.5 + (pool.position.x + pos.getX(j) * pool.scale.x) / 4.62,
          0.5 + (5.7 - pool.position.z + pos.getY(j) * pool.scale.y) / 4.6,
        )
      }
    }
    for (let i = 0; i < 12; i++) {
      const page = this.kit.block(
        this.masonry,
        this.p.get('paper'),
        [0.16, 0.003, 0.23],
        [(i % 2 ? 1 : -1) * (0.45 + random() * 1.42), 0.008 + i * 0.0002, random() * 12 - 6],
        0,
      )
      page.rotation.y = random() * 5
    }
  }
  update(t: number) {
    this.bulb.intensity = 10 + 0.17 * Math.sin(t * 29) + 0.11 * Math.sin(t * 47)
    this.fixture.rotation.z = 0.126 + 0.04 * Math.sin(t * 1.72)
    const mat = new T.Matrix4()
    for (let i = 0; i < this.cinders.count; i++) {
      mat.makeTranslation(
        Math.sin(i * 74) * 2 + 0.12 * Math.sin(t + i),
        4 - ((i * 13.53 + t * 0.19) % 4),
        ((i * 23.711) % 17) - 10 + 0.12 * Math.sin(t * 0.54 + i),
      )
      this.cinders.setMatrixAt(i, mat)
    }
    this.cinders.instanceMatrix.needsUpdate = true
  }
}

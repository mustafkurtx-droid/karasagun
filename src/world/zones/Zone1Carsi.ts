import * as T from 'three'
import { GridCollision } from '../../physics/GridCollision'
import { RaycastInteract } from '../../physics/RaycastInteract'
import { PbrFactory } from '../../textures/pbrFactory'
import { AtmosphereFX } from '../../vfx/AtmosphereFX'
import { ArchitectureKit, batch } from '../architectureKit'
import { mesh, put } from '../organicGeo'
import { RealmManager } from '../RealmManager'
import { carsi } from '../../data/levels.json'
import { courtyard, street } from './Market'
import { telephone, toros } from './StreetProps'

export class Zone1Carsi {
  grid = new GridCollision()
  interact = new RaycastInteract()
  realm: RealmManager
  private ash: AtmosphereFX
  private phone = new T.Group()
  constructor(scene: T.Scene, p: PbrFactory) {
    const k = new ArchitectureKit(p),
      g = put(scene, new T.Group()),
      ruins = put(scene, new T.Group())
    const iron = p.get('iron'),
      stone = p.get('stone')
    for (let i = 0; i < 6; i++)
      for (const x of [-2.25, 2.25]) {
        k.block(g, p.get('cobble'), [4.5, 0.052, 4.5], [x, -0.026, 9.75 - i * 4.5], 0)
        k.block(ruins, iron, [4.5, 0.1, 4.5], [x, -0.46, 9.75 - i * 4.5], 0)
      }
    for (const side of [-1, 1]) {
      // Carry the paving behind the recessed courtyard grilles.
      k.block(g, stone, [1.28, 0.21, 11.6], [side * 4.84, -0.106, -8.58], 0)
    }
    street(g, k)
    courtyard(g, k)
    toros(g, k)
    const booth = telephone(g, k)
    booth.updateWorldMatrix(true, false)
    put(scene, this.phone).position.copy(booth.localToWorld(new T.Vector3(0.154, 0.72, 0.54)))
    const black = p.get('leather')
    k.pipe(
      this.phone,
      [
        [-0.134, 0.129, 0],
        [-0.057, 0.028, 0.042],
        [0.08, -0.098, 0],
      ],
      0.026,
      black,
    )
    for (const s of [-1, 1])
      k.block(this.phone, black, [0.088, 0.101, 0.08], [s * 0.118 - 0.024, -s * 0.117, 0], 0.031)
    for (const s of [-1, 1]) {
      this.grid.add(s * 4.55, -1.1, 1.12, 27)
      this.grid.add(s * 2.94, carsi.arch, 3.08, 0.87)
      for (const z of [7.2, -0.9]) this.grid.add(s * 3.5, z, 0.24, 0.26)
      for (const z of [-3, -7.56, -12.16]) {
        this.grid.add(s * 3.99, z, 0.73, 1.24)
        k.block(ruins, p.get('cistern'), [0.122, 2.6, 1.23], [s * 3.861, 1.45, z]).rotation.y = -s * 0.071
      }
      for (const z of [-3.44, -2.55, -13.51]) {
        k.block(ruins, p.get('cistern'), [0.672, 1.23, 0.124], [s * 1.9, 1.104, z])
        for (let j = 0; j < 7; j++)
          k.pipe(
            ruins,
            [
              [s * (1.52 + j * 0.13), 3.93, z],
              [s * (1.45 + j * 0.14), 3.43, z],
              [s * (1.45 + j * 0.14), 2.05 + k.rand(), z],
            ],
            0.018,
          )
      }
    }
    for (let i = 0; i < 125; i++) {
      const sign = i % 2 ? 1 : -1,
        z = k.rand() * 23 - 13
      const rock = mesh(
        g,
        new T.DodecahedronGeometry(0.034 + k.rand() * 0.142),
        stone,
        sign * (3.017 + k.rand() * 0.827),
        0.045,
        z,
      )
      rock.scale.y = 0.36 + k.rand() * 0.46
      rock.rotation.y = k.rand() * Math.PI
    }
    for (const [x, z, w, d] of [
      [0, 12, 9, 0.6],
      [0, -14.31, 9, 1.1],
      [2.26, 5.45, 2.09, 4.49],
      [-2.48, 4.55, 1.277, 1.277],
      [-2.7, 6.53, 0.17, 0.17],
      [carsi.desk[0], carsi.desk[2], 1.72, 0.95],
      [2.67, -8.96, 0.21, 0.21],
    ])
      this.grid.add(x, z, w, d)
    for (const [id, label, x, y, z] of [
      ['car', 'Bagajı ara', 2.22, 1, 7.82],
      ['phone', 'Ahizeyi kaldır', -1.84, 1, 5.186],
      ['desk', 'Deftere kaydet', -1.14, 1.08, -4.91],
      ['gate', 'Damgayı incele', 0, 1.34, -13.74],
      ['sign', 'Tabelayı oku', -2.63, 1.88, 6.678],
    ] as const) {
      this.interact.targets.push({
        id,
        label,
        position: new T.Vector3(x, y, z),
        onInteract: (state) => {
          state.flags[id] = true
        },
      })
    }
    const wet = p.variant('wet stones', 'cobble', {
      roughness: 0.31,
      bumpScale: 0.012,
      metalness: 0.12,
      color: 0x9faaaa,
    })
    for (let i = 0; i < 26; i++) {
      const x = k.rand() * 5.6 - 2.8,
        z = k.rand() * 24 - 13
      const geo = new T.CircleGeometry(1, 38),
        pos = geo.attributes.position
      const width = 0.27 + k.rand() * 0.54,
        depth = 0.22 + k.rand() * 1.17
      for (let j = 0; j < pos.count; j++) {
        const scale = 0.74 + 0.17 * Math.sin(j * 0.849) + 0.15 * k.rand()
        const dx = pos.getX(j) * scale * width,
          dz = pos.getY(j) * scale * depth
        pos.setXYZ(j, dx, dz, 0)
        geo.attributes.uv.setXY(j, (x + dx) / 4.5, 0.5 + (9.75 - z + dz) / 4.5)
      }
      mesh(g, geo, wet, x, 0.002 + i * 0.00009, z).rotation.x = -Math.PI / 2
    }
    // Soft contact under large objects. The mask fades out before the edge of each plane.
    const contact = p.variant('contact', 'leather', {
      color: 0x0d0906,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
    const mask = document.createElement('canvas')
    mask.width = mask.height = 512
    const ctx = mask.getContext('2d')!
    const gradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 256)
    gradient.addColorStop(0, 'white')
    gradient.addColorStop(0.58, '#d5d5d5')
    gradient.addColorStop(1, 'black')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 512, 512)
    contact.alphaMap = new T.CanvasTexture(mask)
    for (const [x, z, w, d, rotation] of [
      [2.26, 5.45, 3.11, 6.23, 0.19],
      [-2.48, 4.55, 2.16, 2.22, 0.56],
      [carsi.desk[0], carsi.desk[2], 2.41, 1.66, 0.104],
    ]) {
      const shade = mesh(g, new T.PlaneGeometry(w, d), contact, x, 0.011, z)
      shade.rotation.set(-Math.PI / 2, rotation, 0, 'YXZ')
    }
    batch(g)
    batch(ruins)
    for (const surface of g.children)
      if (surface instanceof T.Mesh && surface.material === contact) surface.castShadow = false
    this.ash = new AtmosphereFX(scene, p)
    this.realm = new RealmManager(scene, p, g, ruins)
  }
  update(t: number, dark: boolean) {
    this.ash.update(t, dark)
    this.phone.rotation.z = 0.36 * Math.sin(t * 2.72)
  }
}

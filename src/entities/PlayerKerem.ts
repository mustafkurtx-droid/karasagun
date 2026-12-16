import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import keremURL from '../assets/Kerem.glb?url&inline'
import { lathe, mesh, put, strip, tube, type Profile, type XYZ } from '../world/organicGeo'
import { rng } from '../textures/noise'
import type { PbrFactory } from '../textures/pbrFactory'
import type { GridCollision } from '../physics/GridCollision'

type Body = T.SkinnedMesh<T.BufferGeometry, T.MeshStandardMaterial>
export async function loadKerem() {
  // Decode the embedded asset directly so the offline build never requests a file.
  const bytes = Uint8Array.from(atob(keremURL.slice(keremURL.indexOf(',') + 1)), (c) => c.charCodeAt(0))
  const { scene } = await new GLTFLoader().parseAsync(bytes.buffer, '')
  const body = scene.getObjectByName('KeremPSX') as Body
  if (!body?.isSkinnedMesh || !body.material.map) throw Error('Kerem modeli yüklenemedi.')
  body.castShadow = body.receiveShadow = true
  body.material.color.setScalar(1.8)
  body.material.emissiveMap = body.material.map
  body.material.emissive.setScalar(0.045)
  return { scene, body }
}
function joint(parent: T.Object3D, name: string, ...p: XYZ) {
  const j = put(parent, new T.Group(), ...p)
  j.name = name
  return j
}
export class PlayerKerem {
  readonly root = new T.Group()
  readonly body: Body
  private pelvis: T.Bone
  private spine: T.Bone
  private chest: T.Bone
  private neck: T.Bone
  private limbs: {
    side: number
    hip: T.Bone
    knee: T.Bone
    ankle: T.Bone
    shoulder: T.Bone
    elbow: T.Bone
  }[] = []
  private random = rng(314)
  private twitch = 3
  private stride = 0
  private blend = 0
  private swing = 0
  private ranged = false
  private pipe = new T.Group()
  private torch: T.Group
  readonly lamp = new T.SpotLight(0xffebbd, 54, 11, 0.49, 0.68, 1.65)
  get attacking() {
    return this.swing > 0
  }
  constructor(factory: PbrFactory, model: Awaited<ReturnType<typeof loadKerem>>) {
    this.root.name = 'Kerem'
    this.root.add(model.scene)
    this.body = model.body
    const bone = (name: string) => {
      const b = this.body.skeleton.getBoneByName(name)
      if (!b) throw Error('Eksik eklem: ' + name)
      return b
    }
    this.pelvis = bone('pelvis')
    this.spine = bone('spine')
    this.chest = bone('chest')
    this.neck = bone('neck')
    const leather = factory.get('leather'),
      metal = factory.get('iron')
    const part = (
      j: T.Object3D,
      m: T.Material,
      profile: Profile,
      d: number,
      x = 0,
      y = 0,
      z = 0,
      noise = 0.002,
    ) => mesh(j, lathe(profile, d, noise, 12), m, x, y, z)
    const line = (j: T.Object3D, m: T.Material, r: number, ...path: XYZ[]) =>
      mesh(j, tube(path, r, 16, 6), m, 0, 0, 0)
    for (const side of [-1, 1]) {
      const suffix = side === 1 ? 'R' : 'L'
      this.limbs.push({
        side,
        hip: bone('hip' + suffix),
        knee: bone('knee' + suffix),
        ankle: bone('ankle' + suffix),
        shoulder: bone('shoulder' + suffix),
        elbow: bone('forearm' + suffix),
      })
    }
    bone('handR').add(this.pipe)
    this.pipe.visible = false
    line(this.pipe, metal, 0.022, [0, -0.067, 0.113], [0, -0.07, -0.33], [0.04, -0.07, -0.746])
    // Faded scarf tucked into the jacket, with the loose end over the left shoulder.
    const scarf = factory.variant('kerem-scarf', 'cloth', {
      color: 0xf7aabb,
      alphaTest: 0,
      side: T.DoubleSide,
      roughness: 1,
    })
    part(
      this.chest,
      scarf,
      [
        [0.232, 0.124],
        [0.259, 0.125],
        [0.266, 0.113],
        [0.273, 0.121],
        [0.29, 0.111],
        [0.304, 0.109],
        [0.32, 0.089],
        [0.305, 0.069],
        [0.258, 0.081],
      ],
      1.04,
      0,
      0.014,
      0.014,
    ).rotation.x = 0.006
    const fold = mesh(this.chest, strip(0.073, 0.151), scarf, -0.055, 0.307, 0.096)
    fold.rotation.set(-0.41, 0.19, -0.23)
    // The strap follows the sloping shoulders and lies flat against the back.
    const strap = factory.variant('kerem-strap', 'leather', {
      color: new T.Color(2.2, 1.92, 1.7),
      side: T.DoubleSide,
    })
    const band = new T.PlaneGeometry(1, 1, 1, 8)
    const path: XYZ[] = [
      [-0.142, 0.185, -0.085],
      [-0.144, 0.249, 0.006],
      [-0.14, 0.197, 0.106],
      [-0.114, 0.127, 0.132],
      [-0.057, 0.056, 0.15],
      [0.014, -0.014, 0.151],
      [0.088, -0.089, 0.141],
      [0.146, -0.153, 0.108],
      [0.192, -0.237, 0.066],
    ]
    const pos = band.attributes.position
    path.forEach(([x, y, z], i) => {
      for (const k of [-1, 1])
        pos.setXYZ(
          i * 2 + (k + 1) / 2,
          x + k * (i < 3 ? 0.021 : 0.016),
          y + k * (i < 3 ? 0 : 0.016),
          z - k * (i === 7 ? 0.014 : 0),
        )
    })
    band.computeVertexNormals()
    mesh(this.chest, band, strap, 0, 0, 0)
    line(
      this.chest,
      leather,
      0.017,
      [-0.144, 0.2, -0.077],
      [-0.118, 0.143, -0.117],
      [-0.028, 0.014, -0.154],
      [0.094, -0.121, -0.143],
      [0.181, -0.212, -0.078],
    )
    const brass = factory.variant('kerem-brass', 'iron', {
      color: new T.Color(2.6, 2.8, 1.9),
      metalness: 0.34,
      roughness: 0.58,
    })
    const buckle = joint(this.chest, 'toka', -0.061, 0.062, 0.155)
    buckle.rotation.z = 0.75
    for (const s of [-1, 1]) {
      line(buckle, brass, 0.003, [-0.025, 0.016 * s, 0], [0.025, 0.016 * s, 0])
      line(buckle, brass, 0.003, [0.025 * s, -0.018, 0], [0.025 * s, 0.018, 0])
    }
    const radio = joint(this.spine, 'radyo', 0.167, -0.039, 0.088)
    radio.rotation.y = 0.66
    part(
      radio,
      leather,
      [
        [-0.087, 0],
        [-0.08, 0.061],
        [0.06, 0.061],
        [0.073, 0.043],
        [0.073, 0],
      ],
      0.58,
    )
    line(radio, leather, 0.005, [0.038, 0.05, 0], [0.041, 0.185, 0], [0.044, 0.207, 0])
    for (let i = 0; i < 5; i++)
      line(radio, metal, 0.003, [-0.036, 0.042 - i * 0.011, 0.032], [0.036, 0.042 - i * 0.011, 0.032])
    const clip = joint(this.chest, 'clip', 0.097, 0.074, -0.126)
    part(
      clip,
      metal,
      [
        [-0.04, 0.027],
        [-0.028, 0.037],
        [0.035, 0.036],
        [0.04, 0.026],
      ],
      0.76,
    )
    const torch = (this.torch = joint(clip, 'torch', 0, 0, -0.036))
    torch.rotation.x = -Math.PI / 2 - 0.115
    part(
      torch,
      leather,
      [
        [-0.045, 0],
        [-0.044, 0.029],
        [0.026, 0.029],
        [0.052, 0.044],
        [0.077, 0.045],
        [0.079, 0],
      ],
      1,
      0,
      0,
      0,
      0.001,
    )
    part(
      torch,
      factory.variant('lens', 'glass', {
        emissive: 0xffdea5,
        emissiveIntensity: 2,
      }),
      [
        [0.079, 0.038],
        [0.083, 0.034],
        [0.085, 0],
      ],
      1,
      0,
      0,
      0,
      0,
    )
    put(torch, this.lamp, 0, 0.105, 0)
    put(torch, this.lamp.target, 0, 4, 0)
    this.lamp.castShadow = true
    this.lamp.shadow.mapSize.set(1024, 1024)
    this.lamp.shadow.bias = -0.0003
    this.lamp.shadow.normalBias = 0.016
    this.lamp.shadow.camera.near = 0.07
  }
  dispose() {
    this.body.skeleton.dispose()
    const texture = this.body.material.map!
    texture.dispose()
    if (typeof ImageBitmap !== 'undefined' && texture.image instanceof ImageBitmap) texture.image.close()
    this.body.material.dispose()
  }
  attack(ranged = false) {
    if (this.attacking) return
    this.ranged = ranged
    this.swing = 0.52
  }
  update(
    dt: number,
    t: number,
    move: T.Vector3,
    run: boolean,
    grid: GridCollision,
    heading: number,
    backward: boolean,
    sideways: number,
    pitch = 0,
  ) {
    const p = this.root.position,
      speed = run ? 3.25 : backward ? 1.18 : 1.58
    const prev = p.clone()
    grid.move(p, move.x * speed * dt, move.z * speed * dt)
    const distance = p.distanceTo(prev)
    this.blend = T.MathUtils.damp(this.blend, distance > 0.0001 ? 1 : 0, 11, dt)
    const turnDelta = Math.atan2(
      Math.sin(heading - this.root.rotation.y),
      Math.cos(heading - this.root.rotation.y),
    )
    this.root.rotation.y += turnDelta * (1 - Math.exp(-10 * dt))
    this.stride += distance * (run ? 4.15 : 5.3) * (backward ? -1 : 1)
    this.swing = Math.max(0, this.swing - dt)
    this.pipe.visible = this.attacking && !this.ranged
    const strike = Math.sin((this.swing / 0.52) * Math.PI)
    if (t > this.twitch + 0.24) this.twitch = t + 3 + this.random() * 7
    const tic =
      t > this.twitch ? Math.sin((t - this.twitch) * 45) * Math.exp(-(t - this.twitch) * 10) : 0
    const w = this.blend,
      step = Math.sin(this.stride),
      breath = Math.sin(t * 2.7 + 0.45 * Math.sin(t * 1.6))
    this.pelvis.position.y = 0.91 + w * (0.015 * Math.cos(this.stride * 2) - 0.013)
    this.spine.rotation.set(
      -0.046 - 0.04 * w + 0.009 * breath,
      0.091 * w * step - 0.53 * strike,
      0.031 * w * step,
    )
    this.chest.position.y = 0.22 + 0.004 * breath
    this.neck.rotation.set(
      -0.08 + 0.03 * breath + T.MathUtils.clamp(pitch, -0.45, 0.4) * 0.35,
      0.085 * Math.sin(0.91 * t) + tic * 0.23,
      0.03 + tic * 0.17,
    )
    this.torch.rotation.x = -Math.PI / 2 - 0.115 + T.MathUtils.clamp(pitch, -0.55, 0.45) * 0.72
    for (const { side, hip, knee, ankle, shoulder, elbow } of this.limbs) {
      const s = step * side
      hip.rotation.x = w * (s * (run ? 0.66 : 0.43) + 0.08) + side * 0.043
      hip.rotation.z = w * sideways * (0.09 + s * 0.06)
      knee.rotation.x = -0.07 - w * Math.max(0, -side * Math.cos(this.stride)) * (run ? 1.05 : 0.61)
      ankle.rotation.x = -(hip.rotation.x + knee.rotation.x) * (1 - w * 0.58)
      shoulder.rotation.z = side * (0.084 + tic * 0.09 + 0.02 * breath)
      shoulder.rotation.x =
        -0.18 - w * 0.39 * s + (side === 1 ? strike * (this.ranged ? 1.41 : 1.73) : 0)
      elbow.rotation.x = 0.37 + (run ? 0.48 : 0.05) * w + side * 0.12 + 0.25 * strike
    }
    this.lamp.intensity = 58 + 1.1 * Math.sin(28 * t) + 0.6 * Math.sin(107 * t)
  }
}

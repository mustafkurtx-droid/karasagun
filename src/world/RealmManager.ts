import * as T from 'three'
import { canvas, type PbrFactory } from '../textures/pbrFactory'
import type { WorldRealm } from '../core/GameState'
import { put } from './organicGeo'

export class RealmManager {
  private sky = new T.HemisphereLight(0xfff3d4, 0x817969, 0.24)
  private sun = new T.DirectionalLight(0xe1eced, 1.41)
  private lamps: T.PointLight[] = []
  private mask: T.CanvasTexture
  private swaps: { mesh: T.Mesh; normal: T.Material; dark: T.Material }[] = []
  private seal: T.MeshStandardMaterial
  private coals: T.MeshStandardMaterial
  private ash: T.MeshStandardMaterial
  private shade: T.Color
  constructor(
    private scene: T.Scene,
    p: PbrFactory,
    buildings: T.Group,
    private ruins: T.Group,
  ) {
    scene.fog = new T.FogExp2(0xa9b1a9, 0.169)
    this.shade = scene.background = new T.Color()
    put(scene, this.sky)
    put(scene, this.sun, -3, 7, 4)
    this.seal = p.get('cistern')
    this.seal.emissiveMap = this.seal.map
    this.coals = p.variant('cinders below', 'iron', {
      emissive: 0x661506,
      emissiveMap: p.get('iron').map,
    })
    for (const child of ruins.children)
      if (child instanceof T.Mesh && child.material.name === 'iron') child.material = this.coals
    this.ash = p.variant('cinders', 'paper', { emissive: 0x898570 })
    const iron = p.variant('grated', 'iron', { alphaTest: 0.5, roughness: 0.61 })
    const mask = canvas(512)
    mask.fillStyle = 'white'
    for (let i = 0; i < 512; i += 16) {
      mask.fillRect(i, 0, 3, 512)
      mask.fillRect(0, i, 512, 2)
    }
    this.mask = iron.alphaMap = new T.CanvasTexture(mask.canvas)
    iron.alphaMap.wrapS = iron.alphaMap.wrapT = T.RepeatWrapping
    const stain = p.variant('black rust', 'iron', { color: 0x753b32 })
    buildings.traverse((m) => {
      if (!(m instanceof T.Mesh)) return
      const name = m.material.name
      if (name === 'wet stones' || name === 'contact') {
        this.swaps.push({
          mesh: m,
          normal: m.material,
          dark: p.variant('dry', 'iron', { visible: false }),
        })
        return
      }
      if (['plaster', 'stone', 'wood', 'cobble', 'shutter'].includes(name) || name.startsWith('wall ')) {
        const dark = name === 'cobble' ? iron : name === 'plaster' ? p.get('cistern') : stain
        this.swaps.push({ mesh: m, normal: m.material, dark })
      }
    })
    for (const [x, y, z, power] of [
      [2.28, 3.018, 7.22, 15],
      [-2.18, 3.021, 7.22, 18],
      [2.13, 3.02, -0.89, 18],
      [-2.02, 1.256, -5.29, 4],
      [0.05, 2.94, -13.1, 5],
    ]) {
      const light = put(scene, new T.PointLight(0xffbb68, power, 6), x, y, z)
      light.userData.powerOn = power
      this.lamps.push(light)
    }
    this.apply('ak-yaruk')
  }
  apply(realm: WorldRealm) {
    const dark = realm === 'al-karang'
    const fog = this.scene.fog as T.FogExp2
    this.shade.setHex(dark ? 0x170809 : 0x959e99)
    fog.color.copy(this.shade)
    fog.density = dark ? 0.203 : 0.152
    this.sky.intensity = dark ? 0.034 : 0.24
    this.sun.intensity = dark ? 0 : 1.41
    this.ruins.visible = dark
    this.seal.emissive.setHex(dark ? 0x9a210d : 0x000000)
    this.ash.emissive.setHex(dark ? 0x781002 : 0x898570)
    this.lamps.forEach((l) => {
      l.intensity = dark ? 0 : l.userData.powerOn
    })
    for (const pair of this.swaps) pair.mesh.material = dark ? pair.dark : pair.normal
  }
  dispose() {
    this.mask.dispose()
  }
}

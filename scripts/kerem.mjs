// Rebuild the playable skin from Jim Wing's supplied Sketchfab export.
// This binding is specific to its rest pose and UV islands, in source units.
import { readFileSync, writeFileSync } from 'node:fs'
import { MathUtils, Vector3 } from 'three'

const source = readFileSync('src/assets/protagonist.glb')
const end = 20 + source.readUInt32LE(12)
const gltf = JSON.parse(source.subarray(20, end).toString())
const data = source.subarray(end + 8)
const primitive = gltf.meshes[0].primitives[0]
const attrs = primitive.attributes
const count = gltf.accessors[attrs.POSITION].count
if (count !== 481) throw Error('Unexpected mesh topology')

function floats(index, width) {
  const attr = gltf.accessors[index]
  const offset = gltf.bufferViews[attr.bufferView].byteOffset + (attr.byteOffset ?? 0)
  return new Float32Array(data.buffer, data.byteOffset + offset, count * width)
}
const pos = floats(attrs.POSITION, 3),
  normal = floats(attrs.NORMAL, 3)
const uv = floats(attrs.TEXCOORD_0, 2)
const colors = new Float32Array(count * 3).fill(1)
const joints = new Uint8Array(count * 4),
  weights = new Float32Array(count * 4)
const nodes = (gltf.nodes = [{ name: 'Kerem' }, { name: 'KeremPSX', mesh: 0, skin: 0 }])
const bind = []
const names = new Map()
function bone(name, parent, x, y, z) {
  const id = nodes.length
  names.set(name, id - 2)
  const origin = new Vector3(x, y, z)
  const parentID = parent ? names.get(parent) + 2 : 0
  const delta = origin.clone().sub(bind[parentID - 2] ?? new Vector3())
  bind.push(origin)
  nodes.push({ name, translation: delta.toArray() })
  ;(nodes[parentID].children ??= []).push(id)
}
nodes[0].children = [1]
bone('pelvis', null, 0, 0.91, 0.016)
bone('spine', 'pelvis', 0, 1.01, 0)
bone('chest', 'spine', 0, 1.23, 0)
bone('neck', 'chest', 0, 1.514, -0.012)
bone('head', 'neck', 0, 1.565, -0.04)
for (const [side, s] of [
  ['L', -1],
  ['R', 1],
]) {
  bone('hip' + side, 'pelvis', s * 0.102, 0.89, 0.018)
  bone('knee' + side, 'hip' + side, s * 0.126, 0.494, 0.044)
  bone('ankle' + side, 'knee' + side, s * 0.14, 0.137, 0.066)
  bone('shoulder' + side, 'chest', s * 0.218, 1.406, 0.008)
  bone('forearm' + side, 'shoulder' + side, s * 0.218, 1.153, -0.006)
  bone('hand' + side, 'forearm' + side, s * 0.228, 0.9, -0.036)
}
const min = new Vector3(Infinity, Infinity, Infinity),
  max = min.clone().negate()
for (let i = 0; i < count; i++) {
  const [x, depth, h] = pos.subarray(i * 3, i * 3 + 3)
  const a = Math.abs(x),
    s = x < 0 ? 1 : -1,
    side = s > 0 ? 'R' : 'L'
  const n = new Vector3().fromArray(normal, i * 3)
  n.set(-n.x, n.z, n.y)
  const p = new Vector3(-x, h - 0.088959, depth)
  function pair(first, second = first, t = 0) {
    joints[4 * i] = names.get(first)
    joints[4 * i + 1] = names.get(second)
    weights[4 * i] = 1 - t
    weights[4 * i + 1] = t
  }
  const arm = (a > 5.12 && h > 31) || a > 6
  if (arm) {
    // Lower the A-pose sleeves before binding, preserving the shoulder seam.
    const blend = MathUtils.smoothstep(a, 4.95, 6.82)
    const axis = new Vector3(0, 0, 1)
    const pivot = new Vector3(s * 5.45, 35.15, 0.2)
    const angle = -s * 0.534 * blend
    p.sub(pivot).applyAxisAngle(axis, angle).add(pivot)
    n.applyAxisAngle(axis, angle)
    if (h < 29.8) {
      const elbow = new Vector3(s * 5.45, 28.82, -0.15)
      const bend = -s * 0.134 * MathUtils.smoothstep(29.8 - h, 0, 2.2)
      p.sub(elbow).applyAxisAngle(axis, bend).add(elbow)
      n.applyAxisAngle(axis, bend)
    }
    const y = p.y
    if (y > 31) pair('chest', 'shoulder' + side, MathUtils.smoothstep(a, 4.78, 6.15))
    else if (y > 25) pair('shoulder' + side, 'forearm' + side, 1 - MathUtils.smoothstep(y, 27.3, 30.45))
    else pair('forearm' + side, 'hand' + side, 1 - MathUtils.smoothstep(y, 21.6, 23.7))
  } else if (h > 39.1) pair('head')
  else if (h > 37.6) pair('chest', 'neck', 0.63)
  else if (h >= 30) pair('chest')
  else if (h >= 26) pair('spine', 'chest', MathUtils.smoothstep(h, 26, 31))
  else if (h >= 22.4) pair('pelvis', 'spine', MathUtils.smoothstep(h, 22.5, 26))
  else if (h > 16)
    pair(
      'pelvis',
      'hip' + side,
      MathUtils.smoothstep(a, 0.1, 2.6) * MathUtils.smoothstep(22.4 - h, 0, 3),
    )
  else if (h > 6) pair('hip' + side, 'knee' + side, 1 - MathUtils.smoothstep(h, 10.5, 14))
  else pair('knee' + side, 'ankle' + side, 1 - MathUtils.smoothstep(h, 3.2, 5))
  // Shift the brown jacket to weathered petrol without changing the face or jeans.
  if ((arm && (h > 26 || uv[2 * i] > 0.785)) || (!arm && h > 22.45 && h < 38.95))
    colors.set([0.26, 0.74, 1], 3 * i)
  p.multiplyScalar(0.04)
  min.min(p)
  max.max(p)
  p.toArray(pos, i * 3)
  n.toArray(normal, i * 3)
}
gltf.accessors[attrs.POSITION].min = min.toArray()
gltf.accessors[attrs.POSITION].max = max.toArray()
const binary = [data]
let length = data.length
function append(array, type, num) {
  const view =
    gltf.bufferViews.push({
      buffer: 0,
      byteOffset: length,
      byteLength: array.byteLength,
    }) - 1
  binary.push(Buffer.from(array.buffer))
  length += array.byteLength
  return (
    gltf.accessors.push({
      bufferView: view,
      componentType: array instanceof Uint8Array ? 5121 : 5126,
      type,
      count: num,
    }) - 1
  )
}
attrs.JOINTS_0 = append(joints, 'VEC4', count)
attrs.WEIGHTS_0 = append(weights, 'VEC4', count)
attrs.COLOR_0 = append(colors, 'VEC3', count)
const inverses = bind.flatMap(({ x, y, z }) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -x, -y, -z, 1])
gltf.skins = [
  {
    joints: bind.map((_, i) => i + 2),
    skeleton: 2,
    inverseBindMatrices: append(new Float32Array(inverses), 'MAT4', bind.length),
  },
]
gltf.buffers[0].byteLength = length
gltf.scenes = [{ nodes: [0] }]
gltf.scene = 0
delete gltf.extensionsUsed
delete gltf.materials[0].extensions
gltf.materials[0].pbrMetallicRoughness.roughnessFactor = 0.92
gltf.asset.generator = 'KARASAGUN / scripts/kerem.mjs'
gltf.asset.extras.changes = 'Kerem: rest pose, skeleton, skin weights, jacket tint and lighting.'
const json = Buffer.from(JSON.stringify(gltf))
const pad = Buffer.alloc((4 - (json.length % 4)) % 4, 32)
const size = json.length + pad.length
const header = Buffer.from(new Uint32Array([0x46546c67, 2, 28 + size + length, size, 0x4e4f534a]).buffer)
const chunk = Buffer.from(new Uint32Array([length, 0x004e4942]).buffer)
writeFileSync('src/assets/Kerem.glb', Buffer.concat([header, json, pad, chunk, ...binary]))

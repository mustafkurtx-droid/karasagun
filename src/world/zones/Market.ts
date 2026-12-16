import * as T from 'three'
import { ArchitectureKit } from '../architectureKit'
import { lathe, mesh, put, type XYZ } from '../organicGeo'
import { carsi } from '../../data/levels.json'
import { speckle } from '../../textures/pbrFactory'

export function street(root: T.Group, k: ArchitectureKit) {
  const p = k.p,
    wood = p.get('wood'),
    iron = p.get('iron'),
    stone = p.get('stone')
  const pane = p.variant('shop window', 'glass', { color: 0x394141 })
  const glow = p.variant('sodium lamp', 'glass', { emissive: 0xffb557, emissiveIntensity: 3.4 })
  const roof = p.variant('rust tiles', 'iron', { color: 0x975744 })
  const shutter = p.variant('shutter', 'school', { metalness: 0.36, color: 0xa09c92 }, (c, s) => {
    for (let y = 0; y < s; y += 32) {
      c.fillStyle = '#17140792'
      c.fillRect(0, y, s, 8)
      c.fillStyle = '#c2b79c4f'
      c.fillRect(0, y + 9, s, 3)
    }
  })
  const ribs = shutter.bumpMap!
  const relief = document.createElement('canvas')
  relief.width = relief.height = 1024
  const ctx = relief.getContext('2d')!
  ctx.drawImage(ribs.image, 0, 0)
  for (let i = 0; i < 1024; i += 32) ctx.fillRect(0, i, 1024, 8)
  shutter.bumpMap = new T.CanvasTexture(relief)
  shutter.bumpScale = 0.063
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const z = 9.5 - i * 5
      const bay = put(root, new T.Group(), side * 4.27, 0, z)
      bay.rotation.y = (-side * Math.PI) / 2
      const sign = carsi.shops[side === 1 ? 1 : 0][i]
      const m = p.variant('wall ' + i, 'plaster', { color: [0xefdfb6, 0xbcb6ac, 0xd9a885][i] })
      k.block(bay, m, [5, 6.7, 0.53], [0, 3.35, -0.28], 0)
      k.block(bay, stone, [5, 0.3, 0.2], [0, 0.142, 0.052])
      k.block(bay, stone, [5, 0.14, 0.41], [0, 3.414, 0.105])
      k.block(bay, roof, [5.06, 0.16, 1.58], [0, 6.55, 0.258]).rotation.x = 0.24
      k.block(bay, wood, [5.05, 0.123, 0.174], [0, 6.316, 1.03])
      k.block(bay, pane, [4.11, 2.56, 0.087], [0, 1.319, 0.005])
      for (const x of [-2.09, 0, 2.09]) k.block(bay, wood, [0.112, 2.58, 0.19], [x, 1.31, 0.089])
      const h = 1.51 + k.rand() * 0.89
      k.block(bay, shutter, [4.105, h, 0.084], [0, 2.669 - h / 2, 0.155]).rotation.z =
        (k.rand() - 0.5) * 0.075
      k.block(bay, iron, [4.15, 0.07, 0.128], [0, 2.67 - h, 0.158]).rotation.z = -0.016
      const board = p.variant('board ' + sign, 'wood', { roughness: 0.81 }, (c, s) => {
        c.fillStyle = sign === 'ECZANE' ? '#d5ceb5de' : i === 1 ? '#35483fbc' : '#601e14aa'
        c.fillRect(0, 0, s, s)
        c.textAlign = 'center'
        c.fillStyle = c.strokeStyle = sign === 'ECZANE' ? '#822a1d' : '#dbd4b0'
        c.lineWidth = 4
        c.strokeRect(7, 24, s - 14, s - 48)
        c.font = 'bold 272px Georgia'
        c.fillText(sign, s / 2, s * 0.692, s * 0.911)
        speckle(c, s)
      })
      k.block(bay, board, [4.48, 0.636, 0.178], [0, 2.97, 0.182]).rotation.z = (k.rand() - 0.5) * 0.035
      k.block(bay, roof, [4.65, 0.054, 0.832], [0, 2.565, 0.496]).rotation.x = 0.185
      for (const x of [-1.23, 1.23]) {
        k.block(bay, wood, [1.31, 1.89, 0.122], [x, 4.88, 0.018])
        k.block(bay, pane, [1.173, 1.734, 0.073], [x, 4.88, 0.105])
        k.block(bay, wood, [0.054, 1.734, 0.096], [x, 4.88, 0.158])
        k.block(bay, wood, [1.19, 0.068, 0.096], [x, 5.18, 0.163])
        k.block(bay, stone, [1.49, 0.122, 0.33], [x, 3.921, 0.131])
      }
      k.pipe(
        bay,
        [
          [-2.293, 0.055, 0.365],
          [-2.313, 0.72, 0.254],
          [-2.315, 5.79, 0.225],
          [-2.302, 6.13, 0.581],
        ],
        0.055,
      )
      k.cable(bay, [-2.435, 3.666, 0.342], [2.416, 3.64, 0.358], 0.28, 0.013)
      for (let j = 0; j < 10; j++)
        k.block(bay, stone, [0.49, 0.116, 0.88], [-2.265 + j * 0.5, 0.021, 0.661], 0.01)
    }
    for (const z of [7.2, -0.9]) {
      const x = side * 3.51
      k.pipe(
        root,
        [
          [x, 0.012, z],
          [x, 2.43, z],
          [x + 0.07, 5.81, z],
        ],
        0.096,
        wood,
      )
      k.block(root, iron, [1.334, 0.064, 0.069], [x, 5.38, z])
      k.pipe(
        root,
        [
          [x, 2.711, z],
          [x - side * 0.176, 3.338, z],
          [x - side * 1.024, 3.512, z],
          [x - side * 1.233, 3.36, z],
        ],
        0.041,
      )
      mesh(
        root,
        lathe(
          [
            [0, 0.234],
            [0.084, 0.168],
            [0.152, 0.071],
            [0.162, 0],
          ],
          1,
          0.005,
        ),
        iron,
        x - side * 1.233,
        3.2,
        z,
      )
      mesh(
        root,
        lathe(
          [
            [-0.1, 0.023],
            [-0.052, 0.094],
            [0, 0.098],
          ],
          1,
          0.002,
        ),
        glow,
        x - side * 1.233,
        3.2,
        z,
      )
      for (let i = -1; i <= 1; i++)
        k.cable(
          root,
          [x + i * 0.488, 5.43, z],
          [x + i * 0.476, 5.46, z - 8.1],
          0.71 + k.rand() * 0.62,
          0.012,
        )
    }
  }
  for (const z of [7.2, -0.9]) {
    k.cable(root, [-3.5, 4.71, z], [3.5, 4.861, z], 1.036, 0.017)
    k.cable(root, [-3.5, 4.82, z], [3.5, 4.91, z], 0.777, 0.009)
  }
  // Anchor the poles in the street and break up the long, wet pavement.
  for (const side of [-1, 1]) {
    for (const z of [7.2, -0.9]) {
      k.block(root, iron, [0.28, 0.385, 0.28], [side * 3.51, 0.19, z])
      for (const y of [0.57, 1.43, 2.95, 3.14])
        k.block(root, iron, [0.215, 0.051, 0.208], [side * 3.51, y, z])
    }
    for (let i = 0; i < 6; i++) {
      const z = 9.75 - i * 4.5
      k.block(root, iron, [0.26, 0.042, 4.45], [side * 3.162, 0.003, z], 0)
      for (let j = 0; j < 12; j++)
        k.block(root, p.get('leather'), [0.192, 0.018, 0.051], [side * 3.162, 0.021, z - 2 + j * 0.36], 0)
    }
  }
  const sign = put(root, new T.Group(), -2.7, 0, 6.53)
  sign.rotation.set(0, 0.14, -0.04)
  k.pipe(
    sign,
    [
      [0, 0, 0],
      [0, 1.21, 0],
      [0, 2.31, 0],
    ],
    0.04,
  )
  k.sign(sign, 'SAĞLIK OCAĞI  ↑', [0, 2.03, 0.044], 1.964, 0.351)
  k.sign(sign, 'TAŞ HAN SK.  7', [0, 1.713, 0.044], 1.44, 0.215)
  for (let i = 0; i < 4; i++) k.wall(root, [(i - 1.5) * 4.6, 0, 11.98], Math.PI, 'solid', 0)
}

export function courtyard(root: T.Group, k: ArchitectureKit) {
  const p = k.p,
    stone = p.get('stone'),
    iron = p.get('iron'),
    wood = p.get('wood')
  const arch = k.arch(root, carsi.arch)
  k.sign(arch, 'T A Ş   H A N', [0, 3.968, 0.337], 2.053, 0.314)
  for (const s of [-1, 1]) {
    k.block(arch, stone, [2.22, 4.28, 0.734], [s * 3.414, 2.14, 0])
    for (let i = 0; i < 13; i++)
      k.block(
        arch,
        stone,
        [0.4 + k.rand() * 0.3, 0.27, 0.59],
        [s * (0.237 + i * 0.322), 4.18 + k.rand() * 0.227, 0],
      ).rotation.z = k.rand() * 0.29
    for (let i = 0; i < 3; i++) {
      const bay = put(root, new T.Group(), s * 4.39, 0, -5.26 - i * 4.6)
      bay.rotation.y = (-s * Math.PI) / 2
      k.arch(bay, 0)
      k.block(bay, p.get('plaster'), [4.62, 4.192, 0.22], [0, 2.08, -0.72])
      for (let j = -3; j <= 3; j++)
        k.pipe(
          bay,
          [
            [j * 0.403, 0, -0.49],
            [j * 0.404, 1.4, -0.48],
            [j * 0.4, 3.458, -0.47],
          ],
          0.023,
        )
      k.cable(bay, [-2.29, 3.754, 0.389], [2.29, 3.8, 0.382], 1.057)
    }
    k.block(root, stone, [2.3, 4.4, 0.49], [s * 3.39, 2.2, -14])
  }
  k.arch(root, -14)
  for (let i = -5; i <= 5; i++) k.block(root, wood, [0.267, 3.49, 0.114], [i * 0.276, 1.734, -14.12])
  for (const y of [0.33, 1.89, 2.428]) k.block(root, iron, [3, 0.126, 0.112], [0, y, -14.01])
  k.sign(root, 'YATILI BÖLGE OKULU', [0, 2.13, -13.888], 2.345, 0.361)
  k.block(root, p.get('cistern'), [0.793, 1.16, 0.09], [0, 1.22, -13.873])
  const desk = put(root, new T.Group(), ...(carsi.desk as XYZ))
  desk.rotation.y = 0.104
  k.block(desk, wood, [1.674, 0.085, 0.861], [0, 0.852, 0])
  k.block(desk, wood, [1.598, 0.417, 0.082], [0, 0.56, 0.348])
  for (const x of [-0.727, 0.725])
    for (const z of [-0.324, 0.324]) k.block(desk, wood, [0.103, 0.865, 0.094], [x, 0.42, z])
  k.sign(desk, 'BEKÇİ', [0, 0.622, 0.402], 0.725, 0.216)
  k.block(desk, p.get('paper'), [0.585, 0.068, 0.415], [0, 0.941, 0.115]).rotation.y = -0.128
  k.block(desk, p.get('leather'), [0.02, 0.076, 0.41], [0, 0.944, 0.108]).rotation.y = -0.128
  k.pipe(
    desk,
    [
      [-0.536, 0.904, 0.06],
      [-0.616, 1.296, 0.117],
      [-0.463, 1.451, 0.12],
    ],
    0.027,
  )
  mesh(
    desk,
    lathe(
      [
        [0, 0.175],
        [0.094, 0.127],
        [0.154, 0.037],
      ],
      1,
      0.003,
    ),
    p.get('school'),
    -0.436,
    1.34,
    0.12,
  )
  k.block(
    desk,
    p.variant('bulb', 'glass', { emissive: 0xffc060, emissiveIntensity: 3 }),
    [0.126, 0.051, 0.097],
    [-0.436, 1.314, 0.12],
  )
  k.pipe(
    root,
    [
      [2.67, 0, -8.96],
      [2.66, 2.375, -8.94],
      [2.66, 5.37, -8.94],
    ],
    0.086,
    wood,
  )
  k.cable(root, [2.66, 4.58, -8.94], [-3.51, 4.52, -0.9], 1.614)
  const horn = mesh(
    root,
    lathe(
      [
        [0, 0.116],
        [0.29, 0.085],
        [0.52, 0.157],
        [0.77, 0.389],
        [0.824, 0.465],
        [0.827, 0.416],
        [0.614, 0.18],
        [0.381, 0.089],
        [0.372, 0],
      ],
      1,
      0.015,
    ),
    iron,
    2.66,
    3.77,
    -8.94,
  )
  horn.rotation.set(1.87, -0.79, 0, 'YXZ')
}

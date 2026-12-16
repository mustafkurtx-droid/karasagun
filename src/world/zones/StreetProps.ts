import * as T from 'three'
import { ArchitectureKit } from '../architectureKit'
import { extrude, lathe, mesh, put, type Profile, type XYZ } from '../organicGeo'
import { speckle } from '../../textures/pbrFactory'
import { carsi } from '../../data/levels.json'

export function toros(root: T.Group, k: ArchitectureKit) {
  const car = put(root, new T.Group(), ...(carsi.toros as XYZ))
  car.rotation.y = 0.19
  const p = k.p,
    iron = p.get('iron'),
    rubber = p.variant('rubber', 'leather', { color: 0x574f4c })
  const glass = p.variant('windscreen', 'glass', { color: 0x475453, metalness: 0.32 })
  const paint = p.variant('ivory', 'plaster', { metalness: 0.28, roughness: 0.69 }, (c, s) => {
    c.fillStyle = '#e9dfb94f'
    c.fillRect(0, 0, s, s * 0.84)
    speckle(c, s)
  })
  const trim = p.variant('nickel', 'stone', { metalness: 0.61, roughness: 0.55 })
  const red = p.variant('rear', 'glass', { color: 0xa1190a, emissive: 0x4e0702 })
  const block = (m: T.Material, size: XYZ, at: XYZ, r = 0.012) => k.block(car, m, size, at, r)
  // Side silhouette with recessed wheel wells and sloped bonnet.
  const outline: Profile = [
    [-2.15, 0.41],
    [-2.09, 0.78],
    [-1.06, 0.893],
    [0.94, 0.94],
    [2.015, 0.862],
    [2.09, 0.39],
  ]
  for (const z of [1.31, -1.31])
    for (let i = 0; i <= 12; i++) {
      const a = (i * Math.PI) / 12
      outline.push([z + 0.399 * Math.cos(a), 0.34 + 0.403 * Math.sin(a)])
    }
  const body = mesh(car, extrude(outline, 1.59, 0.029), paint, 0, 0, 0)
  body.rotation.y = -Math.PI / 2
  block(rubber, [1.42, 0.16, 3.6], [0, 0.407, 0])
  const roof = mesh(
    car,
    extrude(
      [
        [-1.09, 0.871],
        [-0.523, 1.365],
        [0.66, 1.388],
        [1.3, 0.913],
      ],
      1.415,
      0.021,
    ),
    glass,
    0,
    0,
    0,
  )
  roof.rotation.y = -Math.PI / 2
  block(paint, [1.448, 0.068, 1.325], [0, 1.402, 0.075], 0.033)
  for (const s of [-1, 1]) {
    for (const [low, high] of [
      [-1.08, -0.53],
      [0.125, 0.09],
      [1.298, 0.664],
    ]) {
      k.pipe(
        car,
        [
          [s * 0.765, 0.887, low],
          [s * 0.73, 1.143, (low + high) / 2],
          [s * 0.693, 1.401, high],
        ],
        low > 1 ? 0.081 : 0.044,
        paint,
      )
    }
    block(trim, [0.044, 0.027, 2.55], [s * 0.785, 0.936, 0.08])
    block(rubber, [0.026, 0.045, 4.19], [s * 0.824, 0.761, -0.036])
    block(iron, [0.012, 0.42, 0.016], [s * 0.827, 0.6, 0.114])
    for (const z of [-0.17, 0.962]) block(trim, [0.038, 0.041, 0.178], [s * 0.85, 0.825, z])
    block(iron, [0.175, 0.1, 0.066], [s * 0.884, 1.016, -0.793], 0.03)
    for (const z of [-1.31, 1.31]) {
      const wheel = put(car, new T.Group(), s * 0.776, 0.339, z)
      wheel.rotation.y = Math.PI / 2
      mesh(wheel, new T.TorusGeometry(0.253, 0.087, 10, 28), rubber, 0, 0, 0)
      mesh(
        wheel,
        lathe(
          [
            [-0.069, 0],
            [-0.068, 0.184],
            [0.061, 0.186],
            [0.076, 0.156],
            [0.055, 0.129],
            [0.09, 0.078],
            [0.092, 0],
          ],
          1,
          0.002,
          24,
        ),
        trim,
        0,
        0,
        0,
      ).rotation.x = Math.PI / 2
      for (let i = 0; i < 30; i++) {
        const a = (i * Math.PI) / 15
        k.block(
          wheel,
          rubber,
          [0.041, 0.023, 0.143],
          [0.333 * Math.sin(a), 0.333 * Math.cos(a), 0],
          0,
        ).rotation.z = -a
      }
      const lip: XYZ[] = []
      for (let i = 0; i <= 12; i++)
        lip.push([
          s * 0.823,
          0.337 + 0.405 * Math.sin((i * Math.PI) / 12),
          z + 0.399 * Math.cos((i * Math.PI) / 12),
        ])
      k.pipe(car, lip, 0.019, iron)
    }
    block(rubber, [1.78, 0.107, 0.157], [0, 0.402, s * 2.105])
    block(trim, [1.794, 0.032, 0.164], [0, 0.439, s * 2.106])
    block(rubber, [0.47, 0.185, 0.083], [s * 0.549, 0.644, 2.061])
    block(red, [0.392, 0.141, 0.09], [s * 0.571, 0.65, 2.081])
    block(trim, [0.094, 0.125, 0.093], [s * 0.422, 0.65, 2.082])
    block(trim, [0.407, 0.164, 0.064], [s * 0.553, 0.652, -2.139])
  }
  block(rubber, [0.758, 0.184, 0.065], [0, 0.653, -2.139])
  for (let j = 0; j < 4; j++) block(trim, [0.716, 0.012, 0.068], [0, 0.582 + j * 0.044, -2.148])
  block(rubber, [1.474, 0.043, 0.76], [0, 0.934, 1.66])
  for (const s of [-1, 1]) {
    block(iron, [0.053, 0.102, 0.761], [s * 0.731, 0.95, 1.663])
    k.pipe(
      car,
      [
        [s * 0.618, 0.906, 1.621],
        [s * 0.61, 1.058, 1.491],
        [s * 0.611, 1.19, 1.534],
      ],
      0.014,
    )
    block(trim, [0.028, 0.031, 1.184], [s * 0.732, 1.374, 0.07])
    block(iron, [0.042, 0.033, 0.824], [s * 0.811, 0.874, -0.586])
    for (const z of [-1.31, 1.31]) {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3
        block(
          iron,
          [0.026, 0.026, 0.03],
          [s * 0.87, 0.339 + 0.106 * Math.cos(a), z + 0.106 * Math.sin(a)],
          0.007,
        )
      }
    }
  }
  block(p.get('wood'), [0.612, 0.067, 0.323], [-0.134, 0.984, 1.734])
  block(p.get('paper'), [0.245, 0.009, 0.158], [-0.12, 1.024, 1.75]).rotation.y = -0.22
  const lid = put(car, new T.Group(), 0, 0.97, 1.285)
  lid.rotation.set(-0.65, 0.034, -0.058)
  k.block(lid, paint, [1.6, 0.064, 0.833], [0, 0, 0.416])
  k.block(lid, paint, [1.594, 0.145, 0.047], [0, -0.066, 0.82])
  k.block(lid, trim, [1.51, 0.022, 0.06], [0, -0.082, 0.824])
  k.sign(car, '39 KA 197', [0, 0.633, 2.126], 0.56, 0.151)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    k.pipe(
      car,
      [
        [-0.14, 1.17, -0.79],
        [-0.14 + 0.1 * Math.cos(a), 1.17 + 0.061 * Math.sin(a), -0.79 + 0.07 * Math.sin(a)],
        [-0.14 + 0.25 * Math.cos(a), 1.17 + 0.15 * Math.sin(a), -0.79 + 0.173 * Math.sin(a)],
      ],
      0.003,
      trim,
    )
  }
  return car
}

export function telephone(root: T.Group, k: ArchitectureKit) {
  const booth = put(root, new T.Group(), ...(carsi.ptt as XYZ))
  booth.rotation.y = 0.56
  const p = k.p,
    iron = p.get('iron'),
    black = p.get('leather')
  const yellow = p.variant('PTT yellow', 'plaster', { color: 0xe8ae31, roughness: 0.67 })
  const pane = p.variant('broken glass', 'glass', { transparent: true, opacity: 0.35, depthWrite: false })
  const logo = p.variant('PTT sign', 'paper', { emissive: 0x47310b }, (c, s) => {
    c.fillStyle = '#f1b814b8'
    c.fillRect(0, 0, s, s)
    c.fillStyle = '#152635'
    c.font = 'italic 900 337px Arial'
    c.textAlign = 'center'
    c.fillText('PTT', s / 2, 367, s * 0.84)
    speckle(c, s)
  })
  for (const x of [-0.52, 0.52])
    for (const z of [-0.48, 0.48]) {
      k.block(booth, yellow, [0.071, 2.36, 0.073], [x, 1.18, z])
      k.block(booth, iron, [0.087, 0.165, 0.089], [x, 0.082, z])
    }
  k.block(booth, iron, [1.22, 0.122, 1.18], [0, 2.42, 0])
  k.block(booth, logo, [1.16, 0.321, 1.103], [0, 2.23, 0])
  k.block(booth, yellow, [1.04, 2.01, 0.042], [0, 1.02, -0.492])
  k.block(booth, iron, [1.11, 0.074, 1.099], [0, 0.042, 0])
  for (const s of [-1, 1]) {
    k.block(booth, yellow, [0.055, 0.61, 0.935], [s * 0.52, 0.34, 0])
    for (const y of [0.68, 1.97]) k.block(booth, iron, [0.065, 0.048, 0.93], [s * 0.52, y, 0])
    mesh(
      booth,
      extrude(
        [
          [-0.46, 0.7],
          [0.46, 0.7],
          [0.46, 1.23],
          [0.21, 0.945],
          [0.14, 1.31],
          [-0.18, 1.15],
          [-0.46, 1.86],
        ],
        0.009,
        0.001,
      ),
      pane,
      s * 0.52,
      0,
      0,
    ).rotation.y = Math.PI / 2
  }
  k.block(booth, black, [0.446, 0.672, 0.19], [0, 1.35, -0.338])
  k.block(booth, p.get('stone'), [0.361, 0.49, 0.076], [0, 1.37, -0.226])
  for (let j = 0; j < 12; j++)
    k.block(
      booth,
      black,
      [0.035, 0.032, 0.024],
      [((j % 3) - 1) * 0.066, 1.402 - Math.floor(j / 3) * 0.059, -0.176],
      0,
    )
  k.pipe(
    booth,
    [
      [-0.16, 1.183, -0.226],
      [-0.31, 0.455, 0.089],
      [-0.127, 0.212, 0.44],
      [0.11, 0.39, 0.56],
      [0.154, 0.72, 0.54],
    ],
    0.013,
    black,
  )
  for (let i = 0; i < 14; i++) {
    mesh(
      booth,
      extrude(
        [
          [-0.043, 0],
          [0.076, 0.027],
          [0.013, 0.093],
        ],
        0.006,
        0.001,
      ),
      pane,
      k.rand() - 0.41,
      0.012,
      0.63 + k.rand() * 0.61,
    ).rotation.set(-Math.PI / 2, 0, k.rand() * 6)
  }
  return booth
}

import { test, expect, type Page } from '@playwright/test'
import { Vector3, Mesh, BoxGeometry, MeshStandardMaterial } from 'three'
import { GridCollision } from '../src/physics/GridCollision'
import { RaycastInteract } from '../src/physics/RaycastInteract'
import { GameState } from '../src/core/GameState'
import { AStarGrid } from '../src/ai/AStarGrid'
import { fbm, voronoi, rng } from '../src/textures/noise'
import type { Engine } from '../src/core/Engine'
import type { PlayerKerem } from '../src/entities/PlayerKerem'
import type { PbrFactory } from '../src/textures/pbrFactory'
import type { CameraRig } from '../src/core/CameraRig'
import type { Passage } from '../src/world/Passage'

declare global {
  interface Window {
    debugGame: {
      engine: Engine
      kerem: PlayerKerem
      state: GameState
      rig: CameraRig
      factory: PbrFactory
      world: Passage
    }
  }
}
test('A* • kilitli geçit ve yüksek maliyet', () => {
  const detour = new AStarGrid(5, 3, (x, z) => (x === 2 && z === 1 ? 10 : 1)).find([0, 1], [4, 1])
  expect(detour).toHaveLength(7)
  expect(detour).not.toContainEqual([2, 1])
  expect(new AStarGrid(5, 3, (x) => (x === 2 ? Infinity : 1)).find([0, 1], [4, 1])).toEqual([])
})
test('AABB • duvara doğru koşarken kayma ve tünelleme koruması', () => {
  const grid = new GridCollision(),
    p = new Vector3()
  grid.add(1, 0, 0.04, 9)
  grid.move(p, 6, -3)
  expect(p.z).toBeCloseTo(-3)
  expect(p.x).toBeLessThan(0.74)
  expect(grid.blocked(p.x, p.z)).toBe(false)
})
test('Işın • görüş, mesafe ve gereken eşya', () => {
  const r = new RaycastInteract(),
    state = new GameState(),
    start = new Vector3(),
    dir = new Vector3(0, 0, -1)
  const item = {
    id: 'mark',
    label: 'Damga',
    position: new Vector3(0, 0, -1.5),
    requiredItem: 'key',
    onInteract: (s: GameState) => {
      s.flags.used = true
    },
  }
  r.targets.push(item)
  expect(r.focus(start, dir, 1)).toBeUndefined()
  expect(r.focus(start, dir.clone().negate())).toBeUndefined()
  expect(r.focus(start, dir)).toBe(item)
  expect(r.use(item, state)).toBe(false)
  state.inventory.add('key')
  expect(r.use(item, state)).toBe(true)
  expect(state.flags.used).toBe(true)
  const wall = new Mesh(new BoxGeometry(1, 1, 0.1), new MeshStandardMaterial())
  wall.position.z = -0.7
  wall.updateMatrixWorld()
  r.blockers.push(wall)
  expect(r.focus(start, dir)).toBeUndefined()
})
test('Gürültü • tekrarlanabilir ve dikişsiz', () => {
  const a = rng(17),
    b = rng(17)
  for (let i = 0; i < 30; i++) expect(a()).toBe(b())
  for (const sample of [fbm, voronoi]) {
    expect(sample(-0.1, 0.3, 4)).toBeCloseTo(sample(3.9, 0.3, 4), 6)
    expect(sample(0.125, -0.34, 4)).toBeCloseTo(sample(0.125, 3.66, 4), 6)
  }
})

function watch(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error' || /WebGL.*(invalid|error)|NaN/i.test(m.text())) errors.push(m.text())
  })
  page.on('request', (r) => {
    if (!['127.0.0.1', ''].includes(new URL(r.url()).hostname)) errors.push(r.url())
  })
  return errors
}
async function frames(page: Page, n = 12) {
  await page.evaluate(async (count) => {
    for (let i = 0; i < count; i++) await new Promise(requestAnimationFrame)
  }, n)
}
test('Kerem • PSX modeli, iskelet, koşu ve geri adım', async ({ page }) => {
  await page.goto('/?test')
  await page.waitForSelector('[data-ready=true]', { timeout: 40000 })
  const pose = await page.evaluate(() => {
    const { kerem, world } = window.debugGame
    const { body } = kerem
    const geometry = body.geometry
    const weights = geometry.getAttribute('skinWeight')
    const indices = geometry.getAttribute('skinIndex')
    const vertex = kerem.root.position.clone()
    const move = vertex.clone().set(0, 0, -1)
    let valid = true
    for (let i = 0; i < weights.count; i++) {
      let sum = 0
      for (let j = 0; j < 4; j++) {
        sum += weights.getComponent(i, j)
        valid &&= indices.getComponent(i, j) < body.skeleton.bones.length
      }
      valid &&= Math.abs(sum - 1) < 1e-5
    }
    const sample = () => {
      kerem.root.updateMatrixWorld(true)
      let min = Infinity,
        max = -Infinity
      for (let i = 0; i < weights.count; i++) {
        body.getVertexPosition(i, vertex)
        min = Math.min(min, vertex.y)
        max = Math.max(max, vertex.y)
      }
      return { min, max, foot: body.getVertexPosition(204, vertex).z }
    }
    const idle = sample()
    for (let i = 0; i < 8; i++) kerem.update(1 / 60, i / 60, move, true, world.grid, 0, false, 0)
    const running = sample()
    move.negate()
    for (let i = 0; i < 16; i++) kerem.update(1 / 60, (i + 8) / 60, move, false, world.grid, 0, true, 0)
    return {
      valid,
      idle,
      running,
      back: sample(),
      yaw: kerem.root.rotation.y,
      skin: body.isSkinnedMesh,
      texture: body.material.map?.image.width,
      bones: body.skeleton.bones.length,
    }
  })
  expect(pose.skin && pose.valid).toBe(true)
  expect(pose.bones).toBe(17)
  expect(pose.texture).toBe(256)
  expect(pose.idle.min).toBeCloseTo(0, 1)
  expect(pose.idle.max).toBeCloseTo(1.8, 1)
  expect(Math.abs(pose.running.foot - pose.idle.foot)).toBeGreaterThan(0.18)
  expect(Math.abs(pose.back.foot - pose.running.foot)).toBeGreaterThan(0.1)
  expect(pose.yaw).toBeCloseTo(0)
})
test('Taş Geçit • malzeme, iskelet, fener, klavye, kamera ve damga', async ({ page }) => {
  const errors = watch(page)
  await page.goto('/?test')
  await page.waitForSelector('[data-ready=true]', { timeout: 40000 })
  await frames(page, 4)
  const report = await page.evaluate(() => {
    const { kerem, engine, factory } = window.debugGame
    const materials = Array.from(factory.materials())
    const types = new Set<string>()
    kerem.root.traverse((o) => {
      if ('geometry' in o) types.add((o.geometry as { type: string }).type)
    })
    const names = ['plaster', 'cistern', 'cobble', 'school', 'iron'] as const
    return {
      types: [...types],
      maps: materials.every((m) =>
        [m.map, m.bumpMap, m.roughnessMap, m.alphaMap].every((t) => t && t.image.width >= 512),
      ),
      sizes: names.map((k) => factory.get(k).map!.image.width),
      shadows: kerem.lamp.castShadow,
      webgl: engine.renderer.getContext() instanceof WebGL2RenderingContext,
      render: engine.renderer.info.render,
      memory: engine.renderer.info.memory,
    }
  })
  console.log(report)
  expect(report.webgl && report.maps && report.shadows).toBe(true)
  expect(report.sizes).toEqual([1024, 1024, 1024, 1024, 512])
  expect(report.types).toEqual(
    expect.arrayContaining(['LatheGeometry', 'TubeGeometry', 'PlaneGeometry']),
  )
  expect(report.types).not.toEqual(expect.arrayContaining(['BoxGeometry']))
  expect(report.render.triangles).toBeGreaterThan(4000)
  await page.screenshot({ path: 'artifacts/phase0.png' })
  await page.keyboard.press('h')
  await page.keyboard.press('f')
  await page.waitForFunction(() => !window.debugGame.kerem.lamp.visible)
  await expect(page.locator('#hint')).toHaveText('Fener kapalı')
  await page.keyboard.press('f')
  await page.keyboard.press('Space')
  await page.waitForFunction(() => window.debugGame.kerem.attacking)
  await page.waitForFunction(() => !window.debugGame.kerem.attacking)
  const angle = () =>
    page.evaluate(() =>
      window.debugGame.engine.camera.quaternion.toArray().map((n) => Number(n.toFixed(6))),
    )
  const initialAngle = await angle()
  const facing = () => page.evaluate(() => window.debugGame.kerem.root.rotation.y)
  await page.keyboard.down('w')
  await page.waitForFunction(() => window.debugGame.kerem.root.position.z < 4.56)
  await page.keyboard.up('w')
  await frames(page, 16)
  await page.screenshot({ path: 'artifacts/phase0-omuz.png' })
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await page.waitForFunction(() => window.debugGame.kerem.root.position.z < -2)
  await page.keyboard.up('w')
  await frames(page, 20)
  expect(await angle()).toEqual(initialAngle)
  await page.screenshot({ path: 'artifacts/phase0-kemer.png' })
  await page.keyboard.down('w')
  await page.waitForFunction(() => window.debugGame.kerem.root.position.z < -8.91)
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  await expect(page.locator('#hint')).toContainText('Damgayı incele')
  await page.keyboard.press('e')
  await expect(page.locator('#hint')).toContainText('kızıl boya')
  expect(await page.evaluate(() => window.debugGame.state.flags.seal)).toBe(true)
  await frames(page)
  await page.screenshot({ path: 'artifacts/phase0-damga.png' })
  const beforeBackpedal = await facing()
  await page.keyboard.down('s')
  await page.waitForFunction(() => window.debugGame.kerem.root.position.z > -6.05)
  await page.keyboard.up('s')
  await expect(page.locator('#hint')).not.toContainText('kızıl boya')
  await frames(page, 25)
  await page.screenshot({ path: 'artifacts/phase0-kerem.png' })
  expect(await angle()).toEqual(initialAngle)
  expect(await facing()).toBeCloseTo(beforeBackpedal, 4)
  await page.mouse.move(680, 380)
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(780, 420, { steps: 5 })
  await page.mouse.up({ button: 'right' })
  await expect.poll(angle).not.toEqual(initialAngle)
  await expect.poll(facing).toBeLessThan(-0.15)
  const xBefore = await page.evaluate(() => window.debugGame.kerem.root.position.x)
  await page.keyboard.down('d')
  await page.waitForFunction((x) => window.debugGame.kerem.root.position.x > x + 0.2, xBefore)
  await page.keyboard.up('d')

  // Verify full 360+ orbit yaw (unclamped), pitch clamp, and scroll-wheel zoom.
  for (let i = 0; i < 10; i++) {
    await page.mouse.move(900, 380)
    await page.mouse.down({ button: 'right' })
    await page.mouse.move(500, 380, { steps: 6 })
    await page.mouse.up({ button: 'right' })
  }
  await expect
    .poll(() => page.evaluate(() => Math.abs(window.debugGame.rig.yaw)))
    .toBeGreaterThan(Math.PI)

  const distBefore = await page.evaluate(() => window.debugGame.rig.distance)
  await page.mouse.wheel(0, 400)
  await expect
    .poll(() => page.evaluate(() => window.debugGame.rig.distance))
    .toBeGreaterThan(distBefore + 0.1)
  await page.mouse.wheel(0, -1200)
  await expect.poll(() => page.evaluate(() => window.debugGame.rig.distance)).toBeLessThan(distBefore)

  await page.mouse.move(680, 380)
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(680, 80, { steps: 8 })
  await page.mouse.up({ button: 'right' })
  const pitch = await page.evaluate(() => window.debugGame.rig.pitch)
  expect(pitch).toBeGreaterThan(0.05)
  expect(pitch).toBeLessThanOrEqual(0.46)

  // Verify looking straight down keeps camera above shoulder and Kerem's pelvis below the frame.
  for (let i = 0; i < 4; i++) {
    await page.mouse.move(680, 120)
    await page.mouse.down({ button: 'right' })
    await page.mouse.move(680, 620, { steps: 8 })
    await page.mouse.up({ button: 'right' })
  }
  await frames(page, 25)
  const lookDown = await page.evaluate(() => {
    const { engine, kerem, rig } = window.debugGame
    const pelvisWorld = kerem.root.position.clone()
    pelvisWorld.y += 0.91
    const ndc = pelvisWorld.project(engine.camera)
    return {
      pitch: rig.pitch,
      camY: engine.camera.position.y,
      pelvisNdcY: ndc.y,
    }
  })
  expect(lookDown.pitch).toBeLessThan(-0.45)
  expect(lookDown.camY).toBeGreaterThanOrEqual(1.54)
  expect(lookDown.pelvisNdcY).toBeLessThan(-1)
  await page.screenshot({ path: 'artifacts/phase0-lookdown.png' })
  expect(errors).toEqual([])
})

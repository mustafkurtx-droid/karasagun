import { test, expect } from '@playwright/test'
import type { Vector3 } from 'three'
import type { GameState } from '../src/core/GameState'

declare global {
  interface Window {
    chapter: {
      player: { root: { position: Vector3 } }
      enemy: { hp: number; root: { position: Vector3 } }
      state: GameState
      audio: { ctx: AudioContext }
    }
  }
}
test('Eski Çarşı • kayıt, dosya, iki dünya ve okul anahtarı', async ({ page }) => {
  test.setTimeout(150000)
  const errors: string[] = []
  page.on('pageerror', (e) => {
    console.error(e.message)
    errors.push(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.error(m.text())
      errors.push(m.text())
    }
  })
  const shot = async (id: string) => page.screenshot({ path: 'artifacts/phase1' + id + '.png' })
  const press = (key: string) => page.keyboard.press(key)
  const click = (name: string) =>
    page.getByRole('button', { name, exact: true }).click({ timeout: 35000 })
  const walk = async (z: number) => {
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await page.waitForFunction((limit) => window.chapter.player.root.position.z < limit, z, {
      timeout: 20000,
    })
    await page.keyboard.up('w')
    await page.keyboard.up('Shift')
  }
  await page.goto('/?chapter')
  await page.waitForSelector('[data-ready=true]', { timeout: 40000 })
  await shot('-menu')
  await click('Yeni oyun')
  await expect.poll(() => page.evaluate(() => window.chapter.audio.ctx.state)).toBe('running')
  await walk(10.06)
  await press('Tab')
  await click('Adres notu')
  await expect(page.locator('#dossier')).toContainText('Taş Han Sokak')
  await click('Kaset')
  await click('Kaseti dinle')
  await expect(page.locator('#transcript')).toContainText('Abi')
  await shot('-kaset')
  await click('Envanter')
  await expect(page.locator('#dossier')).toContainText('El radyosu')
  await press('Escape')
  await press('f')
  await expect(page.locator('#hint')).toHaveText('Fener kapalı')
  await press('f')
  await expect(page.locator('#hint')).toHaveText('Fener açık')
  await expect(page.locator('#hint')).toHaveText('')
  await shot('')
  await walk(-0.31)
  await shot('-han')
  await walk(-3.64)
  await expect(page.locator('#hint')).toContainText('Deftere kaydet')
  await shot('-defter')
  await press('e')
  await expect(page.locator('#hint')).toContainText('kaydedildi')
  const z = await page.evaluate(() => window.chapter.player.root.position.z)
  await page.reload()
  await click('Kayıttan devam et')
  expect(await page.evaluate(() => window.chapter.player.root.position.z)).toBeCloseTo(z)
  expect(await page.evaluate(() => window.chapter.state.readDocs.has('address'))).toBe(true)
  await press('Tab')
  await click('Defter')
  await expect(page.locator('#dossier')).toContainText('1974')
  await press('Tab')
  await walk(-7.17)
  await expect.poll(() => page.evaluate(() => window.chapter.state.realm)).toBe('al-karang')
  await page.waitForFunction(() => window.chapter.enemy.root.position.z > -10.4)
  await shot('-abasi')
  await press('q')
  await page.waitForFunction(() => window.chapter.enemy.hp < 100, undefined, { timeout: 4000 })
  await page.waitForFunction(() => window.chapter.enemy.root.position.z > -9.4)
  await press('q')
  await page.waitForFunction(() => window.chapter.enemy.hp === 0, undefined, { timeout: 4000 })
  await walk(-12)
  await expect(page.locator('#hint')).toContainText('Damgayı')
  await press('e')
  await expect(page.locator('h1')).toHaveText('Yoklama')
  await shot('-son')
  await click('Çarşıya dön')
  await expect.poll(() => page.evaluate(() => window.chapter.state.realm)).toBe('ak-yaruk')
  expect(await page.evaluate(() => window.chapter.state.inventory.has('Yatılı okul anahtarı'))).toBe(true)
  await press('Escape')
  await click('Kayıttan devam et')
  await walk(-7.25)
  await page.waitForFunction(() => window.chapter.state.health < 100, undefined, { timeout: 18000 })
  await press('Space')
  await page.waitForFunction(() => window.chapter.enemy.hp < 100, undefined, { timeout: 4500 })
  await press('Escape')
  await expect(page.locator('h1')).toHaveText('Ara verildi')
  expect(errors).toEqual([])
})

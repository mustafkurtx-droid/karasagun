import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { test, expect } from '@playwright/test'

test('Taşınabilir üretim dosyası çevrimdışı açılır', async ({ page, context }) => {
  execFileSync(process.execPath, ['scripts/portable.mjs'])
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('request', (r) => {
    // GLTFLoader decodes the embedded PNG through a temporary local Blob.
    if (!['file:', 'blob:'].includes(new URL(r.url()).protocol)) errors.push(r.url())
  })
  await context.setOffline(true)
  await page.goto(pathToFileURL('dist/KARASAGUN.html').href)
  await page.waitForSelector('canvas[data-ready=true]', { timeout: 40000 })
  await page.getByRole('button', { name: 'Yeni oyun' }).click()
  await page.keyboard.press('f')
  await expect(page.locator('#hint')).toHaveText('Fener kapalı')
  await page.keyboard.press('h')
  await expect(page.locator('footer')).toBeHidden()
  expect(errors).toEqual([])
})

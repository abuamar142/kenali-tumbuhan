import { expect, test } from '@playwright/test'
import { makeCard, seed } from './helpers'

test.use({ viewport: { width: 1440, height: 900 } })

test('seleksi mengikuti filter, a11y, dan ukuran QR Klasik berefek', async ({ page }) => {
  const now = Date.now()
  await seed(page, {
    draft: makeCard({ id: 'a', updatedAt: now }),
    cards: [
      makeCard({ id: 'a', name: 'Mangga', updatedAt: now }),
      makeCard({ id: 'b', name: 'Pisang Kipas', latinName: 'Musa paradisiaca', updatedAt: now - 1000 }),
      makeCard({ id: 'c', name: 'Sawo', latinName: 'Manilkara zapota', updatedAt: now - 2000 }),
    ],
  })

  await expect(page.getByRole('button', { name: 'Kartu baru' })).toBeVisible()

  await page.getByRole('tab', { name: /Kartu/ }).click()
  await page.getByLabel('Pilih Mangga').check()
  await expect(page.getByRole('button', { name: /PDF terpilih \(1\)/ })).toBeVisible()

  const filter = page.locator('input[placeholder="Filter kartu…"]')
  await filter.fill('Pisang')
  await expect(page.getByRole('button', { name: /PDF terpilih/ })).toHaveCount(0)
  await filter.fill('')
  await expect(page.getByLabel('Pilih Mangga')).toBeChecked()

  await page.getByRole('tab', { name: 'Template' }).click()
  await page.getByRole('button', { name: /Klasik/ }).click()
  await expect(page.getByRole('button', { name: /Klasik/ })).toHaveAttribute('aria-pressed', 'true')

  const tile = page.locator('.pc-card .pc-qr-tile')
  await page.locator('#t-qr-size').focus()
  await page.keyboard.press('Home')
  await expect(page.locator('#t-qr-size')).toHaveValue('70')
  const small = (await tile.boundingBox())!.width
  await page.locator('#t-qr-size').focus()
  await page.keyboard.press('End')
  await expect(page.locator('#t-qr-size')).toHaveValue('120')
  const large = (await tile.boundingBox())!.width
  expect(large).toBeGreaterThan(small + 5)
})

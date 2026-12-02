import { expect, test } from '@playwright/test'
import { gradientPng, makeCard, seed } from './helpers'

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 })

test('dokumen terkunci setinggi viewport, input 16px, switch tetap terlihat', async ({ page }) => {
  await seed(page, { cards: [makeCard()], draft: makeCard() })
  const m = await page.evaluate(() => ({
    innerH: innerHeight,
    docH: document.documentElement.scrollHeight,
    shellH: Math.round(document.querySelector('.app-shell')!.getBoundingClientRect().height),
    inputFont: getComputedStyle(document.getElementById('f-name')!).fontSize,
    printCards: document.querySelectorAll('.print-root .pc-card').length,
  }))
  expect(m.docH).toBe(m.innerH)
  expect(m.shellH).toBe(m.innerH)
  expect(m.inputFont).toBe('16px')
  expect(m.printCards).toBe(0)

  await page.evaluate(() => window.scrollTo(0, 999))
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await expect(page.getByRole('button', { name: 'Pratinjau' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Editor' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Kartu baru' })).toBeVisible()
})

test('upload foto default zoom 110; zoom 250, pan, dan reset bekerja', async ({ page }) => {
  await seed(page, { draft: makeCard({ photo: '', photoScale: 100 }), cards: [] })
  await page.setInputFiles('#photo-input', { name: 'foto.png', mimeType: 'image/png', buffer: gradientPng() })

  const zoom = page.locator('#f-photo-zoom')
  await expect(zoom).toHaveValue('110')

  const setRange = async (id: string, key: string) => {
    await page.locator(`#${id}`).focus()
    await page.keyboard.press(key)
  }
  const preview = page.getByRole('button', { name: 'Pratinjau' })
  const editor = page.getByRole('button', { name: 'Editor' })
  // Kartu pratinjau hanya dirender saat panel Pratinjau terlihat di HP.
  const toPreview = async () => {
    await preview.click()
    const img = page.locator('.pc-photo:visible img')
    await expect(img).toBeVisible()
    await img.evaluate((el) => (el as HTMLImageElement).decode().catch(() => {}))
  }
  const toEditor = async () => editor.click()
  const transform = () => page.locator('.pc-photo:visible img').evaluate((el) => getComputedStyle(el).transform)

  await toPreview()
  expect(await transform()).toMatch(/matrix\(1\.1/)
  await toEditor()

  await zoom.focus()
  await page.keyboard.press('End')
  await expect(zoom).toHaveValue('250')
  await toPreview()
  expect(await transform()).toMatch(/matrix\(2\.5/)
  await toEditor()

  await setRange('f-photo-x', 'Home')
  await toPreview()
  const a = await page.locator('.pc-photo:visible').screenshot()
  await toEditor()
  await setRange('f-photo-x', 'End')
  await toPreview()
  const b = await page.locator('.pc-photo:visible').screenshot()
  expect(Buffer.compare(a, b)).not.toBe(0)
  await toEditor()

  await page.getByRole('button', { name: /Reset posisi/ }).click()
  await expect(zoom).toHaveValue('110')
  await expect(page.locator('#f-photo-x')).toHaveValue('50')
  await expect(page.locator('#f-photo-y')).toHaveValue('50')

  const doc = await page.evaluate(() => ({ docH: document.documentElement.scrollHeight, innerH: innerHeight }))
  expect(doc.docH).toBe(doc.innerH)
})

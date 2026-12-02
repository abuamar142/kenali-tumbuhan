import { expect, test } from '@playwright/test'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { downloadBuffer, makeCard, seed } from './helpers'

test.use({ viewport: { width: 1440, height: 900 } })

test('PNG 300 DPI (B5) + QR terbaca, PDF 1 halaman B5', async ({ page }) => {
  await seed(page, { cards: [makeCard()], draft: makeCard() })
  await expect(page.getByRole('button', { name: 'PNG', exact: true })).toBeVisible()

  const [pngDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'PNG', exact: true }).click(),
  ])
  const png = PNG.sync.read(await downloadBuffer(pngDownload))
  expect([png.width, png.height]).toEqual([2079, 2953])
  const qr = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)
  expect(qr?.data).toBe('https://kebunraya.id/plants/mangga-82bb')

  const [pdfDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'PDF', exact: true }).click(),
  ])
  const pdf = await downloadBuffer(pdfDownload)
  const text = pdf.toString('latin1')
  expect(text.startsWith('%PDF-')).toBe(true)
  expect((text.match(/\/Type\s*\/Page[^s]/g) ?? []).length).toBe(1)
  const box = text.match(/\/MediaBox\s*\[\s*0\s+0\s+([0-9.]+)\s+([0-9.]+)\s*\]/)
  expect(box).not.toBeNull()
  expect(Math.round(Number(box![1]))).toBe(499) // 176 mm
  expect(Math.round(Number(box![2]))).toBe(709) // 250 mm
})

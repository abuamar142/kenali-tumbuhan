import { expect, test } from '@playwright/test'

const EVIL = {
  app: 'kartu-tanaman',
  version: 1,
  template: { paper: 'A3', layout: 'foo', qrScale: 999, frame: 'no', primaryColor: 'red', qrCaption: 42 },
  cards: [
    {
      id: 'evil-1',
      name: 123,
      latinName: null,
      family: [],
      source: {},
      qrUrl: 'javascript:alert(1)',
      photo: 'x',
      photoX: 9999,
      photoY: -50,
      photoScale: 9999,
      createdAt: 'abc',
      updatedAt: null,
    },
    { name: 'tanpa id' },
  ],
}

test('kegagalan simpan menampilkan banner dan hilang setelah pulih', async ({ page }) => {
  await page.addInitScript(() => {
    const proto = IDBObjectStore.prototype
    const original = proto.put
    // @ts-expect-error test hook
    window.__restorePut = () => { proto.put = original }
    // @ts-expect-error sengaja melempar untuk mensimulasikan kuota penuh
    proto.put = function () { throw new DOMException('QuotaExceededError') }
  })
  await page.goto('/')
  await page.waitForSelector('#f-name')

  await page.fill('#f-name', 'A')
  await expect(page.getByRole('alert')).toContainText('Penyimpanan browser gagal')

  await page.evaluate(() => (window as unknown as { __restorePut(): void }).__restorePut())
  await page.fill('#f-name', 'AB')
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('impor backup jahat dinormalisasi (kartu & template)', async ({ page }) => {
  await page.goto('/')
  await page.waitForSelector('#f-name')
  await page.getByRole('tab', { name: /Kartu/ }).click()

  await page.locator('input[type="file"][accept*="json"]').setInputFiles({
    name: 'evil.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(EVIL)),
  })
  await expect(page.getByText('1 kartu diimpor, 1 dilewati')).toBeVisible()
  await expect(page.getByText('Tanpa nama')).toBeVisible()

  // Beri waktu persist kartu + template (debounce 300–400 ms).
  await page.waitForTimeout(900)
  const stored = await page.evaluate(async () => {
    const get = (key: string) =>
      new Promise<unknown>((resolve, reject) => {
        const req = indexedDB.open('keyval-store')
        req.onsuccess = () => {
          const db = req.result
          const tx = db.transaction('keyval', 'readonly')
          const g = tx.objectStore('keyval').get(key)
          g.onsuccess = () => { resolve(g.result); db.close() }
          g.onerror = () => reject(g.error)
        }
        req.onerror = () => reject(req.error)
      })
    return { cards: (await get('kt:cards')) as Record<string, unknown>[], template: (await get('kt:template')) as Record<string, unknown> }
  })

  expect(stored.cards).toHaveLength(1)
  expect(stored.cards[0]).toMatchObject({ id: 'evil-1', name: '', latinName: '', photoX: 100, photoY: 0, photoScale: 250 })
  expect(stored.template).toMatchObject({ paper: 'B5', layout: 'botani', qrScale: 120, frame: true, inkSaver: false, primaryColor: '#2f5d3a' })
})

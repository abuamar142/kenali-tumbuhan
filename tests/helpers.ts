import { readFile } from 'node:fs/promises'
import type { Download, Page } from '@playwright/test'
import { PNG } from 'pngjs'

/** Foto uji bergradasi: pergeseran/zoom terlihat di screenshot dan bukan gambar seragam. */
export function gradientPng(width = 120, height = 90): Buffer {
  const png = new PNG({ width, height })
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (width * y + x) << 2
      png.data[i] = Math.round((255 * x) / (width - 1))
      png.data[i + 1] = Math.round((255 * y) / (height - 1))
      png.data[i + 2] = 80
      png.data[i + 3] = 255
    }
  }
  return PNG.sync.write(png)
}

export const PHOTO = 'data:image/png;base64,' + gradientPng().toString('base64')

export interface CardLike {
  id: string
  name: string
  latinName: string
  family: string
  source: string
  qrUrl: string
  photo: string
  photoX: number
  photoY: number
  photoScale: number
  createdAt: number
  updatedAt: number
}

export function makeCard(over: Partial<CardLike> = {}): CardLike {
  const now = Date.now()
  return {
    id: 'card-1',
    name: 'Mangga',
    latinName: 'Mangifera indica',
    family: 'Anacardiaceae',
    source: 'Kebun Raya Purwodadi, BRIN',
    qrUrl: 'https://kebunraya.id/plants/mangga-82bb',
    photo: PHOTO,
    photoX: 50,
    photoY: 50,
    photoScale: 110,
    createdAt: now,
    updatedAt: now,
    ...over,
  }
}

/**
 * Tanam data ke IndexedDB (idb-keyval) lalu reload. App skips save pertama, jadi
 * seed aman selama dilakukan sebelum interaksi.
 */
export async function seed(page: Page, data: { cards?: CardLike[]; draft?: CardLike; template?: Record<string, unknown> }) {
  await page.goto('/')
  await page.waitForSelector('#f-name')
  await page.evaluate(async (payload) => {
    await new Promise<void>((resolve, reject) => {
      const req = indexedDB.open('keyval-store')
      req.onupgradeneeded = () => req.result.createObjectStore('keyval')
      req.onsuccess = () => {
        const db = req.result
        const tx = db.transaction('keyval', 'readwrite')
        const store = tx.objectStore('keyval')
        if (payload.cards) store.put(payload.cards, 'kt:cards')
        if (payload.draft) store.put(payload.draft, 'kt:draft')
        if (payload.template) store.put(payload.template, 'kt:template')
        tx.oncomplete = () => {
          db.close()
          resolve()
        }
        tx.onerror = () => reject(tx.error)
      }
      req.onerror = () => reject(req.error)
    })
  }, data)
  await page.reload()
  await page.waitForSelector('#f-name')
}

export async function downloadBuffer(download: Download): Promise<Buffer> {
  const path = await download.path()
  if (!path) throw new Error('Unduhan tidak punya path')
  return readFile(path)
}

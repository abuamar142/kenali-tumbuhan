import type { PlantCard } from '@/types'

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo))

/** Zoom aman 100–250%; nilai lama/impor di luar rentang dijepit. */
export function safePhotoScale(v: unknown): number {
  return clamp(Number(v) || 100, 100, 250)
}

/** Titik fokus aman 0–100%. */
export function safePhotoPoint(v: unknown): number {
  return clamp(Number(v), 0, 100)
}

/**
 * Transform foto: translate (pan) lalu scale (zoom). object-position saja
 * tidak punya ruang saat rasio foto sama dengan bingkai, jadi pan memakai
 * translate yang diskalakan dengan zoom dan dibatasi agar tidak ada celah.
 */
export function photoTransform(card: Pick<PlantCard, 'photoX' | 'photoY' | 'photoScale'>): string {
  const s = safePhotoScale(card.photoScale) / 100
  const panMax = ((s - 1) / 2) * 100
  const x = ((50 - safePhotoPoint(card.photoX)) / 50) * panMax
  const y = ((50 - safePhotoPoint(card.photoY)) / 50) * panMax
  return `translate(${x}%, ${y}%) scale(${s})`
}

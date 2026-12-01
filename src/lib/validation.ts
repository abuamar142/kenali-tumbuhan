import type { PlantCard } from '@/types'

export type CardErrors = Partial<Record<'name' | 'latinName' | 'qrUrl' | 'photo', string>>

export function normalizeUrl(v: string): string {
  const s = v.trim()
  if (!s) return s
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) return s
  return `https://${s}`
}

export function validateUrl(v: string): string | undefined {
  const s = v.trim()
  if (!s) return 'URL wajib diisi.'
  try {
    const u = new URL(s)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return 'URL harus diawali http:// atau https://'
    if (!u.hostname.includes('.')) return 'Domain URL tidak valid.'
    if (s.length > 1200) return 'URL terlalu panjang untuk QR Code.'
  } catch {
    return 'Format URL tidak valid. Contoh: https://kebunraya.id/plants/...'
  }
  return undefined
}

export function isValidUrl(v: string) {
  return !validateUrl(v)
}

export function validateCard(c: PlantCard): CardErrors {
  const e: CardErrors = {}
  if (!c.name.trim()) e.name = 'Nama tanaman wajib diisi.'
  if (!c.latinName.trim()) e.latinName = 'Nama ilmiah wajib diisi.'
  const u = validateUrl(c.qrUrl)
  if (u) e.qrUrl = u
  if (!c.photo) e.photo = 'Foto tanaman wajib diunggah.'
  return e
}

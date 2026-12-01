/**
 * Pencarian koleksi tumbuhan Kebun Raya (BRIN) di kebunraya.id.
 * Memakai indeks Algolia publik (search-only key) yang juga dipakai oleh
 * halaman https://kebunraya.id/plants. Hanya membaca data.
 */
import { readImage } from '@/lib/image'

const APP_ID = '6N5376MNYT'
const SEARCH_KEY = '0cd4416d82aa41e81ec3c8d2ed6c4dbb'
const INDEX = 'prod_plants'
const ENDPOINT = `https://${APP_ID}-dsn.algolia.net/1/indexes/${INDEX}/query`

export const BRIN_PLANT_BASE = 'https://kebunraya.id/plants/'

interface Hit {
  objectID: string
  title?: string
  botaniName?: string
  family?: string
  region?: string
  slug?: string
  status?: string
  images?: { url?: string }[]
}

export interface BrinPlant {
  id: string
  name: string
  latinName: string
  latinRaw: string
  family: string
  region: string
  url: string
  image?: string
}

function stripHtml(s: string): string {
  if (!s) return ''
  const doc = new DOMParser().parseFromString(s, 'text/html')
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}

/** "Diospyros blancoi A.DC." → "Diospyros blancoi" (buang nama author). */
export function cleanLatin(raw: string): string {
  const s = raw.replace(/\s+/g, ' ').trim()
  const m = s.match(/^([A-Z][a-zë-]+)(?: (×|x))? ([a-z][a-zë-]+)(?: (var\.|subsp\.|ssp\.|f\.) ([a-z][a-zë-]+))?/)
  if (!m) return s
  return [m[1], m[2], m[3], m[4], m[5]].filter(Boolean).join(' ')
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export async function searchBrinPlants(query: string, signal?: AbortSignal): Promise<BrinPlant[]> {
  const params = new URLSearchParams({
    query,
    hitsPerPage: '12',
    attributesToRetrieve: 'title,botaniName,family,region,slug,status,images',
    attributesToHighlight: '',
  })
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    signal,
    headers: { 'X-Algolia-Application-Id': APP_ID, 'X-Algolia-API-Key': SEARCH_KEY },
    body: JSON.stringify({ params: params.toString() }),
  })
  if (!res.ok) throw new Error(`Pencarian gagal (${res.status}).`)
  const json = (await res.json()) as { hits: Hit[] }
  return json.hits
    .filter((h) => h.slug && (h.status ?? 'published') === 'published')
    .map((h) => {
      const latinRaw = stripHtml(h.botaniName ?? '')
      return {
        id: h.objectID,
        name: stripHtml(h.title ?? '').trim(),
        latinRaw,
        latinName: cleanLatin(latinRaw),
        family: stripHtml(h.family ?? ''),
        region: h.region ? cap(h.region) : '',
        url: BRIN_PLANT_BASE + h.slug,
        image: h.images?.[0]?.url,
      }
    })
}

/**
 * Unduh foto BRIN lalu kompres jadi data URL. Host aslinya
 * (storage.googleapis.com) tidak mengirim header CORS, sehingga fetch/export
 * langsung ke sana gagal; nginx mem-proxy bucket Kebun Raya same-origin
 * lewat `/brin-img/…` (lihat deploy/nginx/kartu-tanaman.conf).
 */
export async function fetchBrinPhoto(url: string): Promise<string> {
  const { pathname, search } = new URL(url)
  const res = await fetch(`/brin-img${pathname}${search}`)
  if (!res.ok) throw new Error(`Foto gagal diunduh (${res.status}).`)
  const blob = await res.blob()
  const ext = blob.type.split('/')[1] || 'jpg'
  return readImage(new File([blob], `brin.${ext}`, { type: blob.type }), { maxSize: 2200, kind: 'photo' })
}

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']

export const ACCEPT_ATTR = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'

export function isAcceptedImage(file: File): boolean {
  return ACCEPTED.includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name)
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Gambar tidak dapat dibaca.'))
    img.src = src
  })
}

/**
 * Baca file gambar, perkecil bila terlalu besar, lalu kembalikan data URL.
 * Foto: JPEG (ringan untuk disimpan). Logo: PNG (transparansi terjaga).
 */
export async function readImage(file: File, opts: { maxSize: number; kind: 'photo' | 'logo' }): Promise<string> {
  if (/image\/hei[cf]/i.test(file.type) || /\.(heic|heif)$/i.test(file.name)) {
    throw new Error('Foto HEIC/HEIF belum didukung. Di iPhone pilih “Paling Kompatibel” atau unggah JPG/PNG.')
  }
  if (!isAcceptedImage(file)) throw new Error('Format harus JPG, JPEG, PNG, atau WebP.')
  if (file.size > 25 * 1024 * 1024) throw new Error('Ukuran file maksimal 25 MB.')
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    const scale = Math.min(1, opts.maxSize / Math.max(img.naturalWidth, img.naturalHeight))
    const w = Math.round(img.naturalWidth * scale)
    const h = Math.round(img.naturalHeight * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')!
    ctx.imageSmoothingQuality = 'high'
    if (opts.kind === 'photo') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, w, h)
    }
    ctx.drawImage(img, 0, 0, w, h)
    return opts.kind === 'photo' ? canvas.toDataURL('image/jpeg', 0.9) : canvas.toDataURL('image/png')
  } finally {
    URL.revokeObjectURL(url)
  }
}

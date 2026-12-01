import QRCode from 'qrcode'

export interface QrMatrix {
  size: number
  path: string
}

/**
 * Buat matriks QR (error correction H) dan path SVG-nya secara sinkron,
 * sehingga preview, print, PDF, dan PNG selalu memakai hasil yang identik.
 */
export function createQr(text: string): QrMatrix | null {
  if (!text) return null
  try {
    const qr = QRCode.create(text, { errorCorrectionLevel: 'H' })
    const { size, data } = qr.modules
    let path = ''
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!data[y * size + x]) continue
        // gabungkan modul gelap berurutan dalam satu baris
        let run = 1
        while (x + run < size && data[y * size + x + run]) run++
        path += `M${x} ${y}h${run}v1h-${run}z`
        x += run - 1
      }
    }
    return { size, path }
  } catch {
    return null
  }
}

import { CARD_MM } from '@/templates/template-config'
import { setPngDpi } from './png-dpi'

/** 176 × 250 mm pada 300 DPI */
export const EXPORT_PX = {
  width: Math.round((CARD_MM.width / 25.4) * 300), // 2079
  height: Math.round((CARD_MM.height / 25.4) * 300), // 2953
}

let fontCss: Promise<string> | null = null

async function waitForImages(node: HTMLElement) {
  const imgs = Array.from(node.querySelectorAll('img'))
  await Promise.all(imgs.map((img) => (img.complete ? img.decode().catch(() => {}) : new Promise((r) => { img.onload = img.onerror = r }))))
}

/** Render satu kartu menjadi canvas 1748 × 2480 px. */
export async function renderCard(node: HTMLElement): Promise<HTMLCanvasElement> {
  const { toCanvas, getFontEmbedCSS } = await import('html-to-image')
  await document.fonts.ready
  await waitForImages(node)
  fontCss ??= getFontEmbedCSS(node)
  const fontEmbedCSS = await fontCss
  return toCanvas(node, {
    canvasWidth: EXPORT_PX.width,
    canvasHeight: EXPORT_PX.height,
    pixelRatio: 1,
    backgroundColor: '#ffffff',
    cacheBust: false,
    fontEmbedCSS,
  })
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export async function exportPng(node: HTMLElement, filename: string) {
  const canvas = await renderCard(node)
  const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Gagal membuat PNG.'))), 'image/png'))
  download(await setPngDpi(blob, 300), `${filename}.png`)
}

/** Satu atau banyak kartu → satu PDF B5 portrait (satu kartu per halaman). */
export async function exportPdf(nodes: HTMLElement[], filename: string, onProgress?: (done: number, total: number) => void) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [CARD_MM.width, CARD_MM.height], compress: true })
  for (let i = 0; i < nodes.length; i++) {
    const canvas = await renderCard(nodes[i])
    if (i > 0) pdf.addPage([CARD_MM.width, CARD_MM.height], 'portrait')
    pdf.addImage(canvas, 'PNG', 0, 0, CARD_MM.width, CARD_MM.height, undefined, 'FAST')
    onProgress?.(i + 1, nodes.length)
  }
  download(pdf.output('blob'), `${filename}.pdf`)
}

export function downloadJson(data: unknown, filename: string) {
  download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), filename)
}

import type { PaperSize } from '@/types'
import { paperMm } from '@/templates/template-config'
import { setPngDpi } from './png-dpi'

/** Ukuran piksel ekspor 300 DPI untuk kertas yang dipilih. */
export function exportPx(paper?: PaperSize | null) {
  const mm = paperMm(paper)
  return {
    width: Math.round((mm.width / 25.4) * 300),
    height: Math.round((mm.height / 25.4) * 300),
  }
}

let fontCss: Promise<string> | null = null

async function waitForImages(node: HTMLElement) {
  const imgs = Array.from(node.querySelectorAll('img'))
  await Promise.all(imgs.map((img) => (img.complete ? img.decode().catch(() => {}) : new Promise((r) => { img.onload = img.onerror = r }))))
}

/** Render satu kartu menjadi canvas sesuai ukuran kertas (300 DPI). */
export async function renderCard(node: HTMLElement, paper?: PaperSize | null): Promise<HTMLCanvasElement> {
  const { toCanvas, getFontEmbedCSS } = await import('html-to-image')
  await document.fonts.ready
  await waitForImages(node)
  fontCss ??= getFontEmbedCSS(node)
  const fontEmbedCSS = await fontCss
  const px = exportPx(paper)
  return toCanvas(node, {
    canvasWidth: px.width,
    canvasHeight: px.height,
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

export async function exportPng(node: HTMLElement, filename: string, paper?: PaperSize | null) {
  const canvas = await renderCard(node, paper)
  const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Gagal membuat PNG.'))), 'image/png'))
  download(await setPngDpi(blob, 300), `${filename}.png`)
}

/** Satu atau banyak kartu → satu PDF portrait sesuai kertas (satu kartu per halaman). */
export async function exportPdf(nodes: HTMLElement[], filename: string, paper?: PaperSize | null, onProgress?: (done: number, total: number) => void) {
  const { jsPDF } = await import('jspdf')
  const mm = paperMm(paper)
  const format: [number, number] = [mm.width, mm.height]
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format, compress: true })
  for (let i = 0; i < nodes.length; i++) {
    const canvas = await renderCard(nodes[i], paper)
    if (i > 0) pdf.addPage(format, 'portrait')
    pdf.addImage(canvas, 'PNG', 0, 0, mm.width, mm.height, undefined, 'FAST')
    onProgress?.(i + 1, nodes.length)
  }
  download(pdf.output('blob'), `${filename}.pdf`)
}

export function downloadJson(data: unknown, filename: string) {
  download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), filename)
}

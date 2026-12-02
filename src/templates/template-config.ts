import type { CSSProperties } from 'react'
import type { CardLayout, PaperSize, TemplateConfig } from '@/types'
import { isHexColor, mix } from '@/lib/color'

/**
 * Konfigurasi default template kartu.
 * Ubah nilai di sini untuk mengganti default logo, judul, footer, dan warna.
 * Pengaturan yang diubah lewat tab "Template" di aplikasi disimpan di browser
 * dan menimpa nilai default ini.
 */
export const DEFAULT_TEMPLATE: TemplateConfig = {
  logoLeft: '/logos/sekolah.png',
  logoRight: '/logos/uin-satu.png',
  title: 'Kenali Tanaman Sekolah',
  subtitle: 'Pindai QR untuk info lengkap',
  footer: 'PPL UIN SATU Tulungagung 2026',
  extraInfo: 'SMA Negeri 1 Tanjunganom',
  primaryColor: '#2f5d3a',
  layout: 'botani',
  sourceLabel: 'Sumber',
  paper: 'B5',
  frame: true,
  cropMarks: true,
  qrScale: 100,
  qrCaption: 'Pindai saya',
  inkSaver: false,
}

/** Daftar variasi layout. Tambah entri baru + aturan CSS `.pc--<id>` untuk variasi baru. */
export const CARD_LAYOUTS: { id: CardLayout; label: string; hint: string }[] = [
  { id: 'botani', label: 'Botani', hint: 'QR besar di atas, foto di samping nama' },
  { id: 'klasik', label: 'Klasik', hint: 'Foto dan QR berdampingan' },
]

export const COLOR_PRESETS = ['#2f5d3a', '#1f4d3f', '#4a6b2f', '#3d5a4c', '#5b6e3a', '#28453c']

/** Ukuran kertas ISO dalam milimeter. Desain dasar (font, jarak, QR) memakai B5. */
export const PAPER_MM: Record<PaperSize, { width: number; height: number }> = {
  A5: { width: 148, height: 210 },
  B5: { width: 176, height: 250 },
  A4: { width: 210, height: 297 },
}

export const PAPER_LABELS: { id: PaperSize; hint: string }[] = [
  { id: 'A5', hint: '148 × 210 mm' },
  { id: 'B5', hint: '176 × 250 mm' },
  { id: 'A4', hint: '210 × 297 mm' },
]

/** Ukuran kertas dalam milimeter (fallback B5 untuk template lama). */
export function paperMm(paper?: PaperSize | null) {
  return PAPER_MM[paper ?? 'B5'] ?? PAPER_MM.B5
}

/** Ukuran kartu dalam piksel CSS (96 dpi). */
export function cardPx(paper?: PaperSize | null) {
  const mm = paperMm(paper)
  return { width: (mm.width / 25.4) * 96, height: (mm.height / 25.4) * 96 }
}

/** Skala desain relatif terhadap B5 (semua ukuran CSS memakai faktor ini).
 *  Pakai rasio terkecil agar kertas yang rasionya beda (A4) tidak terpotong. */
export function paperScale(paper?: PaperSize | null) {
  const mm = paperMm(paper)
  return Math.min(mm.width / PAPER_MM.B5.width, mm.height / PAPER_MM.B5.height)
}

/** Turunkan palet warna dan ukuran kartu dari template. */
export function templateVars(t: TemplateConfig): CSSProperties {
  const primary = isHexColor(t.primaryColor) ? t.primaryColor : DEFAULT_TEMPLATE.primaryColor
  const mm = paperMm(t.paper)
  return {
    '--pc-primary': primary,
    '--pc-primary-deep': mix(primary, '#0f1512', 0.35),
    '--pc-sage': mix(primary, '#ffffff', 0.55),
    '--pc-sage-soft': mix(primary, '#fbfaf5', 0.9),
    '--pc-line': mix(primary, '#fbfaf5', 0.72),
    '--pc-w': `${mm.width}mm`,
    '--pc-h': `${mm.height}mm`,
    '--pc-k': String(paperScale(t.paper)),
    '--pc-qr': String(Math.min(120, Math.max(70, t.qrScale || 100)) / 100),
  } as CSSProperties
}

const text = (v: unknown, fallback: string) => (typeof v === 'string' ? v : fallback)
const flag = (v: unknown, fallback: boolean) => (typeof v === 'boolean' ? v : fallback)

/** Gabungkan template tersimpan dengan default, dengan validasi nilai impor. */
export function mergeTemplate(saved?: Partial<TemplateConfig> | null): TemplateConfig {
  const d = DEFAULT_TEMPLATE
  const s = saved ?? {}
  const layout = CARD_LAYOUTS.some((l) => l.id === s.layout) ? (s.layout as CardLayout) : d.layout
  const paper = s.paper && s.paper in PAPER_MM ? s.paper : d.paper
  return {
    logoLeft: text(s.logoLeft, d.logoLeft),
    logoRight: text(s.logoRight, d.logoRight),
    title: text(s.title, d.title),
    subtitle: text(s.subtitle, d.subtitle),
    footer: text(s.footer, d.footer),
    extraInfo: text(s.extraInfo, d.extraInfo),
    sourceLabel: text(s.sourceLabel, d.sourceLabel),
    primaryColor: isHexColor(String(s.primaryColor ?? '')) ? String(s.primaryColor) : d.primaryColor,
    layout,
    paper,
    frame: flag(s.frame, d.frame),
    cropMarks: flag(s.cropMarks, d.cropMarks),
    qrScale: Math.min(120, Math.max(70, Number(s.qrScale) || d.qrScale)),
    qrCaption: text(s.qrCaption, d.qrCaption),
    inkSaver: flag(s.inkSaver, d.inkSaver),
  }
}

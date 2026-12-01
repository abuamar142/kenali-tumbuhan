import type { CSSProperties } from 'react'
import type { CardLayout, TemplateConfig } from '@/types'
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
}

/** Daftar variasi layout. Tambah entri baru + aturan CSS `.pc--<id>` untuk variasi baru. */
export const CARD_LAYOUTS: { id: CardLayout; label: string; hint: string }[] = [
  { id: 'botani', label: 'Botani', hint: 'QR besar di atas, foto di samping nama' },
  { id: 'klasik', label: 'Klasik', hint: 'Foto dan QR berdampingan' },
]

export const COLOR_PRESETS = ['#2f5d3a', '#1f4d3f', '#4a6b2f', '#3d5a4c', '#5b6e3a', '#28453c']

/** Ukuran kartu B5 ISO dalam milimeter (sama dengan kertas B5 yang umum di Indonesia). */
export const CARD_MM = { width: 176, height: 250 } as const
/** Lebar kartu dalam piksel CSS (96 dpi). */
export const CARD_PX = { width: (CARD_MM.width / 25.4) * 96, height: (CARD_MM.height / 25.4) * 96 }

/** Turunkan palet warna kartu dari satu warna utama. */
export function templateVars(t: TemplateConfig): CSSProperties {
  const primary = isHexColor(t.primaryColor) ? t.primaryColor : DEFAULT_TEMPLATE.primaryColor
  return {
    '--pc-primary': primary,
    '--pc-primary-deep': mix(primary, '#0f1512', 0.35),
    '--pc-sage': mix(primary, '#ffffff', 0.55),
    '--pc-sage-soft': mix(primary, '#fbfaf5', 0.9),
    '--pc-line': mix(primary, '#fbfaf5', 0.72),
  } as CSSProperties
}

export function mergeTemplate(saved?: Partial<TemplateConfig> | null): TemplateConfig {
  return { ...DEFAULT_TEMPLATE, ...(saved ?? {}) }
}

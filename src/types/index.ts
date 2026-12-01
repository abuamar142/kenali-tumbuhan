export interface PlantCard {
  id: string
  name: string
  latinName: string
  family: string
  source: string
  qrUrl: string
  /** Foto tanaman sebagai data URL (sudah dikompres). */
  photo: string
  /** Titik fokus foto (0–100, persen) untuk object-position. */
  photoX: number
  photoY: number
  /** Zoom foto dalam persen (100 = pas, 200 = dua kali). */
  photoScale: number
  createdAt: number
  updatedAt: number
}

export type CardLayout = 'botani' | 'klasik'
export type PaperSize = 'A5' | 'B5' | 'A4'

export interface TemplateConfig {
  logoLeft: string
  logoRight: string
  title: string
  subtitle: string
  footer: string
  extraInfo: string
  primaryColor: string
  layout: CardLayout
  sourceLabel: string
  /** Ukuran kertas/cetak kartu. */
  paper: PaperSize
  /** Tampilkan garis bingkai luar. */
  frame: boolean
  /** Tanda potong sudut saat dicetak. */
  cropMarks: boolean
  /** Ukuran QR dalam persen relatif terhadap ukuran desain (70–120). */
  qrScale: number
  /** Teks di bawah QR. */
  qrCaption: string
  /** Mode hemat tinta: latar putih, footer tanpa blok warna. */
  inkSaver: boolean
}

export interface BackupFile {
  app: 'kartu-tanaman'
  version: 1
  exportedAt: string
  template: TemplateConfig
  cards: PlantCard[]
}

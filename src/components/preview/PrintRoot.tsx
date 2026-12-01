import { createPortal } from 'react-dom'
import type { PlantCard, TemplateConfig } from '@/types'
import { PlantCardTemplate } from '@/templates/PlantCardTemplate'
import { paperMm } from '@/templates/template-config'

/**
 * Kartu ukuran asli (sesuai kertas di template) untuk print dan export.
 * Di layar diletakkan di luar viewport; saat print hanya elemen ini yang tampil.
 */
export function PrintRoot({ cards, template }: { cards: PlantCard[]; template: TemplateConfig }) {
  const mm = paperMm(template.paper)
  return createPortal(
    <div className="print-root" aria-hidden>
      {/* Ukuran halaman cetak mengikuti pilihan kertas di tab Template. */}
      <style>{`@page { size: ${mm.width}mm ${mm.height}mm; margin: 0; }`}</style>
      {cards.map((c) => (
        <div key={c.id} data-card-id={c.id}>
          <PlantCardTemplate card={c} template={template} />
        </div>
      ))}
    </div>,
    document.body,
  )
}

export function getPrintNodes(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('.print-root .pc-card'))
}

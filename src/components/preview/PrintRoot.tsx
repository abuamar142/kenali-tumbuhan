import { createPortal } from 'react-dom'
import type { PlantCard, TemplateConfig } from '@/types'
import { PlantCardTemplate } from '@/templates/PlantCardTemplate'

/**
 * Kartu ukuran asli (176 × 250 mm) untuk print dan export.
 * Di layar diletakkan di luar viewport; saat print hanya elemen ini yang tampil.
 */
export function PrintRoot({ cards, template }: { cards: PlantCard[]; template: TemplateConfig }) {
  return createPortal(
    <div className="print-root" aria-hidden>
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

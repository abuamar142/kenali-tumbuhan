import type { TemplateConfig } from '@/types'
import { PlantCardTemplate, type CardContent } from '@/templates/PlantCardTemplate'
import { CARD_MM, CARD_PX } from '@/templates/template-config'
import { useElementSize } from '@/hooks/useElementSize'

/** Kartu B5 yang diskalakan agar muat di area preview, proporsi tetap 176:250. */
export function CardPreview({ card, template }: { card: CardContent; template: TemplateConfig }) {
  const [ref, size] = useElementSize<HTMLDivElement>()
  const scale = size.width ? Math.min(size.width / CARD_PX.width, size.height / CARD_PX.height, 1.6) : 0

  return (
    <div ref={ref} className="relative size-full">
      {scale > 0 && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: CARD_PX.width * scale, height: CARD_PX.height * scale }}>
          <div className="overflow-hidden rounded-[3px] shadow-[0_1px_2px_rgba(20,30,24,.08),0_12px_40px_-8px_rgba(20,30,24,.22)]" style={{ width: CARD_PX.width * scale, height: CARD_PX.height * scale }}>
            <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: CARD_PX.width, height: CARD_PX.height }}>
              <PlantCardTemplate card={card} template={template} />
            </div>
          </div>
          <p className="absolute -bottom-6 left-0 right-0 text-center text-[11px] font-medium tracking-wide text-stone-400">{`B5 · ${CARD_MM.width} × ${CARD_MM.height} mm · ${Math.round(scale * 100)}%`}</p>
        </div>
      )}
    </div>
  )
}

import { get, set } from 'idb-keyval'
import type { PlantCard, TemplateConfig } from '@/types'

const K = { cards: 'kt:cards', template: 'kt:template', draft: 'kt:draft' } as const

export const storage = {
  loadCards: async () => ((await get<PlantCard[]>(K.cards)) ?? []).sort((a, b) => b.updatedAt - a.updatedAt),
  saveCards: (cards: PlantCard[]) => set(K.cards, cards),
  loadTemplate: () => get<TemplateConfig>(K.template),
  saveTemplate: (t: TemplateConfig) => set(K.template, t),
  loadDraft: () => get<PlantCard>(K.draft),
  saveDraft: (d: PlantCard) => set(K.draft, d),
}

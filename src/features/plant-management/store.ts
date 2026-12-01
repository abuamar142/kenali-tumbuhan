import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { BackupFile, PlantCard, TemplateConfig } from '@/types'
import { storage } from '@/lib/storage'
import { uid } from '@/lib/id'
import { DEFAULT_TEMPLATE, mergeTemplate } from '@/templates/template-config'

export function emptyCard(): PlantCard {
  const now = Date.now()
  return { id: uid(), name: '', latinName: '', family: '', source: '', qrUrl: '', photo: '', photoX: 50, photoY: 50, photoScale: 100, createdAt: now, updatedAt: now }
}

const CONTENT_KEYS = ['name', 'latinName', 'family', 'source', 'qrUrl', 'photo', 'photoX', 'photoY', 'photoScale'] as const

function sameContent(a: PlantCard, b: PlantCard) {
  return CONTENT_KEYS.every((k) => a[k] === b[k])
}

function hasContent(c: PlantCard) {
  return Boolean(c.name || c.latinName || c.family || c.source || c.qrUrl || c.photo)
}

function useDebouncedEffect(fn: () => void, deps: unknown[], ms: number) {
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const t = setTimeout(fn, ms)
    return () => clearTimeout(t)
  }, deps)
}

export function usePlantStore() {
  const [ready, setReady] = useState(false)
  const [cards, setCards] = useState<PlantCard[]>([])
  const [draft, setDraftState] = useState<PlantCard>(emptyCard)
  const [template, setTemplateState] = useState<TemplateConfig>(DEFAULT_TEMPLATE)

  useEffect(() => {
    Promise.all([storage.loadCards(), storage.loadDraft(), storage.loadTemplate()])
      .then(([c, d, t]) => {
        // Kartu lama belum punya photoScale; beri default 100 saat dimuat.
        setCards(c.map((card) => ({ ...emptyCard(), ...card })))
        if (d) setDraftState({ ...emptyCard(), ...d })
        setTemplateState(mergeTemplate(t))
      })
      .finally(() => setReady(true))
  }, [])

  useDebouncedEffect(() => void storage.saveDraft(draft), [draft], 400)
  useDebouncedEffect(() => void storage.saveTemplate(template), [template], 300)

  const saved = useMemo(() => cards.find((c) => c.id === draft.id), [cards, draft.id])
  const isDirty = saved ? !sameContent(saved, draft) : hasContent(draft)

  const persist = useCallback((next: PlantCard[]) => {
    const sorted = [...next].sort((a, b) => b.updatedAt - a.updatedAt)
    setCards(sorted)
    void storage.saveCards(sorted)
  }, [])

  const updateDraft = useCallback((patch: Partial<PlantCard>) => setDraftState((d) => ({ ...d, ...patch })), [])

  const saveDraft = useCallback(() => {
    const now = Date.now()
    const card = { ...draft, updatedAt: now }
    setDraftState(card)
    persist([card, ...cards.filter((c) => c.id !== card.id)])
    return card
  }, [draft, cards, persist])

  const newCard = useCallback(() => setDraftState(emptyCard()), [])

  const openCard = useCallback(
    (id: string) => {
      const c = cards.find((x) => x.id === id)
      if (c) setDraftState({ ...c })
    },
    [cards],
  )

  const duplicateCard = useCallback(
    (id: string) => {
      const c = cards.find((x) => x.id === id)
      if (!c) return
      const now = Date.now()
      const copy: PlantCard = { ...c, id: uid(), name: `${c.name} (salinan)`, createdAt: now, updatedAt: now }
      persist([copy, ...cards])
      setDraftState({ ...copy })
      return copy
    },
    [cards, persist],
  )

  const removeCard = useCallback(
    (id: string) => {
      persist(cards.filter((c) => c.id !== id))
      if (draft.id === id) setDraftState(emptyCard())
    },
    [cards, draft.id, persist],
  )

  const setTemplate = useCallback((patch: Partial<TemplateConfig>) => setTemplateState((t) => ({ ...t, ...patch })), [])
  const resetTemplate = useCallback(() => setTemplateState(DEFAULT_TEMPLATE), [])

  const exportBackup = useCallback(
    (): BackupFile => ({ app: 'kartu-tanaman', version: 1, exportedAt: new Date().toISOString(), template, cards }),
    [template, cards],
  )

  /** Gabungkan kartu dari backup (kartu dengan id sama ditimpa). */
  const importBackup = useCallback(
    (data: unknown) => {
      const b = data as Partial<BackupFile>
      if (!b || b.app !== 'kartu-tanaman' || !Array.isArray(b.cards)) throw new Error('File bukan backup Kartu Tanaman.')
      const incoming = b.cards
        .filter((c) => c && typeof c.id === 'string')
        .map((c) => ({ ...emptyCard(), ...c }))
      const ids = new Set(incoming.map((c) => c.id))
      persist([...incoming, ...cards.filter((c) => !ids.has(c.id))])
      if (b.template) setTemplateState(mergeTemplate(b.template))
      return incoming.length
    },
    [cards, persist],
  )

  return {
    ready, cards, draft, isDirty, isSaved: Boolean(saved), template,
    updateDraft, saveDraft, newCard, openCard, duplicateCard, removeCard,
    setTemplate, resetTemplate, exportBackup, importBackup,
  }
}

export type PlantStore = ReturnType<typeof usePlantStore>

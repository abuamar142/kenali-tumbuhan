import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { AlertTriangle, FileDown, ImageDown, Layers, Leaf, PencilLine, Plus, Printer, Save, SlidersHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import type { PlantCard } from '@/types'
import { Button } from '@/components/ui/Button'
import { useConfirm } from '@/components/ui/ConfirmDialog'
import { CardEditor } from '@/components/editor/CardEditor'
import { TemplateEditor } from '@/components/editor/TemplateEditor'
import { CardPreview } from '@/components/preview/CardPreview'
import { PrintRoot, getPrintNodes } from '@/components/preview/PrintRoot'
import { CardList } from '@/features/plant-management/CardList'
import { usePlantStore } from '@/features/plant-management/store'
import { downloadJson, exportPdf, exportPng } from '@/features/export/export'
import { validateCard } from '@/lib/validation'
import { slugify } from '@/lib/slug'

type Tab = 'editor' | 'cards' | 'template'
type View = 'edit' | 'preview'

const TABS: { id: Tab; label: string; icon: typeof Leaf }[] = [
  { id: 'editor', label: 'Editor', icon: PencilLine },
  { id: 'cards', label: 'Kartu', icon: Layers },
  { id: 'template', label: 'Template', icon: SlidersHorizontal },
]

async function waitForAssets() {
  await document.fonts.ready
  await Promise.all(
    Array.from(document.querySelectorAll<HTMLImageElement>('.print-root img')).map((img) => img.decode().catch(() => {})),
  )
}

export default function App() {
  const store = usePlantStore()
  const confirm = useConfirm()
  const [tab, setTab] = useState<Tab>('editor')
  const [view, setView] = useState<View>('edit')
  const [showErrors, setShowErrors] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [printCards, setPrintCards] = useState<PlantCard[] | null>(null)
  const editorScroll = useRef<HTMLDivElement>(null)
  const scrollEditorTop = () => editorScroll.current?.scrollTo({ top: 0 })

  /** window.print() no-op bila situs dibuka sebagai PWA standalone di iOS. */
  const printUnavailable = () => {
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent)
    const standalone = window.matchMedia('(display-mode: standalone)').matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
    if (ios && standalone) {
      toast.error('Cetak tidak tersedia di mode aplikasi', { description: 'Buka situs ini di Safari, atau gunakan tombol PDF.' })
      return true
    }
    return false
  }
  const { draft, template } = store

  const ensureValid = useCallback(() => {
    const errs = Object.values(validateCard(draft))
    if (errs.length === 0) return true
    setShowErrors(true)
    setTab('editor')
    setView('edit')
    toast.error('Lengkapi data kartu terlebih dahulu', { description: errs.join(' ') })
    return false
  }, [draft])

  const save = useCallback(() => {
    if (!ensureValid()) return
    const wasSaved = store.isSaved
    store.saveDraft()
    setShowErrors(false)
    toast.success(wasSaved ? 'Perubahan disimpan' : 'Kartu tersimpan', { description: draft.name })
  }, [ensureValid, store, draft.name])

  const guardDirty = useCallback(async () => {
    if (!store.isDirty) return true
    return confirm({
      title: 'Buang perubahan yang belum disimpan?',
      message: `Perubahan pada “${draft.name || 'kartu ini'}” belum disimpan dan akan hilang.`,
      confirmLabel: 'Buang perubahan',
      danger: true,
    })
  }, [store.isDirty, confirm, draft.name])

  const newCard = async () => {
    if (!(await guardDirty())) return
    store.newCard()
    scrollEditorTop()
    setShowErrors(false)
    setTab('editor')
    setView('edit')
  }

  // Ctrl/Cmd + S untuk simpan
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        save()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [save])

  /** Render kartu tertentu ke PrintRoot, jalankan aksi, lalu kembalikan ke draft. */
  const withPrintCards = async (cards: PlantCard[], fn: () => Promise<void> | void) => {
    flushSync(() => setPrintCards(cards))
    try {
      await waitForAssets()
      await fn()
    } finally {
      setPrintCards(null)
    }
  }

  const run = async (label: string, fn: () => Promise<void>, done: string) => {
    setBusy(label)
    const id = toast.loading(label)
    try {
      await fn()
      toast.success(done, { id })
    } catch (e) {
      console.error(e)
      toast.error('Export gagal', { id, description: (e as Error).message })
    } finally {
      setBusy(null)
    }
  }

  const print = () => {
    if (!ensureValid() || printUnavailable()) return
    void withPrintCards([draft], () => window.print())
  }
  const paper = store.template.paper
  const png = () => ensureValid() && run('Membuat PNG 300 DPI…', () => withPrintCards([draft], () => exportPng(getPrintNodes()[0], slugify(draft.name), paper)), 'PNG berhasil diunduh')
  const pdf = () => ensureValid() && run(`Membuat PDF ${paper}…`, () => withPrintCards([draft], () => exportPdf(getPrintNodes(), slugify(draft.name), paper)), 'PDF berhasil diunduh')

  const validCards = () => {
    const ok = store.cards.filter((c) => Object.keys(validateCard(c)).length === 0)
    if (ok.length < store.cards.length) toast.warning(`${store.cards.length - ok.length} kartu belum lengkap dan dilewati`)
    return ok
  }
  const printAll = () => {
    const ok = validCards()
    if (ok.length && !printUnavailable()) void withPrintCards(ok, () => window.print())
  }
  const warnBulkPdf = (n: number) => {
    if (n > 12) toast.warning(`Mengekspor ${n} kartu sekaligus`, { description: 'Di HP bisa lambat atau kehabisan memori; pecah jadi beberapa pilihan bila perlu.' })
  }
  const pdfAll = () => {
    const ok = validCards()
    if (!ok.length) return
    warnBulkPdf(ok.length)
    void run(`Membuat PDF ${ok.length} kartu…`, () => withPrintCards(ok, () => exportPdf(getPrintNodes(), 'kartu-tanaman-semua', paper)), `PDF ${ok.length} kartu berhasil diunduh`)
  }

  /** Kartu terpilih dari daftar; kartu tidak lengkap dilewati dengan peringatan. */
  const pickCards = (ids: string[]) => {
    const chosen = new Set(ids)
    const selected = store.cards.filter((c) => chosen.has(c.id))
    const ok = selected.filter((c) => Object.keys(validateCard(c)).length === 0)
    if (ok.length < selected.length) toast.warning(`${selected.length - ok.length} kartu belum lengkap dan dilewati`)
    return ok
  }
  const printSelected = (ids: string[]) => {
    const ok = pickCards(ids)
    if (ok.length && !printUnavailable()) void withPrintCards(ok, () => window.print())
  }
  const pdfSelected = (ids: string[]) => {
    const ok = pickCards(ids)
    if (!ok.length) return
    warnBulkPdf(ok.length)
    void run(`Membuat PDF ${ok.length} kartu…`, () => withPrintCards(ok, () => exportPdf(getPrintNodes(), 'kartu-tanaman-terpilih', paper)), `PDF ${ok.length} kartu berhasil diunduh`)
  }

  if (!store.ready) {
    return <div className="grid h-full place-items-center text-sm text-stone-500">Memuat…</div>
  }

  return (
    <div className="app-shell flex flex-col overflow-hidden">
      {/* Top bar */}
      <header className="z-20 flex h-14 shrink-0 items-center gap-3 border-b border-stone-200 bg-white/90 px-3 backdrop-blur sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-forest-700 text-white">
            <Leaf className="size-4" />
          </div>
          <div className="hidden min-w-0 sm:block">
            <p className="text-sm font-bold leading-tight text-ink">Kartu Tanaman</p>
            <p className="text-[11px] leading-tight text-stone-500">Generator kartu {paper}</p>
          </div>
        </div>

        <div className="mx-auto hidden min-w-0 items-center gap-2 rounded-full bg-stone-100 px-3 py-1 text-xs md:flex">
          <span className={`size-1.5 shrink-0 rounded-full ${store.isDirty ? 'bg-amber-500' : 'bg-forest-500'}`} />
          <span className="truncate font-medium text-stone-700">{draft.name || 'Kartu baru'}</span>
          <span className="shrink-0 text-stone-400">{store.isDirty ? 'Belum disimpan' : 'Tersimpan'}</span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" icon={<Plus className="size-4" />} onClick={newCard} aria-label="Kartu baru" title="Kartu baru" className="max-sm:px-2.5">
            <span className="max-sm:hidden">Baru</span>
          </Button>
          <Button variant="primary" icon={<Save className="size-4" />} onClick={save} title="Simpan (Ctrl+S)">
            Simpan
          </Button>
        </div>
      </header>

      {store.storageError && (
        <div role="alert" className="flex shrink-0 items-start gap-2 border-b border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
          <span className="min-w-0 flex-1">{store.storageError}</span>
          <button type="button" onClick={store.dismissStorageError} className="shrink-0 rounded px-1.5 py-0.5 font-semibold hover:bg-amber-100">
            Tutup
          </button>
        </div>
      )}

      {/* Mobile switch */}
      <div className="flex shrink-0 gap-1 border-b border-stone-200 bg-white p-1.5 lg:hidden">
        {(['edit', 'preview'] as View[]).map((v) => (
          <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v} className={`flex-1 rounded-lg py-2 text-sm font-semibold ${view === v ? 'bg-forest-50 text-forest-800' : 'text-stone-500'}`}>
            {v === 'edit' ? 'Editor' : 'Pratinjau'}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(380px,460px)_1fr]">
        {/* Panel kiri */}
        <aside className={`min-h-0 flex-col border-r border-stone-200 bg-white lg:flex ${view === 'edit' ? 'flex' : 'hidden'}`}>
          <nav className="flex shrink-0 gap-1 border-b border-stone-200 px-3 pt-2" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`relative flex items-center gap-1.5 px-3 pb-2.5 pt-1.5 text-sm font-semibold transition-colors ${tab === t.id ? 'text-forest-800' : 'text-stone-500 hover:text-ink'}`}
              >
                <t.icon className="size-4" />
                {t.label}
                {t.id === 'cards' && store.cards.length > 0 && <span className="rounded-full bg-stone-100 px-1.5 text-[11px] text-stone-600">{store.cards.length}</span>}
                {tab === t.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-forest-700" />}
              </button>
            ))}
          </nav>
          <div ref={editorScroll} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
            {tab === 'editor' && <CardEditor key={draft.id} card={draft} onChange={store.updateDraft} showAllErrors={showErrors} />}
            {tab === 'cards' && (
              <CardList
                cards={store.cards}
                activeId={draft.id}
                busy={!!busy}
                onNew={newCard}
                onOpen={async (id) => {
                  if (id !== draft.id && !(await guardDirty())) return
                  store.openCard(id)
                  setShowErrors(false)
                  setTab('editor')
                  scrollEditorTop()
                }}
                onDuplicate={async (id) => {
                  if (!(await guardDirty())) return
                  store.duplicateCard(id)
                  setTab('editor')
                  scrollEditorTop()
                  toast.success('Kartu diduplikasi', { description: 'Ubah data seperlunya lalu simpan.' })
                }}
                onDelete={async (c) => {
                  const ok = await confirm({
                    title: 'Hapus kartu ini?',
                    message: (
                      <>
                        Kartu <b>{c.name || 'tanpa nama'}</b> akan dihapus permanen dari browser ini.
                      </>
                    ),
                    confirmLabel: 'Hapus',
                    danger: true,
                  })
                  if (!ok) return
                  store.removeCard(c.id)
                  toast.success('Kartu dihapus')
                }}
                onPrintAll={printAll}
                onPdfAll={pdfAll}
                onPrintSelected={printSelected}
                onPdfSelected={pdfSelected}
                onExportJson={() => {
                  downloadJson(store.exportBackup(), `backup-kartu-tanaman-${new Date().toISOString().slice(0, 10)}.json`)
                  toast.success('Backup JSON diunduh')
                }}
                onImportJson={async (f) => {
                  try {
                    const { imported, skipped } = store.importBackup(JSON.parse(await f.text()))
                    if (skipped) toast.warning(`${imported} kartu diimpor, ${skipped} dilewati`, { description: 'Entri tanpa id valid dilewati.' })
                    else toast.success(`${imported} kartu diimpor`)
                  } catch (e) {
                    toast.error('Impor gagal', { description: (e as Error).message })
                  }
                }}
              />
            )}
            {tab === 'template' && <TemplateEditor template={template} onChange={store.setTemplate} onReset={store.resetTemplate} />}
          </div>
        </aside>

        {/* Preview */}
        <main className={`min-h-0 flex-col bg-[#ecebe5] lg:flex ${view === 'preview' ? 'flex' : 'hidden'}`}>
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-4 pt-4 sm:px-6">
            <div>
              <h2 className="text-sm font-bold text-ink">Pratinjau</h2>
              <p className="text-xs text-stone-500">Hasil cetak, PDF, dan PNG identik dengan tampilan ini.</p>
            </div>
            <div className="flex gap-2">
              <Button icon={<Printer className="size-4" />} onClick={print} disabled={!!busy}>
                Cetak
              </Button>
              <Button icon={<FileDown className="size-4" />} onClick={pdf} loading={busy?.includes('PDF ')} disabled={!!busy}>
                PDF
              </Button>
              <Button icon={<ImageDown className="size-4" />} onClick={png} loading={busy?.includes('PNG')} disabled={!!busy}>
                PNG
              </Button>
            </div>
          </div>
          <div className="min-h-[60vh] flex-1 p-6 pb-10 sm:p-10 sm:pb-12 lg:min-h-0">
            <CardPreview card={draft} template={template} />
          </div>
        </main>
      </div>

      <PrintRoot cards={printCards ?? []} template={template} />
    </div>
  )
}

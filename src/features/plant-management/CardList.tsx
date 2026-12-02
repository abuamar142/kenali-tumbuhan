import { useMemo, useRef, useState } from 'react'
import { Copy, Download, FileDown, Leaf, Plus, Printer, Search, Trash2, Upload } from 'lucide-react'
import type { PlantCard } from '@/types'
import { Button, IconButton } from '@/components/ui/Button'
import { photoTransform } from '@/lib/photo'

interface Props {
  cards: PlantCard[]
  activeId: string
  busy: boolean
  onOpen: (id: string) => void
  onNew: () => void
  onDuplicate: (id: string) => void
  onDelete: (card: PlantCard) => void
  onPrintAll: () => void
  onPdfAll: () => void
  onPrintSelected: (ids: string[]) => void
  onPdfSelected: (ids: string[]) => void
  onExportJson: () => void
  onImportJson: (file: File) => void
}

const fmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export function CardList(p: Props) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<Set<string>>(new Set())
  const file = useRef<HTMLInputElement>(null)
  const toggleSel = (id: string) =>
    setSel((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return s ? p.cards.filter((c) => `${c.name} ${c.latinName} ${c.family}`.toLowerCase().includes(s)) : p.cards
  }, [p.cards, q])
  // Hanya kartu yang terlihat di filter yang dihitung "terpilih".
  const selectedIds = list.filter((c) => sel.has(c.id)).map((c) => c.id)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-ink">Kartu tersimpan</h2>
          <p className="text-xs text-stone-500">{p.cards.length} kartu · tersimpan di browser ini</p>
        </div>
        <Button size="sm" variant="primary" icon={<Plus className="size-4" />} onClick={p.onNew}>
          Kartu baru
        </Button>
      </div>

      {p.cards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
          <div className="mx-auto grid size-12 place-items-center rounded-full bg-forest-50 text-forest-700">
            <Leaf className="size-6" />
          </div>
          <h3 className="mt-4 text-sm font-bold text-ink">Belum ada kartu</h3>
          <p className="mx-auto mt-1 max-w-[16rem] text-xs text-stone-500">Isi data tanaman di tab Editor, lalu klik Simpan. Kartu akan muncul di sini.</p>
          <div className="mt-5 flex justify-center gap-2">
            <Button size="sm" variant="primary" icon={<Plus className="size-4" />} onClick={p.onNew}>
              Buat kartu
            </Button>
            <Button size="sm" icon={<Upload className="size-4" />} onClick={() => file.current?.click()}>
              Impor JSON
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter kartu…" className="h-9 w-full rounded-lg border border-stone-300/80 bg-white pl-9 pr-3 text-sm focus:border-forest-500 focus:outline-none focus:ring-3 focus:ring-forest-100" />
          </div>
          <ul className="space-y-1.5">
            {list.map((c) => {
              const active = c.id === p.activeId
              return (
                <li key={c.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => p.onOpen(c.id)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), p.onOpen(c.id))}
                    className={`group flex items-center gap-3 rounded-xl border p-2 transition ${active ? 'border-forest-300 bg-forest-50' : 'border-transparent bg-white hover:border-stone-200'}`}
                  >
                    <label className="flex shrink-0 items-center pl-0.5" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={sel.has(c.id)}
                        onChange={() => toggleSel(c.id)}
                        aria-label={`Pilih ${c.name || 'tanpa nama'}`}
                        className="size-4 accent-forest-700"
                      />
                    </label>
                    <div className="h-14 w-11 shrink-0 overflow-hidden rounded-md bg-forest-100">
                      {c.photo && (
                        <img
                          src={c.photo}
                          alt=""
                          className="size-full object-cover"
                          style={{ objectPosition: `${c.photoX}% ${c.photoY}%`, transform: photoTransform(c) }}
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{c.name || 'Tanpa nama'}</p>
                      <p className="truncate font-serif text-xs italic text-forest-700">{c.latinName || '—'}</p>
                      <p className="mt-0.5 text-[11px] text-stone-400">{fmt.format(c.updatedAt)}</p>
                    </div>
                    <div className="flex shrink-0 gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100" onClick={(e) => e.stopPropagation()}>
                      <IconButton label="Duplikasi" onClick={() => p.onDuplicate(c.id)}>
                        <Copy className="size-4" />
                      </IconButton>
                      <IconButton label="Hapus" className="hover:!bg-red-50 hover:!text-red-600" onClick={() => p.onDelete(c)}>
                        <Trash2 className="size-4" />
                      </IconButton>
                    </div>
                  </div>
                </li>
              )
            })}
            {list.length === 0 && <li className="px-2 py-6 text-center text-xs text-stone-500">Tidak ada kartu yang cocok.</li>}
          </ul>

          <div className="space-y-2 border-t border-stone-200 pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Cetak &amp; PDF</p>
            {selectedIds.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                <Button size="sm" variant="primary" icon={<Printer className="size-4" />} onClick={() => p.onPrintSelected(selectedIds)} disabled={p.busy}>
                  Cetak terpilih ({selectedIds.length})
                </Button>
                <Button size="sm" variant="primary" icon={<FileDown className="size-4" />} onClick={() => p.onPdfSelected(selectedIds)} disabled={p.busy}>
                  PDF terpilih ({selectedIds.length})
                </Button>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" icon={<Printer className="size-4" />} onClick={p.onPrintAll} disabled={p.busy}>
                Cetak semua
              </Button>
              <Button size="sm" icon={<FileDown className="size-4" />} onClick={p.onPdfAll} disabled={p.busy}>
                PDF semua
              </Button>
            </div>
          </div>
        </>
      )}

      <div className="space-y-2 border-t border-stone-200 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Backup data</p>
        <div className="grid grid-cols-2 gap-2">
          <Button size="sm" icon={<Download className="size-4" />} onClick={p.onExportJson} disabled={p.cards.length === 0}>
            Ekspor JSON
          </Button>
          <Button size="sm" icon={<Upload className="size-4" />} onClick={() => file.current?.click()}>
            Impor JSON
          </Button>
        </div>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) p.onImportJson(f)
          }}
        />
      </div>
    </div>
  )
}

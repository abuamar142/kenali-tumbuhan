import { useEffect, useRef, useState } from 'react'
import { ExternalLink, Loader2, Search, X } from 'lucide-react'
import { useDebounced } from '@/hooks/useDebounced'
import { searchBrinPlants, type BrinPlant } from './brin'

interface Props {
  onPick: (p: BrinPlant) => void
}

export function BrinSearch({ onPick }: Props) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [results, setResults] = useState<BrinPlant[]>([])
  const [active, setActive] = useState(0)
  const query = useDebounced(q.trim(), 300)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (query.length < 2) {
      setResults([])
      setError('')
      return
    }
    const ctrl = new AbortController()
    setLoading(true)
    setError('')
    searchBrinPlants(query, ctrl.signal)
      .then((r) => {
        setResults(r)
        setActive(0)
      })
      .catch((e: Error) => e.name !== 'AbortError' && setError('Gagal terhubung ke Kebun Raya. Periksa koneksi internet.'))
      .finally(() => !ctrl.signal.aborted && setLoading(false))
    return () => ctrl.abort()
  }, [query])

  useEffect(() => {
    const onDoc = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const pick = (p: BrinPlant) => {
    onPick(p)
    setOpen(false)
    setQ('')
  }

  const show = open && query.length >= 2

  return (
    <div ref={box} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-forest-600" />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (!show || !results.length) return
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActive((a) => Math.min(a + 1, results.length - 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((a) => Math.max(a - 1, 0))
            } else if (e.key === 'Enter') {
              e.preventDefault()
              pick(results[active])
            } else if (e.key === 'Escape') setOpen(false)
          }}
          placeholder="Cari nama tanaman, mis. mangga, bisbul…"
          className="h-11 w-full rounded-xl border border-forest-200 bg-white pl-9 pr-9 text-sm placeholder:text-stone-400 focus:border-forest-500 focus:outline-none focus:ring-3 focus:ring-forest-100"
          role="combobox"
          aria-expanded={show}
          aria-controls="brin-results"
        />
        {loading ? (
          <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-stone-400" />
        ) : q ? (
          <button type="button" aria-label="Hapus pencarian" onClick={() => setQ('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-ink">
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      {show && (
        <div id="brin-results" role="listbox" className="absolute inset-x-0 top-full z-30 mt-1.5 max-h-[22rem] overflow-y-auto rounded-xl border border-stone-200 bg-white p-1 shadow-xl shadow-stone-900/10">
          {error ? (
            <p className="px-3 py-4 text-sm text-red-600">{error}</p>
          ) : !loading && results.length === 0 ? (
            <p className="px-3 py-4 text-sm text-stone-500">Tidak ditemukan “{query}”. Coba nama lain atau nama ilmiah.</p>
          ) : (
            results.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(p)}
                className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left ${i === active ? 'bg-forest-50' : ''}`}
              >
                <div className="size-10 shrink-0 overflow-hidden rounded-md bg-forest-100">
                  {p.image && <img src={p.image} alt="" loading="lazy" className="size-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{p.name || p.latinName}</p>
                  <p className="truncate text-xs text-stone-500">
                    <i>{p.latinName}</i>
                    {p.family && ` · ${p.family}`}
                  </p>
                </div>
                {p.region && <span className="shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">KR {p.region}</span>}
              </button>
            ))
          )}
          <a
            href={`https://kebunraya.id/plants`}
            target="_blank"
            rel="noreferrer"
            className="mt-1 flex items-center gap-1.5 border-t border-stone-100 px-3 pb-1.5 pt-2.5 text-xs text-stone-500 hover:text-forest-700"
          >
            Data dari kebunraya.id (BRIN) <ExternalLink className="size-3" />
          </a>
        </div>
      )}
    </div>
  )
}

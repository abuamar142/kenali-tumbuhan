import { useRef, useState } from 'react'
import { Camera, ImagePlus, RefreshCw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { ACCEPT_ATTR, readImage } from '@/lib/image'

interface Props {
  value: string
  onChange: (dataUrl: string) => void
  invalid?: boolean
}

export function PhotoInput({ value, onChange, invalid }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const camera = useRef<HTMLInputElement>(null)
  const [drag, setDrag] = useState(false)
  const [busy, setBusy] = useState(false)

  const handle = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      onChange(await readImage(file, { maxSize: 2200, kind: 'photo' }))
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
      if (camera.current) camera.current.value = ''
    }
  }

  return (
    <div
      className="relative"
      onDragOver={(e) => {
        e.preventDefault()
        setDrag(true)
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDrag(false)
        void handle(e.dataTransfer.files[0])
      }}
    >
      <input ref={input} type="file" accept={ACCEPT_ATTR} className="sr-only" onChange={(e) => void handle(e.target.files?.[0])} id="photo-input" />
      {/* Di HP membuka kamera langsung; di desktop menjadi pemilih file biasa. */}
      <input ref={camera} type="file" accept={ACCEPT_ATTR} capture="environment" className="sr-only" onChange={(e) => void handle(e.target.files?.[0])} id="photo-camera" />
      {value ? (
        <div className={`flex items-center gap-3 rounded-xl border bg-white p-2.5 ${drag ? 'border-forest-500 ring-3 ring-forest-100' : 'border-stone-300/80'}`}>
          <img src={value} alt="Foto tanaman" className="h-16 w-20 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0 flex-1 text-xs text-stone-500">Foto siap. Atur posisi di bawah bila perlu.</div>
          <button type="button" onClick={() => input.current?.click()} className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 hover:text-ink" title="Ganti foto" aria-label="Ganti foto">
            <RefreshCw className={`size-4 ${busy ? 'animate-spin' : ''}`} />
          </button>
          <button type="button" onClick={() => onChange('')} className="rounded-lg p-2 text-stone-500 hover:bg-red-50 hover:text-red-600" title="Hapus foto" aria-label="Hapus foto">
            <Trash2 className="size-4" />
          </button>
        </div>
      ) : (
        <label
          htmlFor="photo-input"
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors ${
            drag ? 'border-forest-500 bg-forest-50' : invalid ? 'border-red-300 bg-red-50/40' : 'border-stone-300 bg-white hover:border-forest-300 hover:bg-forest-50/50'
          }`}
        >
          <span className="grid size-10 place-items-center rounded-full bg-forest-50 text-forest-700">
            <ImagePlus className="size-5" />
          </span>
          <span className="text-sm font-semibold text-ink">{busy ? 'Memproses foto…' : 'Unggah foto tanaman'}</span>
          <span className="text-xs text-stone-500">Klik atau seret file · JPG, PNG, WebP</span>
        </label>
      )}
      <button
        type="button"
        onClick={() => camera.current?.click()}
        className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-forest-700 hover:bg-forest-50"
      >
        <Camera className="size-3.5" /> Ambil dari kamera
      </button>
    </div>
  )
}

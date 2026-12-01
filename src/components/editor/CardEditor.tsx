import { useState } from 'react'
import { CheckCircle2, ExternalLink, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import type { PlantCard } from '@/types'
import { Field, Section, TextInput } from '@/components/ui/Field'
import { BrinSearch } from '@/features/brin-search/BrinSearch'
import { normalizeUrl, validateCard } from '@/lib/validation'
import { PhotoInput } from './PhotoInput'

interface Props {
  card: PlantCard
  onChange: (patch: Partial<PlantCard>) => void
  showAllErrors: boolean
}

type Key = 'name' | 'latinName' | 'qrUrl' | 'photo'

export function CardEditor({ card, onChange, showAllErrors }: Props) {
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({})
  const errors = validateCard(card)
  const err = (k: Key) => (showAllErrors || touched[k] ? errors[k] : undefined)
  const touch = (k: Key) => setTouched((t) => ({ ...t, [k]: true }))

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-forest-100 bg-forest-50/70 p-4">
        <div className="mb-3 flex items-start gap-2.5">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-forest-600" />
          <div>
            <h2 className="text-sm font-bold text-ink">Cari di Kebun Raya BRIN</h2>
            <p className="mt-0.5 text-xs text-stone-600">Pilih hasil untuk mengisi nama, nama ilmiah, suku, sumber, dan link QR otomatis.</p>
          </div>
        </div>
        <BrinSearch
          onPick={(p) => {
            onChange({
              name: p.name || card.name,
              latinName: p.latinName || card.latinName,
              family: p.family || card.family,
              source: p.region ? `Kebun Raya ${p.region}, BRIN` : 'Kebun Raya BRIN',
              qrUrl: p.url,
            })
            setTouched((t) => ({ ...t, name: true, latinName: true, qrUrl: true }))
            toast.success(`Data “${p.name || p.latinName}” diisi dari Kebun Raya BRIN`)
          }}
        />
      </section>

      <Section title="Informasi tanaman" description="Kolom bertanda * wajib diisi.">
        <Field label="Nama tanaman" required htmlFor="f-name" error={err('name')}>
          <TextInput id="f-name" value={card.name} onChange={(e) => onChange({ name: e.target.value })} onBlur={() => touch('name')} placeholder="Buah Bisbul" invalid={!!err('name')} maxLength={60} />
        </Field>
        <Field label="Nama ilmiah (Latin)" required htmlFor="f-latin" error={err('latinName')}>
          <TextInput id="f-latin" value={card.latinName} onChange={(e) => onChange({ latinName: e.target.value })} onBlur={() => touch('latinName')} placeholder="Diospyros blancoi" className="italic" invalid={!!err('latinName')} maxLength={80} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Suku / famili" htmlFor="f-family">
            <TextInput id="f-family" value={card.family} onChange={(e) => onChange({ family: e.target.value })} placeholder="Ebenaceae" maxLength={40} />
          </Field>
          <Field label="Sumber" htmlFor="f-source">
            <TextInput id="f-source" value={card.source} onChange={(e) => onChange({ source: e.target.value })} placeholder="Kebun Raya BRIN" maxLength={60} />
          </Field>
        </div>
        <Field
          label="Link untuk QR Code"
          required
          htmlFor="f-url"
          error={err('qrUrl')}
          hint={!errors.qrUrl ? <span className="inline-flex items-center gap-1 text-forest-700"><CheckCircle2 className="size-3.5" /> QR Code siap dipindai</span> : 'QR dibuat otomatis dari link ini.'}
          aside={
            !errors.qrUrl && (
              <a href={card.qrUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-forest-700 hover:underline">
                Buka <ExternalLink className="size-3" />
              </a>
            )
          }
        >
          <TextInput
            id="f-url"
            type="url"
            inputMode="url"
            value={card.qrUrl}
            onChange={(e) => onChange({ qrUrl: e.target.value })}
            onBlur={() => {
              touch('qrUrl')
              if (card.qrUrl.trim()) onChange({ qrUrl: normalizeUrl(card.qrUrl) })
            }}
            placeholder="https://kebunraya.id/plants/…"
            invalid={!!err('qrUrl')}
          />
        </Field>
      </Section>

      <Section title="Foto tanaman" description="Foto dipotong otomatis tanpa distorsi.">
        <Field label="Foto" required error={err('photo')}>
          <PhotoInput
            value={card.photo}
            invalid={!!err('photo')}
            onChange={(photo) => {
              onChange({ photo, photoX: 50, photoY: 50 })
              touch('photo')
            }}
          />
        </Field>
        {card.photo && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Slider label="Geser horizontal" value={card.photoX} onChange={(photoX) => onChange({ photoX })} />
            <Slider label="Geser vertikal" value={card.photoY} onChange={(photoY) => onChange({ photoY })} />
          </div>
        )}
      </Section>
    </div>
  )
}

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block space-y-1.5">
      <span className="flex justify-between text-xs font-medium text-stone-600">
        {label} <span className="tabular-nums text-stone-400">{value}%</span>
      </span>
      <input type="range" min={0} max={100} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-forest-700" />
    </label>
  )
}

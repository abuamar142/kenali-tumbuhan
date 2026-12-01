import { useRef } from 'react'
import { ImagePlus, RotateCcw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import type { TemplateConfig } from '@/types'
import { Field, Section, TextInput } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'
import { useConfirm } from '@/components/ui/ConfirmDialog'
import { ACCEPT_ATTR, readImage } from '@/lib/image'
import { isHexColor } from '@/lib/color'
import { CARD_LAYOUTS, COLOR_PRESETS, DEFAULT_TEMPLATE } from '@/templates/template-config'

interface Props {
  template: TemplateConfig
  onChange: (patch: Partial<TemplateConfig>) => void
  onReset: () => void
}

export function TemplateEditor({ template, onChange, onReset }: Props) {
  const confirm = useConfirm()

  return (
    <div className="space-y-8">
      <div className="rounded-xl bg-stone-100 px-3.5 py-3 text-xs text-stone-600">
        Pengaturan ini berlaku untuk <b>semua kartu</b> dan tersimpan otomatis di browser.
      </div>

      <Section title="Logo">
        <div className="grid grid-cols-2 gap-3">
          <LogoSlot label="Logo kiri (sekolah)" value={template.logoLeft} fallback={DEFAULT_TEMPLATE.logoLeft} onChange={(logoLeft) => onChange({ logoLeft })} />
          <LogoSlot label="Logo kanan (institusi)" value={template.logoRight} fallback={DEFAULT_TEMPLATE.logoRight} onChange={(logoRight) => onChange({ logoRight })} />
        </div>
      </Section>

      <Section title="Teks kartu">
        <Field label="Judul" required htmlFor="t-title">
          <TextInput id="t-title" value={template.title} onChange={(e) => onChange({ title: e.target.value })} maxLength={50} />
        </Field>
        <Field label="Subjudul" htmlFor="t-sub">
          <TextInput id="t-sub" value={template.subtitle} onChange={(e) => onChange({ subtitle: e.target.value })} maxLength={60} />
        </Field>
        <Field label="Footer / nama kegiatan" required htmlFor="t-footer">
          <TextInput id="t-footer" value={template.footer} onChange={(e) => onChange({ footer: e.target.value })} maxLength={50} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Info tambahan" htmlFor="t-extra" hint="Tampil di sisi kanan footer.">
            <TextInput id="t-extra" value={template.extraInfo} onChange={(e) => onChange({ extraInfo: e.target.value })} maxLength={40} />
          </Field>
          <Field label="Label sumber" required htmlFor="t-src">
            <TextInput id="t-src" value={template.sourceLabel} onChange={(e) => onChange({ sourceLabel: e.target.value })} maxLength={20} />
          </Field>
        </div>
      </Section>

      <Section title="Warna utama">
        <div className="flex flex-wrap items-center gap-2">
          {COLOR_PRESETS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Warna ${c}`}
              onClick={() => onChange({ primaryColor: c })}
              className={`size-8 rounded-full ring-offset-2 transition ${template.primaryColor.toLowerCase() === c ? 'ring-2 ring-ink' : 'hover:ring-2 hover:ring-stone-300'}`}
              style={{ background: c }}
            />
          ))}
          <label className="ml-1 flex h-9 items-center gap-2 rounded-lg border border-stone-300/80 bg-white pl-1.5 pr-2">
            <input type="color" value={isHexColor(template.primaryColor) ? template.primaryColor : '#2f5d3a'} onChange={(e) => onChange({ primaryColor: e.target.value })} className="size-6 cursor-pointer rounded border-0 bg-transparent p-0" aria-label="Pilih warna kustom" />
            <input
              value={template.primaryColor}
              onChange={(e) => onChange({ primaryColor: e.target.value })}
              className="w-20 bg-transparent font-mono text-xs uppercase focus:outline-none"
              aria-label="Kode warna hex"
            />
          </label>
        </div>
      </Section>

      <Section title="Layout kartu">
        <div className="grid grid-cols-2 gap-3">
          {CARD_LAYOUTS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onChange({ layout: l.id })}
              className={`rounded-xl border p-3 text-left transition ${template.layout === l.id ? 'border-forest-600 bg-forest-50 ring-1 ring-forest-600' : 'border-stone-300/80 bg-white hover:border-stone-400'}`}
            >
              <LayoutThumb id={l.id} />
              <p className="mt-2.5 text-sm font-semibold text-ink">{l.label}</p>
              <p className="text-xs text-stone-500">{l.hint}</p>
            </button>
          ))}
        </div>
      </Section>

      <div className="border-t border-stone-200 pt-5">
        <Button
          variant="ghost"
          icon={<RotateCcw className="size-4" />}
          onClick={async () => {
            if (await confirm({ title: 'Kembalikan template default?', message: 'Logo, teks, warna, dan layout akan dikembalikan ke pengaturan awal. Data kartu tidak terpengaruh.', confirmLabel: 'Kembalikan' })) {
              onReset()
              toast.success('Template dikembalikan ke default')
            }
          }}
        >
          Kembalikan ke default
        </Button>
      </div>
    </div>
  )
}

function LayoutThumb({ id }: { id: string }) {
  const block = 'rounded-[3px] bg-forest-200'
  return (
    <div className="mx-auto flex aspect-[148/210] w-16 flex-col gap-1 rounded-md border border-stone-200 bg-white p-1.5">
      <div className="h-2 rounded-[2px] bg-stone-200" />
      {id === 'botani' ? (
        <>
          <div className={`flex-1 ${block}`} />
          <div className="flex h-5 gap-1">
            <div className="flex-1 space-y-0.5 pt-0.5">
              <div className="h-1.5 w-full rounded-sm bg-stone-300" />
              <div className="h-1 w-2/3 rounded-sm bg-stone-200" />
            </div>
            <div className="w-5 rounded-[2px] border border-stone-300" />
          </div>
        </>
      ) : (
        <>
          <div className="flex h-9 gap-1">
            <div className={`flex-1 ${block}`} />
            <div className="w-5 self-start rounded-[2px] border border-stone-300 h-5" />
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-0.5">
            <div className="h-1.5 w-3/4 rounded-sm bg-stone-300" />
            <div className="h-1 w-1/2 rounded-sm bg-stone-200" />
          </div>
        </>
      )}
      <div className="h-1.5 rounded-[2px] bg-forest-600" />
    </div>
  )
}

function LogoSlot({ label, value, fallback, onChange }: { label: string; value: string; fallback: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="rounded-xl border border-stone-300/80 bg-white p-3">
      <p className="mb-2 text-xs font-semibold text-stone-600">{label}</p>
      <div className="grid h-20 place-items-center rounded-lg bg-stone-50">
        {value ? <img src={value} alt="" className="max-h-16 max-w-[80%] object-contain" /> : <span className="text-xs text-stone-400">Tanpa logo</span>}
      </div>
      <input
        ref={input}
        type="file"
        accept={ACCEPT_ATTR}
        className="sr-only"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (!f) return
          try {
            onChange(await readImage(f, { maxSize: 900, kind: 'logo' }))
            toast.success('Logo diperbarui')
          } catch (err) {
            toast.error((err as Error).message)
          }
        }}
      />
      <div className="mt-2 flex gap-1">
        <Button size="sm" variant="secondary" className="flex-1" icon={<ImagePlus className="size-3.5" />} onClick={() => input.current?.click()}>
          Ganti
        </Button>
        {value !== fallback && (
          <Button size="sm" variant="ghost" aria-label="Pakai logo default" title="Pakai logo default" onClick={() => onChange(fallback)}>
            <RotateCcw className="size-3.5" />
          </Button>
        )}
        {value && (
          <Button size="sm" variant="ghost" aria-label="Hapus logo" title="Hapus logo" onClick={() => onChange('')}>
            <Trash2 className="size-3.5" />
          </Button>
        )}
      </div>
    </div>
  )
}

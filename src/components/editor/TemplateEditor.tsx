import { useRef } from 'react'
import { ImagePlus, RotateCcw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import type { TemplateConfig } from '@/types'
import { Field, Section, TextInput } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'
import { useConfirm } from '@/components/ui/ConfirmDialog'
import { ACCEPT_ATTR, readImage } from '@/lib/image'
import { contrastRatio, isHexColor } from '@/lib/color'
import { CARD_LAYOUTS, COLOR_PRESETS, DEFAULT_TEMPLATE, PAPER_LABELS, PAPER_MM } from '@/templates/template-config'

interface Props {
  template: TemplateConfig
  onChange: (patch: Partial<TemplateConfig>) => void
  onReset: () => void
}

export function TemplateEditor({ template, onChange, onReset }: Props) {
  const confirm = useConfirm()
  const primary = isHexColor(template.primaryColor) ? template.primaryColor : DEFAULT_TEMPLATE.primaryColor
  const contrast = contrastRatio(primary, '#ffffff')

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
        <Field label="Teks bawah QR" htmlFor="t-qr-caption" hint="Tampil tepat di bawah kode QR.">
          <TextInput id="t-qr-caption" value={template.qrCaption} onChange={(e) => onChange({ qrCaption: e.target.value })} maxLength={30} />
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
        <p className={`text-xs ${contrast < 4.5 ? 'font-medium text-amber-700' : 'text-stone-500'}`}>
          {contrast < 4.5
            ? `Kontras teks putih di footer hanya ${contrast.toFixed(1)}:1 (minimal 4.5:1) — pilih warna yang lebih gelap.`
            : `Kontras teks footer ${contrast.toFixed(1)}:1 — aman untuk dicetak.`}
        </p>
      </Section>

      <Section title="Layout kartu">
        <div className="grid grid-cols-2 gap-3">
          {CARD_LAYOUTS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => onChange({ layout: l.id })}
              aria-pressed={template.layout === l.id}
              className={`rounded-xl border p-3 text-left transition ${template.layout === l.id ? 'border-forest-600 bg-forest-50 ring-1 ring-forest-600' : 'border-stone-300/80 bg-white hover:border-stone-400'}`}
            >
              <LayoutThumb id={l.id} paper={template.paper} />
              <p className="mt-2.5 text-sm font-semibold text-ink">{l.label}</p>
              <p className="text-xs text-stone-500">{l.hint}</p>
            </button>
          ))}
        </div>
      </Section>

      <Section title="QR code" description="Diatur terpisah agar nama tanaman tetap lega.">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="t-qr-size" className="text-[13px] font-semibold text-stone-700">
              Ukuran QR
            </label>
            <span className="tabular-nums text-xs text-stone-400">{template.qrScale}%</span>
          </div>
          <input
            id="t-qr-size"
            type="range"
            min={70}
            max={120}
            step={5}
            value={template.qrScale}
            onChange={(e) => onChange({ qrScale: Number(e.target.value) })}
            className="h-10 w-full touch-none accent-forest-700"
          />
        </div>
      </Section>

      <Section title="Kertas & opsi tampilan" description="Samakan pilihan kertas dengan kertas di dialog cetak.">
        <div className="grid grid-cols-3 gap-2">
          {PAPER_LABELS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onChange({ paper: p.id })}
              aria-pressed={template.paper === p.id}
              className={`rounded-xl border p-2.5 text-left transition ${
                template.paper === p.id ? 'border-forest-600 bg-forest-50 ring-1 ring-forest-600' : 'border-stone-300/80 bg-white hover:border-stone-400'
              }`}
            >
              <p className="text-sm font-bold text-ink">{p.id}</p>
              <p className="text-[11px] text-stone-500">{p.hint}</p>
            </button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Toggle
            label="Bingkai luar"
            hint="Garis tipis di tepi kartu."
            checked={template.frame}
            onChange={(frame) => onChange({ frame })}
          />
          <Toggle
            label="Tanda potong"
            hint="Sudut siku saat dicetak; tidak tampil di layar."
            checked={template.cropMarks}
            onChange={(cropMarks) => onChange({ cropMarks })}
          />
          <Toggle
            label="Hemat tinta"
            hint="Footer dan latar foto tanpa blok warna."
            checked={template.inkSaver}
            onChange={(inkSaver) => onChange({ inkSaver })}
          />
        </div>
      </Section>

      <div className="border-t border-stone-200 pt-5">
        <Button
          variant="ghost"
          icon={<RotateCcw className="size-4" />}
          onClick={async () => {
            if (await confirm({ title: 'Kembalikan template default?', message: 'Logo, teks, warna, layout, kertas, dan opsi tampilan akan dikembalikan ke pengaturan awal. Data kartu tidak terpengaruh.', confirmLabel: 'Kembalikan' })) {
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

function LayoutThumb({ id, paper }: { id: string; paper: TemplateConfig['paper'] }) {
  const block = 'rounded-[3px] bg-forest-200'
  const mm = PAPER_MM[paper]
  return (
    <div className="mx-auto flex w-16 flex-col gap-1 rounded-md border border-stone-200 bg-white p-1.5" style={{ aspectRatio: `${mm.width} / ${mm.height}` }}>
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

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-stone-300/80 bg-white p-3">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-forest-700" />
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        <span className="text-xs text-stone-500">{hint}</span>
      </span>
    </label>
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

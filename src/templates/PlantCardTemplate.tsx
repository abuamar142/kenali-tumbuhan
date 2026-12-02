import { forwardRef, type CSSProperties } from 'react'
import type { PlantCard, TemplateConfig } from '@/types'
import { QrCode } from '@/features/qr-generator/QrCode'
import { isValidUrl } from '@/lib/validation'
import { templateVars } from './template-config'
import './plant-card.css'

export type CardContent = Pick<PlantCard, 'name' | 'latinName' | 'family' | 'source' | 'qrUrl' | 'photo' | 'photoX' | 'photoY' | 'photoScale'>

interface Props {
  card: CardContent
  template: TemplateConfig
}

function nameSize(name: string) {
  const n = name.trim().length
  if (n > 30) return 'pc-name--xs'
  if (n > 22) return 'pc-name--sm'
  if (n > 14) return 'pc-name--md'
  return ''
}

/**
 * Struktur HTML kartu B5 (176 × 250 mm). Murni presentasi: tidak ada state
 * atau logika form. Styling ada di plant-card.css (prefix `pc-`).
 */
export const PlantCardTemplate = forwardRef<HTMLDivElement, Props>(function PlantCardTemplate({ card, template }, ref) {
  const name = card.name.trim() || 'Nama Tanaman'
  const latin = card.latinName.trim() || 'Nama ilmiah'
  const family = card.family.trim()
  const source = card.source.trim()
  const qrOk = isValidUrl(card.qrUrl)
  const classes = ['pc-card', `pc--${template.layout}`]
  if (!template.frame) classes.push('pc--noframe')
  if (template.cropMarks) classes.push('pc--crops')
  if (template.inkSaver) classes.push('pc--ink-saver')
  const photoScale = (card.photoScale || 100) / 100
  // Geser maksimum (persen ukuran bingkai) = setengah ruang lebih dari scale.
  const panMax = ((photoScale - 1) / 2) * 100
  const photoX = ((50 - card.photoX) / 50) * panMax
  const photoY = ((50 - card.photoY) / 50) * panMax

  return (
    <div
      ref={ref}
      className={classes.join(' ')}
      style={{
        ...templateVars(template),
        '--pc-photo-scale': String(photoScale),
        '--pc-photo-x': `${photoX}%`,
        '--pc-photo-y': `${photoY}%`,
      } as CSSProperties}
    >
      <header className="pc-header">
        <div className="pc-logos">
          {template.logoLeft && <img className="pc-logo" src={template.logoLeft} alt="" />}
          {template.logoLeft && template.logoRight && <span className="pc-logo-rule" />}
          {template.logoRight && <img className="pc-logo" src={template.logoRight} alt="" />}
        </div>
        <div className="pc-heading">
          <p className="pc-title">{template.title}</p>
          {template.subtitle && <p className="pc-subtitle">{template.subtitle}</p>}
        </div>
      </header>

      <figure className="pc-photo">
        {card.photo ? (
          <img src={card.photo} alt={name} style={{ objectPosition: `${card.photoX}% ${card.photoY}%` }} />
        ) : (
          <div className="pc-photo-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
            <span>Foto tanaman</span>
          </div>
        )}
      </figure>

      <section className="pc-info">
        {family && <p className="pc-family">Suku {family}</p>}
        <h1 className={`pc-name ${nameSize(name)}`}>{name}</h1>
        <p className="pc-latin">{latin}</p>
        {source && (
          <p className="pc-source">
            <span>{template.sourceLabel}:</span> {source}
          </p>
        )}
      </section>

      <aside className="pc-qr">
        <div className="pc-qr-tile">
          {qrOk ? <QrCode value={card.qrUrl.trim()} className="pc-qr-svg" color="#111a15" /> : <div className="pc-qr-empty">Masukkan URL untuk membuat QR</div>}
        </div>
        <p className="pc-qr-caption">{template.qrCaption}</p>
      </aside>

      <div className="pc-marks" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <footer className="pc-footer">
        <span className="pc-footer-main">{template.footer}</span>
        {template.extraInfo && <span className="pc-footer-extra">{template.extraInfo}</span>}
      </footer>
    </div>
  )
})

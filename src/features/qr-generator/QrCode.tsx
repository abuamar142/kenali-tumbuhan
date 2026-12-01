import { useMemo } from 'react'
import { createQr } from './qr'

interface Props {
  value: string
  className?: string
  color?: string
}

/** QR Code vektor (SVG) — tetap tajam di layar, cetak, PDF, dan PNG. */
export function QrCode({ value, className, color = '#111' }: Props) {
  const qr = useMemo(() => createQr(value), [value])
  if (!qr) return null
  return (
    <svg
      className={className}
      viewBox={`0 0 ${qr.size} ${qr.size}`}
      shapeRendering="crispEdges"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`QR Code: ${value}`}
    >
      <rect width={qr.size} height={qr.size} fill="#fff" />
      <path d={qr.path} fill={color} />
    </svg>
  )
}

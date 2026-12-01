import type { InputHTMLAttributes, ReactNode } from 'react'

interface FieldProps {
  label: string
  required?: boolean
  hint?: ReactNode
  error?: string
  children: ReactNode
  htmlFor?: string
  aside?: ReactNode
}

export function Field({ label, required, hint, error, children, htmlFor, aside }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={htmlFor} className="text-[13px] font-semibold text-stone-700">
          {label}
          {required ? <span className="ml-0.5 text-forest-600">*</span> : <span className="ml-1.5 font-normal text-stone-400">opsional</span>}
        </label>
        {aside}
      </div>
      {children}
      {error ? <p className="text-xs font-medium text-red-600">{error}</p> : hint ? <p className="text-xs text-stone-500">{hint}</p> : null}
    </div>
  )
}

export function TextInput({ invalid, className = '', ...rest }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      {...rest}
      aria-invalid={invalid || undefined}
      className={`h-10 w-full rounded-lg border bg-white px-3 text-sm text-ink placeholder:text-stone-400 transition-colors focus:outline-none focus:ring-3 ${
        invalid ? 'border-red-400 focus:ring-red-100' : 'border-stone-300/80 focus:border-forest-500 focus:ring-forest-100'
      } ${className}`}
    />
  )
}

export function Section({ title, description, children, action }: { title: string; description?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-stone-500">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

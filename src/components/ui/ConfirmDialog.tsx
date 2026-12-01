import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from './Button'

interface ConfirmOptions {
  title: string
  message: ReactNode
  confirmLabel?: string
  danger?: boolean
}

type ConfirmFn = (o: ConfirmOptions) => Promise<boolean>

const Ctx = createContext<ConfirmFn>(async () => false)

export const useConfirm = () => useContext(Ctx)

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [opts, setOpts] = useState<ConfirmOptions | null>(null)
  const resolver = useRef<(v: boolean) => void>(undefined)
  const dialog = useRef<HTMLDialogElement>(null)

  const confirm = useCallback<ConfirmFn>((o) => {
    setOpts(o)
    return new Promise((res) => (resolver.current = res))
  }, [])

  useEffect(() => {
    if (opts) dialog.current?.showModal()
  }, [opts])

  const close = (v: boolean) => {
    dialog.current?.close()
    resolver.current?.(v)
    resolver.current = undefined
    setOpts(null)
  }

  return (
    <Ctx.Provider value={confirm}>
      {children}
      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault()
          close(false)
        }}
        onClick={(e) => e.target === dialog.current && close(false)}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]"
      >
        {opts && (
          <div className="p-6">
            <div className="flex gap-4">
              <div className={`grid size-10 shrink-0 place-items-center rounded-full ${opts.danger ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                <AlertTriangle className="size-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-ink">{opts.title}</h3>
                <div className="mt-1.5 text-sm text-stone-600">{opts.message}</div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => close(false)} autoFocus>
                Batal
              </Button>
              <Button variant={opts.danger ? 'danger' : 'primary'} onClick={() => close(true)}>
                {opts.confirmLabel ?? 'Lanjutkan'}
              </Button>
            </div>
          </div>
        )}
      </dialog>
    </Ctx.Provider>
  )
}

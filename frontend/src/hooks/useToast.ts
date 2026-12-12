import { createContext, useContext } from 'react'

export type ToastKind = 'success' | 'error'
export type ShowToast = (message: string, kind?: ToastKind) => void

export const ToastContext = createContext<ShowToast | null>(null)

const noop: ShowToast = () => {}

/** Returns the toast function; a no-op outside a provider (e.g. in isolated component tests). */
export function useToast(): ShowToast {
  return useContext(ToastContext) ?? noop
}

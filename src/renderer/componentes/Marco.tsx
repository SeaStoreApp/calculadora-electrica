import type { ReactNode } from 'react'
import estilos from './Marco.module.css'

/** Panel con el marco remachado de la app. */
export function Marco({ children }: { children: ReactNode }) {
  return <div className={estilos.marco}>{children}</div>
}

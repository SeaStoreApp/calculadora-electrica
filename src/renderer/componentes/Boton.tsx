import type { ReactNode } from 'react'
import estilos from './Boton.module.css'

interface Props {
  /** `principal` para lo que se espera que haga la persona; como mucho, uno por pantalla. */
  tipo?: 'principal' | 'secundario'
  alPulsar: () => void
  /** Nombre para lectores de pantalla cuando dentro solo hay un dibujo. */
  etiqueta?: string
  children: ReactNode
}

export function Boton({ tipo = 'principal', alPulsar, etiqueta, children }: Props) {
  return (
    <button type="button" className={`${estilos.boton} ${estilos[tipo]}`} aria-label={etiqueta} onClick={alPulsar}>
      {children}
    </button>
  )
}

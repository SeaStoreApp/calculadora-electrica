import type { ReactNode, Ref } from 'react'
import estilos from './Boton.module.css'

interface Props {
  /** `principal` para lo que se espera que haga la persona; como mucho, uno por pantalla. */
  tipo?: 'principal' | 'secundario'
  alPulsar: () => void
  /** Nombre para lectores de pantalla cuando dentro solo hay un dibujo. */
  etiqueta?: string
  ref?: Ref<HTMLButtonElement>
  children: ReactNode
}

export function Boton({ tipo = 'principal', alPulsar, etiqueta, ref, children }: Props) {
  return (
    <button ref={ref} type="button" className={`${estilos.boton} ${estilos[tipo]}`} aria-label={etiqueta} onClick={alPulsar}>
      {children}
    </button>
  )
}

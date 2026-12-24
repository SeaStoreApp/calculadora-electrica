import type { ReactNode } from 'react'
import estilos from './Plantilla.module.css'

interface Props {
  titulo: string
  /** Encima de los datos y del resultado, a todo lo ancho. */
  eleccion?: ReactNode
  /** Qué hay que escribir. */
  subtitulo: string
  campos: ReactNode
  resultado: ReactNode
}

/** El molde de todos los cálculos: a la izquierda, los datos; a la derecha, el resultado. */
export function Plantilla({ titulo, eleccion, subtitulo, campos, resultado }: Props) {
  return (
    <div className={estilos.pagina}>
      <h2 className={estilos.titulo}>{titulo}</h2>
      <div className={estilos.contenido}>
        {eleccion}
        <section className={estilos.panel}>
          <h3 className={estilos.subtitulo}>{subtitulo}</h3>
          {campos}
        </section>
        <div className={estilos.panel}>{resultado}</div>
      </div>
    </div>
  )
}

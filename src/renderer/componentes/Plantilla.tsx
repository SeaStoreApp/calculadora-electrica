import type { ReactNode } from 'react'
import { textos } from '../textos'
import { ControlEjemplo } from './ControlEjemplo'
import type { Memoria } from './memoria'
import estilos from './Plantilla.module.css'

interface Props<Estado> {
  titulo: string
  memoria: Memoria<Estado>
  /** Sus datos, la situación que cuenta y lo que quiere decir el resultado. */
  ejemplo: { estado: Estado; situacion: string; explicacion: string }
  /** Encima de los datos y del resultado, a todo lo ancho. */
  eleccion?: ReactNode
  /** Qué hay que escribir. */
  subtitulo: string
  campos: ReactNode
  resultado: ReactNode
}

/** «16,04 A» y «cos φ» no se cortan al cambiar de línea. */
const sinPartir = (texto: string) => texto.replace(/(≈|\d|cos) (?=\d|[φ€VAWΩ]|[kMm][VAWΩ])/g, '$1\u00a0')

/** El molde de todos los cálculos: a la izquierda, los datos; a la derecha, el resultado. */
export function Plantilla<Estado>({ titulo, memoria, ejemplo, eleccion, subtitulo, campos, resultado }: Props<Estado>) {
  const { esEjemplo } = memoria
  return (
    <div className={estilos.pagina}>
      <header className={estilos.cabecera}>
        <h2 className={estilos.titulo}>{titulo}</h2>
        <ControlEjemplo {...memoria} alAbrir={() => memoria.abrirEjemplo(ejemplo.estado)} alVolver={memoria.volver} />
      </header>
      <div className={estilos.contenido}>
        {eleccion}
        <section className={estilos.panel}>
          <h3 className={estilos.subtitulo}>{esEjemplo ? textos.ejemplo.datos : subtitulo}</h3>
          {campos}
          {esEjemplo && <p className={estilos.nota}>{sinPartir(ejemplo.situacion)}</p>}
        </section>
        <div className={estilos.panel}>
          {resultado}
          {esEjemplo && <p className={estilos.nota}>{sinPartir(ejemplo.explicacion)}</p>}
        </div>
      </div>
    </div>
  )
}

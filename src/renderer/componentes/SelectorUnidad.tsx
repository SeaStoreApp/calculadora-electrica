import { useId } from 'react'
import estilos from './SelectorUnidad.module.css'

interface Props {
  /** Nombre del grupo para lectores de pantalla. */
  etiqueta: string
  unidades: string[]
  elegida: string
  alElegir: (unidad: string) => void
}

/** Todas las unidades a la vista, con la elegida marcada. Con el teclado se pasa de una a otra con las flechas. Si solo hay una, no se elige. */
export function SelectorUnidad({ etiqueta, unidades, elegida, alElegir }: Props) {
  const grupo = useId()
  if (unidades.length < 2) return unidades.map((unidad) => <span key={unidad} className={estilos.unica}>{unidad}</span>)
  return (
    <div className={estilos.selector} role="radiogroup" aria-label={etiqueta}>
      {unidades.map((unidad) => (
        <label key={unidad} className={estilos.unidad}>
          <input type="radio" name={grupo} className={estilos.boton} checked={unidad === elegida} onChange={() => alElegir(unidad)} />
          {unidad}
        </label>
      ))}
    </div>
  )
}

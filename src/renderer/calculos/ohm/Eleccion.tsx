import { textos } from '../../textos'
import estilos from './Eleccion.module.css'
import type { Magnitud } from './resolver'

const FORMAS: Magnitud[] = ['intensidad', 'tension', 'resistencia']

/** Qué se quiere calcular. Lo elegido lleva la luz encendida. */
export function Eleccion({ buscada, alElegir }: { buscada: Magnitud; alElegir: (magnitud: Magnitud) => void }) {
  return (
    <fieldset className={estilos.eleccion}>
      <legend className={estilos.pregunta}>{textos.ohm.queCalcular}</legend>
      <div className={estilos.formas}>
        {FORMAS.map((forma) => (
          <label key={forma} className={estilos.forma}>
            <input type="radio" name="buscada" className={estilos.boton} checked={forma === buscada} onChange={() => alElegir(forma)} />
            <span className={estilos.luz} />
            <span className={estilos.nombre}>{textos.ohm[forma].nombre}</span>
            <span className={estilos.que}>{textos.ohm[forma].que}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

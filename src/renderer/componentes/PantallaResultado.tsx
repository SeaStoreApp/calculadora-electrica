import type { Resultado } from '../../motor'
import { textos } from '../textos'
import { Cifra } from './Cifra'
import { Marco } from './Marco'
import estilos from './PantallaResultado.module.css'
import { SelectorUnidad } from './SelectorUnidad'

interface Props {
  /** Lo que se calcula. */
  nombre: string
  /** La fórmula en palabras. Se ve siempre, también sin resultado. */
  enPalabras: string
  resultado: Resultado | undefined
  /** Qué hacer para tener resultado. */
  espera: string
  unidades: string[]
  unidad: string
  alElegirUnidad: (unidad: string) => void
}

/** El resultado en grande y, debajo, de dónde sale. */
export function PantallaResultado({ nombre, enPalabras, resultado, espera, unidades, unidad, alElegirUnidad }: Props) {
  return (
    <section className={estilos.resultado}>
      <header className={estilos.cabecera}>
        <h3 className={estilos.nombre}>{nombre}</h3>
        <SelectorUnidad etiqueta={textos.resultado.unidad} unidades={unidades} elegida={unidad} alElegir={alElegirUnidad} />
      </header>
      <Marco>
        <div className={`${estilos.pantalla} ${resultado ? estilos.encendida : ''}`} role="status">
          {resultado ? <Cifra {...resultado.mostrado} unidad={resultado.unidad} /> : <p className={estilos.espera}>{espera}</p>}
        </div>
      </Marco>
      <dl className={estilos.pasos}>
        <Paso nombre={textos.resultado.formula} lineas={resultado ? [resultado.formula] : []} nota={enPalabras} />
        {resultado && (
          <>
            {resultado.conversiones.length > 0 && <Paso nombre={textos.resultado.conversiones} lineas={resultado.conversiones} />}
            <Paso nombre={textos.resultado.sustituida} lineas={[resultado.sustituida]} />
            <Paso
              nombre={textos.resultado.finales}
              lineas={resultado.finales}
              nota={resultado.mostrado.signo === '≈' ? textos.resultado.redondeado : undefined}
            />
          </>
        )}
      </dl>
    </section>
  )
}

function Paso({ nombre, lineas, nota }: { nombre: string; lineas: string[]; nota?: string }) {
  return (
    <div className={estilos.paso}>
      <dt>{nombre}</dt>
      <dd>
        {lineas.map((linea) => (
          <p key={linea}>{linea}</p>
        ))}
        {nota !== undefined && <p className={estilos.nota}>{nota}</p>}
      </dd>
    </div>
  )
}

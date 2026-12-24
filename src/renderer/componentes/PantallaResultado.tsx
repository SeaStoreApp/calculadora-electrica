import { Fragment, type ReactNode } from 'react'
import type { Resultado } from '../../motor'
import { textos } from '../textos'
import { Cifra } from './Cifra'
import { Marco } from './Marco'
import estilos from './PantallaResultado.module.css'
import { SelectorUnidad } from './SelectorUnidad'

interface Parte {
  nombre: string
  /** La fórmula en palabras. Se ve también sin resultado. */
  enPalabras: string | undefined
  resultado: Resultado | undefined
}

interface Props {
  /** Lo que se calcula. */
  titulo: string
  /** Un resultado, o varios que se ven a la vez. */
  partes: Parte[]
  /** Qué hacer para tener resultado. */
  espera: string
  etiquetaUnidad?: string
  unidades: string[]
  unidad: string
  alElegirUnidad: (unidad: string) => void
  /** Los números no son de quien la usa, sino del ejemplo. */
  esEjemplo: boolean
}

/** El resultado en grande y, debajo, de dónde sale. */
export function PantallaResultado(props: Props) {
  const { titulo, partes, espera, etiquetaUnidad = textos.resultado.unidad, unidades, unidad, alElegirUnidad, esEjemplo } = props
  const resultados = partes.flatMap(({ nombre, resultado }) => (resultado ? [{ nombre, ...resultado }] : []))
  const conversiones = resultados.flatMap((resultado) => resultado.conversiones)
  const redondeado = resultados.some(({ mostrado }) => mostrado.signo === '≈')

  return (
    <section className={estilos.resultado}>
      <header className={estilos.cabecera}>
        <h3 className={estilos.nombre}>{titulo}</h3>
        <SelectorUnidad etiqueta={etiquetaUnidad} unidades={unidades} elegida={unidad} alElegir={alElegirUnidad} />
      </header>
      <Marco>
        <div className={`${estilos.pantalla} ${resultados.length > 0 ? estilos.encendida : ''}`} role="status">
          {resultados.length === 0 && <p className={estilos.espera}>{espera}</p>}
          {resultados.length === 1 && resultados.map((uno) => <Cifra key={uno.nombre} {...uno.mostrado} unidad={uno.unidad} />)}
          {resultados.length > 1 && (
            <div className={estilos.varios}>
              {resultados.map(({ nombre, mostrado, unidad }) => (
                <div key={nombre} className={estilos.uno}>
                  <h4 className={estilos.cual}>{nombre}</h4>
                  <Cifra {...mostrado} unidad={unidad} />
                </div>
              ))}
            </div>
          )}
        </div>
      </Marco>
      <dl className={`${estilos.pasos} ${partes.length > 1 ? estilos.deVarios : ''}`}>
        <Paso nombre={textos.resultado.formula}>
          {partes.map(({ nombre, enPalabras, resultado }) => (
            <Fragment key={nombre}>
              {resultado && <p>{resultado.formula}</p>}
              {enPalabras !== undefined && <p className={estilos.nota}>{enPalabras}</p>}
            </Fragment>
          ))}
        </Paso>
        {resultados.length > 0 && (
          <>
            {conversiones.length > 0 && <Paso nombre={textos.resultado.conversiones}>{lineas(conversiones)}</Paso>}
            <Paso nombre={esEjemplo ? textos.resultado.sustituidaEjemplo : textos.resultado.sustituida}>{lineas(resultados.map(({ sustituida }) => sustituida))}</Paso>
            <Paso nombre={textos.resultado.finales}>
              {lineas(resultados.flatMap(({ finales }) => finales.map(enTexto)))}
              {redondeado && <p className={estilos.nota}>{textos.resultado.redondeado}</p>}
            </Paso>
          </>
        )}
      </dl>
    </section>
  )
}

/** «coste < 0,01 €» se lee mejor como «coste: menos de 0,01 €». */
const enTexto = (linea: string) => linea.replace(' < ', `: ${textos.resultado.menosDe} `)

const lineas = (cuales: string[]) => cuales.map((linea) => <p key={linea}>{linea}</p>)

function Paso({ nombre, children }: { nombre: string; children: ReactNode }) {
  return (
    <div className={estilos.paso}>
      <dt>{nombre}</dt>
      <dd>{children}</dd>
    </div>
  )
}

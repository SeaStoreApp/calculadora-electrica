import { unidades as todas } from '../../motor'
import { CampoNumero } from './CampoNumero'
import type { Escrito } from './formulario'
import type { Situacion } from './lectura'

interface Props<D extends string> {
  datos: readonly D[]
  textos: Record<D, { nombre: string; conArticulo: string; ayuda: string; nota?: string }>
  escritos: Record<D, Escrito>
  situaciones: Partial<Record<D, Situacion>>
  /** La unidad elegida de cada dato. El cos φ no tiene. */
  unidades: Partial<Record<D, string>>
  /** Para escribir nada más abrir la pantalla. */
  conFoco: boolean
  alEscribir: (dato: D, escrito: Escrito) => void
  alElegirUnidad: (dato: D, unidad: string) => void
}

/** Los datos que pide un cálculo, uno debajo de otro. */
export function Campos<D extends string>(props: Props<D>) {
  const { datos, textos, escritos, situaciones, unidades, conFoco, alEscribir, alElegirUnidad } = props
  return datos.map((dato, i) => (
    <CampoNumero
      key={dato}
      {...textos[dato]}
      {...escritos[dato]}
      situacion={situaciones[dato] ?? { tipo: 'vacio' }}
      unidades={dato in todas ? Object.keys(todas[dato as keyof typeof todas]) : []}
      unidad={unidades[dato] ?? ''}
      conFoco={i === 0 && conFoco}
      alEscribir={(texto, escribiendo) => alEscribir(dato, { texto, escribiendo })}
      alElegirUnidad={(unidad) => alElegirUnidad(dato, unidad)}
    />
  ))
}

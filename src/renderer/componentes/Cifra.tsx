import type { Mostrado } from '../../motor'
import { textos } from '../textos'
import estilos from './Cifra.module.css'

/** Hasta cuántas letras caben en cada tamaño, de mayor a menor. */
const CABEN: [number, string | undefined][] = [
  [6, estilos.enorme],
  [9, estilos.grande],
  [16, estilos.mediana]
]

/** El resultado en letra pixelada. La Ω y el ≈ son dibujos, porque esa letra no los trae. */
export function Cifra({ signo, numero, unidad }: Mostrado & { unidad: string }) {
  const largo = numero.length + unidad.length
  const menosDe = signo === '<' ? textos.resultado.menosDe : undefined
  const tamano = CABEN.find(([letras]) => largo <= letras)?.[1] ?? estilos.pequena
  return (
    <p className={`${estilos.cifra} ${tamano}`}>
      <span className={estilos.leido}>{`${menosDe ?? signo} ${numero} ${unidad}`}</span>
      <span aria-hidden="true">
        {menosDe ? (
          <span className={estilos.menosDe}>{menosDe}</span>
        ) : (
          <span className={estilos.signo}>{signo === '≈' ? <span className={estilos.aproximado} /> : signo}</span>
        )}
        {numero}
        <span className={estilos.unidad}>
          {unidad.replace('Ω', '')}
          {unidad.endsWith('Ω') && <span className={estilos.ohmio} />}
        </span>
      </span>
    </p>
  )
}

import { textos } from '../textos'
import { Icono } from './Icono'
import estilos from './MenuLateral.module.css'

const CALCULOS = ['ohm', 'monofasica', 'trifasica', 'consumo'] as const

export type Calculo = (typeof CALCULOS)[number]

/** Los que ya tienen pantalla. Los demás se ven, pero no se pueden elegir. */
const HECHOS: Calculo[] = ['ohm']

/** Un corte del mar: del agua baja un cable con una parada por cálculo, y la del elegido está encendida. */
export function MenuLateral({ activo }: { activo: Calculo }) {
  const opcion = (calculo: Calculo) => (
    <li key={calculo}>
      <button
        type="button"
        className={estilos.opcion}
        aria-current={calculo === activo ? 'page' : undefined}
        disabled={!HECHOS.includes(calculo)}
      >
        <span className={estilos.parada}>
          <Icono nombre={calculo} />
        </span>
        {textos.menu[calculo]}
      </button>
    </li>
  )
  const pendientes = CALCULOS.filter((calculo) => !HECHOS.includes(calculo))
  return (
    <div className={estilos.columna}>
      <header className={estilos.marca}>
        <span className={estilos.logo} />
        <h1 className={estilos.nombre}>{textos.nombre}</h1>
      </header>
      <nav className={estilos.mar} aria-label={textos.menu.nombre}>
        <div className={estilos.cable}>
          <ul className={estilos.lista}>{HECHOS.map(opcion)}</ul>
          <p className={estilos.pendientes}>{textos.menu.pendientes}</p>
          <ul className={estilos.lista}>{pendientes.map(opcion)}</ul>
        </div>
      </nav>
    </div>
  )
}

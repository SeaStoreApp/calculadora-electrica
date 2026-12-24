import { textos } from '../textos'
import { Icono } from './Icono'
import estilos from './MenuLateral.module.css'

const CALCULOS = ['ohm', 'monofasica', 'trifasica', 'consumo'] as const

export type Calculo = (typeof CALCULOS)[number]

/** Un corte del mar: del agua baja un cable con una parada por cálculo, y la del elegido está encendida. */
export function MenuLateral({ activo, alElegir }: { activo: Calculo; alElegir: (calculo: Calculo) => void }) {
  return (
    <div className={estilos.columna}>
      <header className={estilos.marca}>
        <span className={estilos.logo} />
        <h1 className={estilos.nombre}>{textos.nombre}</h1>
      </header>
      <nav className={estilos.mar} aria-label={textos.menu.nombre}>
        <div className={estilos.cable}>
          <ul className={estilos.lista}>
            {CALCULOS.map((calculo) => (
              <li key={calculo}>
                <button
                  type="button"
                  className={estilos.opcion}
                  aria-current={calculo === activo ? 'page' : undefined}
                  onClick={() => alElegir(calculo)}
                >
                  <span className={estilos.parada}>
                    <Icono nombre={calculo} />
                  </span>
                  {textos.menu[calculo]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </div>
  )
}

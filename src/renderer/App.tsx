import estilos from './App.module.css'
import { Ohm } from './calculos/ohm'
import { FondoMar, MenuLateral } from './componentes'

export function App() {
  return (
    <div className={estilos.app}>
      <MenuLateral activo="ohm" />
      <main className={estilos.contenido}>
        <FondoMar />
        <div className={estilos.barra} />
        <Ohm />
      </main>
    </div>
  )
}

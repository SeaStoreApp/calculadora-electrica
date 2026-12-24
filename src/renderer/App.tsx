import { useState } from 'react'
import estilos from './App.module.css'
import { alEmpezar as consumoVacio, Consumo } from './calculos/consumo'
import { alEmpezar as ohmVacio, Ohm } from './calculos/ohm'
import { alEmpezar as potenciaVacia, Potencia } from './calculos/potencia'
import { FondoMar, MenuLateral, useMemoria, type Calculo } from './componentes'

export function App() {
  const [activo, setActivo] = useState<Calculo>('ohm')
  // Aquí y no en cada pantalla: así, lo escrito en un cálculo sigue ahí al volver de otro.
  const ohm = useMemoria(ohmVacio)
  const monofasica = useMemoria(potenciaVacia)
  const trifasica = useMemoria(potenciaVacia)
  const consumo = useMemoria(consumoVacio)
  const pantallas = {
    ohm: <Ohm memoria={ohm} />,
    monofasica: <Potencia key="monofasica" sistema="monofasica" memoria={monofasica} />,
    trifasica: <Potencia key="trifasica" sistema="trifasica" memoria={trifasica} />,
    consumo: <Consumo memoria={consumo} />
  }

  return (
    <div className={estilos.app}>
      <MenuLateral activo={activo} alElegir={setActivo} />
      <main className={estilos.contenido}>
        <FondoMar />
        <div className={estilos.barra} />
        {pantallas[activo]}
      </main>
    </div>
  )
}

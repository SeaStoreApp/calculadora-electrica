import { useState } from 'react'
import { unidades, type Unidad } from '../../../motor'
import { CampoNumero, PantallaResultado } from '../../componentes'
import { rellenar, textos } from '../../textos'
import { Eleccion } from './Eleccion'
import { alEmpezar, DATOS, resolver, type Magnitud } from './resolver'
import estilos from './Ohm.module.css'

const { ohm } = textos

/** «la tensión y la resistencia» */
function enumerar(magnitudes: Magnitud[]): string {
  const [uno = '', otro] = magnitudes.map((magnitud) => ohm[magnitud].conArticulo)
  return otro === undefined ? uno : rellenar(ohm.y, { uno, otro })
}

export function Ohm() {
  const [estado, setEstado] = useState(alEmpezar)
  const { buscada } = estado
  const { situaciones, resultado, espera } = resolver(estado)

  const escribir = (magnitud: Magnitud) => (texto: string, escribiendo: boolean) =>
    setEstado((antes) => ({ ...antes, escritos: { ...antes.escritos, [magnitud]: { texto, escribiendo } } }))
  const cambiarUnidad = (cuales: 'unidades' | 'unidadesResultado', magnitud: Magnitud) => (unidad: string) =>
    setEstado((antes) => ({ ...antes, [cuales]: { ...antes[cuales], [magnitud]: unidad as Unidad<Magnitud> } }))

  return (
    <div className={estilos.pagina}>
      <h2 className={estilos.titulo}>{ohm.titulo}</h2>
      <div className={estilos.contenido}>
        <Eleccion buscada={buscada} alElegir={(elegida) => setEstado((antes) => ({ ...antes, buscada: elegida }))} />
        <section className={estilos.panel}>
          <h3 className={estilos.subtitulo}>{ohm.datos}</h3>
          {DATOS[buscada].map((magnitud, i) => (
            <CampoNumero
              key={magnitud}
              nombre={ohm[magnitud].nombre}
              conArticulo={ohm[magnitud].conArticulo}
              ayuda={ohm[magnitud].ayuda}
              {...estado.escritos[magnitud]}
              situacion={situaciones[magnitud] ?? { tipo: 'vacio' }}
              unidades={Object.keys(unidades[magnitud])}
              unidad={estado.unidades[magnitud]}
              conFoco={i === 0 && estado === alEmpezar}
              alEscribir={escribir(magnitud)}
              alElegirUnidad={cambiarUnidad('unidades', magnitud)}
            />
          ))}
        </section>
        <div className={estilos.panel}>
          <PantallaResultado
            nombre={ohm[buscada].nombre}
            enPalabras={ohm[buscada].enPalabras}
            resultado={resultado}
            espera={espera ? rellenar(ohm.espera[espera.tipo], { datos: enumerar(espera.magnitudes), buscada: ohm[buscada].conArticulo }) : ''}
            unidades={Object.keys(unidades[buscada])}
            unidad={estado.unidadesResultado[buscada]}
            alElegirUnidad={cambiarUnidad('unidadesResultado', buscada)}
          />
        </div>
      </div>
    </div>
  )
}

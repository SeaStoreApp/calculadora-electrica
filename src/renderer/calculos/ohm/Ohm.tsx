import { unidades, type Unidad } from '../../../motor'
import { Campos, decirEspera, PantallaResultado, Plantilla, type Memoria } from '../../componentes'
import { textos } from '../../textos'
import { Eleccion } from './Eleccion'
import { alEmpezar, DATOS, resolver, type Estado, type Magnitud } from './resolver'

const { ohm } = textos

export function Ohm({ memoria: [estado, setEstado] }: { memoria: Memoria<Estado> }) {
  const { buscada } = estado
  const { situaciones, resultado, espera } = resolver(estado)
  const cambiarUnidad = (cuales: 'unidades' | 'unidadesResultado', magnitud: Magnitud, unidad: string) =>
    setEstado((antes) => ({ ...antes, [cuales]: { ...antes[cuales], [magnitud]: unidad as Unidad<Magnitud> } }))

  return (
    <Plantilla
      titulo={ohm.titulo}
      eleccion={<Eleccion buscada={buscada} alElegir={(elegida) => setEstado((antes) => ({ ...antes, buscada: elegida }))} />}
      subtitulo={ohm.datos}
      campos={
        <Campos
          datos={DATOS[buscada]}
          textos={ohm}
          escritos={estado.escritos}
          situaciones={situaciones}
          unidades={estado.unidades}
          conFoco={estado === alEmpezar}
          alEscribir={(magnitud, escrito) => setEstado((antes) => ({ ...antes, escritos: { ...antes.escritos, [magnitud]: escrito } }))}
          alElegirUnidad={(magnitud, unidad) => cambiarUnidad('unidades', magnitud, unidad)}
        />
      }
      resultado={
        <PantallaResultado
          titulo={ohm[buscada].nombre}
          partes={[{ ...ohm[buscada], resultado }]}
          espera={decirEspera(espera, ohm, ohm[buscada].conArticulo)}
          unidades={Object.keys(unidades[buscada])}
          unidad={estado.unidadesResultado[buscada]}
          alElegirUnidad={(unidad) => cambiarUnidad('unidadesResultado', buscada, unidad)}
        />
      }
    />
  )
}

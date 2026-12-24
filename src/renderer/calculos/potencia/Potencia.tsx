import { unidades, type Unidad } from '../../../motor'
import { Campos, decirEspera, PantallaResultado, Plantilla, type Memoria } from '../../componentes'
import { textos } from '../../textos'
import { alEmpezar, DATOS, resolver, type Estado, type Sistema } from './resolver'

/** La intensidad a partir de la potencia. Monofásica y trifásica solo cambian en la fórmula y en los textos. */
export function Potencia({ sistema, memoria: [estado, setEstado] }: { sistema: Sistema; memoria: Memoria<Estado> }) {
  const { titulo, datos, intensidad, ...campos } = { ...textos.potencia, ...textos[sistema] }
  const { situaciones, resultado, espera } = resolver(sistema, estado)

  return (
    <Plantilla
      titulo={titulo}
      subtitulo={datos}
      campos={
        <Campos
          datos={DATOS}
          textos={campos}
          escritos={estado.escritos}
          situaciones={situaciones}
          unidades={estado.unidades}
          conFoco={estado === alEmpezar}
          alEscribir={(dato, escrito) => setEstado((antes) => ({ ...antes, escritos: { ...antes.escritos, [dato]: escrito } }))}
          alElegirUnidad={(dato, unidad) => setEstado((antes) => ({ ...antes, unidades: { ...antes.unidades, [dato]: unidad } }))}
        />
      }
      resultado={
        <PantallaResultado
          titulo={intensidad.nombre}
          partes={[{ ...intensidad, resultado }]}
          espera={decirEspera(espera, campos, intensidad.conArticulo)}
          unidades={Object.keys(unidades.intensidad)}
          unidad={estado.unidadResultado}
          alElegirUnidad={(unidad) => setEstado((antes) => ({ ...antes, unidadResultado: unidad as Unidad<'intensidad'> }))}
        />
      }
    />
  )
}

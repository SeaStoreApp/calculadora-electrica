import { unidades, type Unidad } from '../../../motor'
import { Campos, decirEspera, decirResultado, PantallaResultado, Plantilla, type Memoria } from '../../componentes'
import { rellenar, textos } from '../../textos'
import { ejemplos } from './ejemplos'
import { alEmpezar, DATOS, resolver, type Estado, type Sistema } from './resolver'

/** La intensidad a partir de la potencia. Monofásica y trifásica solo cambian en la fórmula y en los textos. */
export function Potencia({ sistema, memoria }: { sistema: Sistema; memoria: Memoria<Estado> }) {
  const { estado, esEjemplo, cambiarDatos, cambiarVista } = memoria
  const { titulo, datos, intensidad, ...campos } = { ...textos.potencia, ...textos[sistema] }
  const { situaciones, resultado, espera } = resolver(sistema, estado)
  const { situacion, explicacion } = textos.ejemplos[sistema]

  return (
    <Plantilla
      titulo={titulo}
      memoria={memoria}
      ejemplo={{ estado: ejemplos[sistema], situacion, explicacion: resultado ? rellenar(explicacion, { resultado: decirResultado(resultado) }) : '' }}
      subtitulo={datos}
      campos={
        <Campos
          datos={DATOS}
          textos={campos}
          escritos={estado.escritos}
          situaciones={situaciones}
          unidades={estado.unidades}
          conFoco={estado === alEmpezar}
          alEscribir={(dato, escrito) => cambiarDatos((antes) => ({ ...antes, escritos: { ...antes.escritos, [dato]: escrito } }))}
          alElegirUnidad={(dato, unidad) => cambiarDatos((antes) => ({ ...antes, unidades: { ...antes.unidades, [dato]: unidad } }))}
        />
      }
      resultado={
        <PantallaResultado
          titulo={intensidad.nombre}
          partes={[{ ...intensidad, resultado }]}
          espera={decirEspera(espera, campos, intensidad.conArticulo)}
          unidades={Object.keys(unidades.intensidad)}
          unidad={estado.unidadResultado}
          alElegirUnidad={(unidad) => cambiarVista((antes) => ({ ...antes, unidadResultado: unidad as Unidad<'intensidad'> }))}
          esEjemplo={esEjemplo}
        />
      }
    />
  )
}

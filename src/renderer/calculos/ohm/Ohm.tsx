import { unidades, type Unidad } from '../../../motor'
import { Campos, decirEspera, decirResultado, PantallaResultado, Plantilla, type Memoria } from '../../componentes'
import { rellenar, textos } from '../../textos'
import { ejemplos } from './ejemplos'
import { Eleccion } from './Eleccion'
import { alEmpezar, DATOS, resolver, type Estado, type Magnitud } from './resolver'

const { ohm } = textos

export function Ohm({ memoria }: { memoria: Memoria<Estado> }) {
  const { estado, esEjemplo, cambiarDatos, cambiarVista } = memoria
  const { buscada } = estado
  const { situaciones, resultado, espera } = resolver(estado)
  const { situacion, explicacion } = textos.ejemplos[buscada]
  // El ejemplo es siempre el de lo que se busca: sus números no pueden quedarse en otra forma como si fueran propios.
  const buscar = (elegida: Magnitud) => (esEjemplo ? memoria.abrirEjemplo(ejemplos[elegida]) : cambiarDatos((antes) => ({ ...antes, buscada: elegida })))

  return (
    <Plantilla
      titulo={ohm.titulo}
      memoria={memoria}
      ejemplo={{ estado: ejemplos[buscada], situacion, explicacion: resultado ? rellenar(explicacion, { resultado: decirResultado(resultado) }) : '' }}
      eleccion={<Eleccion buscada={buscada} alElegir={buscar} />}
      subtitulo={ohm.datos}
      campos={
        <Campos
          datos={DATOS[buscada]}
          textos={ohm}
          escritos={estado.escritos}
          situaciones={situaciones}
          unidades={estado.unidades}
          conFoco={estado === alEmpezar}
          alEscribir={(magnitud, escrito) => cambiarDatos((antes) => ({ ...antes, escritos: { ...antes.escritos, [magnitud]: escrito } }))}
          alElegirUnidad={(magnitud, unidad) => cambiarDatos((antes) => ({ ...antes, unidades: { ...antes.unidades, [magnitud]: unidad as Unidad<Magnitud> } }))}
        />
      }
      resultado={
        <PantallaResultado
          titulo={ohm[buscada].nombre}
          partes={[{ ...ohm[buscada], resultado }]}
          espera={decirEspera(espera, ohm, ohm[buscada].conArticulo)}
          unidades={Object.keys(unidades[buscada])}
          unidad={estado.unidadesResultado[buscada]}
          alElegirUnidad={(unidad) => cambiarVista((antes) => ({ ...antes, unidadesResultado: { ...antes.unidadesResultado, [buscada]: unidad as Unidad<Magnitud> } }))}
          esEjemplo={esEjemplo}
        />
      }
    />
  )
}

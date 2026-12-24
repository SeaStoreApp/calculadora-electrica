import { unidades, type Unidad } from '../../../motor'
import { Campos, decirEspera, PantallaResultado, Plantilla, type Memoria } from '../../componentes'
import { textos } from '../../textos'
import { alEmpezar, DATOS, resolver, type Estado } from './resolver'

const { consumo } = textos

export function Consumo({ memoria: [estado, setEstado] }: { memoria: Memoria<Estado> }) {
  const { situaciones, resultado, espera } = resolver(estado)

  return (
    <Plantilla
      titulo={consumo.titulo}
      subtitulo={consumo.datos}
      campos={
        <Campos
          datos={DATOS}
          textos={consumo}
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
          titulo={consumo.resultados.nombre}
          partes={[
            { ...consumo.energia, resultado: resultado?.energia },
            // Con resultado, su fórmula ya se lee en palabras: «coste = E · precio».
            { nombre: consumo.coste.nombre, enPalabras: resultado ? undefined : consumo.coste.enPalabras, resultado: resultado?.coste }
          ]}
          espera={decirEspera(espera, consumo, consumo.resultados.conArticulo)}
          etiquetaUnidad={consumo.unidad}
          unidades={Object.keys(unidades.energia)}
          unidad={estado.unidadResultado}
          alElegirUnidad={(unidad) => setEstado((antes) => ({ ...antes, unidadResultado: unidad as Unidad<'energia'> }))}
        />
      }
    />
  )
}

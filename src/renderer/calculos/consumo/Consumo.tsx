import { unidades, type Unidad } from '../../../motor'
import { Campos, decirEspera, decirResultado, PantallaResultado, Plantilla, type Memoria } from '../../componentes'
import { rellenar, textos } from '../../textos'
import { ejemplo } from './ejemplo'
import { alEmpezar, DATOS, resolver, type Estado } from './resolver'

const { consumo } = textos

export function Consumo({ memoria }: { memoria: Memoria<Estado> }) {
  const { estado, esEjemplo, cambiarDatos, cambiarVista } = memoria
  const { situaciones, resultado, espera } = resolver(estado)
  const { situacion, explicacion } = textos.ejemplos.consumo

  return (
    <Plantilla
      titulo={consumo.titulo}
      memoria={memoria}
      ejemplo={{
        estado: ejemplo,
        situacion,
        explicacion: resultado ? rellenar(explicacion, { energia: decirResultado(resultado.energia), coste: decirResultado(resultado.coste) }) : ''
      }}
      subtitulo={consumo.datos}
      campos={
        <Campos
          datos={DATOS}
          textos={consumo}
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
          alElegirUnidad={(unidad) => cambiarVista((antes) => ({ ...antes, unidadResultado: unidad as Unidad<'energia'> }))}
          esEjemplo={esEjemplo}
        />
      }
    />
  )
}

import { expect, it } from 'vitest'
import { calcularConsumo } from '../../src/motor'
import { alEmpezar, DATOS, resolver, type DatoConsumo, type Estado } from '../../src/renderer/calculos/consumo/resolver'
import { numero } from '../motor/numero'

/** Un estado con esos textos ya terminados de escribir. */
function estado(textos: Partial<Record<DatoConsumo, string>>, cambios: Partial<Estado> = {}): Estado {
  const escritos = { ...alEmpezar.escritos }
  for (const [dato, texto] of Object.entries(textos)) escritos[dato as DatoConsumo] = { texto, escribiendo: false }
  return { ...alEmpezar, escritos, ...cambios }
}

it('da a la vez la energía y el coste, justo como el motor', () => {
  const { resultado } = resolver(
    estado(
      { potencia: '1', tiempo: '20', precio: '0,045' },
      { unidades: { potencia: 'kW', tiempo: 'min', precio: '€/kWh' }, unidadResultado: 'Wh' }
    )
  )
  const respuesta = calcularConsumo(
    {
      potencia: { valor: numero('1'), unidad: 'kW' },
      tiempo: { valor: numero('20'), unidad: 'min' },
      precio: { valor: numero('0,045'), unidad: '€/kWh' }
    },
    'Wh'
  )
  expect(JSON.stringify({ tipo: 'resultado', resultado })).toBe(JSON.stringify(respuesta))
})

it('sin precio no hay resultado: no se inventa una tarifa', () => {
  expect(resolver(alEmpezar).espera).toEqual({ tipo: 'escribe', magnitudes: [...DATOS] })
  const { resultado, espera } = resolver(estado({ potencia: '2000', tiempo: '3' }))
  expect(resultado).toBeUndefined()
  expect(espera).toEqual({ tipo: 'escribe', magnitudes: ['precio'] })
})

it.each(DATOS)('%s: un negativo avisa y un 0 es posible y da 0', (dato) => {
  const datos = { potencia: '2000', tiempo: '3', precio: '0,15' }
  const negativo = resolver(estado({ ...datos, [dato]: '-1' }))
  expect(negativo.situaciones[dato]).toEqual({ tipo: 'aviso', aviso: 'negativo' })
  expect(negativo.resultado).toBeUndefined()
  expect(resolver(estado({ ...datos, [dato]: '0' })).resultado?.coste.mostrado).toEqual({ signo: '=', numero: '0,00' })
})

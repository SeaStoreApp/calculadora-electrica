import { describe, expect, it } from 'vitest'
import { calcularMonofasica, calcularTrifasica } from '../../src/motor'
import { alEmpezar, DATOS, resolver, type DatoPotencia, type Estado } from '../../src/renderer/calculos/potencia/resolver'
import { numero } from '../motor/numero'

/** Un estado con esos textos ya terminados de escribir. */
function estado(textos: Partial<Record<DatoPotencia, string>>, cambios: Partial<Estado> = {}): Estado {
  const escritos = { ...alEmpezar.escritos }
  for (const [dato, texto] of Object.entries(textos)) escritos[dato as DatoPotencia] = { texto, escribiendo: false }
  return { ...alEmpezar, escritos, ...cambios }
}

describe.each([
  ['monofasica', calcularMonofasica],
  ['trifasica', calcularTrifasica]
] as const)('%s', (sistema, calcular) => {
  it('da justo lo que da el motor, con las unidades elegidas', () => {
    const { resultado } = resolver(
      sistema,
      estado({ potencia: '10', tension: '0,4', cosFi: '0,9' }, { unidades: { potencia: 'kW', tension: 'kV' }, unidadResultado: 'mA' })
    )
    const respuesta = calcular(
      { potencia: { valor: numero('10'), unidad: 'kW' }, tension: { valor: numero('0,4'), unidad: 'kV' }, cosFi: numero('0,9') },
      'mA'
    )
    expect(JSON.stringify({ tipo: 'resultado', resultado })).toBe(JSON.stringify(respuesta))
  })

  it('al abrir pide los tres datos: el cos φ no se da por supuesto', () => {
    expect(resolver(sistema, alEmpezar).espera).toEqual({ tipo: 'escribe', magnitudes: [...DATOS] })
    const { resultado, espera } = resolver(sistema, estado({ potencia: '2300', tension: '230' }))
    expect(resultado).toBeUndefined()
    expect(espera).toEqual({ tipo: 'escribe', magnitudes: ['cosFi'] })
  })

  it.each([
    ['potencia', '-1', 'negativo'],
    ['tension', '0', 'cero'],
    ['tension', '-230', 'negativo'],
    ['cosFi', '0', 'cero'],
    ['cosFi', '-0,9', 'negativo'],
    ['cosFi', '1,01', 'mayorQueUno'],
    ['cosFi', 'hola', 'invalido'],
    ['cosFi', '0,123456789012', 'largo']
  ] as const)('%s con «%s» avisa y no da resultado', (dato, texto, aviso) => {
    for (const otros of [{}, { potencia: '2300', tension: '230', cosFi: '1' }]) {
      const { situaciones, resultado, espera } = resolver(sistema, estado({ ...otros, [dato]: texto }))
      expect(situaciones[dato]).toEqual({ tipo: 'aviso', aviso })
      expect(Object.values(situaciones).filter(({ tipo }) => tipo === 'aviso')).toHaveLength(1)
      expect(resultado).toBeUndefined()
      expect(espera).toEqual({ tipo: 'revisa', magnitudes: [dato] })
    }
  })

  it('una potencia de 0 es posible y da 0', () => {
    expect(resolver(sistema, estado({ potencia: '0', tension: '230', cosFi: '1' })).resultado?.mostrado).toEqual({ signo: '=', numero: '0' })
  })
})

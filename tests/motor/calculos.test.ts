import { describe, expect, it } from 'vitest'
import {
  calcularConsumo,
  calcularIntensidad,
  calcularMonofasica,
  calcularResistencia,
  calcularTension,
  calcularTrifasica,
  mostrar,
  unidades,
  type Dato,
  type Magnitud,
  type Respuesta,
  type Resultado,
  type Unidad
} from '../../src/motor'
import { numero } from './numero'

function dato<M extends Magnitud>(valor: string, unidad: Unidad<M>): Dato<M> {
  return { valor: numero(valor), unidad }
}

function resultado<R>(respuesta: Respuesta<R>): R {
  if (respuesta.tipo !== 'resultado') throw new Error(`Sin resultado: ${JSON.stringify(respuesta.avisos)}`)
  return respuesta.resultado
}

function ver({ mostrado: { signo, numero: cifras }, unidad }: Resultado): string {
  return `${signo} ${cifras} ${unidad}`
}

const V = (valor: string, unidad: Unidad<'tension'> = 'V') => dato<'tension'>(valor, unidad)
const R = (valor: string, unidad: Unidad<'resistencia'> = 'Ω') => dato<'resistencia'>(valor, unidad)
const I = (valor: string, unidad: Unidad<'intensidad'> = 'A') => dato<'intensidad'>(valor, unidad)
const P = (valor: string, unidad: Unidad<'potencia'> = 'W') => dato<'potencia'>(valor, unidad)
const t = (valor: string, unidad: Unidad<'tiempo'> = 'h') => dato<'tiempo'>(valor, unidad)
const precio = (valor: string) => dato<'precio'>(valor, '€/kWh')

describe('los casos de la especificación', () => {
  it('ley de Ohm: con 230 V, 46 Ω y 5 A, dos cualesquiera dan la tercera', () => {
    expect(ver(resultado(calcularIntensidad({ tension: V('230'), resistencia: R('46') }, 'A')))).toBe('= 5 A')
    expect(ver(resultado(calcularTension({ intensidad: I('5'), resistencia: R('46') }, 'V')))).toBe('= 230 V')
    expect(ver(resultado(calcularResistencia({ tension: V('230'), intensidad: I('5') }, 'Ω')))).toBe('= 46 Ω')
  })

  it('monofásica: 2.300 W, 230 V y cos φ 1 dan 10 A', () => {
    const datos = { potencia: P('2300'), tension: V('230'), cosFi: numero('1') }
    expect(ver(resultado(calcularMonofasica(datos, 'A')))).toBe('= 10 A')
  })

  it('trifásica: 10 kW, 400 V y cos φ 0,9 dan 16,04 A', () => {
    const datos = { potencia: P('10', 'kW'), tension: V('400'), cosFi: numero('0,9') }
    expect(ver(resultado(calcularTrifasica(datos, 'A')))).toBe('≈ 16,04 A')
  })

  it('consumo: 2.000 W, 3 h y 0,15 €/kWh dan 6 kWh y 0,90 €', () => {
    const { energia, coste } = resultado(
      calcularConsumo({ potencia: P('2000'), tiempo: t('3'), precio: precio('0,15') }, 'kWh')
    )
    expect(ver(energia)).toBe('= 6 kWh')
    expect(ver(coste)).toBe('= 0,90 €')
  })
})

describe('todas las unidades', () => {
  // El mismo valor escrito en cada unidad.
  const tensiones = [V('230'), V('0,23', 'kV')]
  const resistencias = [R('46'), R('0,046', 'kΩ'), R('0,000046', 'MΩ')]
  const intensidades = [I('5'), I('5000', 'mA')]

  it('están las de la especificación, y ninguna más', () => {
    expect(Object.fromEntries(Object.entries(unidades).map(([magnitud, lista]) => [magnitud, Object.keys(lista)]))).toEqual({
      tension: ['V', 'kV'],
      resistencia: ['Ω', 'kΩ', 'MΩ'],
      intensidad: ['A', 'mA'],
      potencia: ['W', 'kW'],
      tiempo: ['min', 'h', 'días'],
      energia: ['kWh', 'Wh'],
      precio: ['€/kWh']
    })
  })

  it('intensidad', () => {
    for (const tension of tensiones)
      for (const resistencia of resistencias) {
        expect(ver(resultado(calcularIntensidad({ tension, resistencia }, 'A')))).toBe('= 5 A')
        expect(ver(resultado(calcularIntensidad({ tension, resistencia }, 'mA')))).toBe('= 5000 mA')
      }
  })

  it('tensión', () => {
    for (const intensidad of intensidades)
      for (const resistencia of resistencias) {
        expect(ver(resultado(calcularTension({ intensidad, resistencia }, 'V')))).toBe('= 230 V')
        expect(ver(resultado(calcularTension({ intensidad, resistencia }, 'kV')))).toBe('= 0,23 kV')
      }
  })

  it('resistencia', () => {
    for (const tension of tensiones)
      for (const intensidad of intensidades) {
        expect(ver(resultado(calcularResistencia({ tension, intensidad }, 'Ω')))).toBe('= 46 Ω')
        expect(ver(resultado(calcularResistencia({ tension, intensidad }, 'kΩ')))).toBe('= 0,046 kΩ')
        expect(ver(resultado(calcularResistencia({ tension, intensidad }, 'MΩ')))).toBe('= 0,000046 MΩ')
      }
  })

  it('monofásica y trifásica', () => {
    for (const potencia of [P('10000'), P('10', 'kW')])
      for (const tension of [V('400'), V('0,4', 'kV')]) {
        const datos = { potencia, tension, cosFi: numero('0,8') }
        expect(ver(resultado(calcularMonofasica(datos, 'A')))).toBe('= 31,25 A')
        expect(ver(resultado(calcularMonofasica(datos, 'mA')))).toBe('= 31250 mA')
        // 31,25 / √3 = 18,042195…
        expect(ver(resultado(calcularTrifasica(datos, 'A')))).toBe('≈ 18,04 A')
        expect(ver(resultado(calcularTrifasica(datos, 'mA')))).toBe('≈ 18042,2 mA')
      }
  })

  it('consumo', () => {
    for (const potencia of [P('500'), P('0,5', 'kW')])
      for (const tiempo of [t('2880', 'min'), t('48'), t('2', 'días')]) {
        const datos = { potencia, tiempo, precio: precio('0,2') }
        const enKwh = resultado(calcularConsumo(datos, 'kWh'))
        const enWh = resultado(calcularConsumo(datos, 'Wh'))
        expect([ver(enKwh.energia), ver(enKwh.coste)]).toEqual(['= 24 kWh', '= 4,80 €'])
        expect([ver(enWh.energia), ver(enWh.coste)]).toEqual(['= 24000 Wh', '= 4,80 €'])
      }
  })
})

describe('los datos imposibles dan un aviso, nunca un resultado', () => {
  it.each([
    ['0', 'cero'],
    ['-0', 'cero'],
    ['-5', 'negativo'],
    ['-0,0001', 'negativo']
  ] as const)('tensión, resistencia o intensidad de %s', (valor, aviso) => {
    const cosFi = numero('1')
    expect(calcularIntensidad({ tension: V(valor), resistencia: R('46') }, 'A')).toEqual({ tipo: 'imposible', avisos: { tension: aviso } })
    expect(calcularIntensidad({ tension: V('230'), resistencia: R(valor) }, 'A')).toEqual({ tipo: 'imposible', avisos: { resistencia: aviso } })
    expect(calcularTension({ intensidad: I(valor), resistencia: R('46') }, 'V')).toEqual({ tipo: 'imposible', avisos: { intensidad: aviso } })
    expect(calcularTension({ intensidad: I('5'), resistencia: R(valor) }, 'V')).toEqual({ tipo: 'imposible', avisos: { resistencia: aviso } })
    expect(calcularResistencia({ tension: V(valor), intensidad: I('5') }, 'Ω')).toEqual({ tipo: 'imposible', avisos: { tension: aviso } })
    expect(calcularResistencia({ tension: V('230'), intensidad: I(valor) }, 'Ω')).toEqual({ tipo: 'imposible', avisos: { intensidad: aviso } })
    for (const calcular of [calcularMonofasica, calcularTrifasica])
      expect(calcular({ potencia: P('2300'), tension: V(valor), cosFi }, 'A')).toEqual({ tipo: 'imposible', avisos: { tension: aviso } })
  })

  it.each([
    ['0', 'cero'],
    ['-0,5', 'negativo'],
    ['1,0001', 'mayorQueUno'],
    ['90', 'mayorQueUno']
  ] as const)('cos φ de %s', (valor, aviso) => {
    for (const calcular of [calcularMonofasica, calcularTrifasica])
      expect(calcular({ potencia: P('2300'), tension: V('230'), cosFi: numero(valor) }, 'A')).toEqual({
        tipo: 'imposible',
        avisos: { cosFi: aviso }
      })
  })

  it('potencia, tiempo o precio negativos, todos a la vez', () => {
    expect(calcularConsumo({ potencia: P('-1'), tiempo: t('-1'), precio: precio('-1') }, 'kWh')).toEqual({
      tipo: 'imposible',
      avisos: { potencia: 'negativo', tiempo: 'negativo', precio: 'negativo' }
    })
  })

  it('una potencia, un tiempo o un precio de 0 son posibles y dan 0', () => {
    for (const calcular of [calcularMonofasica, calcularTrifasica])
      expect(ver(resultado(calcular({ potencia: P('0'), tension: V('230'), cosFi: numero('0,9') }, 'A')))).toBe('= 0 A')

    const consumo = (potencia: string, tiempo: string, elPrecio: string) => {
      const { energia, coste } = resultado(
        calcularConsumo({ potencia: P(potencia), tiempo: t(tiempo), precio: precio(elPrecio) }, 'kWh')
      )
      return [ver(energia), ver(coste)]
    }
    expect(consumo('0', '3', '0,15')).toEqual(['= 0 kWh', '= 0,00 €'])
    expect(consumo('2000', '0', '0,15')).toEqual(['= 0 kWh', '= 0,00 €'])
    expect(consumo('2000', '3', '0')).toEqual(['= 6 kWh', '= 0,00 €'])
  })
})

describe('se calcula con todos los decimales', () => {
  it('en Ohm, de una magnitud se vuelve a los datos de partida', () => {
    for (const [tension, resistencia] of [['230', '46'], ['1', '3'], ['0,1', '0,7'], ['12,5', '987654,321'], ['400', '0,0013']] as const) {
      const datos = { tension: V(tension), resistencia: R(resistencia) }
      const { valor } = resultado(calcularIntensidad(datos, 'mA'))
      const intensidad = { valor, unidad: 'mA' } as const
      const deVuelta = [
        resultado(calcularTension({ intensidad, resistencia: datos.resistencia }, 'V')).mostrado.numero,
        resultado(calcularResistencia({ tension: datos.tension, intensidad }, 'Ω')).mostrado.numero
      ]
      expect(deVuelta).toEqual([mostrar(numero(tension)).numero, mostrar(numero(resistencia)).numero])
    }
  })

  it('el coste no arrastra el redondeo de la energía', () => {
    // 1/3 de kWh · 0,045 = 0,015 € justos. Si se redondeara antes la energía, saldría 0,01 €.
    const { energia, coste } = resultado(
      calcularConsumo({ potencia: P('1000'), tiempo: t('20', 'min'), precio: precio('0,045') }, 'kWh')
    )
    expect(ver(energia)).toBe('≈ 0,333 kWh')
    expect(ver(coste)).toBe('≈ 0,02 €')
  })

  it('un céntimo justo no se confunde con menos de un céntimo', () => {
    // 1/3 de kWh · 0,03 = 0,01 € justos.
    const { coste } = resultado(calcularConsumo({ potencia: P('1'), tiempo: t('20000', 'min'), precio: precio('0,03') }, 'kWh'))
    expect(ver(coste)).toBe('= 0,01 €')
  })

  it('distingue un salto de lo que se queda a una pizca, por larga que sea', () => {
    for (const cifras of [30, 100, 400]) {
      // 3,015 / 3 = 1,005 justos; con un pelo menos, no llega.
      const casi = `3,014${'9'.repeat(cifras)}`
      const conResistencia3 = (tension: string) => ver(resultado(calcularIntensidad({ tension: V(tension), resistencia: R('3') }, 'A')))
      expect(conResistencia3('3,015')).toBe('≈ 1,01 A')
      expect(conResistencia3(casi)).toBe('≈ 1 A')
    }
  })

  it('un resultado casi redondo lleva «≈», por poco que le falte', () => {
    const tension = V(`2,${'9'.repeat(200)}`)
    expect(ver(resultado(calcularIntensidad({ tension, resistencia: R('3') }, 'A')))).toBe('≈ 1 A')
  })

  it('funciona con números enormes y diminutos', () => {
    const datos = { tension: V(`1${'0'.repeat(50)}`), resistencia: R(`0,${'0'.repeat(49)}1`) }
    expect(ver(resultado(calcularIntensidad(datos, 'A')))).toBe(`= 1${'0'.repeat(100)} A`)
  })
})

describe('el desarrollo', () => {
  const lineas = ({ formula, conversiones, sustituida, finales }: Resultado) => [formula, ...conversiones, sustituida, ...finales]

  it('lleva la fórmula, la fórmula con los números y el resultado', () => {
    expect(lineas(resultado(calcularIntensidad({ tension: V('230'), resistencia: R('46') }, 'A')))).toEqual([
      'I = V / R',
      'I = 230 V / 46 Ω',
      'I = 5 A'
    ])
    expect(lineas(resultado(calcularTension({ intensidad: I('5'), resistencia: R('46') }, 'V')))).toEqual([
      'V = I · R',
      'V = 5 A · 46 Ω',
      'V = 230 V'
    ])
    expect(lineas(resultado(calcularResistencia({ tension: V('230'), intensidad: I('5') }, 'Ω')))).toEqual([
      'R = V / I',
      'R = 230 V / 5 A',
      'R = 46 Ω'
    ])
    expect(lineas(resultado(calcularMonofasica({ potencia: P('2300'), tension: V('230'), cosFi: numero('1') }, 'A')))).toEqual([
      'I = P / (V · cos φ)',
      'I = 2300 W / (230 V · 1)',
      'I = 10 A'
    ])
  })

  it('pasa antes los datos a las unidades de la fórmula', () => {
    const datos = { potencia: P('10', 'kW'), tension: V('400'), cosFi: numero('0,9') }
    expect(lineas(resultado(calcularTrifasica(datos, 'A')))).toEqual([
      'I = P / (√3 · V · cos φ)',
      'P = 10 kW = 10000 W',
      'I = 10000 W / (√3 · 400 V · 0,9)',
      'I ≈ 16,04 A'
    ])
  })

  it('pasa al final el resultado a la unidad elegida, sin encadenar redondeos', () => {
    const { finales } = resultado(calcularIntensidad({ tension: V('0,9995'), resistencia: R('1') }, 'mA'))
    expect(finales).toEqual(['I ≈ 1 A', 'I = 999,5 mA'])
  })

  it('no redondea los datos', () => {
    const { conversiones, sustituida } = resultado(
      calcularIntensidad({ tension: V('0,123456789', 'kV'), resistencia: R('0,0000004321', 'MΩ') }, 'A')
    )
    expect(conversiones).toEqual(['V = 0,123456789 kV = 123,456789 V', 'R = 0,0000004321 MΩ = 0,4321 Ω'])
    expect(sustituida).toBe('I = 123,456789 V / 0,4321 Ω')
  })

  it('consumo, en kW y horas', () => {
    const { energia, coste } = resultado(
      calcularConsumo({ potencia: P('2000'), tiempo: t('3'), precio: precio('0,15') }, 'Wh')
    )
    expect(lineas(energia)).toEqual(['E = P · t', 'P = 2000 W = 2 kW', 'E = 2 kW · 3 h', 'E = 6 kWh', 'E = 6000 Wh'])
    expect(lineas(coste)).toEqual(['coste = E · precio', 'coste = 6 kWh · 0,15 €/kWh', 'coste = 0,90 €'])
  })

  it('los días pasan a horas', () => {
    const { energia } = resultado(calcularConsumo({ potencia: P('1', 'kW'), tiempo: t('2', 'días'), precio: precio('0') }, 'kWh'))
    expect(lineas(energia)).toEqual(['E = P · t', 't = 2 días = 48 h', 'E = 1 kW · 48 h', 'E = 48 kWh'])
  })

  it('los minutos se dejan como fracción, para no escribir un número redondeado como si fuera exacto', () => {
    const { energia, coste } = resultado(
      calcularConsumo({ potencia: P('1', 'kW'), tiempo: t('20', 'min'), precio: precio('0,02') }, 'kWh')
    )
    expect(lineas(energia)).toEqual(['E = P · t', 't = 20 min = 20/60 h', 'E = 1 kW · 20/60 h', 'E ≈ 0,333 kWh'])
    expect(lineas(coste)).toEqual(['coste = E · precio', 'coste = 1 kW · 20/60 h · 0,02 €/kWh', 'coste < 0,01 €'])
  })
})

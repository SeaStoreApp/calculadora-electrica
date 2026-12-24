import { expect, it } from 'vitest'
import { calcularIntensidad, mostrar, mostrarDinero } from '../../src/motor'
import { numero } from './numero'

it.each([
  // Por debajo de 1.
  ['0,9994', '≈ 0,999'],
  ['0,9995', '≈ 1'],
  ['0,9999', '≈ 1'],
  // En 1 y por encima.
  ['1', '= 1'],
  ['1,0049', '≈ 1'],
  ['1,005', '≈ 1,01'],
  // Hasta 2 decimales, sin ceros sobrantes.
  ['5', '= 5'],
  ['16,0375', '≈ 16,04'],
  ['2,5', '= 2,5'],
  ['2,50', '= 2,5'],
  ['2,25', '= 2,25'],
  ['2,504', '≈ 2,5'],
  ['9,995', '≈ 10'],
  ['1500,25', '= 1500,25'],
  ['1234567,891', '≈ 1234567,89'],
  // Tres cifras significativas, sin ceros sobrantes.
  ['0,5', '= 0,5'],
  ['0,285', '= 0,285'],
  ['0,2855', '≈ 0,286'],
  ['0,100', '= 0,1'],
  ['0,1004', '≈ 0,1'],
  ['0,09995', '≈ 0,1'],
  ['0,09994', '≈ 0,0999'],
  // Un resultado pequeño nunca aparece como 0.
  ['0', '= 0'],
  ['0,000012345', '≈ 0,0000123'],
  ['0,00000000000000000000000000000004', '= 0,00000000000000000000000000000004']
])('%s se muestra como «%s»', (exacto, esperado) => {
  const { signo, numero: cifras } = mostrar(numero(exacto))
  expect(`${signo} ${cifras}`).toBe(esperado)
})

it.each([
  // Por debajo de un céntimo: «<» es «menos de».
  ['0', '= 0,00'],
  ['0,0000001', '< 0,01'],
  ['0,005', '< 0,01'],
  ['0,0099', '< 0,01'],
  ['0,00999', '< 0,01'],
  // En un céntimo y por encima.
  ['0,01', '= 0,01'],
  ['0,0149', '≈ 0,01'],
  ['0,015', '≈ 0,02'],
  // Con los números normales de JavaScript, este saldría 0,28.
  ['0,285', '≈ 0,29'],
  // Un euro.
  ['0,9949', '≈ 0,99'],
  ['0,995', '≈ 1,00'],
  ['1', '= 1,00'],
  ['1,0049', '≈ 1,00'],
  ['1,005', '≈ 1,01'],
  // Siempre 2 decimales.
  ['0,9', '= 0,90'],
  ['12,3', '= 12,30'],
  ['1500', '= 1500,00']
])('%s € se muestra como «%s»', (exacto, esperado) => {
  const { signo, numero: cifras } = mostrarDinero(numero(exacto))
  expect(`${signo} ${cifras}`).toBe(esperado)
})

it.each([
  ['0,9995', '≈ 1', '= 999,5'],
  ['0,9994', '≈ 0,999', '= 999,4'],
  ['1,005', '≈ 1,01', '= 1005'],
  ['0,00099995', '≈ 0,001', '≈ 1'],
  ['0,00100005', '≈ 0,001', '≈ 1']
])('%s A, a cada lado de un salto según la unidad', (tension, enA, enMa) => {
  const datos = {
    tension: { valor: numero(tension), unidad: 'V' },
    resistencia: { valor: numero('1'), unidad: 'Ω' }
  } as const
  const ver = (unidad: 'A' | 'mA') => {
    const respuesta = calcularIntensidad(datos, unidad)
    if (respuesta.tipo !== 'resultado') throw new Error('Tenía que haber resultado')
    const { signo, numero: cifras } = respuesta.resultado.mostrado
    return `${signo} ${cifras}`
  }
  expect([ver('A'), ver('mA')]).toEqual([enA, enMa])
})

import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { esPaginaPropia, PAGINA_INICIAL, resolverArchivo } from '../src/main/rutas'

const carpeta = resolve('carpeta-de-prueba')

describe('resolverArchivo', () => {
  it('sirve la página inicial y los archivos de la carpeta', () => {
    expect(resolverArchivo(carpeta, 'calculadora://app/')).toBe(resolve(carpeta, 'index.html'))
    expect(resolverArchivo(carpeta, 'calculadora://app/assets/a%20b.js?v=1')).toBe(resolve(carpeta, 'assets/a b.js'))
  })

  it.each([
    'calculadora://app/..%2fsecreto.txt',
    'calculadora://app/..%5csecreto.txt',
    'calculadora://app/assets/..%5c..%5c..%5csecreto.txt',
    'calculadora://app/..%2fcarpeta-de-prueba-2%2fsecreto.txt',
    'calculadora://app/assets/..%2f'
  ])('rechaza lo que sale de la carpeta: %s', (direccion) => {
    expect(resolverArchivo(carpeta, direccion)).toBeNull()
  })

  it.each(['calculadora://otro/index.html', 'https://app/index.html', 'calculadora://app/%E0%A4%A', 'no es una dirección'])(
    'rechaza direcciones ajenas o mal escritas: %s',
    (direccion) => {
      expect(resolverArchivo(carpeta, direccion)).toBeNull()
    }
  )
})

describe('esPaginaPropia', () => {
  it('acepta solo el mismo protocolo y host', () => {
    expect(esPaginaPropia('calculadora://app/ficha', PAGINA_INICIAL)).toBe(true)
    expect(esPaginaPropia('otro://app/', PAGINA_INICIAL)).toBe(false)
    expect(esPaginaPropia('calculadora://otro/', PAGINA_INICIAL)).toBe(false)
    expect(esPaginaPropia('https://example.com/', PAGINA_INICIAL)).toBe(false)
    expect(esPaginaPropia('http://localhost:5174/', 'http://localhost:5173')).toBe(false)
    expect(esPaginaPropia('', PAGINA_INICIAL)).toBe(false)
  })
})

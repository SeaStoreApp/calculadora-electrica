import { useState } from 'react'
import type { Escrito } from './formulario'

/** Lo que hay en un cálculo y, si se ha abierto un ejemplo, lo que había antes. */
export interface Hoja<Estado> {
  estado: Estado
  esEjemplo: boolean
  antes?: Hoja<Estado>
}

/** De un ejemplo a otro no hay nada que guardar: sigue pendiente lo que había antes del primero. */
export const abrirEjemplo = <E>(hoja: Hoja<E>, ejemplo: E): Hoja<E> =>
  hoja.esEjemplo ? { ...hoja, estado: ejemplo } : { estado: ejemplo, esEjemplo: true, antes: hoja }

/** Con un dato cambiado ya no es el ejemplo, pero lo de antes se puede seguir recuperando. */
export const cambiarDatos = <E>(hoja: Hoja<E>, estado: E): Hoja<E> => ({ ...hoja, estado, esEjemplo: false })

/** Ver el resultado en otra unidad no cambia los datos. */
export const cambiarVista = <E>(hoja: Hoja<E>, estado: E): Hoja<E> => ({ ...hoja, estado })

export const volver = <E>(hoja: Hoja<E>): Hoja<E> => hoja.antes ?? hoja

export const hayEscrito = ({ escritos }: ConEscritos) => Object.values(escritos).some(({ texto }) => texto !== '')

export interface ConEscritos {
  escritos: Record<string, Escrito>
}

type Cambio<Estado> = (antes: Estado) => Estado

/** Lo escrito en un cálculo y cómo cambiarlo. Lo guarda App, para que siga ahí al volver de otro cálculo. */
export interface Memoria<Estado> {
  estado: Estado
  esEjemplo: boolean
  /** Hay datos en la pantalla que un ejemplo quitaría. */
  hayDatos: boolean
  /** Hay datos de antes de un ejemplo. */
  hayAnteriores: boolean
  cambiarDatos: (cambio: Cambio<Estado>) => void
  cambiarVista: (cambio: Cambio<Estado>) => void
  abrirEjemplo: (ejemplo: Estado) => void
  volver: () => void
}

export function useMemoria<Estado extends ConEscritos>(alEmpezar: Estado): Memoria<Estado> {
  const [hoja, setHoja] = useState<Hoja<Estado>>({ estado: alEmpezar, esEjemplo: false })
  const { estado, esEjemplo, antes } = hoja
  return {
    estado,
    esEjemplo,
    hayDatos: !esEjemplo && hayEscrito(estado),
    hayAnteriores: antes !== undefined && hayEscrito(antes.estado),
    cambiarDatos: (cambio) => setHoja((previa) => cambiarDatos(previa, cambio(previa.estado))),
    cambiarVista: (cambio) => setHoja((previa) => cambiarVista(previa, cambio(previa.estado))),
    abrirEjemplo: (ejemplo) => setHoja((previa) => abrirEjemplo(previa, ejemplo)),
    volver: () => setHoja(volver)
  }
}

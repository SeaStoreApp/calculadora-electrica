/** Las unidades de cada magnitud, y a cuántas V, Ω, A, W, min, Wh o €/kWh equivale cada una. */
export const unidades = {
  tension: { V: '1', kV: '1000' },
  resistencia: { Ω: '1', kΩ: '1000', MΩ: '1000000' },
  intensidad: { A: '1', mA: '0.001' },
  potencia: { W: '1', kW: '1000' },
  // En minutos, porque un minuto en horas no tiene un número exacto de decimales.
  tiempo: { min: '1', h: '60', días: '1440' },
  energia: { kWh: '1000', Wh: '1' },
  precio: { '€/kWh': '1' }
} as const

export type Magnitud = keyof typeof unidades
export type Unidad<M extends Magnitud> = keyof (typeof unidades)[M] & string

export function equivalencia<M extends Magnitud>(magnitud: M, unidad: Unidad<M>): string {
  return unidades[magnitud][unidad] as string
}

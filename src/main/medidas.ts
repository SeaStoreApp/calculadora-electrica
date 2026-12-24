import type { Size } from 'electron'

/** Lo mínimo que puede medir la ventana. En una pantalla pequeña o muy ampliada, lo que quepa en ella. */
export function medidaMinima(zona: Size): { minWidth: number; minHeight: number } {
  return { minWidth: Math.min(960, zona.width), minHeight: Math.min(600, zona.height) }
}

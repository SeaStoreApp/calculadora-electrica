// Lienzo mínimo para dibujar pixel art por código: cada píxel es de un color o transparente.
import { Buffer } from 'node:buffer'
import { crc32, deflateSync, inflateSync } from 'node:zlib'

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

/** Cuánto tiene que valer una densidad de 0 a 1 para pintar este píxel. Es lo que hace el tramado. */
export const umbral = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16

export class Lienzo {
  constructor(ancho, alto, fondo) {
    this.ancho = ancho
    this.alto = alto
    this.pixeles = new Array(ancho * alto).fill(fondo)
  }

  /** Un color `undefined` borra el píxel. */
  punto(x, y, color) {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 0 && y >= 0 && x < this.ancho && y < this.alto) this.pixeles[y * this.ancho + x] = color
  }

  color(x, y) {
    if (x < 0 || y < 0 || x >= this.ancho || y >= this.alto) return undefined
    return this.pixeles[y * this.ancho + x]
  }

  rect(x, y, ancho, alto, color) {
    for (let j = 0; j < alto; j++) for (let i = 0; i < ancho; i++) this.punto(x + i, y + j, color)
  }

  linea(x0, y0, x1, y1, color, grosor = 1) {
    const pasos = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
    for (let i = 0; i <= pasos; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / pasos)
      const y = Math.round(y0 + ((y1 - y0) * i) / pasos)
      this.rect(x, y, grosor, grosor, color)
    }
  }

  elipse(cx, cy, rx, ry, color) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) this.punto(x, y, color)
  }

  /** Curva suave que pasa por los puntos, dibujada con discos del radio que toque en cada tramo. */
  trazo(puntos, radio, color) {
    const n = puntos.length - 1
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [puntos[Math.max(i - 1, 0)], puntos[i], puntos[i + 1], puntos[Math.min(i + 2, n)]]
      for (let t = 0; t <= 1; t += 0.02) {
        const curva = (k) =>
          0.5 *
          (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)
        const r = radio((i + t) / n)
        this.elipse(curva(0), curva(1), r, r, color)
      }
    }
  }

  /** Mezcla de dos tonos con tramado, sin degradados. `densidad(x, y)` va de 0 a 1. */
  trama(x, y, ancho, alto, color, densidad) {
    for (let j = y; j < y + alto; j++)
      for (let i = x; i < x + ancho; i++)
        if (densidad(i, j) > umbral(i, j)) this.punto(i, j, color)
  }

  /** Dibujo escrito con letras. Lo que no está en `colores` se deja como estaba. */
  sprite(x, y, filas, colores) {
    filas.forEach((fila, j) =>
      [...fila].forEach((letra, i) => {
        if (letra in colores) this.punto(x + i, y + j, colores[letra])
      })
    )
  }

  pegar(otro, x, y) {
    otro.pixeles.forEach((color, i) => {
      if (color !== undefined) this.punto(x + (i % otro.ancho), y + Math.floor(i / otro.ancho), color)
    })
  }

  recorte(x, y, ancho, alto) {
    const l = new Lienzo(ancho, alto)
    for (let j = 0; j < alto; j++) for (let i = 0; i < ancho; i++) l.punto(i, j, this.color(x + i, y + j))
    return l
  }

  /** Une dibujos del mismo tamaño en una hoja: una fila por lista y una columna por fotograma. */
  static hoja(filas) {
    const { ancho, alto } = filas[0][0]
    const l = new Lienzo(ancho * Math.max(...filas.map((fila) => fila.length)), alto * filas.length)
    filas.forEach((fila, j) => fila.forEach((dibujo, i) => l.pegar(dibujo, i * ancho, j * alto)))
    return l
  }

  png() {
    const filas = Buffer.alloc(this.alto * (1 + this.ancho * 4))
    this.pixeles.forEach((color, i) => {
      if (color === undefined) return
      const fila = Math.floor(i / this.ancho)
      filas.writeUInt32BE(parseInt(color.slice(1) + 'ff', 16), fila * (1 + this.ancho * 4) + 1 + (i % this.ancho) * 4)
    })
    const cabecera = Buffer.alloc(13)
    cabecera.writeUInt32BE(this.ancho, 0)
    cabecera.writeUInt32BE(this.alto, 4)
    cabecera.set([8, 6, 0, 0, 0], 8) // 8 bits por canal, RGBA
    return Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      bloque('IHDR', cabecera),
      bloque('IDAT', deflateSync(filas, { level: 9 })),
      bloque('IEND', Buffer.alloc(0))
    ])
  }
}

/** Medidas y píxeles (RGBA) de un PNG hecho con `Lienzo.png()`. */
export function leerPng(png) {
  const [ancho, alto] = [png.readUInt32BE(16), png.readUInt32BE(20)]
  const filas = inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)))
  const pixeles = []
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) pixeles.push(filas.readUInt32BE(y * (1 + ancho * 4) + 1 + x * 4))
  return { ancho, alto, pixeles }
}

function bloque(tipo, datos) {
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'latin1'), datos])
  const largo = Buffer.alloc(4)
  largo.writeUInt32BE(datos.length)
  const suma = Buffer.alloc(4)
  suma.writeUInt32BE(crc32(cuerpo))
  return Buffer.concat([largo, cuerpo, suma])
}

/** Azar repetible: con la misma semilla, el dibujo sale siempre igual. */
export function azar(semilla) {
  return () => {
    semilla = (semilla + 0x6d2b79f5) | 0
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

import { useEffect, useId, useRef, type KeyboardEvent } from 'react'
import { escribirNumero, type Numero } from '../../motor'
import { rellenar, textos } from '../textos'
import { Boton } from './Boton'
import estilos from './CampoNumero.module.css'
import { CIFRAS_MAXIMAS, type Situacion } from './lectura'
import { SelectorUnidad } from './SelectorUnidad'

/** Lo que se espera sin teclear para dar por terminado el número. */
const PAUSA = 1200

interface Props {
  nombre: string
  /** El nombre dentro de una frase: «la tensión». */
  conArticulo: string
  /** Se ve mientras el campo está vacío. */
  ayuda: string
  /** Algo que conviene tener a la vista también después de escribir. */
  nota?: string
  texto: string
  escribiendo: boolean
  situacion: Situacion
  /** Ninguna si el dato no lleva unidad. */
  unidades: string[]
  unidad: string
  /** Solo el primero de la pantalla. */
  conFoco?: boolean
  alEscribir: (texto: string, escribiendo: boolean) => void
  alElegirUnidad: (unidad: string) => void
}

/** Un dato con su unidad. Debajo, en un hueco que no cambia de alto, la ayuda, el número entendido, la pregunta o el aviso. */
export function CampoNumero(props: Props) {
  const { nombre, conArticulo, texto, escribiendo, situacion, unidades, unidad, conFoco, alEscribir, alElegirUnidad } = props
  const id = useId()
  const campo = useRef<HTMLInputElement>(null)
  const terminar = () => escribiendo && alEscribir(texto, false)

  const alAcabar = useRef(terminar)
  useEffect(() => {
    alAcabar.current = terminar
  })
  useEffect(() => {
    if (!escribiendo) return
    const reloj = window.setTimeout(() => alAcabar.current(), PAUSA)
    return () => window.clearTimeout(reloj)
  }, [texto, escribiendo])

  // Se escribe la respuesta en el campo: queda a la vista y ya no hay otra forma de leerla.
  const responder = (valor: Numero) => {
    alEscribir(escribirNumero(valor), false)
    campo.current?.focus()
  }

  return (
    <div className={`${estilos.dato} ${estilos[situacion.tipo]}`}>
      <label className={estilos.nombre} htmlFor={id}>
        {conFi(nombre)}
      </label>
      <div className={estilos.caja}>
        <input
          ref={campo}
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          autoFocus={conFoco}
          className={estilos.campo}
          aria-describedby={`${id}-debajo`}
          aria-invalid={situacion.tipo === 'aviso'}
          value={texto}
          onChange={(evento) => alEscribir(evento.target.value, true)}
          onBlur={terminar}
          onKeyDown={(evento: KeyboardEvent) => evento.key === 'Enter' && terminar()}
        />
        <SelectorUnidad etiqueta={rellenar(textos.campo.unidad, { dato: conArticulo })} unidades={unidades} elegida={unidad} alElegir={alElegirUnidad} />
      </div>
      <div id={`${id}-debajo`} className={estilos.debajo} aria-live="polite">
        <Debajo {...props} responder={responder} />
        {props.nota !== undefined && situacion.tipo !== 'pregunta' && <p className={estilos.nota}>{props.nota}</p>}
      </div>
    </div>
  )
}

const FI = 'φ'

/** La letra de los rótulos no trae la φ: se tapa con un dibujo, y el texto sigue ahí para los lectores de pantalla. */
function conFi(nombre: string) {
  const [antes, despues] = nombre.split(FI)
  if (despues === undefined) return nombre
  return (
    <>
      {antes}
      <span className={estilos.fi}>{FI}</span>
      {despues}
    </>
  )
}

function Debajo({ situacion, ayuda, texto, unidades, unidad, responder }: Props & { responder: (valor: Numero) => void }) {
  switch (situacion.tipo) {
    case 'vacio':
      return <p>{ayuda}</p>
    case 'numero':
      return <p>{rellenar(textos.campo.entendido, { numero: escribirNumero(situacion.valor), unidad }).trim()}</p>
    case 'aviso':
      // Con una sola unidad, no se puede aconsejar que se elija otra.
      return <p className={estilos.mensaje}>{rellenar(textos.avisos[situacion.aviso === 'largo' && unidades.length < 2 ? 'largoSinUnidades' : situacion.aviso], { cifras: String(CIFRAS_MAXIMAS) })}</p>
    case 'pregunta':
      return (
        <>
          <p className={estilos.mensaje}>{rellenar(textos.campo.pregunta, { texto: texto.trim() })}</p>
          <div className={estilos.respuestas}>
            {situacion.opciones.map((opcion) => (
              <Boton key={escribirNumero(opcion)} tipo="secundario" alPulsar={() => responder(opcion)}>
                {escribirNumero(opcion)}
              </Boton>
            ))}
          </div>
        </>
      )
    case 'escribiendo':
      return null
  }
}

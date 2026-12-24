import { useEffect, useId, useRef } from 'react'
import { textos } from '../textos'
import { Boton } from './Boton'
import estilos from './ControlEjemplo.module.css'

interface Props {
  esEjemplo: boolean
  hayDatos: boolean
  hayAnteriores: boolean
  alAbrir: () => void
  alVolver: () => void
}

const { ejemplo } = textos

/** Abre el ejemplo, avisando antes si hay algo escrito, y vuelve a lo de antes. Con él abierto, lo dice un letrero. */
export function ControlEjemplo({ esEjemplo, hayDatos, hayAnteriores, alAbrir, alVolver }: Props) {
  const id = useId()
  const aviso = useRef<HTMLDialogElement>(null)
  const botonVer = useRef<HTMLButtonElement>(null)
  const botonVolver = useRef<HTMLButtonElement>(null)

  // Al desaparecer el botón pulsado, el teclado sigue en el que queda y no vuelve al principio de la página.
  useEffect(() => {
    if (document.activeElement === document.body) (botonVolver.current ?? botonVer.current)?.focus()
  }, [esEjemplo, hayAnteriores])

  return (
    <div className={estilos.control}>
      {(esEjemplo || hayAnteriores) && (
        <Boton ref={botonVolver} tipo="secundario" alPulsar={alVolver}>
          {hayAnteriores ? ejemplo.volver : ejemplo.quitar}
        </Boton>
      )}
      {esEjemplo ? (
        // En el sitio del botón: así, un doble clic no abre el ejemplo y lo quita.
        <strong className={estilos.letrero}>{ejemplo.letrero}</strong>
      ) : (
        <Boton ref={botonVer} tipo="secundario" alPulsar={() => (hayDatos ? aviso.current?.showModal() : alAbrir())}>
          {ejemplo.ver}
        </Boton>
      )}
      <dialog ref={aviso} className={estilos.aviso} aria-labelledby={`${id}-titulo`} aria-describedby={`${id}-texto`}>
        <h2 id={`${id}-titulo`} className={estilos.titulo}>
          {ejemplo.aviso.titulo}
        </h2>
        <p id={`${id}-texto`}>{ejemplo.aviso.texto}</p>
        <div className={estilos.respuestas}>
          <Boton
            alPulsar={() => {
              aviso.current?.close()
              alAbrir()
            }}
          >
            {ejemplo.aviso.abrir}
          </Boton>
          <Boton tipo="secundario" alPulsar={() => aviso.current?.close()}>
            {ejemplo.aviso.cancelar}
          </Boton>
        </div>
      </dialog>
    </div>
  )
}

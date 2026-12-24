import type { Dispatch, SetStateAction } from 'react'

/** Lo escrito en un cálculo y cómo cambiarlo. Lo guarda App, para que siga ahí al volver de otro cálculo. */
export type Memoria<Estado> = [Estado, Dispatch<SetStateAction<Estado>>]

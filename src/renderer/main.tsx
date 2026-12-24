import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { ajustarPixel } from './tema'

const raiz = document.getElementById('raiz')
if (raiz === null) throw new Error('Falta el elemento #raiz en index.html')

ajustarPixel()
createRoot(raiz).render(
  <StrictMode>
    <App />
  </StrictMode>
)

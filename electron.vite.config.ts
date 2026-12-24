import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'

// Solo para `npm run dev`: la recarga al guardar necesita código en línea y un WebSocket.
// La política estricta, la de la app compilada, está en src/main/paginas.ts.
const cspDesarrollo = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' ws://localhost:*",
  "base-uri 'none'",
  "form-action 'none'"
].join('; ')

export default defineConfig({
  main: {},
  preload: {
    build: {
      // Con sandbox, el preload no puede cargar otros módulos ni ser un módulo ES.
      externalizeDeps: false,
      rolldownOptions: {
        output: { format: 'cjs', entryFileNames: 'index.cjs' }
      }
    }
  },
  renderer: {
    plugins: [react()],
    // La CSP de la app compilada no admite `data:`, así que ninguna imagen puede ir dentro del CSS.
    build: { assetsInlineLimit: 0 },
    server: {
      headers: { 'Content-Security-Policy': cspDesarrollo }
    }
  }
})

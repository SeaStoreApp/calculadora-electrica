# Calculadora eléctrica

App de Windows de SeaStore. Lo propio está en `docs/SPEC.md`; lo común a todas las apps, en la especificación de SeaStore que ahí se enlaza (en este PC, `../seastore/docs/SPEC.md`). Si algo las contradice, avisa antes de seguir. Quien lleva el proyecto no es programador: explica paso a paso lo que tenga que hacer.

## Al empezar una sesión

Lee `docs/progreso.md`, `docs/funciones.json` y los últimos commits, y pasa `npm run comprobar` antes de añadir nada.

## Comandos

| Para | Comando |
|---|---|
| Arrancar | `npm run dev` |
| Comprobar todo lo rápido | `npm run comprobar` |
| Una sola prueba | `npx vitest run tests/rutas.test.ts -t "parte del nombre"` |
| Compilar (comprueba antes) | `npm run build` |
| Probar la app real | `npm run e2e` |
| Volver a crear los dibujos | `npm run dibujos` |
| Crear el paquete de Windows | `npm run paquete` |
| Probar la app empaquetada | `npm run paquete:probar` |

## Decisiones que no se ven en el código

- La base está copiada de SeaStore, no compartida, para que un cambio en la Tienda no pueda alterar la Calculadora. Un fallo en lo copiado hay que arreglarlo también allí: avisa.
- Sin `preload` ni IPC: la interfaz no necesita pedir nada al proceso principal.
- La sesión de la ventana no lleva `persist:`, y así no se guarda nada en el disco. No lo añadas.
- TypeScript 6 y no 7: typescript-eslint todavía no admite la 7.
- El hook `Stop` y `npm run build` usan `npm run comprobar`. No los desactives ni los rodees: si fallan, el error está en el código.
- `tests/contrastados/` son casos resueltos a mano. Si uno falla, para y avisa: no cambies ni el caso ni el motor para que cuadre.
- El sello «Cálculos comprobados» solo lo activa quien lleva el proyecto.
- Ni archivos ni commits llevan datos personales, claves o rutas con el nombre de usuario de Windows.

## Errores en los que ya se ha caído

- `await app.whenReady()` en el nivel superior de `src/main/index.ts` deja la app bloqueada, sin ventana y sin error.
- `npm run dev` usa una CSP más abierta que la app compilada. La estricta solo se comprueba con `npm run e2e`.
- En la lista de módulos de `eslint.config.js`, las carpetas concretas van antes que las que las contienen. Al revés, los límites dejan de saltar sin avisar.
- Dentro de la app de Claude, `npm run paquete` falla con `spawn UNKNOWN`: su carpeta `AppData` es privada. Se arregla con `ELECTRON_BUILDER_CACHE` apuntando a `node_modules/.cache/electron-builder`.
- electron-builder no encuentra solo `electron-builder.config.mjs`. Sin `--config` usa sus valores por defecto y no avisa.
- Electron baja de Google el diccionario de su corrector si a Windows le falta el idioma, y `spellcheck: false` no lo evita. Por eso `src/main/index.ts` corta toda la red. No lo quites.
- `net.fetch` usa la sesión general de Electron, que no conoce el protocolo `calculadora://`. En las pruebas, usa la de la ventana.

## Reglas de trabajo

- Toca solo lo necesario para la tarea, con ediciones puntuales.
- No quites ni simplifiques funciones existentes sin preguntar.
- Si ves otro problema fuera de la tarea, anótalo y avisa. No lo arregles por tu cuenta.
- Una rama por tarea y commits pequeños.
- Al terminar, revisa el `git diff` en busca de cambios no buscados.
- En `docs/funciones.json`, `verificada` pasa a `true` solo tras comprobarlo de verdad en la app. No se borran ni se reescriben entradas sin preguntar.

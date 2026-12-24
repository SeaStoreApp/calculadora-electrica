# Progreso de la Calculadora eléctrica

Aquí solo se apunta qué se ha hecho, qué queda y por qué se decidió cada cosa. Los requisitos están en [SPEC.md](SPEC.md).

## Estado

Es la fase 3 de SeaStore. Al acabar cada parte se para hasta que esté probada y aprobada.

| Parte | Contenido | Estado |
|---|---|---|
| 1 | Proyecto, protecciones y [traslado](traslado.md) | Terminada el 2026-12-24 |
| — | Cuenta de Microsoft y reserva del nombre | Terminada el 2026-12-24. **La reserva caduca hacia el 2027-03-24** |
| 2 | Motor de cálculo y los diez casos a mano | Terminada el 2026-12-24, pendiente del visto bueno de quien lleva el proyecto |
| 3 | Pantallas: primero Ohm (3a) y después las demás (3b) | |
| 4 | Ejemplos resueltos | |
| 5 | Paquete (5a) y Microsoft Store en privado (5b) | |

## Decisiones y motivos

| Fecha | Decisión | Motivo |
|---|---|---|
| 2026-12-24 | La base se copia de SeaStore (commit `aa6ec0b`) en vez de compartirse | Un cambio hecho para la Tienda no puede alterar la Calculadora. Se revisa en la fase 7, con Canalizaciones |
| 2026-12-24 | No se guarda nada en el ordenador | Windows borra la carpeta de una app de la Store al desinstalarla. Sin datos, no hay nada que perder. A cambio, el precio del kWh se escribe cada vez |
| 2026-12-24 | Mar quieto, sin copiar las animaciones | Lo eligió quien lleva el proyecto |
| 2026-12-24 | Ohm calcula cualquiera de las tres magnitudes | Lo pidió quien lleva el proyecto |
| 2026-12-24 | `decimal.js` será la única librería del motor (parte 2) | Con los números normales de JavaScript, 0,285 se redondea a 0,28 en vez de a 0,29 |
| 2026-12-24 | En la Store, primero en privado | Es la única forma de instalarla en el PC sin rebajar su seguridad. Una vez pública, ya no se puede volver a privado |

## Parte 1

- **Primer commit:** la copia exacta de SeaStore. El segundo enseña todo lo que se cambió.
- **Fallos provocados:** un tipo mal, un límite saltado y una prueba rota. Los tres hacen que el hook termine con código 2, el que bloquea.
- **Que no guarda nada** se comprueba cerrando y abriendo la app con la misma carpeta de datos. Haciendo que guardara a propósito, la prueba falla.
- **GitHub:** `main` lleva la misma regla que en SeaStore. Un cambio roto a propósito salió en rojo y con el botón de unir desactivado.
- **Sin iniciar sesión, GitHub no enseña ese bloqueo:** describe la propuesta como «unstable», no como «blocked». Hay que mirar el botón en la web.
- **Hook, en una sesión abierta en esta carpeta:** con una prueba rota, Claude no pudo terminar el turno.
- **Permisos, en esa misma sesión:** leer `.env` y las claves se bloquea, también desde la consola. Quien lleva el proyecto vio los avisos de `git push` y de `tests/contrastados/`.
- **Icono de la ventana:** es el de 64×64 ampliado o reducido por Windows. Los tamaños pequeños dibujados aparte, y la prueba de que se usan, van en la parte 5.

## Parte 2

- **Las pruebas se escribieron antes que el motor.** Después se estropeó el motor de 18 formas: detectaron 15, y las otras 3 no cambiaban ningún resultado.
- **Segundo método:** `/comprobar-calculo` resuelve los casos solo con números enteros. Coincide con el motor en 9.000 casos puestos en los saltos del redondeo o a una pizca de ellos.
- **Cada resultado sale de los datos, no de otro resultado.** 1 kW durante 20 min a 0,045 €/kWh son 0,015 € justos, o sea 0,02 €. Cortando antes la energía saldría 0,01 €.
- **La precisión crece con lo que se escriba,** en vez de ser fija. Con una fija, un número bastante largo podría redondearse mal.
- **Los números se escriben sin separar los miles** (`10000 W`): con punto, `1.500` sería ambiguo también al leerlo.
- **Los minutos se escriben como fracción** (`20/60 h`), porque 0,333 h ya estaría redondeado.
- **Casos a mano:** llegaron 12, el 2026-12-24, con el motor ya guardado. En la primera comparación diferían tres: el 2 (230 A), el 5 (0,46 A) y el coste del 9 (0,324 €). Quien lleva el proyecto los repasó: el 2 pasó a 0,23 A, el 5 a 0,4577 A y el 9 se quedó igual. El motor no se ha tocado.
- **Los casos 5 y 9 se comparan con los decimales que llevan a mano,** más de los que enseña la app. Lo eligió quien lleva el proyecto: no cambia ni el caso ni el motor, y es más exigente. En los demás se exige lo mismo que en pantalla.

Para la parte 3:

- El motor no devuelve frases: `<` es «menos de», y cada dato imposible lleva un código. Los textos van en la interfaz.
- Hay que limitar cuántas cifras admite un campo. Con 100, el motor tarda 19 ms; con 1.000, más de un segundo.

## Cuenta de Microsoft

- **Tipo:** individual, porque el proyecto es personal. No se puede pasar a cuenta de empresa: habría que abrir otra.
- **Nombre reservado:** «Calculadora eléctrica», como app MSIX, el 2026-12-24. Microsoft [quita los nombres que no se usan en tres meses](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/reserve-your-apps-name), sin aclarar el día exacto. Si el 2027-03-10 no se ha enviado la app, hay que mirar cómo conservarlo.
- **Nombre de editor:** el paquete de la parte 5 tiene que llevar el mismo que la cuenta, letra por letra. No se apunta aquí: se copia de la web de Microsoft.
- **Todavía no se ha empezado ningún envío.** Va en la parte 5.

## Para otras fases de SeaStore

- **Fase 4:** la ficha de la Calculadora dice que Ohm calcula solo la intensidad. Es un borrador que sustituirá el catálogo.

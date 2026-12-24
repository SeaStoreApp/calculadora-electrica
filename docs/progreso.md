# Progreso de la Calculadora eléctrica

Aquí solo se apunta qué se ha hecho, qué queda y por qué se decidió cada cosa. Los requisitos están en [SPEC.md](SPEC.md).

## Estado

Es la fase 3 de SeaStore. Al acabar cada parte se para hasta que esté probada y aprobada.

| Parte | Contenido | Estado |
|---|---|---|
| 1 | Proyecto, protecciones y [traslado](traslado.md) | Terminada el 2026-12-24, salvo probar el hook y los permisos en una sesión abierta en esta carpeta |
| — | Cuenta de Microsoft y reserva del nombre | Terminada el 2026-12-24. **La reserva caduca hacia el 2027-03-24** |
| 2 | Motor de cálculo y los diez casos a mano | |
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
- **Falta comprobar:** el hook y los permisos en una sesión abierta en esta carpeta.
- **Icono de la ventana:** es el de 64×64 ampliado o reducido por Windows. Los tamaños pequeños dibujados aparte, y la prueba de que se usan, van en la parte 5.

## Cuenta de Microsoft

- **Tipo:** individual, porque el proyecto es personal. No se puede pasar a cuenta de empresa: habría que abrir otra.
- **Nombre reservado:** «Calculadora eléctrica», como app MSIX, el 2026-12-24. Microsoft [quita los nombres que no se usan en tres meses](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/reserve-your-apps-name), sin aclarar el día exacto. Si el 2027-03-10 no se ha enviado la app, hay que mirar cómo conservarlo.
- **Nombre de editor:** el paquete de la parte 5 tiene que llevar el mismo que la cuenta, letra por letra. No se apunta aquí: se copia de la web de Microsoft.
- **Todavía no se ha empezado ningún envío.** Va en la parte 5.

## Para otras fases de SeaStore

- **Fase 4:** la ficha de la Calculadora dice que Ohm calcula solo la intensidad. Es un borrador que sustituirá el catálogo.

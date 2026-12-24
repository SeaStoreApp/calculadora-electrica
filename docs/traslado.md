# Traslado de los requisitos desde SeaStore

**Aprobado el 2026-12-24.** Es un registro de lo que se movió: los requisitos válidos están en los documentos que enlaza.

«Aquí» es [SPEC.md](SPEC.md) y [funciones.json](funciones.json) de este proyecto. «SeaStore» es su `docs/SPEC.md` y su `docs/funciones.json`.

## 1. Requisitos del apartado 8.1

Salen de SeaStore. El 8.1 se queda con el título y un enlace.

| Requisito | Dónde estaba | Dónde queda | ¿Cambia? |
|---|---|---|---|
| Sencilla, con la exactitud como prioridad | SeaStore 8.1 | Aquí, inicio | No |
| Ley de Ohm | SeaStore 8.1, tabla | Aquí, 1 | **Sí.** Antes: «I = V / R». Ahora: también V = I · R y R = V / I, eligiendo cuál se calcula |
| Intensidad monofásica y su caso | SeaStore 8.1, tabla | Aquí, 1 | No |
| Intensidad trifásica y su caso | SeaStore 8.1, tabla | Aquí, 1 | No |
| Consumo y coste y su caso | SeaStore 8.1, tabla | Aquí, 1 | Se escribe también la fórmula del coste, que no estaba: E · precio |
| Unidades visibles y elegidas | SeaStore 8.1 | Aquí, 2 | Se añade la lista de unidades |
| Datos imposibles, con aviso y sin resultado | SeaStore 8.1 | Aquí, 2 | **Sí.** Antes: resistencia o tensión cero, negativos y cos φ fuera de 0 a 1. Ahora: también intensidad cero, y se aclara que potencia, tiempo y precio 0 valen |
| Coma decimal, y preguntar por `1.500` | SeaStore 8.1 | Aquí, 2 | Se añade cómo se lee cada caso |
| «Tensión entre fases», «potencia eléctrica absorbida» y aviso de la placa | SeaStore 8.1 | Aquí, 4 | No |
| Fórmula con los números del usuario | SeaStore 8.1 | Aquí, 3 | Se añaden los pasos |
| Redondear solo al mostrar | SeaStore 8.1 | Aquí, 3 | Se añade la regla de redondeo |
| El precio del kWh lo pone el usuario | SeaStore 8.1 | Aquí, 2 | No |
| Ejemplos: los casos de prueba, como situaciones cotidianas | SeaStore 8.1 | Aquí, 5 | **Sí.** Antes: 4. Ahora: 6, por las tres formas de Ohm |

## 2. Las 15 funciones de la fase 3

Salen de SeaStore, donde queda una sola en su lugar.

| Función | Dónde estaba | Dónde queda | ¿Cambia? |
|---|---|---|---|
| `calculadora-ohm` | SeaStore | Aquí, parte 2 | **Sí.** Antes: «Ley de Ohm», con 230 V y 46 Ω dan 5 A. Ahora: las tres formas, y con 230 V, 46 Ω y 5 A, dos cualesquiera dan la tercera |
| `calculadora-monofasica` | SeaStore | Aquí, parte 2 | No |
| `calculadora-trifasica` | SeaStore | Aquí, parte 2 | No |
| `calculadora-consumo` | SeaStore | Aquí, parte 2 | No |
| `calculadora-casos-a-mano` | SeaStore | Aquí, parte 2 | No |
| `calculadora-motor` | SeaStore | Aquí, parte 2 | No |
| `calculadora-unidades` | SeaStore | Aquí, parte 3 | No |
| `calculadora-imposibles` | SeaStore | Aquí, parte 3 | Se prueba también la intensidad cero |
| `calculadora-decimales` | SeaStore | Aquí, parte 3 | No |
| `calculadora-etiquetas` | SeaStore | Aquí, parte 3 | No |
| `calculadora-formula` | SeaStore | Aquí, parte 3 | No |
| `calculadora-ejemplos` | SeaStore | Aquí, parte 4 | Se prueban seis en vez de cuatro |
| `calculadora-ejemplos-datos` | SeaStore | Aquí, parte 4 | No |
| `calculadora-paquete` | SeaStore | Aquí, parte 5 | No |
| `skill-comprobar-calculo` | SeaStore | Aquí, parte 2 | No |
| `calculadora-app` | No existía | SeaStore, fase 3 | Nueva: «La Calculadora eléctrica cumple su propia especificación y está en la Microsoft Store». Se comprueba con todas las funciones de su repositorio verificadas |

## 3. Reglas nuevas

No estaban en ningún sitio. Quedan solo aquí.

| Regla | Dónde queda | Función que la vigila |
|---|---|---|
| Solo esos cálculos | 1 | Las cuatro de cálculo |
| Al cambiar de forma en Ohm se conserva lo que siga haciendo falta | 1 | `calculadora-ohm` |
| Cambiar de unidad no cambia el número escrito | 2 | `calculadora-unidades` |
| El resultado se quita en cuanto un dato deja de valer | 3 | `calculadora-resultado-vigente` |
| «=» si es exacto y «≈» si está redondeado | 3 | `calculadora-redondeo` |
| Redondeo y sus saltos | 3 | `calculadora-redondeo` |
| No se guarda nada en el ordenador | 6 | `calculadora-sin-guardar` |
| Lo escrito se conserva al pasar de un cálculo a otro | 6 | `calculadora-conservar` |
| Sobria, con el mar quieto y los números como protagonistas | 7 | `calculadora-aspecto` |
| Los diez casos se piden con el motor ya guardado | 8 | `calculadora-casos-a-mano` |
| Subida en privado a la Store | 9 | `calculadora-store-privada` |
| Protocolo propio, sin leer lo que llegue por él | 9 | `calculadora-protocolo` |

## 4. Lo que se queda en SeaStore

Es común a varias apps. Aquí solo se enlaza.

| Requisito | Dónde está y se queda |
|---|---|
| Prioridades, forma de trabajar y entrega de cada fase | SeaStore 0, 1 y 10 |
| Tecnología, límites, protecciones, `CLAUDE.md` y seguimiento | SeaStore 2 y 3 |
| Sello «Cálculos comprobados» | SeaStore 5 |
| Seguridad, paquete y que Windows no bloquee la app | SeaStore 6 |
| Colores, letras, contraste y teclado | SeaStore 7 |
| Color amarillo de la Calculadora | SeaStore 8, tabla de apps |
| Motor separado, con funciones puras | SeaStore 8, introducción |
| Ejemplos resueltos: cómo se comportan y de dónde salen | SeaStore 8, introducción |
| Cómo se comprueba el trabajo | SeaStore 9 |
| Icono y portada, ya aprobados | SeaStore 11 |
| Qué hace la skill `/comprobar-calculo`, que también usará Canalizaciones | SeaStore 12 |

La fila de la fase 3, en el apartado 10 de SeaStore, no cambia: sigue pidiendo «los casos del apartado 8.1», que ahora lleva hasta aquí.

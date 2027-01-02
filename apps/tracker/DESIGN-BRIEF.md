# plastikTracker: encargo para Claude Design

Dos encargos, en este orden. El A (DES-01) crea el sistema de diseño y el B (DES-02) construye con él un mock funcional. Para usarlos, adjunta este documento en Claude Design y pide «haz el encargo A». Cuando el A esté aprobado, pide «haz el encargo B» en el mismo proyecto. Todo lo necesario está aquí.

## 1. El producto

plastikTracker es una app para apuntar y entender los gastos de una sola persona. Sustituye una hoja de cálculo que lleva años en uso. Se usa a diario en el móvil, de pie y con prisa, para apuntar un gasto; y de vez en cuando en el ordenador, con calma, para mirar en qué se va el dinero.

Tres ideas definen el diseño:

1. **Apuntar es instantáneo.** Fecha, importe y una etiqueta bastan. Objetivo: menos de 10 segundos desde el móvil.
2. **Etiquetas, no categorías.** Cada gasto lleva una o más etiquetas libres, que se eligen o se crean al momento. No hay jerarquía ni una etiqueta principal. No diseñes nada que obligue a clasificar en un solo sitio.
3. **Un filtro, muchas miradas.** La persona filtra y ve el mismo resultado como lista, calendario, tabla o gráfico. Cambiar de forma nunca cambia el filtro.

## 2. Límites fijos

- **Componentes de Angular Material 3.** La app se programará con Angular Material 22 y Tailwind 4. Usa sus componentes y su anatomía (campos, chips, menús, hojas inferiores, diálogos, navegación). Un componente propio necesita una razón.
- **Claro y oscuro**, los dos completos desde el principio.
- **WCAG 2.2 AA.** Contraste 4,5:1 en texto y 3:1 en controles y gráficos; foco siempre visible y no tapado; zonas táctiles de 44 px como mínimo; todo se puede hacer con teclado y sin arrastrar. El color nunca es la única señal.
- **Primero móvil.** Diseña a 390 px, comprueba a 320 px sin desplazamiento horizontal de la página y adapta a 1280 px aprovechando el ancho.
- **Textos en catalán**, en segunda persona de «tu», cortos y sin términos técnicos. Prevé textos un 30 % más largos por si se añade otro idioma.
- **Formato:** euros como `1.234,56 €`, fechas como `25 des. 2026`, semana que empieza en lunes. Cifras tabulares y alineadas a la derecha en listas y tablas.
- **Movimiento** breve y con utilidad; se anula con `prefers-reduced-motion`.
- **Solo datos inventados.** Usa los del apartado 5.

## 3. Encargo A: sistema de diseño

### Personalidad

Tranquila, precisa y personal: una libreta bien ordenada, no un banco ni un panel de empresa. Los números son los protagonistas. No juzga: gastar no es un error, así que el rojo se reserva para fallos y acciones destructivas, y nunca marca un gasto normal.

La paleta es propia. No uses la de las apps eco-store o eco-admin del mismo repositorio. **Propón dos direcciones visuales** sobre una misma pantalla (la lista de gastos con su total), recomienda una y desarrolla solo la elegida.

### Tokens

- **Color:** los roles de Material 3 con sus nombres (`primary`, `on-primary`, `primary-container`, `surface`, `surface-container`, `outline` y los demás), con valor claro y oscuro. Se convertirán en variables `--mat-sys-*` con `light-dark()`.
- **Estados:** cinco variantes, `neutral`, `info`, `success`, `warning` y `error`. Cada una con fondo, texto, borde y un color de texto para usar sin fondo.
- **Etiquetas:** una serie de 12 colores que la persona asigna a sus etiquetas, legibles como chip y distinguibles en un gráfico, en los dos temas. Más un neutro para las que no tengan color.
- **Escala de intensidad:** 5 pasos de un solo color para el calendario y la tabla, con el texto legible encima en cada paso.
- **Tipografía:** una familia disponible en Google Fonts, con cifras tabulares, y su escala. Incluye un estilo grande para importes.
- **Espaciado, radios, elevación, iconos** (Material Symbols) y duraciones.

### Componentes

Cada uno con sus estados: normal, encima, foco, pulsado, desactivado, error y, si procede, cargando y vacío.

| Componente | Qué debe resolver |
| --- | --- |
| Chip de etiqueta | Con color, icono opcional, eliminable y seleccionable. Nombres largos |
| Campo de etiquetas | Las más usadas a la vista, autocompletar, «Crea “…”» y aviso de etiqueta casi igual |
| Campo de importe | Teclado numérico, coma decimal y signo para devoluciones |
| Fila de gasto | Concepto o, si falta, sus etiquetas; importe, comercio opcional y varias etiquetas sin romper la fila. Gasto previsto y devolución |
| Cabecera de día | Fecha y total del día |
| Barra de filtros | Resumen de lo activo, accesos rápidos y abrir el panel completo |
| Panel de filtros | Etiquetas con «totes», «alguna» o «cap»; fechas e importes |
| Resumen del total | Total, número de gastos y contexto del periodo |
| Cambio de vista | Llista, Calendari, Taula, Gràfic |
| Desglose por etiqueta | Barra, importe y porcentaje, con la nota de que las sumas pueden pasar del 100 % |
| Calendario de gasto | Un mes con intensidad por día y el importe accesible |
| Tabla de meses por etiquetas | Primera columna fija y desplazamiento dentro de la tabla en móvil |
| Gráficos | Línea con tendencia, barras y área. Se harán con Chart.js: evita formas que no pueda dibujar. Cada gráfico con su tabla equivalente |
| Tarjeta de vista guardada | Nombre, resumen del filtro y total |
| Navegación | Barra inferior en móvil y lateral en escritorio, con «Afegeix» siempre a mano |
| Avisos | Mensaje breve con «Desfés», confirmación, vacío, error y sin conexión |
| Esqueletos de carga | Con la forma de lo que va a aparecer |

### Entrega del encargo A

1. Las dos direcciones, con la recomendación.
2. El sistema con todos los tokens y componentes, en claro y oscuro.
3. Una tabla con el valor de cada token en los dos temas y el contraste de cada pareja de texto y fondo.
4. Una lista corta de las decisiones dudosas.

## 4. Encargo B: mock funcional

Un prototipo navegable, hecho solo con el sistema del encargo A. **Funcional** quiere decir que responde de verdad: los datos viven en memoria, y al añadir, editar o filtrar se recalculan la lista, los totales, el calendario, la tabla y los gráficos. No necesita servidor ni guardar nada al recargar.

### Pantallas, por prioridad

1. **Afegeix una despesa.** Hoja inferior en móvil, diálogo en escritorio. Importe con el foco puesto, fecha de hoy, etiquetas; el resto de campos plegado en «Més detalls»: concepto, comercio, IVA, método de pago y nota. Ninguno es obligatorio. En el IVA, elegir un tipo (21 %, 10 %, 4 % u otro) muestra la base y la cuota calculadas, y se pueden añadir varias líneas. Acciones «Desa» y «Desa i afegeix-ne una altra».
2. **Despeses.** La pantalla principal: filtro, total y las cuatro formas de ver. Empieza en este mes y como lista.
3. **Panel de filtros.**
4. **Detalle de un gasto.** Editar, duplicar y eliminar.
5. **Tendències.** Evolución mensual del total o de una etiqueta o vista, con suma anual, media mensual y línea de tendencia.
6. **Vistes desades.** Lista, crear desde el filtro actual, renombrar y eliminar.
7. **Etiquetes.** Buscar, renombrar, color, icono y archivar.
8. **Saldos.** Cuentas, saldo al inicio de cada mes, total, diferencia y gráfico. _Desde el 27 de diciembre de 2026 es de la fase 2 (DES-05): está hecha, pero el mock no la enseña._
9. **Importa i exporta.** Asistente: archivo, columnas, etiquetas para cada valor de origen, vista previa con errores por fila y resultado con «Desfés la importació». Puede simular la lectura de un archivo de ejemplo.
10. **Paperera y ajustes**, con el tema claro, oscuro o del sistema.
11. **Inicio de sesión.** Correo, contraseña y recuperación. Sin registro.

### Flujos que deben funcionar

1. Añadir un gasto de 12,40 € con una etiqueta existente, solo con fecha, importe y etiqueta.
2. Añadir otro con dos etiquetas, una de ellas nueva. Aparece al filtrar por cualquiera y suma una sola vez en el total.
3. Escribir «restaurant» cuando existe «restaurants»: la app ofrece la existente.
4. Filtrar por «menjar» sin «restaurants» en los últimos 12 meses y pasar por las cuatro formas de ver con el mismo total.
5. Guardar ese filtro como vista y volver a abrirlo.
6. Pulsar un día del calendario o un punto del gráfico y llegar a sus gastos.
7. Eliminar un gasto y deshacerlo.
8. Recorrer el importador de principio a fin, con dos filas erróneas y un duplicado.

### Estados que hay que enseñar

Primer uso sin gastos, filtro sin resultados, carga, error al guardar sin perder lo escrito, sin conexión, un gasto con seis etiquetas, un importe de cinco cifras y porcentajes que suman más del 100 %.

### Entrega del encargo B

1. El mock navegable, con un selector de tema y comprobado a 320, 390 y 1280 px.
2. Todas las pantallas y estados anteriores.
3. Una lista de lo que has decidido por tu cuenta y de lo que no encaja con los requisitos.

**Fuera de este encargo:** ingresos y saldos, que son de la fase 2 (DES-05); gastos recurrentes, que tienen su propia ronda (GAS-05); y escaneo de tickets, presupuestos y comparativas, que son de la fase 3 (DES-04). Deja sitio para ellos en la navegación, pero no los dibujes.

## 5. Datos inventados

Genera unos 400 gastos entre enero de 2025 y diciembre de 2026 a partir de esta muestra, con variación entre meses y sin que ningún mes quede vacío. La fecha de «hoy» es el 15 de diciembre de 2026.

**Etiquetas:** menjar, supermercat, restaurants, llar, neteja, transport, bici, cultura, llibres, concerts, salut, roba, regals, lloguer, llum, aigua, telèfon, subscripcions, feina, viatges.

**Vista guardada de partida:** «Indispensables», con alguna de lloguer, llum, aigua, telèfon, supermercat o salut.

| Fecha      | Importe | Etiquetas                   | Concepto            | Comercio         |
| ---------- | ------- | --------------------------- | ------------------- | ---------------- |
| 2026-12-15 | 12,40   | menjar, restaurants         | Menú del dia        | Cal Exemple      |
| 2026-12-14 | 48,75   | supermercat, menjar, neteja | Compra setmanal     | Súper Mostra     |
| 2026-12-13 | 22,00   | cultura, concerts           | Entrada             | Sala Fictícia    |
| 2026-12-12 | 3,10    | menjar                      |                     |                  |
| 2026-12-10 | 39,90   | roba, regals                | Bufanda             | Botiga Inventada |
| 2026-12-09 | -39,90  | roba                        | Devolució           | Botiga Inventada |
| 2026-12-05 | 54,20   | llum, llar                  | Factura de novembre | Energia Demo     |
| 2026-12-01 | 700,00  | lloguer, llar               | Lloguer de desembre |                  |
| 2026-11-28 | 17,50   | llibres, cultura            | Novel·la            | Llibreria Prova  |
| 2026-11-20 | 65,00   | bici, transport             | Revisió             | Taller Mostra    |

**Cuentas, para la fase 2:** «Compte corrent», «Estalvi» y «Efectiu», con saldos inventados de 24 meses.

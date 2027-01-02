# plastikTracker: análisis y requisitos

Aprobado por Carlos el 25 de diciembre de 2026. El 28 aprobó también separar los gastos de los ingresos en dos fases. Aquí está qué debe hacer la app y por qué; las tareas están en [TASKS.md](TASKS.md).

plastikTracker sustituirá una hoja de cálculo por una PWA en Angular dentro de plastikspace. Cada gasto será un registro con fecha, importe y una o más etiquetas libres. Los mismos datos se podrán ver de muchas maneras según los filtros, y los totales se calcularán solos. La hoja sirve de referencia, no de modelo ni de fuente de datos. Cómo es por dentro está en PRIVATE-SPREADSHEET.md, que no se sube al repositorio.

## Decisiones

Todas están aprobadas: las tres últimas, desde el 28 de diciembre de 2026, y el resto, desde el 25. Las dos primeras son las que más condicionan el desarrollo.

| Decisión | Elección | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| Backend | PocketBase, en una instancia propia | El repo ya tiene servicios, stores y login para PocketBase; guarda datos, usuarios y tickets en un solo sitio | Firebase (en el repo solo queda como referencia); solo navegador (sin sincronización ni copia segura); la instancia de eco (mezcla finanzas personales con datos de cooperativas) |
| Escaneo de tickets | Un modelo de visión, Claude, llamado desde el servidor, con revisión antes de guardar | Entiende el ticket y devuelve campos, no solo texto | OCR en el navegador con Tesseract.js: gratis y privado, pero obliga a interpretar el texto de cada comercio |
| Histórico | Importar los gastos antiguos con el importador de la app, asignando a cada columna etiquetas que ya existan; desde el primer año de la hoja y una sola vez | Permite comparar con años anteriores; al sumar desde las celdas no se heredan los errores de las fórmulas | Empezar de cero |
| Clasificación | Etiquetas libres, una o más por gasto, sin categorías fijas | Un gasto se puede mirar desde varios ángulos, y añadir una etiqueta no cambia la estructura | Una categoría única por gasto, como las columnas de la hoja |
| Gráficos | Chart.js con ng2-charts, envuelto en una librería compartida | ng2-charts 11 está publicado para Angular 22; unos 72 kB comprimidos con líneas, áreas, barras, anillo y mapa de calor, y toma los colores del tema de la app | ECharts: también admite Angular 22 y trae calendario propio, pero pesa casi el triple (unos 210 kB); ApexCharts: unos 300 kB y licencia propia |
| Usuarios | Solo tú, con el campo `owner` en cada registro desde el primer día | Permite compartir más adelante sin migrar datos | Multiusuario desde el inicio |
| Idiomas | Un solo idioma, catalán, con los textos en ngx-translate | La hoja está en catalán y el repo ya usa ngx-translate; añadir otro idioma será sumar un archivo de textos y activarlo | Catalán y castellano desde el inicio |
| Nombre técnico | `tracker` para la app, el scope y las carpetas | Es corto y no repite el prefijo de los alias, `@plastik/`. El nombre visible sigue siendo plastikTracker | El nombre completo en kebab-case, con el que se hizo BAS-01 |
| Orden de las fases | Primero los gastos, en dos entregas: un MVP de 10 tareas, tras las 9 de la fase 0, para empezar a usar la app, y después el resto. Los ingresos y los saldos forman la fase 2 | La hoja no tiene ingresos, así que no hacen falta para dejar de apuntar los gastos en ella. Cuanto antes se use la app, antes se ve qué le falta | Todo lo de gastos en una sola entrega, de 17 tareas; los tickets antes que los ingresos |
| Saldos | Se escriben a mano el día 1 de cada mes y se comparan en total con los gastos y los ingresos | Así el saldo se conecta con lo demás: sirve para estimar los ingresos y para avisar si falta apuntar algo, sin decir con qué cuenta se paga cada gasto | Un saldo por cuenta que cambia con cada gasto: obliga a elegir cuenta siempre y a apuntar los traspasos |
| Ingresos | Un registro propio, `incomes`, con las mismas etiquetas que los gastos | La fase 1 no cambia, no hay que migrar nada y un ingreso nunca se cuela en un total de gastos | Gastos e ingresos en un mismo registro, con un tipo: habría que separarlos en cada total. Un gasto negativo: ya significa devolución |

## Requisitos funcionales

La columna «Fase» indica cuándo entra cada requisito: «MVP» es la primera entrega de la fase 1 y «1», la segunda. Las fases están al final del documento. «Hoja» indica que la hoja ya cubre esa necesidad; la app la resuelve a su manera.

### Gastos

| ID | Requisito | Origen | Fase |
| --- | --- | --- | --- |
| RF-01 | Crear un gasto con lo mínimo: fecha, importe y una o más etiquetas. Concepto, comercio, IVA, método de pago y nota son opcionales: una compra se puede guardar sin comercio ni ticket | Hoja, ampliado | MVP |
| RF-02 | Alta rápida: fecha de hoy por defecto, teclado numérico en móvil y «guardar y añadir otro» | Nuevo | MVP |
| RF-03 | Editar y duplicar un gasto | Hoja, ampliado | MVP |
| RF-04 | Eliminar con opción de deshacer; el gasto queda 30 días en una papelera | Nuevo | MVP |
| RF-05 | Editar o eliminar varios gastos a la vez, por ejemplo para añadir o quitar una etiqueta | Nuevo | 3 |
| RF-06 | Gastos recurrentes, con el mismo importe cada mes, como una cuota: la app propone el apunte y tú lo confirmas, o lo cambias antes. Ninguno se apunta solo | Nuevo | 1 |
| RF-07 | Gastos con fecha futura, marcados como previstos y separados de lo ya gastado: no suman hasta su día | Hoja | MVP |
| RF-08 | Un gasto con varias etiquetas, por ejemplo una compra con comida y ropa, aparece al filtrar por cualquiera de ellas y cuenta una sola vez en el total | Nuevo | MVP |
| RF-09 | Desglosar el IVA de un gasto, si se conoce: al elegir el tipo, la app calcula la base y la cuota. Es opcional y admite varios tipos en una misma compra | Nuevo | MVP |
| RF-16 | Más opciones para los recurrentes: pausarlos; acabarlos en una fecha o tras un número de veces, como una compra a plazos; otras frecuencias, como un seguro anual; e importes que cambian, como un suministro | Nuevo | 3 |
| RF-17 | Detallar los artículos de un gasto sin partirlo en varios: el producto y, si se saben, la cantidad y el importe. Es opcional y no cambia el total | Nuevo | 1 |

#### IVA de un gasto

Decidido por Carlos el 25 de diciembre de 2026.

- El importe es siempre el total pagado, con el IVA incluido. El IVA nunca impide guardar.
- Al elegir un tipo, la app calcula la base y la cuota. La base se redondea al céntimo y la cuota es el resto, así que las dos suman siempre el total.
- La app ofrece los tipos habituales, 21 %, 10 % y 4 %, y permite escribir otro.
- Una compra con varios tipos guarda una línea por cada uno. Si no cubren todo el importe, el resto queda sin desglosar. Nunca pueden sumar más que el total.
- «Sin desglosar» no es lo mismo que «0 %», y la app los distingue.
- No hay informes trimestrales ni cálculo de impuestos a pagar.

#### Gastos recurrentes

Carlos decidió el 2 de enero de 2027 adelantar a la fase 1 la versión sencilla (RF-06). El resto (RF-16) sigue en la fase 3.

- Un recurrente guarda lo mismo que un gasto, con un día del mes en lugar de la fecha. Se crea al apuntar o editar un gasto, que cuenta como el de su mes.
- Desde el día 1, la app propone los de ese mes. Cada uno se confirma, se cambia antes de confirmarlo o se salta. También se pueden confirmar todos a la vez.
- Una propuesta no es un gasto: no suma, y no sale en los filtros ni en el CSV. Confirmada, es un gasto normal. Si su día no ha llegado, queda como previsto (RF-07).
- Si el mes no tiene ese día, cae en el último: uno del 31 se apunta el 28 de febrero, y en marzo vuelve al 31.
- Si quedan meses sin confirmar, la app los propone también, cada uno con su fecha.
- Un cambio hecho al confirmar vale solo para ese mes, salvo que se pida también para los siguientes. Un cambio en el recurrente vale desde la propuesta siguiente, y los gastos ya confirmados no cambian. Para dejar de recibir propuestas se elimina, y sus gastos se quedan.
- Cada recurrente deja como mucho un gasto por mes, aunque se confirme a la vez en dos dispositivos. Lo impide la base de datos, no la pantalla.

Se descartaron otras dos opciones. Apuntar el gasto sin preguntar contaría dinero que quizá no se ha pagado, o que ha cambiado de importe. Proponerlo el mismo día obligaría a confirmar varias veces al mes, y lo que falta por pagar no saldría como previsto.

#### Artículos de una compra

Pedido por Carlos el 2 de enero de 2027, para saber qué hay dentro de una compra sin apuntar un gasto por cada cosa.

- Es opcional, como el IVA. Un artículo lleva el producto y, si se saben, la cantidad y el importe: «arròs, 2 kg, 3,10 €».
- Detallar una compra no cambia su total. Se puede detallar solo una parte, y el resto queda «sin detallar».
- Si los artículos suman más que el total, la app avisa, pero deja guardar: puede haber un descuento. En esto no son como las líneas de IVA.
- Los productos no son etiquetas: habría cientos, y los resúmenes no se entenderían. Tienen su propia lista, con las mismas ayudas al escribir: autocompletar y avisar si ya hay uno casi igual. El que ya no está en ninguna compra deja de proponerse.
- Las cantidades van en kilos, litros o unidades, y cada medida se suma aparte.
- Al buscar un producto (RF-26) solo suma lo que se apuntó, y la app dice en cuántas compras falta la cantidad o el importe. Lo previsto y lo que está en la papelera no cuentan, y una devolución resta.
- Al duplicar un gasto se copian sus artículos, y al borrarlo del todo se borran. El CSV los lleva en una columna más. Los recurrentes no llevan artículos.

### Etiquetas y vistas

| ID | Requisito | Origen | Fase |
| --- | --- | --- | --- |
| RF-10 | Elegir etiquetas existentes o crearlas sobre la marcha al anotar un gasto; después se pueden renombrar, archivar y darles color e icono | Nuevo | MVP |
| RF-11 | Fusionar dos etiquetas sin perder el histórico | Nuevo | 3 |
| RF-12 | Vistas guardadas: una combinación con nombre de filtros, agrupación y forma de mostrarla. «Indispensables» sería una, con la misma definición para todos los años | Hoja, corregido | 1 |
| RF-13 | Autocompletar al escribir una etiqueta, con las más usadas primero, y avisar si ya hay una casi igual | Nuevo | MVP |
| RF-14 | Sugerir etiquetas según el comercio y tus gastos anteriores, también al importar un extracto | Nuevo | 3 |
| RF-15 | Grupos de etiquetas: poner una etiqueta dentro de otra, como «neteja» dentro de «llar». Al filtrar o sumar por «llar» entran también los gastos de las etiquetas de dentro, cada uno una sola vez, aunque se apuntaran antes de crear el grupo | Nuevo | 1 |

#### Grupos de etiquetas

Pedido por Carlos el 2 de enero de 2027. Los gastos importados llevan etiquetas más generales que los nuevos, y un grupo permite comparar unos con otros.

- Un grupo es una etiqueta normal con otras dentro. Se puede seguir eligiendo: sirve para los gastos importados, que no dan más detalle, y para una compra que lo mezcla todo.
- El grupo no se escribe en el gasto: se calcula al filtrar y al sumar. Si cambia, cambian también los resultados de los años anteriores, sin tocar ningún gasto.
- Elegir un grupo en el filtro equivale a elegir su etiqueta o cualquiera de las de dentro, también en «con todas» y en «sin ninguna».
- Un gasto cuenta una sola vez en el grupo, aunque lleve dos de sus etiquetas. Por eso el total de un grupo puede ser menor que la suma de sus etiquetas.
- Hay un solo nivel. Una etiqueta puede estar en varios grupos, pero un grupo no puede estar dentro de otro.
- Conviene que un grupo reúna lo que se compra, no dónde. Con «menjar» dentro de «supermercat», lo comprado en cualquier otra tienda contaría como supermercado.
- El CSV lleva las etiquetas elegidas, sin sus grupos.
- Un grupo con etiquetas dentro se puede archivar, pero no eliminar.

Se descartaron otras dos opciones. Añadir «llar» al gasto al elegir «neteja» es más simple, pero la copia se queda vieja cuando cambia un grupo y obliga a corregir los gastos antiguos. Una vista guardada «Llar» (RF-12) filtra lo mismo, pero no sale como una línea más en el resumen ni en la tabla de meses.

### Búsqueda y filtros

| ID | Requisito | Origen | Fase |
| --- | --- | --- | --- |
| RF-20 | Filtrar por etiquetas (con todas, con alguna o sin ninguna de las elegidas), rango de fechas y rango de importes, combinables | Nuevo | MVP |
| RF-21 | Buscar por concepto, comercio y nota sin distinguir acentos ni mayúsculas | Nuevo | 1 |
| RF-22 | Ver el número de gastos y la suma de lo filtrado | Nuevo | MVP |
| RF-23 | Accesos rápidos: este mes, mes anterior, este año, últimos 12 meses | Nuevo | MVP |
| RF-24 | Los filtros van en la URL: se pueden guardar como favorito y sobreviven a una recarga | Nuevo | MVP |
| RF-25 | Filtrar por comercio, método de pago y «con ticket» o «sin ticket» | Nuevo | 3 |
| RF-26 | Buscar por producto: qué compras lo llevan, cuánta cantidad suman y cuánto han costado en el periodo elegido | Nuevo | 1 |

### Informes

| ID | Requisito | Origen | Fase |
| --- | --- | --- | --- |
| RF-30 | Resumen de lo filtrado: total, e importe y porcentaje por etiqueta. Si un gasto lleva varias, suma en cada una; por eso los porcentajes pueden pasar del 100 % y la app lo indica | Hoja, ampliado | MVP |
| RF-31 | Cambiar la forma de ver los mismos datos: lista, calendario por días con escala de color, tabla de meses por etiquetas o gráfico | Hoja, ampliado | 1 |
| RF-32 | Tendencia mensual del total y de cualquier etiqueta o vista, con suma anual, media mensual y línea de tendencia | Hoja, ampliado | 1 |
| RF-33 | La media del año en curso usa los meses transcurridos, no 12 | Hoja, corregido | 1 |
| RF-34 | Comparar un mes o un año con el anterior y con la media. Un mes a medias se compara con los mismos días del anterior, no con el mes entero | Nuevo | 3 |
| RF-35 | Presupuesto por etiqueta o vista, con aviso al 80 % y al 100 % | Nuevo | 3 |
| RF-36 | Avisos de importes fuera de lo habitual, como un recibo de luz muy por encima de su media | Nuevo | 3 |
| RF-37 | Pasar de cualquier cifra o punto de un gráfico a la lista de gastos que la forman | Nuevo | MVP |
| RF-38 | Informe por producto: cantidad, importe y precio medio de cada uno, y su evolución por meses. Desde ahí se cambia el nombre de un producto o se juntan dos | Nuevo | 3 |

### Ingresos y saldos

| ID | Requisito | Origen | Fase |
| --- | --- | --- | --- |
| RF-40 | Cuentas y saldo de cada una el día 1 de cada mes, con el efectivo como una más, escritos a mano. Con total, diferencia mensual y gráfico. El día 1, la app recuerda que faltan | Hoja, ampliado | 2 |
| RF-41 | Previsión de saldo a partir de los recurrentes y la media de gasto, con opción de escribirla a mano | Hoja, ampliado | 3 |
| RF-42 | Ingreso estimado del mes: diferencia de saldo más gastos del periodo | Nuevo | 2 |
| RF-43 | Registrar un ingreso con lo mínimo, como un gasto: fecha de cobro, importe y una o más etiquetas. Concepto, pagador y nota son opcionales. Con fecha futura queda como previsto | Nuevo | 2 |
| RF-44 | Cuadre del mes: comparar el saldo real con el calculado y decir si falta un gasto o un ingreso. La app ofrece apuntar la diferencia o dejarla así | Nuevo | 2 |
| RF-45 | Ingresos, gastos y ahorro por mes y por año, en cifras y en gráfico. Si un mes no tiene ingresos apuntados se usa el estimado, y la app lo dice | Nuevo | 2 |
| RF-46 | Botón para ocultar los importes, por si alguien mira la pantalla | Nuevo | 2 |

#### Cómo se conectan gastos, ingresos y saldos

Un saldo suelto no dice nada de los gastos. Lo que los une es esta fórmula:

`saldo calculado = saldo anterior + ingresos − gastos`

| Ejemplo con cifras inventadas      |      Importe |
| ---------------------------------- | -----------: |
| Saldo real el 1 de noviembre       |   5.000,00 € |
| Ingresos de noviembre              | + 2.000,00 € |
| Gastos de noviembre                | − 1.450,00 € |
| Saldo calculado el 1 de diciembre  |   5.550,00 € |
| Saldo real el 1 de diciembre       |   5.510,00 € |
| Diferencia: falta apuntar un gasto |    − 40,00 € |

- **El saldo se escribe a mano**: el día 1 de cada mes, una cifra por cuenta y otra para el efectivo. Es el dinero que hay al empezar ese día, así que lo que se paga o se cobra el día 1 ya cuenta en el mes que empieza.
- **Sin ingresos apuntados, la app los estima**: diferencia de saldo más gastos. En el ejemplo saldrían 1.960,00 €, 40,00 € menos que los reales, porque falta ese gasto. Con saldos y gastos antiguos importados, la app podrá estimar los ingresos de esos meses.
- **Con los ingresos apuntados, la app comprueba el mes.** Si el saldo real es más bajo que el calculado, falta un gasto; si es más alto, falta un ingreso.
- **Se compara el total, no cada cuenta.** No hay que decir con qué cuenta se paga cada gasto. Pasar dinero de una cuenta a otra o sacar efectivo no cambia el total, así que tampoco se apunta.
- **La diferencia avisa, pero no bloquea** ni apunta nada por su cuenta.
- **Un ingreso es el dinero que llega de verdad**, y cuenta el día que llega. Lo que aún no se ha cobrado no es un ingreso.
- **El periodo va de un saldo al siguiente.** Si un mes no se apunta, los dos meses se comparan juntos. El mes en curso no se puede estimar hasta que llega el saldo siguiente.
- **Al añadir una cuenta** se pide también su saldo anterior, que es 0 si es nueva. Así, su dinero no parece un ingreso.

Hay dos casos que salen como diferencia aunque no falte nada: una tarjeta que se cobra al mes siguiente, y el dinero que pasa a una cuenta que no está en la lista.

### Tickets

| ID | Requisito | Origen | Fase |
| --- | --- | --- | --- |
| RF-50 | Hacer una foto o elegir una imagen o un PDF | Nuevo | 3 |
| RF-51 | Extraer comercio, fecha, total, impuestos, método de pago y líneas, y proponer etiquetas | Nuevo | 3 |
| RF-52 | Revisar siempre antes de guardar, con la imagen al lado y los campos dudosos señalados | Nuevo | 3 |
| RF-53 | Avisar si las líneas no suman el total o si ya existe un gasto igual (misma fecha, importe y comercio) | Nuevo | 3 |
| RF-54 | Guardar la imagen unida al gasto, poder verla y poder borrarla | Nuevo | 3 |
| RF-55 | Si la lectura falla o no quieres esperarla, seguir a mano con la imagen adjunta | Nuevo | 3 |
| RF-56 | Subir varios tickets a la vez a una bandeja de pendientes | Nuevo | 3 |
| RF-57 | Pasar las líneas del ticket a los artículos del gasto (RF-17), con los productos que ya usas | Nuevo | 3 |

### Importar y exportar CSV

| ID | Requisito | Origen | Fase |
| --- | --- | --- | --- |
| RF-60 | Exportar a CSV lo filtrado o todo, con formato documentado: una columna `id` por gasto y las etiquetas separadas por `\|`. Un texto que empiece por `=`, `+`, `-` o `@` sale de forma que la hoja de cálculo no lo tome por una fórmula | Hoja, ampliado | MVP |
| RF-61 | Importar CSV con asignación de columnas, asignación de etiquetas de la app a cada valor de origen, vista previa y errores por fila. Se indica si los gastos vienen en positivo o en negativo, como en los extractos de banco | Nuevo | 1 |
| RF-62 | Aceptar coma o punto y coma, coma o punto decimal, y fechas `dd/mm/aaaa` o ISO | Nuevo | 1 |
| RF-63 | Detectar duplicados y poder deshacer una importación completa | Nuevo | 1 |
| RF-64 | Reimportar un CSV exportado sin crear duplicados ni perder datos. Una fila con el mismo `id` y otros datos se propone como cambio, no como gasto nuevo | Nuevo | 1 |
| RF-65 | Plantillas guardadas para el extracto de cada banco | Nuevo | 3 |
| RF-66 | Exportar e importar también los ingresos. En un extracto de banco, lo que entra se puede guardar como ingreso en lugar de quedar fuera | Nuevo | 2 |
| RF-67 | Al importar un extracto, reconocer un gasto ya apuntado aunque el banco lo cobre después: mismo importe y hasta 4 días de diferencia | Nuevo | 3 |

## Modelo de datos

El centro es el gasto, un registro propio con sus etiquetas; todo lo demás son formas de filtrarlo y agruparlo. Todas las colecciones llevan `owner` y solo su propietario puede leerlas o cambiarlas.

| Colección | Campos principales | Notas |
| --- | --- | --- |
| `expenses` | `date`, `amountCents`, `tags`, `vatLines`, `name`, `merchant`, `paymentMethod`, `note`, `receipt`, `importBatch`, `recurring`, `recurringMonth`, `deletedAt` | Obligatorios: `date`, `amountCents` y al menos una etiqueta en `tags`. `name` es el concepto y `merchant`, un texto libre; `vatLines` es una lista opcional con `rate`, `baseCents` y `vatCents`, vacía si no hay desglose. `receipt` llega en la fase 3. `recurring` y `recurringMonth` llegan con GAS-05 y dicen de qué recurrente sale y de qué mes es: un índice único impide que haya dos, y al duplicar un gasto no se copian |
| `expense_items` | `expense`, `product`, `quantityMilli`, `unit`, `amountCents`, `position` | Desde GAS-09. Un registro por artículo, y no una lista como `vatLines`, porque se busca y se suma por producto. Solo `expense` y `product` son obligatorios. Se borran con su gasto |
| `products` | `name` | Desde GAS-09. Los productos de los artículos, con un nombre único, como las etiquetas. La fase 3 añade los nombres con que salen en los tickets |
| `incomes` | `date`, `amountCents`, `tags`, `name`, `payer`, `note`, `importBatch`, `deletedAt` | Fase 2. Aparte de `expenses`, con las mismas etiquetas y los mismos campos obligatorios. `date` es el día del cobro |
| `saved_views` | `name`, `filters`, `groupBy`, `display`, `order` | Guarda la consulta, no los datos. «Indispensables» es una vista más |
| `tags` | `name`, `color`, `icon`, `archived`, `members` | Lista plana, salvo los grupos (RF-15): `members` dice qué etiquetas incluye un grupo, con un solo nivel. Una etiqueta en uso se archiva o se fusiona, no se borra |
| `merchants` | `name`, `aliases`, `defaultTags` | Fase 3. Base de la sugerencia de etiquetas; se empareja por el nombre del comercio |
| `receipts` | `file`, `status`, `extracted`, `model` | Fase 3. Archivo protegido; `extracted` guarda la lectura original |
| `accounts` | `name`, `active` | Fase 2. El efectivo es una cuenta más |
| `balance_snapshots` | `account`, `date`, `amountCents`, `forecast` | Fase 2. Un saldo por cuenta y mes, escrito a mano; `forecast` llega en la fase 3 |
| `recurring_expenses` | `day`, `nextMonth`, `skippedMonths`, `amountCents`, `tags`, `vatLines`, `name`, `merchant`, `paymentMethod`, `note` | Desde GAS-05. `day` es el día del mes y `nextMonth`, el primer mes sin confirmar ni saltar. `skippedMonths` es la lista de los saltados después de ese, casi siempre vacía. Lo demás es lo mismo que en un gasto. La fase 3 añade la frecuencia, el final y la pausa |
| `budgets` | `tag` o `view`, `amountCents`, `from`, `to` | Fase 3 |
| `import_batches` | `fileName`, `rows` | Permite deshacer una importación; su fecha es `created`, que lleva toda colección |
| `monthly_totals` y `monthly_tag_totals` | `month`, `totalCents`, `count`; la segunda añade `tag` | Vistas SQL de solo lectura, sin contar lo previsto. El total del mes sale de la primera, que cuenta cada gasto una vez; sumar etiquetas lo contaría de más. Por lo mismo, los grupos (RF-15) necesitan su propia vista |

### Reglas de los datos

- **Importes en céntimos enteros.** Se evitan los errores de redondeo de los decimales. Un importe negativo es una devolución, nunca un ingreso.
- **Fechas sin hora**, guardadas como texto `AAAA-MM-DD`. PocketBase guarda sus campos de fecha en UTC y un gasto de medianoche podría cambiar de día.
- **Lo previsto no se marca.** Es previsto lo que tiene una fecha posterior a hoy, y deja de serlo cuando llega su día. No hay ningún campo que cambiar.
- **Moneda única, el euro**, en la primera versión.
- **Totales nunca guardados.** Siempre se calculan desde los gastos: los mensuales con las vistas SQL, y los de un filtro cualquiera sobre los gastos filtrados.
- **«Hoy», en las vistas, es la fecha UTC.** Entre medianoche y la 1:00 (las 2:00 en verano), un gasto de hoy aún no suma en el total del mes.
- **Listas cerradas guardadas como claves**, no como textos en catalán: `paymentMethod` es `card`, `cash`, `bizum`, `transfer` o `direct_debit`, `display` es `list`, `calendar`, `table` o `chart`, y `unit`, en los artículos, es `kg`, `l` o `piece`. `color`, en las etiquetas, es la clave de un color del diseño (`cel`, `menta`…).
- **El `rate` del IVA va en centésimas de punto:** 2100 es el 21 %.
- **Las cantidades van en milésimas** (`quantityMilli`): 1500 con `unit` en `kg` es 1,5 kg. Como los céntimos, se suman sin errores de redondeo.
- **`groupBy` y `filters` no tienen todavía valores cerrados.** Los decide TAG-02.
- **El nombre de una etiqueta es único para su propietario**, sin distinguir mayúsculas. La base de datos solo lo sabe hacer con letras sin acento: «Llum» y «llum» chocan, pero «Òptica» y «òptica» no. Ese caso lo tiene que comprobar el formulario (TAG-01).
- **No se puede borrar una etiqueta ni una importación que tenga algún gasto**, tampoco si el gasto está en la papelera. Una etiqueta que lleve algún recurrente o un producto con artículos, tampoco. Para deshacer una importación (CSV-02) hay que borrar antes sus gastos del todo, sin pasar por la papelera.

### Carga inicial desde la hoja

1. Se hace una sola vez, en la segunda entrega de la fase 1, y llega hasta el mes anterior al primero apuntado en la app. Después, la app es la única fuente de los gastos. Un script local lee el archivo de la hoja y genera el CSV normalizado de la app. Ni el archivo ni el CSV entran en el repositorio.
2. El mes sale del nombre de la pestaña y el día, de la fila. Así no depende de las fechas escritas en las celdas.
3. De un gasto antiguo solo se conoce su columna. En el importador eliges, para cada columna y sus nombres antiguos, una o más etiquetas de las que ya hay en la app. Lo que la hoja mezclaba en una columna se importa sin intentar separarlo.
4. Cada celda pasa a ser un gasto, y los comentarios pasan a la nota.
5. La migración se da por buena si cada total por mes y columna de origen coincide con la suma de sus celdas. Los totales de mes solo deben diferir de la hoja en los meses con errores ya anotados, que están en PRIVATE-SPREADSHEET.md.
6. Los saldos antiguos se cargan aparte en la fase 2, también una sola vez. Hasta entonces quedan fuera de la app.

## Requisitos técnicos e integración en el monorepo

La app sigue el patrón de eco-admin: SPA sin SSR, sin zone.js, con el cliente de PocketBase y las traducciones configurados en `app.config.ts`. Usa las versiones de `package.json` (hoy Angular 22.3, Nx 24.2 y NgRx Signals 22).

```mermaid
flowchart LR
  subgraph N[Navegador: PWA en Angular]
    F[Pantallas: feature] --> S[Stores: data-access]
    F --> L[Librerías core y shared]
    S --> L
  end
  subgraph P[PocketBase propio]
    A[API con reglas: solo el propietario] --> D[(Gastos, tickets y vistas de totales)]
    H[Hook de escaneo: guarda la clave y limita las lecturas]
  end
  L -- HTTPS --> A
  L -- HTTPS --> H
  H -- HTTPS --> C[Claude: lee la foto]
```

El navegador nunca habla con Claude: lo hace el servidor.

### Librerías nuevas

Todas llevan `scope:tracker` y su `type:*`, salvo las de `libs/shared`, que son `scope:shared` porque servirían igual a otra app. Las de `libs/tracker` se crean con `yarn new-lib --app tracker`: `entities`, `util` y `ui`, sin dominio, y las demás, con el suyo (`--domain expenses`).

| Ruta | Tipo | Contenido |
| --- | --- | --- |
| `apps/tracker` | app | Rutas, configuración, tema, traducciones, estructura con la navegación, «Més», «Ajustos» y pantalla de error de carga |
| `libs/tracker/entities` | entity | Tipos de gastos, etiquetas y vistas; los de ingresos, saldos y tickets llegan con su fase |
| `libs/tracker/util` | util | Reglas de los gastos como funciones puras: gasto previsto, reparto del IVA entre varios tipos, medias, resumen por año y CSV |
| `libs/tracker/auth/{data-access,feature}` | data-access, feature | Sesión, guards y pantallas de acceso y recuperación |
| `libs/tracker/expenses/{data-access,feature}` | data-access, feature | Store, lista, filtros y formulario |
| `libs/tracker/recurring/{data-access,feature}` | data-access, feature | Recurrentes: propuestas del mes y su pantalla (GAS-05) |
| `libs/tracker/tags/{data-access,feature}` | data-access, feature | Etiquetas y vistas guardadas |
| `libs/tracker/form-fields/ui` | ui | Campos de importe, etiquetas e IVA para los formularios de gastos e ingresos |
| `libs/tracker/ui` | ui | Piezas que comparten varias pantallas: etiqueta, bloque de error o de lista vacía y aviso de datos sin actualizar |
| `libs/tracker/reports/{data-access,feature}` | data-access, feature | Resumen, calendario, tabla y tendencias de lo filtrado |
| `libs/tracker/incomes/{data-access,feature}` | data-access, feature | Ingresos (fase 2) |
| `libs/tracker/balances/{data-access,feature}` | data-access, feature | Cuentas, saldos y cuadre del mes (fase 2) |
| `libs/tracker/import-export/feature` | feature | Asistente de importación y exportación |
| `libs/tracker/receipts/{data-access,feature}` | data-access, feature | Captura, lectura y revisión (fase 3) |
| `libs/shared/util/calendar-day` | util | Fechas `AAAA-MM-DD`: validez, sumas, meses y diferencias |
| `libs/shared/util/cents` | util | Importes en céntimos: leerlos, mostrarlos, redondearlos y separar el IVA |
| `libs/shared/util/trend-line` | util | Recta de tendencia de una serie |
| `libs/shared/form/ui/datepicker` | ui | Campo de fecha de Formly con su calendario; lo usa también eco-admin |
| `libs/shared/chart/ui` | ui | Envoltorio de Chart.js con tabla alternativa |

### PocketBase

- **Dónde va:** en `apps/tracker-pocketbase/`, con la forma de `apps/eco-pocketbase/`: el esquema y los hooks en `pocketbase/`, y las herramientas en `scripts/`. No lleva `project.json`.
- **Qué se ejecuta:** PocketOne, la variante de PocketBase que usa PocketHost. Su versión está fijada en `apps/tracker-pocketbase/scripts/pocketone-release.json`.
- **Scripts propios, de momento:** el instalador, la exportación del esquema y la prueba de aislamiento se parecen a los de eco, y TECH-40 (`TASKS.md` de la raíz) los une. Lo que cambia de una app a otra sigue siendo de cada una: la versión de PocketOne, el puerto, las rutas, las reglas que se comprueban y los datos de prueba.
- **Puerto:** el 8091, porque el 8090 es el de eco. Está fijo en el código, así que ningún comando `tracker:pb:*` puede escribir en otra instancia. Las dos pueden estar en marcha a la vez si arrancas primero la de eco: `yarn eco-store:local` y `yarn eco-store:pocketbase:stop` paran cualquier PocketBase, también este.
- **Una instancia por copia de trabajo:** cada worktree crea la suya, con sus datos inventados, y solo puede haber una en marcha.
- **Aislamiento:** lo garantizan las reglas de la API, sin hooks. `yarn tracker:pb:isolation` lo comprueba con dos usuarios en una instancia desechable, y falla si aparece una colección que no conoce.
- **Usuarios:** los da de alta el administrador. Desde la app nadie puede registrarse ni borrar su cuenta, porque se borrarían con ella todos sus gastos. La ficha no tiene foto: el campo `avatar` que PocketBase trae de serie se quita, porque nada lo usa y sus archivos los abre cualquiera que tenga la dirección.
- **Colecciones de la fase 1:** `expenses`, `tags`, `saved_views`, `import_batches` y las dos vistas de totales, además de la de usuarios. `recurring_expenses` llega con GAS-05, `products` y `expense_items`, con GAS-09, y las otras, con su fase.

### Qué se reutiliza

| Necesidad | Librería del repo | Qué falta |
| --- | --- | --- |
| CRUD y estado | `@plastik/core/api-pocketbase` y `@plastik/signal-state/pocketbase` (`withPocketBaseCrud`) | El tipo de filtro admite texto, booleanos y nulos: los rangos de fecha e importe se traducen en el servicio de gastos. El store de gastos no usa `withPocketBaseCrud`, que trae una página: PocketBase no suma sobre un filtro, y el total necesita todos los gastos |
| Lista | `@plastik/shared/table/ui` y `@plastik/pagination/ui` | Selección múltiple de filas, que hoy no tiene |
| Filtros | Formly con Material, y el campo de fecha de `@plastik/shared/form/datepicker` | Los campos de etiquetas y de importe para filtrar, que están en `libs/tracker/form-fields/ui`. No usa `@plastik/shared/filter-bar/ui`, que solo admite una opción por filtro y no tiene rangos |
| Formularios | Formly con Material, y el campo de fecha de `@plastik/shared/form/datepicker` | Los campos de importe, etiquetas e IVA, que están en `libs/tracker/form-fields/ui` |
| Acceso | `@plastik/auth/feature` (pantalla), `@plastik/auth/config/util` (formularios) y `@plastik/auth/pocketbase/data-access` (sesión, guards y recuperación). Todo se usa desde `libs/tracker/auth` | El store de perfil compartido carga direcciones y perfil fiscal de eco, así que la sesión tiene un store propio |
| Imagen del ticket | `@plastik/shared/img-cropper` y `@plastik/shared/form/img-loader` | Compresión previa y PDF |
| Formatos | `@plastik/shared/formatters` (moneda, fecha, porcentaje) | Nada |
| Avisos, confirmación, tema, PWA | `@plastik/shared/notification/*`, `@plastik/shared/confirm`, `@plastik/shared/mat-theme-toggle` y `@plastik/shared/pwa` | Nada |

Dependencias nuevas: `chart.js` 4.6 con `ng2-charts` 11, `chartjs-chart-matrix` 3.1 para el mapa de calor y `papaparse` 5.7 para el CSV. Las cuatro tienen licencia MIT.

### Escaneo de tickets

1. El navegador reduce la imagen y la vuelve a codificar, lo que elimina también la ubicación de la foto.
2. La envía a una ruta propia de PocketBase, que exige sesión iniciada.
3. Un hook del servidor llama a la API de Claude pidiendo una respuesta con esquema JSON fijo. La clave vive solo en el servidor, como secreto de la instancia.
4. La app valida la respuesta y abre el formulario relleno. No se guarda ningún gasto sin tu confirmación.

En un [estudio con 1.000 tickets escaneados](https://arxiv.org/html/2509.04469v1), el mejor modelo acertó un 87 % leyendo la imagen y un 47 % leyendo texto extraído antes. Son otros modelos y no se probó Tesseract.js, así que orienta pero no decide. También confirma que la revisión humana es necesaria.

Coste estimado por ticket, con unos 4.000 tokens de entrada y 1.000 de salida: 0,04 $ con Claude Opus 5.6 y menos de 0,01 $ con Claude Haiku 5.5. Con 50 tickets al mes son unos 2 $ o unos céntimos. Se empieza con Opus y se comparan ambos con 30 tickets tuyos antes de fijar el modelo.

Los hooks de PocketBase usan un [motor JavaScript limitado](https://pocketbase.io/docs/js-overview/), sin Node ni `fetch`. La llamada se hace con [`$http.send`](https://pocketbase.io/docs/js-sending-http-requests), que espera hasta 120 segundos por defecto.

### Cambios en el repositorio

| Archivo | Cambio |
| --- | --- |
| `eslint.config.mjs` | Regla `scope:tracker`, que solo puede usar su scope, core y shared. Sin ella falla `yarn nx-tags:check` |
| `tsconfig.base.json` | Un alias por librería. Cada cambio marca todos los proyectos como afectados: una librería nueva por PR |
| `.cz-config.cjs` | Scope `tracker` para los commits |
| `package.json` | Scripts `tracker:serve`, `:build`, `:test` y `:pb:*` |
| `tools/generators/new-lib` | Antes `eco-lib`. Desde BAS-01 crea también las librerías de tracker: `yarn new-lib --app tracker` |
| `tools/risk-lanes.json` | Nada: el nivel 3 ya cubre el esquema, los hooks y los scripts de cualquier `apps/*-pocketbase/` |
| `.github/workflows` | Comprobación del esquema, despliegue y accesibilidad. Los de eco están atados a sus rutas |
| `tools/scripts/task-homes.json` | La lista de ClickUp (`1200240000017083`), `apps/tracker/TASKS.md` y los prefijos de sus tareas en `idFamilies`. REQUIREMENTS.md no va en `specs`, porque cada requisito necesitaría su propio ticket |
| `.prettierrc`, `.markdownlint-cli2.yaml` y `.husky/pre-commit` | Los documentos de la app, donde ya están los de eco-admin |
| `tools/scripts/test-sync-tasks.sh` | `apps/tracker/TASKS.md` en la lista de la prueba 15, que está escrita a mano |

Las tres últimas filas son de BAS-08 y van en un commit aparte del de los documentos, porque el pre-commit no los admite juntos. Se ensayaron el 28 de diciembre de 2026 con una copia del repositorio: `yarn tasks:check` y `yarn tasks:test` pasan.

Los tokens de color de `libs/eco/styles` son exclusivos de eco. La app necesita los suyos, con los roles de Material y las variables `--status-*` que ya usan los avisos y formularios compartidos.

## Requisitos no funcionales

Los valores numéricos son objetivos propuestos, no mediciones.

| ID | Área | Requisito | Cómo se comprueba |
| --- | --- | --- | --- |
| RNF-01 | Privacidad | Cada registro y cada ticket solo es accesible para su propietario | Prueba con dos usuarios contra una instancia desechable, como la de aislamiento de eco |
| RNF-02 | Seguridad | Registro público cerrado; tickets como archivos protegidos; clave de la API solo en el servidor | Reglas de PocketBase revisadas en CI |
| RNF-03 | Privacidad | Ningún dato real en el repositorio, que es público, ni en las pruebas o los registros | Datos de prueba inventados; CSV y hojas en `.gitignore` |
| RNF-04 | Copias | Copia diaria automática y otra fuera del proveedor cada mes, con una restauración probada | Restauración antes de apuntar el primer gasto real |
| RNF-05 | Exactitud | Los totales cuadran al céntimo con la suma de los gastos | Pruebas unitarias y la comprobación de la migración |
| RNF-06 | Rapidez de uso | Añadir un gasto en menos de 10 segundos desde el móvil | Prueba cronometrada |
| RNF-07 | Rendimiento | Lista e informes en menos de 1 segundo con 10.000 gastos | Prueba con datos generados |
| RNF-08 | Rendimiento | Paquete inicial con el mismo límite que eco-admin: aviso a 700 kB, error a 1 MB; gráficos en carga diferida | `budgets` del build |
| RNF-09 | Accesibilidad | WCAG 2.2 AA, como el resto del repo; cada gráfico con su tabla equivalente | Playwright con axe a 320 y 1280 px, en claro y oscuro |
| RNF-10 | Móvil | Diseño pensado primero para móvil e instalable como PWA | Revisión en iOS y Android |
| RNF-11 | Sin conexión | Consultar lo último cargado en la fase 1; crear gastos sin red y sincronizarlos en la fase 3 | Prueba en modo avión |
| RNF-12 | Idiomas | Un solo idioma; todos los textos en el archivo de `ngx-translate`, ninguno fijo en las plantillas | `yarn i18n:validate` |
| RNF-13 | Calidad | Reglas de lint, tipos y pruebas del repo, sin avisos nuevos | `yarn lint:ci`, `yarn lint:delta` y Vitest |
| RNF-14 | Coste | Límite de gasto mensual en la API y límite de lecturas al día | Configuración de la cuenta y del hook |

### Privacidad del escaneo

La imagen sale hacia Anthropic, y un ticket puede mostrar los últimos dígitos de una tarjeta. Claude Opus 5.6 exige que la cuenta conserve los datos 30 días. Si no te convence, el escaneo se puede desactivar y el resto de la app funciona igual.

## Fases

1. **Fase 0, base.** App vacía en el repo con sus reglas, instancia de PocketBase, esquema, acceso, tema y CI. Termina cuando puedes iniciar sesión en la app en local.
2. **Fase 1, gastos.** Es la prioritaria y se entrega en dos partes, para empezar a usar la app cuanto antes:
   - **MVP.** Apuntar, editar y eliminar gastos con sus etiquetas y su IVA, filtrarlos, ver el total y el reparto por etiqueta, y exportarlos. Termina con la app publicada en PocketHost y una copia de seguridad restaurada. Desde ese momento, los gastos nuevos se apuntan en la app.
   - **Dejar la hoja de gastos.** Recurrentes sencillos, grupos de etiquetas, artículos de una compra, búsqueda, vistas guardadas, calendario, tabla de meses, tendencias, importador e histórico desde el primer año de la hoja. Termina cuando los totales cuadran y llevas un mes apuntando los gastos solo en la app; ese mes cuenta desde el MVP.
3. **Fase 2, ingresos y saldos.** En este orden: saldos del día 1, ingreso estimado, registro de ingresos, cuadre del mes y ahorro. Termina cuando cierras un mes entero sin abrir la hoja.
4. **Fase 3, mejoras.** Tickets, más opciones para los recurrentes, informe por producto, presupuestos, comparativas, sugerencia de etiquetas, gastos sin conexión, avisos, previsión de saldo y plantillas de banco. El orden se decide con la app en uso; la propuesta es empezar por los tickets.

Conviene estrenar el MVP un día 1. Así, cada mes está entero en la hoja o en la app, y el histórico se carga después sin repetir nada. Los saldos quedan fuera de la app hasta la fase 2.

Fuera del alcance por ahora: conexión directa con bancos, varias monedas, uso compartido y contabilidad oficial.

## Ideas tomadas de otras apps

El 27 de diciembre de 2026 se revisaron las cuatro apps de finanzas de [HeyPuter/everything](https://github.com/HeyPuter/everything/blob/main/README.es.md#finanzas): Expenses, Accounting, Invoicing y Cap Table. Se leyeron sus documentos y las partes del código que interesaban, y se miraron las capturas que publican, sin ejecutarlas. Son JavaScript sin framework sobre el almacenamiento de Puter, así que sirven de referencia y no hay pantallas que traer a Angular. La licencia es MIT: una función suelta se puede adaptar si se conserva el aviso.

| Idea | App | Dónde queda |
| --- | --- | --- |
| Comparar el saldo real con el calculado y enseñar cómo se calcula | Accounting | RF-44, con el total del mes y no movimiento a movimiento |
| Barras de ingresos, de gastos y de lo que queda, y columnas de 12 meses | Accounting | RF-45 |
| Botón para ocultar los importes | Accounting | RF-46 |
| Un ingreso cuenta el día que se cobra, no el de la factura | Invoicing | RF-43 |
| Lista de lo pendiente, cada cosa con el botón que la resuelve | Accounting y Cap Table | Los recurrentes del mes (RF-06); más adelante, el aviso de los saldos del día 1 (RF-40) y los tickets |
| Los estados salen de las fechas y no se guardan | Accounting e Invoicing | Lo previsto (RF-07) |
| Un texto exportado nunca se toma por una fórmula | Expenses | RF-60 |
| Reconocer en el extracto un gasto ya apuntado, aunque el banco lo cobre días después | Expenses | RF-67 |
| Proponer la clasificación que diste a un movimiento parecido | Accounting | RF-14, también al importar |
| Recurrentes con final y pausa, sin duplicados si se abre la app en dos dispositivos | Accounting e Invoicing | RF-06, y RF-16 para el final y la pausa |
| Seguir a mano sin esperar a que se lea el ticket | Expenses | RF-55 |
| Un fallo que evitar: comparar el mes a medias con el anterior entero | Expenses | RF-34, con los mismos días |

**Descartado:** la categoría única y el comercio obligatorio de Expenses, porque aquí se clasifica con etiquetas; la partida doble, el plan de cuentas y el cierre de ejercicio de Accounting, que son contabilidad oficial; y Cap Table, que reparte las acciones de una empresa.

## Riesgos

| Riesgo | Respuesta |
| --- | --- |
| PocketBase aún no llega a la versión 1.0. Su autor [archivó el repositorio de GitHub](https://news.sulat.com/2026/11/29/pocketbase-github-move/) en octubre de 2026 y publica las versiones nuevas en su propio servidor | Fijar la versión, exportar a CSV y hacer copias. PocketOne, la variante que usan PocketHost y eco, sigue en GitHub, pero todas sus versiones son todavía alfa: se cambia de versión en un PR propio, con las pruebas de las dos instancias |
| Mientras se trabaja en local, los datos solo están en un ordenador | Usar datos inventados hasta publicar la app. Publicarla en [PocketHost](https://pockethost.io/pricing), en una instancia propia |
| Una lectura errónea del ticket pasa inadvertida | Revisión obligatoria, comprobación de la suma y aviso de duplicados |
| Las librerías compartidas están hechas a la medida de eco | Ampliarlas en PR pequeños, con las pruebas de eco en verde |
| El alcance crece antes de sustituir la hoja | El MVP se queda en sus 10 tareas. No empezar la fase 2 hasta cerrar la 1 |
| Entre el MVP y la carga del histórico, los gastos nuevos están en la app y los antiguos en la hoja | Estrenar el MVP un día 1 y hacer la carga en la segunda entrega. Mientras tanto, para comparar con otros años sigue la hoja |

## Preguntas resueltas

Para la fase 1 no queda ninguna pregunta abierta. Queda una para la fase 2: si un ingreso se puede desglosar como un gasto (RF-09).

| Pregunta | Respuesta |
| --- | --- |
| ¿Te parece bien enviar las fotos de tickets a un servicio externo? | Sí, a Claude, con el escaneo desactivable |
| ¿Hacen falta informes de IVA? | No. El IVA de cualquier gasto se puede desglosar (RF-09) |
| ¿Qué etiquetas reciben los gastos importados de cada columna? | Las que elijas en el importador entre las que haya en la app. Una columna que mezclaba dos cosas queda junta solo en los datos antiguos; los gastos nuevos llevarán etiquetas más precisas |
| ¿«Indispensables» usa el mismo criterio en todos los años? | Sí, el actual; será una vista que podrás cambiar |
| ¿Hay una instancia libre en PocketHost? | Sí. De momento se trabaja en local |
| ¿Los ingresos entran en la primera versión? | No. Primero los gastos; los ingresos y los saldos forman la fase 2 |
| ¿La usará alguien más? | De momento solo tú; el modelo permite añadir a alguien más adelante |

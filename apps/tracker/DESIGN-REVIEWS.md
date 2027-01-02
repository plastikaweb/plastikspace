# plastikTracker: revisiones de diseño

Registro de cada ronda de Claude Design, con la más reciente arriba. El encargo está en [DESIGN-BRIEF.md](DESIGN-BRIEF.md) y las tareas en [TASKS.md](TASKS.md).

## 2027-01-02 · DES-02 · el mock, al día con la app

- **Diseño revisado:** el [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2), versión 1798903273-8998, y el [sistema de diseño](https://claude.ai/artifact/65jojf2WLxAsT1YS6wtgmV), versión 1798903288-13d9. Los dos enlaces son privados
- **Veredicto:** el mock es el punto de partida de cualquier tarea. Tiene todo lo aprobado, con los grupos y los recurrentes, y también lo que se decidió al programar: las rondas de BAS-04, BAS-06, GAS-03, GAS-04 y FIL-01

**Lo que sigue distinto** está en el README del mock, en «En la app es distinto». Casi todo viene de Angular Material o de una pieza compartida. Tres diferencias no estaban en ninguna ronda, y valen como están en la app: «Despeses» con título, la columna de filtros en una tarjeta redondeada y las pantallas vacías sin tarjeta.

**Las pantallas que faltan por programar** siguen ya las mismas reglas que las hechas:

| Dónde | Cómo queda en el mock |
| --- | --- |
| Importador | Sin botones en la cabecera, como las demás pantallas de «Més». «Cancel·la» está al pie desde el paso 3; antes basta con «Enrere» |
| Falla al guardar | El motivo, encima de los botones, también en vistas, grupos, recurrentes e importación. Lo que se hace sin una hoja, como eliminar, lo dice en un mensaje de 6 segundos |
| Tocar fuera de una hoja | No la cierra si has cambiado algo. La de filtros sí se cierra |
| Deshacer | Control+Z también, siempre que haya «Desfés» |
| Falla al leer | Si aún no había nada, un aviso ocupa su sitio. Si ya había datos, se quedan, con un aviso encima. Los dos llevan «Torna-ho a provar» |
| Estados nuevos del prototipo | «No se puede leer», «Datos sin actualizar», «No se abre la pantalla», «Contraseña nueva» y «Enlace caducado» |

**Pantallas que se programan por partes:**

- **Resumen por etiqueta (INF-01).** En móvil y tableta está en «Gràfic», así que hasta INF-02 solo hay dos formas de ver: «Llista» y «Gràfic». En el ordenador va al lado de la lista, y hasta entonces no hace falta elegir.
- **Barras de «Gràfic», por día y por mes.** Son de INF-02, con «Calendari» y «Taula».
- **Exportar (CSV-01).** Hasta CSV-02, «Importa i exporta» se llama «Exporta» y solo lleva esa parte.

**Tareas:** las que ya tienen diseño dicen en TASKS.md dónde verlo. Seis de la fase 3 no esperaban a ninguno, y ahora dependen de DES-04: GAS-06, GAS-07, TAG-03, INF-06, SAL-03 y CSV-04.

**Aún sin diseño:** el icono (DES-06), que hace falta para publicar el MVP; los artículos de una compra y la búsqueda por producto (GAS-09 y FIL-04); la fase 2 (DES-05) y la fase 3 (DES-04).

**Sistema de diseño:** gana la ficha RecurringExpenses, y la de avisos, Notices, enseña también los fallos al guardar y al leer.

**Comprobado:** en Chrome, a 320, 390, 834 y 1280 px. Los recorridos, con clics y teclado, y cada paso de «Qué probar», en el móvil y en el ordenador. axe (WCAG 2.2 AA) en 168 pantallas, en claro y en oscuro: solo el aviso ya conocido de la tabla de 12 meses. Al comparar con la versión anterior, píxel a píxel, solo cambia lo que se cambió a propósito.

**Sin comprobar:** lector de pantalla y móvil real.

## 2027-01-02 · GAS-05 · gastos recurrentes

- **Diseño de partida:** el [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2), versión 1798889962-891c, que no tiene recurrentes
- **Diseño nuevo:** una [copia del mock con recurrentes](https://claude.ai/artifact/EGbRYr4t9F9TdqbXhwtHKc), versión 1798898964-2211, con datos inventados. El enlace es privado
- **Veredicto:** aprobado. De lo que ya estaba aprobado solo cambian la hoja de un gasto, que gana un interruptor, y el menú, que gana «Recurrents»

| Dónde | Qué cambia |
| --- | --- |
| Apuntar o editar un gasto | Debajo de las etiquetas, el interruptor «Es repeteix cada mes», apagado. Al activarlo, una línea dice cuándo será el próximo o, si el gasto es antiguo, qué meses quedarán por confirmar |
| Lista | Encima, un bloque que se pliega: «4 per confirmar», con una suma que no entra en el total. El círculo de cada línea la confirma tal cual, y el resto de la línea abre su hoja. Al pie, «Confirma-les totes» |
| Hoja de uno por confirmar | Los campos de un gasto, con «Confirma» y «Aquest mes no». Si cambias algo, sale «També per als mesos següents», apagado |
| Detalle de un gasto | «Es repeteix: cada mes, el dia 12», con un botón que abre el recurrente |
| Pantalla «Recurrents», dentro de «Més» en el móvil | Cuánto suman al mes y una lista por día, con la próxima fecha de cada uno o cuántos tiene por confirmar. Al pulsar uno, se cambia o se elimina |

**Decisiones para la app:**

- El bloque solo sale en la lista, y sin filtros. Si el periodo incluye hoy, lleva también los atrasados, marcados; en otro mes, solo los suyos. La navegación no lleva ningún aviso.
- Enseña hasta cinco, y el resto con «Mostra-les totes». «Confirma-les totes» los confirma todos, no solo los que se ven.
- Al confirmar, la línea se pliega y el gasto sale en su día con el destello de recién guardado, sin mover la página. El aviso dice en qué mes está, si no es el que miras, o desde cuándo sumará, si su día no ha llegado. El foco pasa al siguiente por confirmar.
- «Desfés» después de confirmar borra el gasto del todo. En la papelera seguiría ocupando su mes, y no se podría volver a confirmar.
- Un cambio hecho al confirmar vale solo para ese mes, y el aviso lo dice. Con «També per als mesos següents», cambia también el recurrente; su día solo cambia si la fecha nueva es del mismo mes.
- En un gasto que se repite, apagar el interruptor elimina el recurrente, y lo ya apuntado se queda. Cualquier otro cambio de esa hoja vale solo para ese gasto.
- Eliminar un recurrente no pregunta nada, porque «Desfés» lo devuelve. Un gasto duplicado no se repite.
- Si ya se había confirmado en otro dispositivo, la app lo da por hecho: «Ja l’havies confirmat en un altre dispositiu».
- La lista espera a tener los gastos y los recurrentes, con el mismo esqueleto. Si no, el bloque la empujaría al llegar.

**Requisitos:** en el modelo de datos, `recurring_expenses` gana `skippedMonths`, los meses saltados después de `nextMonth`. Sin él, al saltar diciembre con noviembre aún por confirmar, diciembre volvería a salir. «També per als mesos següents» es nuevo, y queda en las reglas de RF-06; las demás no cambian. Probado en un PocketBase aparte, con datos inventados.

**Sistema de diseño:** las piezas nuevas son la línea por confirmar, con su círculo, y el interruptor con una explicación debajo, que se lee al cambiar. Desde el mismo 2 de enero están en el [sistema de diseño](https://claude.ai/artifact/65jojf2WLxAsT1YS6wtgmV), en la ficha RecurringExpenses, y el mock ya tiene los recurrentes, en el estado «Gastos recurrentes».

**Comprobado:** en Chrome, a 320, 390, 834 y 1280 px, en claro y en oscuro. Con clics, con el teclado y con el dedo: crear uno desde un gasto nuevo y desde uno antiguo; confirmar uno y todos; cambiarlo antes; saltarlo; deshacer cada cosa; uno atrasado, uno que aún no ha llegado, uno del día 31 y nueve a la vez; sin conexión y con un fallo al guardar. axe (WCAG 2.2 AA), sin avisos en las 23 pantallas nuevas. También con nombres e importes largos, con contraste alto y con el movimiento normal y el reducido. Con los recurrentes apagados, las 105 pantallas del mock salen idénticas, píxel a píxel.

**Sin comprobar:** lector de pantalla y móvil real.

## 2027-01-02 · FIL-01 · los filtros en la app

- **Diseño de partida:** el [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2) aprobado en DES-03, versión 1798393696-e4d6
- **Veredicto:** el formulario de etiquetas, fechas e importes sigue el diseño: en móvil y tableta, en una hoja que se aplica con su botón; en el ordenador, en una columna que cambia la lista al momento. También los filtros activos encima del total. Quedan cerradas las notas que esperaban a FIL-01: las fechas a mano, la media y RF-24

| Dónde | Diseño | App | Por qué |
| --- | --- | --- | --- |
| Accesos rápidos de las fechas | También años anteriores | Este mes, el anterior, los últimos 12 meses, este año y todo | Son los de RF-23. Un año anterior se ve con las flechas |
| Todo el historial | «Tot» | «Tot l'historial» | Se entiende sin ver el resto |
| Importe sin límite | «Sense límit» | «Cap límit» | El símbolo del euro cortaba el texto largo |
| Columna de filtros | 360 px | 320 px entre 1024 y 1279 px de ancho, y 360 desde 1280 | Con 360 la lista quedaba demasiado estrecha |
| «Treu-los tots», con la columna abierta | Encima de la lista y en la columna | Solo en la columna | Dos botones iguales a la vez en pantalla |
| Media, en la tarjeta baja del móvil | Texto más corto | El mismo texto, en dos líneas si no cabe | El mismo en todos los anchos |
| Guardar un gasto que los filtros no dejan ver | Sin definir | El aviso lo dice | Si no, parece que no se ha guardado |

**La dirección (RF-24):**

| Qué | Cómo |
| --- | --- |
| Periodo | `month=2026-12`, `year=2026`, `period=last-12-months`, `period=all`, o `from` y `to`. Sin nada, este mes |
| Etiquetas | `tags` y `withoutTags`, con sus identificadores separados por comas; `tagsMode=all` pide todas |
| Importes | `min` y `max`, en céntimos |

Lleva identificadores y no nombres: cambiar el nombre de una etiqueta no rompe un favorito. Cambiar un filtro no añade un paso al historial, así que «atrás» sale de la pantalla.

**Otras decisiones:** el número del botón «Mostra N despeses» incluye los gastos previstos, que también salen en la lista. Las dos fechas de un rango, o los dos importes, pueden ser iguales. Al abrir los filtros, el foco va a su título.

**Comprobado:** en Chrome, con la app compilada para producción, un PocketBase simulado y datos inventados, a 390, 1024 y 1440 px. «menjar» sin «llum» en 12 meses: el número de gastos y la suma cuadran con la lista, y siguen igual al recargar. La flecha del periodo conserva las etiquetas. Al editar un gasto para que deje de cumplir el filtro, sale de la lista, baja el total y el aviso lo dice. Al abrir y cerrar la columna, la lista se estrecha y se ensancha a la vez, y la tarjeta del total cambia de alto poco a poco. Para quien pide menos movimiento, todo cambia de golpe. La lista con filtros, la lista sin resultados, la hoja y la columna, sin fallos de axe (WCAG 2.2 AA) ni desplazamiento horizontal, en claro y en oscuro. Las consultas, también con un PocketBase de verdad.

**Sin comprobar:** lector de pantalla y móvil real.

## 2027-01-02 · TAG-04 · grupos de etiquetas

- **Diseño de partida:** el [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2) aprobado en DES-03, versión 1798393696-e4d6, que no tiene grupos
- **Diseño nuevo:** una [copia del mock con grupos](https://claude.ai/artifact/KgKwgYdxNhiFtB4mFBBH8e), versión 1798888293-fbe6, con datos inventados. El enlace es privado
- **Veredicto:** aprobado. Mientras no haya ningún grupo, de lo aprobado en DES-03 solo cambia la hoja de la etiqueta

| Dónde | Qué cambia |
| --- | --- |
| Hoja de una etiqueta | Sección «Grup», debajo del nombre. Un grupo dice qué incluye y lleva «Canvia què inclou»; una etiqueta de dentro dice dónde está y lleva «Canvia on va»; una suelta lleva «Posa-la dins d’una altra» e «Inclou-hi altres etiquetes» |
| Elegir las etiquetas | Otra hoja, con buscador y una lista en la que se marcan varias. Desde un grupo se elige qué incluye; desde una etiqueta, dentro de cuáles va. En las dos se puede crear la que falte |
| Lista de etiquetas | Sigue plana y en orden alfabético. Debajo del nombre pone «Inclou aigua · lloguer» o «Dins de llar». El número de un grupo es el de todos los gastos que cuentan en él |
| Resumen por etiqueta | Un grupo es una línea con su total. «En 4 etiquetes» la despliega y enseña en cuáles se reparte. La última, «només llar», es lo que lleva el grupo y ninguna de las de dentro |
| Tablas | Una flecha al lado del nombre enseña las filas de dentro. «Mostra-les totes» cuenta solo las de fuera |
| Filtros y tendencias | Un grupo se elige como cualquier etiqueta, y debajo dice qué incluye. En los filtros activos sale como «llar +5» |
| Apuntar un gasto, y su detalle | Ningún paso más. Con «neteja», una línea avisa: «També comptarà a «llar»» |

**Decisiones para la app:**

- Un grupo empieza plegado, salvo si el filtro lleva su etiqueta o alguna de las de dentro. Lo que abras o cierres vale en el resumen y en la tabla, mientras no cambien las etiquetas del filtro.
- Si ya filtras por un grupo, pulsar una de sus etiquetas la pone en su lugar. «Només llar» filtra por la etiqueta del grupo y sin las de dentro, y cuenta como un solo filtro.
- «En 4 etiquetes» cuenta solo las que tienen gastos en ese periodo; por eso no dice «Inclou».
- Las líneas de dentro no llevan porcentaje: no se sabría si es del grupo o del total. Pueden sumar más que el grupo, porque un gasto con dos de sus etiquetas sale en las dos.
- Un gasto con «menjar» y «restaurants» cuenta en «llar» si «menjar» está dentro. Para que no cuente, lleva solo «restaurants».
- Una etiqueta que no puede entrar sale solo al buscarla, apagada y con el motivo: «Ja inclou altres etiquetes».
- El nombre, el color o el icono que hayas cambiado en la hoja de la etiqueta se guardan junto con el grupo, y «Desfés» lo deshace todo.
- Las etiquetas que se proponen al apuntar un gasto siguen ordenadas por cuántas veces usas cada una, sin sumar a un grupo lo de dentro.
- La lista para marcar varias puede ser la `mat-selection-list` de Angular Material, que ya resuelve el teclado.

**Requisitos:** en el modelo de datos, es el grupo el que guarda qué etiquetas incluye (`members`), y no cada etiqueta sus grupos. La hoja cambia varias a la vez, y así basta con una petición, que se deshace con otra. Las reglas de RF-15 no cambian. Probado en un PocketBase aparte, con datos inventados: no deja incluir la etiqueta de otro usuario, poner un grupo dentro de otro ni borrar un grupo con etiquetas, y la vista del grupo cuenta cada gasto una vez.

**Sistema de diseño:** las piezas nuevas son las líneas de dentro, la flecha de las tablas y la lista para marcar varias. Desde el mismo 2 de enero están en el [sistema de diseño](https://claude.ai/artifact/65jojf2WLxAsT1YS6wtgmV), en la ficha TagGroups, y el mock aprobado ya tiene los grupos, en el estado «Grupos de etiquetas».

**Comprobado:** en Chrome, a 320, 390, 834 y 1280 px, en claro y en oscuro. Con clics y teclado: montar un grupo, crearlo desde una etiqueta, deshacer, filtrar por él y por lo de dentro, desplegarlo y apuntar un gasto. axe (WCAG 2.2 AA) solo avisa, a 834 px, de una casilla de la tabla de 12 meses que asoma por debajo de la columna fija, como ya pasaba a 320 px en el diseño aprobado. También con nombres de 30 letras, con contraste alto y con el movimiento normal y el reducido. Con los grupos apagados, las 81 pantallas del mock aprobado salen idénticas, píxel a píxel.

**Sin comprobar:** lector de pantalla y móvil real.

## 2027-01-02 · FIL-01 · el periodo de la lista en la app

- **Diseño de partida:** el [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2) aprobado en DES-03, versión 1798393696-e4d6
- **Veredicto:** el menú del periodo, la media junto al número de gastos y el encabezado de cada mes, con su total, siguen el diseño. Los filtros por etiqueta e importe ya funcionan desde la dirección, y su formulario llega en la siguiente entrega de la misma tarea

| Dónde | Diseño | App | Por qué |
| --- | --- | --- | --- |
| Menú del periodo | También «Tria les dates…» | Solo los cuatro accesos rápidos | Las fechas se eligen en el formulario de filtros, que aún no está |
| Flechas de periodo | En el ordenador, delante del nombre | Siempre detrás | El orden con el teclado y en pantalla es el mismo en todos los anchos |

**Comprobado:** en Chrome, con la app compilada para producción, un PocketBase simulado y datos inventados. Un mes, el menú abierto, los últimos 12 meses y un mes vacío, a 320, 390 y 1280 px, en claro y en oscuro: se ven bien. El menú abierto y la lista de varios meses, sin fallos de axe (WCAG 2.2 AA) ni desplazamiento horizontal. Con el teclado: abrir el menú y elegir un periodo, con el foco de vuelta en su botón. El total de los 12 meses y su media cuadran con los gastos.

**Sin comprobar:** lector de pantalla y móvil real.

## 2027-01-01 · GAS-04 · la papelera en la app

- **Diseño de partida:** el [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2) aprobado en DES-03, versión 1798393696-e4d6
- **Veredicto:** las filas, los días que quedan, «Recupera» y la papelera vacía siguen el diseño. Cambia la forma de vaciarla, que es lo único que no se puede deshacer

| Dónde | Diseño | App | Por qué |
| --- | --- | --- | --- |
| «Buida-la» | En la cabecera de la pantalla | Junto al texto que explica los 30 días | La cabecera es la misma en todas las pantallas y no lleva botones |
| Pregunta antes de vaciar | Un diálogo propio | El diálogo de confirmación que comparten las demás apps | Ya resuelve el teclado y el lector de pantalla. El foco empieza en «Cancel·la», como en el diseño |
| Color del botón que vacía | El de peligro | El principal | Es el del diálogo compartido |
| Qué se borra al vaciar | Todo | Solo los gastos que había en pantalla al preguntar | Uno que llegue entretanto desde otro dispositivo no estaba en la pregunta |

**Comprobado:** en Chrome, con un PocketBase aparte y datos inventados. A 320 y 1280 px, en claro y en oscuro, con la pregunta abierta en móvil, y cargando, con error de lectura y vacía: sin fallos de axe (WCAG 2.2 AA) ni desplazamiento horizontal. Con dos usuarios y gastos eliminados hace 30 y 31 días: al entrar uno se borra solo su gasto de 31 días, y los del otro siguen ahí. Con el teclado: recuperar el primero y el último, con el foco en el gasto que queda al lado, e Intro dos veces sobre «Buida-la», que no borra nada. «Mostra-la» abre el mes del gasto con el foco en su fila. El botón «atrás» cierra la pregunta y deja la papelera como estaba.

**Sin comprobar:** lector de pantalla y móvil real.

## 2027-01-01 · GAS-04 · la lista de gastos en la app

- **Diseño de partida:** el [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2) aprobado en DES-03, versión 1798393696-e4d6
- **Veredicto:** el total, los días, las filas, los previstos y el detalle siguen el diseño. La papelera llegó después, en otra entrega de la misma tarea

| Dónde | Diseño | App | Por qué |
| --- | --- | --- | --- |
| Periodo | Un menú con meses, años y otros periodos | El nombre del mes y dos flechas | El menú llega con FIL-01. Sin flechas, el día 1 no se podría ver el mes anterior |
| Total | La media junto al número de gastos | Solo el número de gastos | La media se calcula sobre el periodo que se elija en FIL-01 |
| Guardar en otro mes | Un segundo aviso | El mismo aviso dice en qué mes está | El segundo taparía el botón de deshacer |
| Duración del aviso | 8 segundos | 6 segundos, y también Control+Z | Es el aviso de deshacer que ya usa el resto de la app |
| Varios tipos de IVA en el detalle | La tabla, al lado de su nombre | La tabla, debajo y a todo el ancho | A 320 px no cabían tres columnas con importes de cuatro cifras |

**Comprobado:** en Chrome, con un PocketBase aparte y datos inventados. La lista, el detalle y los previstos a 320, 768 y 1280 px, en claro y en oscuro (a 768 solo en claro), y los estados sin gastos, mes vacío y error de lectura: sin fallos de axe (WCAG 2.2 AA) ni desplazamiento horizontal. Con el teclado: abrir un gasto, eliminar el último de la lista y deshacer, con el foco de vuelta en su fila, y desplazar un detalle que no cabe. Del detalle a «Edita» y «atrás»: se cierra la hoja y sigue la lista. Pasar un gasto a otro mes, apuntar uno para mañana, y eliminar y leer sin conexión. Cada usuario ve solo lo suyo.

**Sin comprobar:** lector de pantalla y móvil real.

## 2026-12-31 · GAS-03 · la hoja del gasto en la app

- **Diseño de partida:** el [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2) aprobado en DES-03, versión 1798393696-e4d6
- **Veredicto:** la hoja, sus textos y el botón «Afegeix» siguen el diseño. Editar y duplicar se hicieron aquí, y sus botones llegaron con la lista de GAS-04

| Dónde | Diseño | App | Por qué |
| --- | --- | --- | --- |
| Tipos de IVA | Chips que se marcan | Botones que se marcan | «Altre» no marca nada: abre un campo para escribir el tipo |
| Fecha | «Avui» y un calendario propio | La fecha escrita y el calendario de Material | Ya resuelve el teclado y el lector de pantalla |
| Gasto sin IVA | Un aviso | Sin aviso | Guardar sin IVA es lo normal, no un descuido |
| Etiquetas para empezar | Vuelven a salir cuando ya se han elegido las que hay | Solo salen si ninguna etiqueta se ha usado nunca | Después ocupan su sitio las que más se usan |
| Duplicar un gasto importado | La copia sigue en el lote de la importación | La copia no tiene lote | Deshacer la importación borraría también la copia |
| Tocar fuera de la hoja con algo escrito | Se cierra | No se cierra | Un toque sin querer no debe quitar de delante lo escrito. La X y Escape sí cierran, y el aviso trae «Continua» para recuperarlo |
| Error al guardar | Un aviso breve | Un texto encima de los botones | No desaparece solo y queda junto a «Desa», que es lo que hay que volver a pulsar |
| Pantallas bajas, como el móvil en horizontal | Los botones, siempre a la vista | Los botones se desplazan con los campos | Con los botones fijos no quedaba sitio para los campos |

**Comprobado:** en Chrome, con un PocketBase aparte y datos inventados. A 320, 360, 390, 768 y 1280 px, en claro o en oscuro, y en dos pantallas bajas, 740 × 360 y 390 × 420: sin fallos de axe (WCAG 2.2 AA) ni desplazamiento horizontal, también con dos tipos de IVA y el campo de «Altre» abiertos. Un gasto con una etiqueta nueva y el 21 % de IVA, solo con el teclado. Guardar sin comercio ni IVA, guardar y añadir otro, una fecha futura, los campos vacíos, un fallo del servidor y su reintento, sin conexión y al volver. Deshacer borra el gasto y la etiqueta que se creó con él. El botón «atrás» cierra la hoja y deja la pantalla donde estaba, y un doble clic fuera de la hoja no pulsa el menú que hay debajo.

**Sin comprobar:** lector de pantalla y móvil real. Falta medir ahí los 10 segundos de la RNF-06 y ver si en iOS el teclado sale solo al abrir la hoja.

## 2026-12-30 · BAS-06 · la estructura y la navegación en la app

- **Diseño de partida:** el [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2) aprobado en DES-03, versión 1798393696-e4d6
- **Veredicto:** la barra inferior, la lateral, «Més» y «Ajustos» siguen el diseño, con los mismos anchos de cambio. Falta lo que depende de secciones que aún no existen

| Dónde | Diseño | App | Por qué |
| --- | --- | --- | --- |
| Navegación | Ocho secciones y «Afegeix» | «Despeses» y «Ajustos», más «Més» en móvil y tableta | Cada sección entra con su tarea. «Afegeix», con GAS-03 |
| «Despeses» | La lista | Un texto provisional | La lista llegó después, con GAS-04 |
| «Més» | Un número junto a algunas secciones | Sin números | Ninguna sección de hoy lleva uno |
| Separador de la barra lateral | Una línea | Un espacio | Con dos secciones, la línea separa una de otra |
| Selector de tema | La píldora se desliza | Cambia de sitio sin deslizarse | Es el selector de Material, que no lo hace |
| Pantalla que no se puede abrir | No está | Un aviso con «Torna-ho a provar», sin la navegación | Puede fallar cualquier archivo, también el de la navegación |

**Comprobado:** en Chrome, con el PocketBase local. A 320, 768 y 1280 px, en claro y en oscuro, sin desplazamiento horizontal. Todo el recorrido con el teclado, a 320 y a 1280 px, con el foco siempre visible y nunca debajo de la barra. El tema forzado en contra del sistema, al recargar, sin destello y con la barra del navegador del mismo color que el fondo. Los colores forzados del sistema. La sesión que caduca con la app abierta y la que ya estaba caducada al abrirla: se vuelve a la entrada sin ninguna petición y no queda nada de ella en el navegador. Una sección que tarda y otra que no carga, al entrar y desde otra, y volver a intentarlo.

**Orden del tabulador:** en móvil y tableta se pasa por la barra inferior antes que por el contenido, aunque se vea debajo. La navegación es un solo elemento para los dos anchos. Ponerlo después del contenido solo llevaría el salto a la barra lateral.

**Sin comprobar:** lector de pantalla y móvil real. La zona segura de iOS se ha simulado en Chrome, con un margen de 59 px en horizontal.

## 2026-12-29 · BAS-04 · el acceso en la app

- **Diseño de partida:** el [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2) aprobado en DES-03, versión 1798393696-e4d6
- **Veredicto:** las cuatro pantallas siguen el diseño. Usan la pantalla de acceso compartida, ajustada solo con estilos y textos, y de ahí salen casi todas las diferencias

| Dónde | Diseño | App | Por qué |
| --- | --- | --- | --- |
| Correo enviado | El enlace vale una hora | 30 minutos | Es lo que dura en PocketBase |
| Campos vacíos | Un aviso para cada campo | «Cal omplir aquest camp.» | Es el aviso común de los formularios |
| Cerrar la sesión | En «Ajustos» | En la página provisional | «Ajustos» aún no existe |
| Cambio de tema | No está en el acceso | Oculto | La pantalla compartida lo trae |

**Comprobado:** en el navegador, con el PocketBase local: entrar y volver a la página pedida, contraseña equivocada, recargar sin perder la sesión, salir, pedir el enlace con un correo que existe y con uno que no, cambiar la contraseña, que la antigua deje de valer, un enlace ya usado y el servidor sin responder. El foco va al aviso o al título en cada paso, y el acceso se recorre entero con el tabulador. A 320 px no hay desplazamiento horizontal ni avisos que tapen el campo siguiente, y se ve bien en claro y en oscuro.

**Sin comprobar:** lector de pantalla y móvil real.

## 2026-12-29 · BAS-05 · el tema en la app

- **Diseño de partida:** el [sistema de diseño](https://claude.ai/artifact/65jojf2WLxAsT1YS6wtgmV) aprobado en DES-03, versión 1798212834-c580
- **Veredicto:** los valores de la app son los aprobados, sin ningún color nuevo. Lo que el diseño no define se resuelve con otro nombre para un color que sí define

| Qué faltaba | Quién lo pide | Cómo queda |
| --- | --- | --- |
| Pasos de las escalas de color (`--primary-600`, `--warning-200`…) | Los componentes compartidos | Otro nombre para un rol aprobado, solo en los pasos que se usan. Están al final de `_tokens.scss` |
| Variantes `primary`, `tertiary` e `inverse` | El chip compartido | Las parejas de roles aprobadas con esos nombres |
| `neutral10` y `neutral-variant20` | Angular Material | `on-surface` y `scrim` |
| Color del foco dentro de un aviso breve | El fondo del aviso, que va al revés que el tema | `inverse-primary` |

**Comprobado:** cada valor, contra el `tokens.css` del diseño. El contraste AA de las parejas del diseño y de las añadidas, en los dos temas (`theme.spec.ts`). Los botones, campos, chips, alertas, tarjetas, menú, diálogo y avisos, con axe (WCAG 2.2 AA) a 320 y 1280 px, en claro, en oscuro y con el tema forzado en contra del sistema: sin fallos. La letra carga sin conexión y «Cancel·la» se lee bien.

**Para las pantallas que lo usen:** el diálogo de confirmación compartido tiene su propio aspecto, con una franja de color a la izquierda y el fondo de la página en lugar del de los diálogos. No es el del diseño.

**Sin comprobar:** lector de pantalla y móvil real. Los iconos, porque su fuente llega con la primera pantalla que los use.

## 2026-12-28 · DES-03 · diseño de la fase 1 congelado

- **Diseño aprobado:** [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2), versión 1798393696-e4d6, y [sistema de diseño](https://claude.ai/artifact/65jojf2WLxAsT1YS6wtgmV), versión 1798212834-c580. Los dos enlaces son privados. Las copias de la carpeta externa corresponden a esas versiones
- **Veredicto:** aprobado por Carlos, que da paso a programar en local

**Tokens definitivos:** `tokens.json`, en el [sistema de diseño](https://claude.ai/artifact/65jojf2WLxAsT1YS6wtgmV), y `tokens.css`, en `app/` del [mock](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2), con los estilos de cada pieza en `components/bundle.css` del primero. El mock usa copias idénticas. De ahí sale el tema de la app (BAS-05).

**Decisiones de diseño:** quedan como están las de `3-decisiones.md`, en el sistema de diseño, y las que lista el README del mock. Las de saldos (34 a 36) se revisan en la fase 2, con DES-05.

**Requisitos:** lo que salió del mock ya está escrito. Lo previsto (RF-07) es de la fase 1; el formato del CSV y su signo están en RF-60, RF-61 y RF-64; los saldos pasan a la fase 2. RF-24, los filtros en la URL, no se ve en el mock y se programa con FIL-01.

**Desde ahora:** un cambio de diseño se anota aquí en una ronda nueva y se hace primero en el sistema de diseño.

**Sin comprobar:** lector de pantalla, móvil real y un extracto auténtico. Se comprobarán con la app.

## 2026-12-27 · DES-02 · cambio de fases

- **Diseño revisado:** [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2), versión 1798393696-e4d6
- **Veredicto:** aprobado en la revisión. Falta el visto bueno de Carlos al mock

La fase 1 es solo de gastos, así que el mock deja de enseñar «Saldos». Lo demás no cambia. La pantalla se conserva para el diseño de la fase 2 (DES-05).

**Comprobado:** los recorridos de la segunda entrega a 320, 390, 834 y 1280 px, los de la primera a 390 y 1280 px y los del importador a 390 px, sin fallos. axe (WCAG 2.2 AA) tampoco encuentra nada en los dos menús, en claro y oscuro.

**Sin comprobar:** lector de pantalla, móvil real y un extracto auténtico.

**Para DES-05:** la pantalla de saldos se diseñó suelta. En la fase 2 tiene que enseñar también el ingreso estimado y el cuadre del mes, como explica «Cómo se conectan gastos, ingresos y saldos» en [REQUIREMENTS.md](REQUIREMENTS.md).

## 2026-12-25 · DES-01 · ronda 4 (lo que aportó el mock)

- **Diseño revisado:** [sistema de diseño](https://claude.ai/artifact/65jojf2WLxAsT1YS6wtgmV), versión 1798212061-9122, con el retoque en la 1798212834-c580, y [mock](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2), versión 1798212315-13c9
- **Veredicto:** aprobado en la revisión. El retoque ya está hecho. Falta el visto bueno de Carlos al mock

El sistema gana tres fichas, VatFields, LookPickers e ImportSteps, y el mock usa ya sus estilos.

| Nº | Dónde | Qué pasa | Gravedad | Cambio pedido |
| --- | --- | --- | --- | --- |
| 1 | Ficha SpendCalendar | El nombre que oye un lector de pantalla en un día no empieza por el texto que se ve (axe, `label-content-name-mismatch`). En el mock ya está corregido | Baja | Copiar a la ficha la solución del mock |

**Comprobado:** las 24 fichas, a 1280, 390 y 320 px y en los dos temas, con axe (WCAG 2.2 AA): solo sale ese aviso. Solo la portada se desplaza en horizontal, y no es una pantalla de la app. Los importes de IVA de los ejemplos cuadran. En el mock, repetidos alta, filtros, las cuatro vistas, IVA, eliminar y deshacer, ir a un día y volver, e importar un extracto y una fila cambiada: todo da lo mismo que antes.

**Sin comprobar:** lector de pantalla, móvil real y un extracto auténtico.

## 2026-12-25 · DES-02 · ronda 2 (mock completo)

- **Diseño revisado:** [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2), versión 1798205939-ae30, y sus dos cambios en la 1798208197-2ae9
- **Veredicto:** aprobado en la revisión. Los dos cambios del importador ya están hechos y comprobados: con un extracto de prueba, las compras en negativo entran como gastos y la nómina queda fuera; una fila exportada y cambiada actualiza su gasto, y deshacer lo devuelve. Falta el visto bueno de Carlos

Los cuatro cambios de la ronda 1 están hechos. Escribir «llum» elige «llum», y «fira» crea «fira».

| Nº | Dónde | Qué pasa | Gravedad | Cambio pedido |
| --- | --- | --- | --- | --- |
| 1 | Importador, paso de columnas | Un extracto de banco trae las compras en negativo, y entran como devoluciones: restan del total. Un ingreso, como una nómina, entra como gasto. Nada lo avisa | Alta | Un campo «Signe» junto a «Decimals»: los gastos van en positivo o en negativo, propuesto según lo que predomine en la columna. Si van en negativo, los positivos quedan fuera, en un grupo «Ingressos o devolucions» que se puede incluir |
| 2 | Importador, revisión | Una fila exportada, cambiada en la hoja y vuelta a importar entra como gasto nuevo, junto al antiguo | Media | Con el mismo `id` y otros datos, un grupo «Canviades» que enseña el antes y el después. Aceptarla actualiza el gasto |

**Comprobado:** guardar el filtro del flujo 5 como vista y abrirla, con sus mismos filtros, total y forma de ver; el importador entero con el archivo de ejemplo (21 dentro, 2 con errores, 1 duplicada), deshacerlo y que se vayan también las etiquetas creadas; tendencia de una etiqueta, ir a un mes y volver; cambiar el nombre de una etiqueta, también en los filtros, y no poder repetir uno que existe; saldo con total y diferencia al escribir; recuperar de la papelera y la confirmación de vaciarla; cerrar sesión. Los 366 gastos exportados se leen idénticos, y al volver a importarlos salen los 366 como ya apuntados. También se leen bien un CSV en inglés con punto decimal, una nota de varias líneas y un importe sin decimales. axe (WCAG 2.2 AA) sin fallos en las siete secciones nuevas a 320, 390, 834 y 1280 px (a 320 en oscuro y el resto en claro), ni en las hojas y pasos del importador a 390 px. Ninguna se desplaza en horizontal. En las vistas de gastos sigue solo la casilla de la tabla a 320 px.

**Sin comprobar:** lector de pantalla, móvil real, teclado de principio a fin en las secciones nuevas y un extracto auténtico de un banco.

**A saber:** «12 mesos» no es lo mismo en los dos sitios. Tendències cuenta los 12 últimos meses completos y Despeses, del 16 de diciembre al 15, tiene 11 completos. Cada pantalla lo dice, y la media puede variar un poco.

**Decisiones para DES-03:** el formato del CSV y el signo pasan a RF-60, RF-61 y RF-64 de los requisitos. RF-24 sigue como requisito que el mock no enseña.

**Pendiente de Carlos:** probar el mock y dar el visto bueno, para congelar el diseño (DES-03).

## 2026-12-25 · DES-02 · ronda 1 (primera entrega)

- **Diseño revisado:** [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2), primera entrega
- **Veredicto:** aprobada con cambios. El nº 1 es un fallo que guarda datos equivocados y va antes que el resto. Los cuatro se pueden hacer junto con la segunda entrega

| Nº | Dónde | Qué pasa | Gravedad | Cambio pedido |
| --- | --- | --- | --- | --- |
| 1 | Campo de etiquetas, en el alta y en los filtros | Lo parecido va antes que lo exacto, e Intro elige lo primero. Escribir «llum», que ya existe, pone «llar». Las nuevas «fira», «llet» y «rosa» acaban en «feina», «llar» y «roba». Contradice la decisión 3 del mock | Alta | La coincidencia exacta, siempre primera. Sin ella, Intro crea la palabra escrita, y lo parecido solo avisa, salvo singular y plural. En palabras de cuatro o cinco letras, avisar solo con una de diferencia |
| 2 | Calendario, al pulsar un día | Lleva a la lista del periodo entero y no aparece «Torna». La tabla sí lo hace bien. Contradice la decisión 15 y el paso 5 de «Qué probar» | Media | Mismo comportamiento que la tabla: los gastos de ese día y «Torna al calendari». Igual en las barras por día |
| 3 | IVA con varios tipos | Al añadir un segundo tipo, el primero se queda con todo el importe y el otro queda en «–», sin explicación | Baja | Una línea de ayuda: «Escriu la base d’un dels tipus i l’altre es calcularà» |
| 4 | Móvil a 390 px con filtros activos | Filtros, tarjeta del total y selector ocupan casi toda la pantalla: del calendario y del gráfico solo se ve la cabecera | Media | Con filtros activos, una tarjeta del total más baja y «Treu-los tots» en la misma línea que las etiquetas, si cabe |

**Comprobado:** apuntar con importe y etiqueta, sin comercio; varias etiquetas suman una sola vez; el filtro «menjar» sin «restaurants» en 12 meses da el mismo total en las cuatro vistas y coincide con el cálculo aparte; ir de una casilla de la tabla a sus gastos y volver; eliminar y deshacer; duplicar con la fecha de hoy; «Desa i afegeix-ne una altra» conserva la fecha; una fecha futura queda como prevista y no suma; una fecha imposible y los campos vacíos avisan y llevan el foco. IVA con un tipo, con dos, incompleto y pasado de importe: nunca impide guardar. Primer uso, carga, sin resultados, error al guardar y sin conexión: lo escrito no se pierde. Sin desplazamiento horizontal de página a 320, 390, 834 y 1280 px en los dos temas. axe (WCAG 2.2 AA) solo señala la casilla de la tabla que asoma a 320 px, ya conocida; sus avisos sobre nombres de botones en el calendario y en «Filtres» no se han revisado a fondo.

**Sin comprobar:** lector de pantalla, móvil real y el tiempo de alta con una persona. El alta mínima pide tres toques y teclear el importe.

**Ya apuntado por el hilo de diseño, para después de la segunda entrega:** importes largos en el calendario, 13 columnas de la tabla a 1280 px y el campo de etiquetas en el sistema de diseño.

**Falta para cerrar DES-02:** flujos 5 (guardar una vista) y 8 (importador), y las pantallas de la segunda entrega.

**Decisiones para DES-03:** RF-24, los filtros en la URL, no se puede enseñar aquí y sigue como requisito.

**Decidido por Carlos:** RF-07 pasa a la fase 1. Un gasto con fecha futura sale como previsto y no suma hasta su día. Los recurrentes, RF-06, siguen en la fase 2.

## 2026-12-25 · DES-01 · ronda 3

- **Diseño revisado:** [sistema de diseño](https://claude.ai/artifact/65jojf2WLxAsT1YS6wtgmV), versión 1798197063-e360, y retoques en la 1798198151-16d7
- **Veredicto:** aprobado en la revisión. Los dos retoques ya están hechos y comprobados: el foco en la pantalla en vivo a 390 px y las etiquetas a 320 px. Falta el visto bueno de Carlos

Carlos pidió más aire, una app atractiva y movimiento que no distraiga. La fila de un gasto queda en tres cosas, los márgenes crecen y cada movimiento tiene su regla. Los tres retoques de la ronda 2 están aplicados.

| Nº | Dónde | Qué pasa | Gravedad | Cambio pedido |
| --- | --- | --- | --- | --- |
| 1 | Directions, eliminar y «Desfés» | Con teclado, el foco salta a «Afegeix» en los dos casos y se pierde el sitio en la lista | Media | Al eliminar, foco en la fila siguiente, o en la anterior si era la última. Al deshacer, en la fila recuperada |
| 2 | ExpenseRow a 320 px | La segunda línea se corta y la tercera etiqueta queda en «ne…» | Baja | Mostrar solo las etiquetas que caben enteras y contar el resto en «+N» |

**Comprobado:** los 21 archivos de ejemplo, a 1280, 390 y 320 px y en los dos temas, sin fallos de WCAG A y AA en axe. Solo la portada se desplaza en horizontal, y no es una pantalla de la app. Las 152 parejas de contraste, recalculadas en los dos temas, coinciden y cumplen. En la pantalla en vivo, a 390 px: añadir un gasto con dos etiquetas suma una sola vez y el total es el mismo en las cuatro vistas; guardar sin etiqueta avisa y lleva el foco a la primera; eliminar, deshacer y pasar cinco meses seguidos dan el total correcto. Al abrir la hoja de alta, el movimiento más largo dura 400 ms, y con movimiento reducido no hay ninguno.

**Sin comprobar:** lector de pantalla y uso en un móvil real, también la fluidez del movimiento.

**Coste del aire:** a 390 × 844 px se ven dos gastos enteros, y antes cuatro. Es la primera duda de `3-decisiones.md`, en el sistema de diseño.

**Pasa al mock (DES-02):** tableta y escritorio, por decisión de Carlos. También lo que la pantalla en vivo aún no tiene: cambiar la fecha, crear una etiqueta, «Més detalls» y «Desa i afegeix-ne una altra».

**Decidido por Carlos:** en el móvil el comercio queda fuera de la lista y se ve en el detalle (duda 2). El IVA opcional, RF-09, entra en «Més detalls» del mock.

**Pendiente de Carlos:** las otras nueve dudas de gusto de 3-decisiones.md.

## 2026-12-25 · DES-01 · ronda 2

- **Diseño revisado:** [sistema de diseño](https://claude.ai/artifact/65jojf2WLxAsT1YS6wtgmV), versión 1798194361-b26f
- **Veredicto:** aprobado en la revisión, con tres retoques menores. Falta el visto bueno de Carlos

Los cinco cambios de la ronda 1 están aplicados. También las dos cosas a vigilar de la dirección B: cada gasto enseña los iconos de sus etiquetas sin destacar ninguna, y «Afegeix» va dentro de la barra inferior.

| Nº | Dónde | Qué pasa | Gravedad | Cambio pedido |
| --- | --- | --- | --- | --- |
| 1 | ExpenseRow | Con cuatro etiquetas o más, la misma fila dice dos números: con seis, «+4» en los iconos y «+3» en el texto | Baja | Un solo número. Por ejemplo, el grupo de iconos sin contador y «+N» solo en el texto |
| 2 | MonthTagTable | Usa la escala de color, pero no enseña su leyenda, y el calendario sí | Baja | Añadir la misma leyenda con los límites |
| 3 | MonthTagTable | A 1280 px la columna «Total» queda pegada al borde y 13 px fuera de la vista | Baja | Ajustar el ancho para que los doce meses y el total quepan con su margen |

**Comprobado:** los 21 archivos de ejemplo, a 1280, 390 y 320 px y en los dos temas, sin fallos de WCAG A y AA en axe. Solo la portada se desplaza en horizontal, y no es una pantalla de la app. Las 152 parejas de contraste, recalculadas en los dos temas, coinciden y cumplen. Cuadran con los datos de muestra el total de 2026, el filtro «menjar» sin «restaurants», las medias mensuales y las 20 etiquetas de la tabla, que se despliega con el teclado.

**Sin comprobar:** teclado de principio a fin, lector de pantalla y uso en un móvil real. Se verá con el mock.

**Decisión para DES-03:** el diseño trata un gasto con fecha futura como previsto y no lo suma. En los requisitos eso es RF-07, de la fase 2, pero en la fase 1 ya se pueden poner fechas futuras. Se propone adelantar a la fase 1 esa parte, y dejar los recurrentes en la 2.

## 2026-12-25 · DES-01 · ronda 1

- **Diseño revisado:** [sistema de diseño](https://claude.ai/artifact/65jojf2WLxAsT1YS6wtgmV), versión 1798192104-56b3
- **Veredicto:** rehacer con la dirección B. La revisión daba la A por aprobada con cinco cambios, pero Carlos eligió después la B. Los cinco cambios se aplican en la ronda 2; los colores y tokens de esta ronda no se usan

| Nº | Dónde | Qué pasa | Gravedad | Cambio pedido |
| --- | --- | --- | --- | --- |
| 1 | MonthTagTable | Muestra 8 etiquetas y no avisa de que hay más; falta «lloguer», la mayor del año. El total no se entiende con lo que se ve | Media | Añadir «Mostra-les totes (N)» y la nota de TagBreakdown sobre gastos con varias etiquetas |
| 2 | SpendCalendar | Los días futuros no se pulsan. En la fase 1 ya se puede apuntar un gasto con fecha futura, y ese día quedaría sin acceso | Media | Un día futuro con gastos muestra su importe y se pulsa. Solo quedan inactivos los vacíos |
| 3 | TotalSummary y Charts | No está escrito qué meses entran en la media. El gráfico de 2026 usa 11 meses cerrados y da 1.212,74 €; dividir el total entre 12 da 1.181,72 € | Media | Una sola regla en los dos: en la media mensual entran solo meses cerrados, y el texto lo dice si se excluye el mes en curso |
| 4 | Charts, barras con media | El borde claro de la línea parte las barras en dos y parecen apiladas | Baja | Línea sin ese borde, o con uno más fino, que siga llegando a 3:1 sobre la barra |
| 5 | ExpenseRow | Un gasto sin concepto pierde el color de sus etiquetas. Será frecuente, porque el alta rápida no lo pide | Baja | Poner el punto de color delante de cada etiqueta también en el título |

**Comprobado:** los 21 archivos de ejemplo, a 1280, 390 y 320 px y en los dos temas. Las reglas automáticas de WCAG A y AA (axe) no encuentran fallos, y solo la portada se desplaza en horizontal, que no es una pantalla de la app. Las 150 parejas de contraste, recalculadas en los dos temas, coinciden y cumplen. Los totales de diciembre, noviembre y los últimos 12 meses cuadran con los datos de muestra.

**Sin comprobar:** teclado de principio a fin, lector de pantalla y uso en un móvil real. Se verá con el mock.

**Decisiones tomadas:** Carlos elige la dirección B, «Calaix», con tarjetas verdes y albaricoque. Sustituye a su primera elección, la A.

**A vigilar en la ronda 2:** en el dibujo de B, el icono de cada gasto representa una sola etiqueta, lo que crea una etiqueta principal que los requisitos descartan, y «Afegeix» flota sobre un importe.

**Pendiente de Carlos:** las dudas de diseño, que se revisan otra vez con la dirección B.

## Formato de una ronda

```markdown
## AAAA-MM-DD · DES-0X · ronda N

- **Diseño revisado:** enlace y versión
- **Veredicto:** aprobado, aprobado con cambios o rehacer

| Nº  | Dónde | Qué pasa | Gravedad | Cambio pedido |
| --- | ----- | -------- | -------- | ------------- |

**Decisiones tomadas:** las que cambian un token, un componente o un requisito **Mensaje para Claude Design:** los cambios juntos, listos para pegar
```

## Qué se comprueba siempre

1. Los flujos del encargo se completan sin explicación.
2. Un gasto se apunta en menos de 10 segundos en el móvil.
3. El contraste cumple AA en claro y en oscuro, también en etiquetas y gráficos.
4. A 320 px no hay desplazamiento horizontal de la página.
5. El total es el mismo en las cuatro formas de ver.
6. Todo se puede construir con Angular Material, Tailwind y Chart.js.
7. Los textos están en catalán y los datos son inventados.

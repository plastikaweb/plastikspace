# plastikTracker: tareas

Este documento es la fuente de verdad de las tareas: cuáles existen, qué hace cada una, de qué depende y cuándo está terminada. Los requisitos citados (RF y RNF) están en [REQUIREMENTS.md](REQUIREMENTS.md).

## Cómo se usa

- **El estado y la prioridad viven solo en [ClickUp](https://app.clickup.com/90152360642/v/l/li/1200240000017083)**, igual que en eco. Aquí no se escriben marcas de hecho o en curso.
- **Una tarea nueva se escribe primero aquí** y después se crea en ClickUp con el mismo ID en el nombre. Su enlace va en la columna «CU».
- **Si los dos sitios difieren** en el alcance, manda este documento.
- **El ID no cambia** aunque la tarea cambie de fase. Una tarea descartada se borra de la tabla y se cierra en ClickUp con el motivo.
- **Un prefijo no se repite en el repositorio**: `yarn tasks:check` falla si dos listas tienen el mismo ID. Por eso las tareas de publicación y copias son PUB y no OPS, que ya usa eco-store.
- **La fase 1 se programa según el diseño aprobado** en DES-03. Si hay que cambiarlo, se anota antes en [DESIGN-REVIEWS.md](DESIGN-REVIEWS.md).
  - **Cómo se ve y se comporta cada pantalla:** [mock funcional](https://claude.ai/artifact/XAqKqMaAe5Mr3uJh3uRUu2) (privado). El README de su copia, en la carpeta externa, explica 61 decisiones y qué hay en cada archivo.
  - **Colores, letra y medidas:** el [sistema de diseño](https://claude.ai/artifact/65jojf2WLxAsT1YS6wtgmV) (privado), con los tokens en `tokens.json` y los estilos de cada pieza en `components/bundle.css`. `tokens.css` está en el mock, en `app/`.
  - **Cálculos y CSV:** `core.js` y `csv.js`, en `app/` del mock, sirven de guía para las pruebas, y `data.js` tiene 366 gastos inventados.
- **Se trabaja en local.** Publicar la app es una tarea aparte, PUB-03, al final del MVP.
- **La fase 1 es solo de gastos y tiene dos entregas.** La primera es el MVP: desde que está publicado, los gastos nuevos se apuntan en la app. Conviene estrenarlo un día 1.
- **La fase 2 no empieza hasta cerrar la 1**: los totales cuadran y Carlos lleva un mes apuntando los gastos solo en la app. Ese mes cuenta desde el MVP. Los saldos quedan fuera de la app hasta la fase 2.

| Prefijo | Área                                             |
| ------- | ------------------------------------------------ |
| DES     | Diseño                                           |
| BAS     | Base técnica                                     |
| GAS     | Gastos                                           |
| TAG     | Etiquetas y vistas                               |
| FIL     | Filtros y búsqueda                               |
| INF     | Informes                                         |
| SAL     | Saldos y cuadre del mes                          |
| ING     | Ingresos                                         |
| TIC     | Tickets                                          |
| CSV     | Importar y exportar                              |
| PUB     | Publicación, copias, accesibilidad y rendimiento |

## Diseño (va primero)

| ID | Tarea | Requisitos | Depende de | Terminada cuando | CU |
| --- | --- | --- | --- | --- | --- |
| DES-01 | **Claude Design: sistema de diseño.** Encargo A de DESIGN-BRIEF.md | RNF-09, RNF-10 | — | Paleta propia con roles de Material en claro y oscuro, tipografía, espaciado y todos los componentes del encargo con sus estados. Contraste AA comprobado en los dos temas | [`123kjkdufz3`](https://app.clickup.com/t/123kjkdufz3) |
| DES-02 | **Claude Design: mock funcional de la fase 1.** Encargo B de DESIGN-BRIEF.md, construido con el sistema de DES-01 | RF de la fase 1 | DES-01 | Se recorren los ocho flujos del encargo en móvil y escritorio con datos inventados; filtros, totales y vistas se recalculan de verdad | [`123kjkdufz2`](https://app.clickup.com/t/123kjkdufz2) |
| DES-03 | **Revisar y congelar el diseño de la fase 1.** Cada ronda se anota en DESIGN-REVIEWS.md | RNF-06, RNF-09 | DES-02 | Carlos aprueba una versión; quedan escritos los tokens definitivos y los cambios que afecten a REQUIREMENTS.md | [`123kjkdufz4`](https://app.clickup.com/t/123kjkdufz4) |
| DES-05 | **Claude Design: pantallas de la fase 2.** Saldos, ingresos, cuadre del mes y ahorro. La de saldos ya está hecha en el mock, sin enseñar | RF de la fase 2 | DES-03 | Encargo C escrito en DESIGN-BRIEF.md, y sus pantallas añadidas al mock y aprobadas | [`123kjkduhc5`](https://app.clickup.com/t/123kjkduhc5) |
| DES-04 | **Claude Design: pantallas de la fase 3.** Tickets, más opciones para los recurrentes, informe por producto, presupuestos y comparativas | RF de la fase 3 | DES-03 | Encargo D escrito en DESIGN-BRIEF.md, y sus pantallas añadidas al mock y aprobadas | [`123kjkdufz5`](https://app.clickup.com/t/123kjkdufz5) |
| DES-06 | **Icono de la app.** Diseñarlo con el sistema Calaix y aplicarlo: favicon, iconos de la PWA (192, 512 y el adaptable de Android), el de iOS y los colores del manifiesto. Sustituye al provisional de BAS-02 | RNF-10 | DES-03, BAS-02 | Carlos aprueba una versión; se distingue a 16 px y en claro y oscuro, Android no lo recorta y no queda ningún archivo provisional | [`123kjkdujnt`](https://app.clickup.com/t/123kjkdujnt) |

## Fase 0: base

| ID | Tarea | Requisitos | Depende de | Terminada cuando | CU |
| --- | --- | --- | --- | --- | --- |
| BAS-01 | **Reglas del monorepo.** `scope:tracker` en ESLint, scope de commits, `risk-lanes.json` y decidir si se amplía `yarn eco-lib` o se usa el generador de Nx | RNF-13 | DES-01 | `yarn nx-tags:check` y `yarn lint:ci` en verde; ninguna otra app puede importar el scope | [`123kjkdufz6`](https://app.clickup.com/t/123kjkdufz6) |
| BAS-02 | **Crear la app** `apps/tracker`: SPA sin SSR ni zone.js, PWA y ngx-translate con catalán | RNF-08, RNF-10, RNF-12 | BAS-01 | Sirve, compila dentro del límite de tamaño y pasa `yarn i18n:validate` | [`123kjkdufz7`](https://app.clickup.com/t/123kjkdufz7) |
| BAS-09 | **Configurar Claude Code para la app.** `apps/tracker/CLAUDE.md` con sus convenciones (etiquetas, céntimos, fechas, `owner`, datos inventados), mención en el `CLAUDE.md` raíz, y ampliar a su PocketBase local lo que hoy solo conoce el de eco: servidor MCP, `guard.sh` y permisos. Decidir si `eco-page-check` se amplía o se crea una skill propia | RNF-03, RNF-13 | BAS-02 | Una sesión nueva encuentra las convenciones sin explicárselas; editar el esquema de la app o parar su PocketBase está protegido como en eco; `yarn guard:test` en verde | [`123kjkdug43`](https://app.clickup.com/t/123kjkdug43) |
| BAS-03 | **PocketBase local y esquema** en `apps/tracker-pocketbase/`, como explica «PocketBase» en REQUIREMENTS.md. Instancia separada de la de eco, colecciones de la fase 1, reglas por `owner`, vistas SQL de totales y los gastos inventados del mock como datos de prueba | RNF-01, RNF-02 | BAS-01 | Una prueba con dos usuarios confirma que ninguno ve ni cambia datos del otro; las dos instancias pueden estar en marcha a la vez | [`123kjkdufz8`](https://app.clickup.com/t/123kjkdufz8) |
| BAS-04 | **Acceso con usuario único.** Login y recuperación de `shared/auth` con un store de sesión propio, sin el perfil de eco | RNF-01, RNF-02 | BAS-02, BAS-03 | Entrar, salir y recuperar la contraseña funcionan; el registro público está cerrado | [`123kjkdufz9`](https://app.clickup.com/t/123kjkdufz9) |
| BAS-05 | **Tema con los tokens del diseño.** Roles `--mat-sys-*` y variables `--status-*` propios, en claro y oscuro | RNF-09 | BAS-02, DES-03 | Los componentes compartidos se ven con la paleta aprobada; contraste AA en los dos temas | [`123kjkdufza`](https://app.clickup.com/t/123kjkdufza) |
| BAS-06 | **Estructura de la app y navegación** según el mock, con carga y error. Solo enseña las secciones que ya existen. La sesión que caduca con la app abierta se cierra sola, sin esperar a la siguiente petición: hoy el correo sigue en pantalla y la sesión caducada en `localStorage`. Las guardas cubren también las rutas hijas | RNF-09, RNF-10 | BAS-04, BAS-05 | Se navega entre las secciones a 320 y a 1280 px, también con teclado. Al caducar la sesión se vuelve a la entrada y no queda nada de ella en el navegador | [`123kjkdufzb`](https://app.clickup.com/t/123kjkdufzb) |
| BAS-07 | **CI.** Comprobación del esquema, aislamiento entre usuarios y accesibilidad | RNF-02, RNF-13 | BAS-02, BAS-03 | Un pull request que rompa el esquema, el aislamiento o la accesibilidad no pasa | [`123kjkdufzc`](https://app.clickup.com/t/123kjkdufzc) |
| BAS-08 | **Pasar los documentos al repositorio** en `apps/tracker/`: REQUIREMENTS, TASKS, DESIGN-BRIEF y DESIGN-REVIEWS. «Cambios en el repositorio», en REQUIREMENTS.md, dice dónde hay que registrarlos | — | BAS-02 | `yarn tasks:check` y `yarn tasks:test` en verde, y `yarn task BAS-03` encuentra la tarea. PRIVATE-SPREADSHEET.md no se sube: el repositorio es público. `design-mock/` y `design-system/` siguen en la carpeta externa, así que en el repositorio sus enlaces llevan a la versión navegable, que es privada. Los cuatro documentos de la carpeta externa quedan marcados como archivados | [`123kjkdufzd`](https://app.clickup.com/t/123kjkdufzd) |
| BAS-10 | **Quitar el `usePopover: false` de la app.** Se puso para que el anillo de foco se viera en los diálogos, y mete el código de capas del CDK en la primera carga. Desde A11Y-046 cada capa dibuja su propio anillo y ya no hace falta | RNF-08, RNF-09 | BAS-02, A11Y-046 | La primera carga queda por debajo del aviso de 700 kB. Al abrir con el teclado la confirmación de la papelera o el calendario de un gasto, el anillo rodea el control con el foco, y un test lo comprueba | [`123kjkdurgu`](https://app.clickup.com/t/123kjkdurgu) |
| BAS-11 | **Rutas en inglés.** Las entidades se nombran en inglés y el catalán queda para el texto de la pantalla: `/expenses`, `/more`, `/tags`, `/bin`, `/settings`, `/login`, `/forgot-password`, `/forgot-password-sent` y `/reset-password`. Cambia también el enlace del correo que recupera la contraseña, escrito en `pb_schema.json`. Va antes de PUB-03, para no romper enlaces guardados. Sin redirecciones desde las rutas antiguas, y las de eco-store y eco-admin no se tocan | — | BAS-04, BAS-06 | Ninguna ruta de la app está en catalán, y el enlace del correo abre la pantalla de la contraseña nueva | [`123kjkdurp7`](https://app.clickup.com/t/123kjkdurp7) |

## Fase 1: gastos

### Primera entrega: el MVP

Con estas diez tareas, la app ya sirve para apuntar los gastos de cada día y ver en qué se van.

| ID | Tarea | Requisitos | Depende de | Terminada cuando | CU |
| --- | --- | --- | --- | --- | --- |
| GAS-01 | **Tipos y utilidades.** Céntimos, fechas `AAAA-MM-DD`, desglose del IVA, medias y tendencia como funciones puras | RF-09, RNF-05 | BAS-01 | Pruebas unitarias con redondeos, devoluciones, varios tipos de IVA y cambios de año; base y cuota suman siempre el importe | [`123kjkdufze`](https://app.clickup.com/t/123kjkdufze) |
| GAS-02 | **Servicio y store de gastos**, con rangos de fecha e importe | RF-07, RF-08 | BAS-03, GAS-01 | Un gasto con varias etiquetas cuenta una sola vez en el total; uno con fecha futura no suma hasta su día, sin ningún campo que lo marque | [`123kjkdufzf`](https://app.clickup.com/t/123kjkdufzf) |
| TAG-01 | **Etiquetas.** Crear al vuelo, autocompletar, avisar de casi iguales, renombrar, archivar, color e icono | RF-10, RF-13 | BAS-03 | Escribir una etiqueta casi igual a otra ofrece la existente | [`123kjkdufzj`](https://app.clickup.com/t/123kjkdufzj) |
| GAS-03 | **Alta rápida, edición y duplicado.** Incluye los campos de importe, etiquetas e IVA de Formly, en una librería que también usarán los ingresos. Mientras no haya ninguna etiqueta en uso, el campo de etiquetas propone seis para empezar, cada una con su color y su icono: menjar, supermercat, transport, llar, salut y roba. Ninguna se crea hasta que se elige y se guarda el gasto | RF-01, RF-02, RF-03, RF-09, RF-10 | GAS-02, TAG-01, BAS-06 | Un gasto se añade en menos de 10 segundos desde el móvil (RNF-06), y se guarda sin comercio ni IVA | [`123kjkdufzg`](https://app.clickup.com/t/123kjkdufzg) |
| GAS-04 | **Lista de gastos y papelera.** Cada gasto de la lista se abre para editarlo y se puede duplicar, con la hoja de GAS-03, que ya hace las dos cosas y no tiene aún ningún botón para ellas | RF-04, RF-07 | GAS-02, BAS-06 | Eliminar se puede deshacer; la papelera conserva 30 días; los gastos previstos salen aparte y marcados | [`123kjkdufzh`](https://app.clickup.com/t/123kjkdufzh) |
| FIL-01 | **Filtros combinables en la URL y total de lo filtrado.** Etiquetas con todas, alguna o ninguna; fechas, importes y accesos rápidos | RF-20, RF-22, RF-23, RF-24 | GAS-04, TAG-01 | Recargar o compartir la dirección conserva el filtro; el recuento y la suma coinciden con la lista | [`123kjkdufzm`](https://app.clickup.com/t/123kjkdufzm) |
| INF-01 | **Resumen de lo filtrado**, con importe y porcentaje por etiqueta | RF-30, RF-37 | FIL-01 | La app explica cuándo los porcentajes pasan del 100 %; cada cifra lleva a sus gastos | [`123kjkdufzp`](https://app.clickup.com/t/123kjkdufzp) |
| CSV-01 | **Exportar a CSV** lo filtrado o todo | RF-60 | FIL-01 | El formato está documentado y conserva etiquetas, notas, devoluciones e IVA; un texto que empieza por `=` no se ejecuta como fórmula en una hoja de cálculo | [`123kjkdufzu`](https://app.clickup.com/t/123kjkdufzu) |
| PUB-03 | **Publicar la app y su PocketBase** en una instancia propia de PocketHost, separada de las de eco. Incluye la dirección de esa instancia en `environment.ts` y, en sus ajustes, el nombre y la dirección de la app, el remitente y el servidor de correo. Antes de publicar: traducir el aviso de inicio de sesión desde un sitio nuevo, que aún sale en inglés, y decidir qué se hace con los correos para verificar la dirección y para cambiarla, cuyos enlaces no llevan a ninguna pantalla de la app | RNF-01, RNF-02, RNF-10 | BAS-07, GAS-03, DES-06 | Un cambio en `develop` llega a la app publicada; se puede iniciar sesión, recuperar la contraseña con el correo que llega e instalarla en el móvil. Va antes de las copias y del primer gasto real | [`123kjkdug44`](https://app.clickup.com/t/123kjkdug44) |
| PUB-01 | **Copias de seguridad**: diaria automática y mensual fuera del proveedor | RNF-04 | PUB-03 | Una restauración probada antes de apuntar el primer gasto real | [`123kjkdufzx`](https://app.clickup.com/t/123kjkdufzx) |

### Segunda entrega: dejar la hoja de gastos

| ID | Tarea | Requisitos | Depende de | Terminada cuando | CU |
| --- | --- | --- | --- | --- | --- |
| GAS-05 | **Gastos recurrentes, versión sencilla.** Un gasto que se repite cada mes con el mismo importe: desde el día 1, la app propone los de ese mes, y Carlos los confirma, los cambia o los salta, con las reglas de «Gastos recurrentes», en REQUIREMENTS.md. Trae la colección `recurring_expenses` y dos campos nuevos en `expenses`. Diseño: la ronda de GAS-05, en DESIGN-REVIEWS.md | RF-06 | GAS-03, GAS-04 | Sin confirmar no hay ningún gasto ni cambia ningún total; confirmar el mismo mes en dos dispositivos deja un solo gasto; un mes saltado no vuelve a salir, aunque quede uno anterior por confirmar; uno del día 31 cae el último día de febrero y vuelve al 31 en marzo; nadie puede ver ni usar los recurrentes de otro usuario | [`123kjkdufzz`](https://app.clickup.com/t/123kjkdufzz) |
| TAG-04 | **Grupos de etiquetas.** Poner una etiqueta dentro de otra, como «neteja» dentro de «llar», desde la pantalla de etiquetas. El filtro, el resumen por etiqueta y los totales de cada mes cuentan en el grupo los gastos de las etiquetas de dentro, con las reglas de «Grupos de etiquetas», en REQUIREMENTS.md. El máximo de etiquetas de un filtro se cuenta con los grupos ya abiertos. Va antes que TAG-02, INF-02, INF-03 y CSV-02, para que nazcan con los grupos. Diseño: la ronda de TAG-04, en DESIGN-REVIEWS.md | RF-15 | TAG-01, FIL-01, INF-01 | Filtrar por un grupo da los gastos que llevan su etiqueta o alguna de las de dentro, y cada uno suma una sola vez aunque lleve dos; cambiar un grupo cambia también los totales de los meses anteriores; nadie puede incluir en un grupo suyo la etiqueta de otro usuario | [`123kjkdut1a`](https://app.clickup.com/t/123kjkdut1a) |
| GAS-09 | **Artículos de una compra.** Apuntar qué productos lleva un gasto, con su cantidad y su importe si se saben, con las reglas de «Artículos de una compra», en REQUIREMENTS.md. Trae las colecciones `products` y `expense_items`, y una columna más en la exportación a CSV. El gasto y sus artículos se guardan en una sola petición, con la API de lotes de PocketBase: viene apagada y con un máximo de 50 operaciones, y se cambia en los ajustes de cada instancia. Va antes que CSV-02, para que el importador nazca con ellos. El mock no los tiene: su diseño se anota antes en DESIGN-REVIEWS.md | RF-17 | GAS-04, CSV-01 | Añadir, cambiar o quitar artículos no cambia ningún total; si falla uno, la compra no queda a medias; un gasto sin artículos se apunta con los mismos pasos que antes; nadie puede ver ni usar los artículos y productos de otro usuario | [`123kjkdut2a`](https://app.clickup.com/t/123kjkdut2a) |
| FIL-02 | **Búsqueda** por concepto, comercio y nota | RF-21 | FIL-01 | Buscar sin acentos encuentra el texto con acentos, y se combina con los demás filtros | [`123kjkdufzn`](https://app.clickup.com/t/123kjkdufzn) |
| FIL-04 | **Buscar por producto.** El buscador de FIL-02 encuentra también los productos de los artículos, y al elegir uno da sus compras, con la cantidad y el importe sumados. Se combina con los demás filtros y va en la URL. El mock no lo tiene: su diseño se anota antes en DESIGN-REVIEWS.md | RF-26 | GAS-09, FIL-02 | Un producto en los últimos 12 meses dice cuánto se ha comprado y cuánto ha costado; una compra que lo lleva dos veces sale una sola vez; la app dice en cuántas falta la cantidad o el importe | [`123kjkdut2b`](https://app.clickup.com/t/123kjkdut2b) |
| TAG-02 | **Vistas guardadas**: filtros, agrupación y forma de mostrar | RF-12 | FIL-01, INF-01 | «Indispensables» existe como vista y da el mismo criterio en todos los años | [`123kjkdufzk`](https://app.clickup.com/t/123kjkdufzk) |
| INF-02 | **Calendario y tabla de meses por etiquetas** | RF-31, RF-37 | INF-01 | Las cuatro formas de ver usan el mismo filtro y dan el mismo total | [`123kjkdufzq`](https://app.clickup.com/t/123kjkdufzq) |
| INF-03 | **Tendencias** y la librería `libs/shared/chart/ui` | RF-32, RF-33, RF-37 | INF-01 | La media del año en curso usa los meses transcurridos; cada gráfico tiene su tabla | [`123kjkdufzr`](https://app.clickup.com/t/123kjkdufzr) |
| CSV-02 | **Importador de CSV** con asignación de columnas y etiquetas, vista previa y deshacer | RF-61, RF-62, RF-63, RF-64 | CSV-01, TAG-01 | Reimportar lo exportado no crea duplicados ni pierde datos | [`123kjkdufzv`](https://app.clickup.com/t/123kjkdufzv) |
| CSV-03 | **Carga inicial** desde el primer año de la hoja hasta el mes anterior al primero apuntado en la app, una sola vez. Cómo es la hoja está en PRIVATE-SPREADSHEET.md | RNF-03, RNF-05 | CSV-02, PUB-01 | Cada mes y columna de origen cuadra con la suma de sus celdas y ningún gasto queda repetido. Ningún archivo real entra en el repo | [`123kjkdufzw`](https://app.clickup.com/t/123kjkdufzw) |
| PUB-02 | **Accesibilidad, rendimiento y uso sin conexión** de la fase 1 | RNF-07, RNF-09, RNF-11 | GAS-04, INF-03, CSV-02 | Playwright con axe en verde; lista e informes en menos de 1 segundo con 10.000 gastos generados; lo último cargado se consulta en modo avión | [`123kjkdufzy`](https://app.clickup.com/t/123kjkdufzy) |

## Fase 2: ingresos y saldos

Empieza por los saldos: con ellos y los gastos, la app ya estima los ingresos de cada mes sin apuntar ninguno.

| ID | Tarea | Requisitos | Depende de | Terminada cuando | CU |
| --- | --- | --- | --- | --- | --- |
| SAL-01 | **Cuentas y saldos mensuales**, escritos a mano el día 1, con carga única de los antiguos y botón para ocultar importes | RF-40, RF-46 | BAS-03, INF-03, DES-05 | Total, diferencia con el mes anterior y gráfico correctos con datos de prueba; el día 1 la app recuerda que faltan los saldos; los antiguos cuadran con la hoja | [`123kjkdufzt`](https://app.clickup.com/t/123kjkdufzt) |
| SAL-02 | **Ingreso estimado del mes** | RF-42 | SAL-01, CSV-03 | Se presenta como estimación y muestra de dónde sale; hay un valor por mes desde el primer año de la hoja | [`123kjkdug05`](https://app.clickup.com/t/123kjkdug05) |
| ING-01 | **Registrar ingresos**: colección propia, alta rápida, edición, lista y papelera | RF-43 | BAS-03, GAS-03, GAS-04, DES-05 | Un ingreso se apunta con fecha, importe y una etiqueta, y ningún total de gastos cambia | [`123kjkduhc6`](https://app.clickup.com/t/123kjkduhc6) |
| SAL-04 | **Cuadre del mes**: saldo real frente al calculado | RF-44 | SAL-02, ING-01 | La app enseña el cálculo y dice si falta un gasto o un ingreso; pasar dinero entre cuentas no crea diferencia; nada se apunta sin confirmar | [`123kjkduhc7`](https://app.clickup.com/t/123kjkduhc7) |
| ING-02 | **Ingresos, gastos y ahorro** por mes y por año | RF-45 | SAL-02, ING-01, INF-03 | El ahorro es ingresos menos gastos; un mes con ingreso estimado se distingue de uno apuntado; el gráfico tiene su tabla | [`123kjkduhc8`](https://app.clickup.com/t/123kjkduhc8) |
| ING-03 | **Ingresos en el CSV**: exportar, reimportar y extractos de banco | RF-66 | CSV-02, ING-01 | Lo que entra en un extracto se puede guardar como ingreso; reimportar lo exportado no crea duplicados | [`123kjkduhc9`](https://app.clickup.com/t/123kjkduhc9) |

## Fase 3: mejoras

El orden se decide con la app en uso. La propuesta es empezar por los tickets.

| ID | Tarea | Requisitos | Depende de | Terminada cuando | CU |
| --- | --- | --- | --- | --- | --- |
| TIC-01 | **Capturar y guardar tickets**: foto, imagen o PDF | RF-50, RF-54 | GAS-03, DES-04 | La imagen se reduce, pierde la ubicación y solo la abre su propietario | [`123kjkdug06`](https://app.clickup.com/t/123kjkdug06) |
| TIC-02 | **Leer el ticket con Claude** desde un hook de PocketBase | RF-51, RNF-14 | TIC-01 | Clave solo en el servidor, límite diario y comparación de Opus y Haiku con 30 tickets | [`123kjkdug07`](https://app.clickup.com/t/123kjkdug07) |
| TIC-03 | **Revisar el ticket antes de guardar** | RF-52, RF-53, RF-55 | TIC-02 | Nada se guarda sin confirmar; si la lectura falla o no se quiere esperar, queda el formulario con la imagen | [`123kjkdug08`](https://app.clickup.com/t/123kjkdug08) |
| TIC-04 | **Bandeja de tickets pendientes** | RF-56 | TIC-03 | Varios tickets subidos a la vez se revisan uno a uno | [`123kjkdug0c`](https://app.clickup.com/t/123kjkdug0c) |
| TIC-05 | **Artículos desde el ticket.** Las líneas que lee Claude pasan a ser los artículos del gasto | RF-57 | GAS-09, TIC-03 | Se revisan con el resto antes de guardar; una línea asignada a un producto se reconoce sola en el ticket siguiente; una que no se entiende se puede quitar | [`123kjkdut2d`](https://app.clickup.com/t/123kjkdut2d) |
| GAS-06 | **Editar varios gastos a la vez** | RF-05 | GAS-04 | Añadir o quitar una etiqueta en bloque se puede deshacer | [`123kjkdug00`](https://app.clickup.com/t/123kjkdug00) |
| GAS-07 | **Crear gastos sin conexión** y sincronizarlos | RNF-11 | GAS-03 | Un gasto creado en modo avión llega una sola vez al recuperar la red | [`123kjkdug09`](https://app.clickup.com/t/123kjkdug09) |
| GAS-08 | **Más opciones para los recurrentes.** Pausarlos, acabarlos en una fecha o tras un número de veces, otras frecuencias e importes que cambian | RF-16 | GAS-05, DES-04 | Uno a plazos se acaba solo; al reanudar uno en pausa no se proponen los meses que estuvo parado; uno de importe variable no se confirma sin revisar el importe | [`123kjkdut29`](https://app.clickup.com/t/123kjkdut29) |
| TAG-03 | **Fusionar y sugerir etiquetas** | RF-11, RF-14 | TAG-01 | Fusionar conserva todos los gastos; la sugerencia, también al importar, nunca se aplica sola | [`123kjkdug01`](https://app.clickup.com/t/123kjkdug01) |
| FIL-03 | **Filtros por comercio, método de pago y ticket** | RF-25 | FIL-01, TIC-01 | Se combinan con el resto y van en la URL | [`123kjkdug02`](https://app.clickup.com/t/123kjkdug02) |
| INF-04 | **Comparar periodos** | RF-34 | INF-03, DES-04 | Mes o año frente al anterior y a la media; un mes a medias se compara con los mismos días | [`123kjkdug03`](https://app.clickup.com/t/123kjkdug03) |
| INF-05 | **Presupuestos** por etiqueta o vista | RF-35 | TAG-02, DES-04 | Avisa al 80 % y al 100 % | [`123kjkdug04`](https://app.clickup.com/t/123kjkdug04) |
| INF-06 | **Avisos de importes fuera de lo habitual** | RF-36 | INF-03 | El aviso muestra la media con la que compara y se puede descartar | [`123kjkdug0a`](https://app.clickup.com/t/123kjkdug0a) |
| INF-07 | **Informe por producto**, con el cambio de nombre y la unión de productos | RF-38 | FIL-04, DES-04 | Las cifras de un producto son las mismas que al buscarlo; el precio medio usa solo las compras con cantidad e importe; juntar dos productos conserva todas sus compras | [`123kjkdut2c`](https://app.clickup.com/t/123kjkdut2c) |
| SAL-03 | **Previsión de saldo** | RF-41 | SAL-01, GAS-05 | La previsión se distingue del saldo real y se puede escribir a mano | [`123kjkdug0b`](https://app.clickup.com/t/123kjkdug0b) |
| CSV-04 | **Plantillas de extractos bancarios** y cobros con días de retraso | RF-65, RF-67 | CSV-02 | Una plantilla guardada importa el siguiente extracto sin volver a asignar columnas; un gasto ya apuntado se reconoce aunque el banco lo cobre 4 días después | [`123kjkdug0d`](https://app.clickup.com/t/123kjkdug0d) |

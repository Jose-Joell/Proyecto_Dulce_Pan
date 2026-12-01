# DulcePan — Etapa 2A · Parte 1: Inspección y plan de QA

**Fecha:** 30 de noviembre de 2026 · **Alcance de esta entrega:** solo Parte 1 (inspección y planificación) · **Estado:** plan para revisión; la Parte 2 no ha comenzado.

> **Lo que este documento NO es.** No hay ninguna suite escrita ni ejecutada. Todos los casos de la matriz (§9) están en estado **PENDIENTE**. Lo único ejecutado en esta parte son dos comprobaciones exploratorias de entorno y de semilla, descritas con sus resultados reales en el Apéndice A. El proyecto original no se modificó (hashes en §10).

## 1. Resumen ejecutivo

- **Qué se recibió.** El paquete de continuidad con instrucciones, decisiones, Documento Maestro, auditoría de la Etapa 1, el prompt anterior (solo antecedente), dos fragmentos de QA truncados y el proyecto fuente (`dulcepan/index.html` y `dulcepan/README.md`). Los hashes del manifiesto coinciden con los archivos recalculados.
- **Estado real del QA anterior.** Existe únicamente como fragmentos y resultados mostrados en el chat. **No se recibió ninguna suite guardada, carpeta `qa/`, resultado ni ZIP de QA.** Los conteos históricos (58 casos: 30 REG, 17 DEF, 9 FUT, 2 NOVERIF) son antecedentes no verificados y no se usan como meta ni como línea base.
- **Qué es el prototipo (leído completo, 638 líneas).** Una SPA de un solo archivo en HTML/CSS/JS nativo, sin dependencias salvo la hoja de Google Fonts, con estado global `S` persistido en `localStorage` bajo `dulcepan.v1`. No hay `fetch`, XHR, WebSocket ni `sendBeacon` (0 coincidencias).
- **Entorno.** Node 22.23.5, Playwright 1.63.0 (Node y Python) y Chromium 157.0.8103.78 ya disponibles; no se instaló nada. Un contexto aislado abrió la app por `file://` sin errores de JavaScript. Solo hay familia Chromium, y la red está deshabilitada.
- **Hallazgo nuevo con impacto directo en el diseño de las pruebas.** La semilla **no es determinista respecto a la hora del día**: la generación de las ventas de «hoy» depende de la hora actual (l. 165) y altera la secuencia aleatoria posterior. Con reloj fijo es idéntica entre cargas; con relojes distintos varía (1 838 / 1 850 / 1 870 ventas a las 03:00 / 10:00 / 18:00). Por eso no se podrán fijar cifras como «1 857 ventas» o «RD$ 14,299» sin controlar el reloj. Los pedidos DP-1068 a DP-1071 sí son estables (§6.3).
- **Matriz propuesta.** 91 casos ejecutables de comportamiento (63 REG y 28 DEF, de los cuales 13 llevan ⚑ «por confirmar»), 15 sondas de criterios futuros (FUT), 5 limitaciones NOVERIF y 6 controles de infraestructura para la Parte 2. Cada caso está asignado a una parte (§9, §11).
- **Contraste con la auditoría.** Las afirmaciones revisadas por lectura de código se confirman; hay cuatro discrepancias menores (semilla no determinista, «45 días» frente a 46, una coincidencia de «producción» frente a «0», y el ID huérfano «H-17»). Ningún resultado «PROBADO» de la auditoría se dio por reproducido: eso corresponde a las partes 3 a 7 (§6).

## 2. Paquete recibido y fuentes de verdad

Se leyeron completos `LEEME_PRIMERO.txt` e `INSTRUCCIONES_PARA_CLAUDE.md`, y todos los documentos de contexto indicados. Orden de prioridad aplicado ante contradicciones (el definido en las instrucciones): Registro de Decisiones → Documento Maestro → Auditoría → Nota de estado QA → Fragmentos → Prompt anterior → código.

| Archivo del paquete | Papel | Bytes |
|---|---|---:|
| `LEEME_PRIMERO.txt` | Guía rápida | 1,710 |
| `INSTRUCCIONES_PARA_CLAUDE.md` | Reglas y plan por partes | 10,264 |
| `PROMPT_INICIAL_PARA_CLAUDE.txt` | Prompt de arranque | 751 |
| `MANIFIESTO_CONTENIDO.md` | Manifiesto y hashes | 1,720 |
| `NOTA_ESTADO_QA_ANTERIOR.md` | Estado real del QA previo | 1,469 |
| `contexto/DulcePan_Registro_Decisiones_Etapa2_v1.md` | Decisiones aprobadas (prioridad 1) | 17,088 |
| `contexto/DulcePan_Documento_Maestro_v1.md` | Alcance y requerimientos (prioridad 2) | 25,604 |
| `contexto/Informe_Auditoria_Etapa1.txt` | Auditoría Etapa 1 (prioridad 3) | 39,234 |
| `contexto/PROMPT_ANTERIOR_REFERENCIA_NO_EJECUTAR.txt` | Antecedente; no ejecutar | 8,754 |
| `referencia_chat/DulcePan_Fragmentos_QA_compartidos.md` | Fragmentos A y B truncados | 7,462 |
| `proyecto/dulcepan-proyecto.zip` | Proyecto fuente (ZIP interior) | 23,294 |

**Compatibilidad de los fragmentos con el código actual (comprobada por lectura, no ejecutada).** El Fragmento A usa `#roleSel`, `nav#nav button[data-v]`, `.pt[data-v]`, `[data-in="posBranch"]`, `[data-in="cashIn"]`, `[data-act="confirmSale"]`, `pre.rc` y `#toast`; todos existen en el código. Su mapa `ROLES` coincide con la constante `ROLES` (l. 505) y el título `DulcePan Gestión` coincide con `<title>`. Su ruta relativa `../../../dulcepan/index.html` presupone que `qa/` es hermana de `dulcepan/`, que es la estructura propuesta en este plan. Ambos fragmentos terminan truncados (en `pre.rc` y en el título de T01) y no se reutilizan como código: solo como referencia conceptual.

## 3. Inventario de archivos y estructura observada

**ZIP interior (`proyecto/dulcepan-proyecto.zip`, 23,294 bytes).** Contiene exactamente dos archivos, ambos con fecha 22-nov-2026 13:06; no contiene carpeta `qa/`, `package.json`, pruebas ni resultados.

| Archivo | Bytes | Líneas | SHA-256 |
|---|---:|---:|---|
| `dulcepan/index.html` | 67,086 | 638 | `47ec2b716534fd2b08be68d278a580d33368fc8ad410d0fd5a7785ba9bb5d0a6` |
| `dulcepan/README.md` | 2,219 | 43 | `e8536103fe65df047eaa259c2a08ed8f7a23b7d05f3e0ba05e05084abc78a292` |

**Mapa de `index.html` por líneas** (verificado con `grep -n`):

| Líneas | Contenido |
|---|---|
| 1-7 | `<head>`: `lang="es"`, viewport, `<title>DulcePan Gestión</title>`, hoja de Google Fonts (l. 7) |
| 8-98 | CSS (variables de color l. 10-12, `.kpi b` l. 47, `:focus-visible` l. 26, `prefers-reduced-motion` l. 96) y regla `[hidden]` |
| 99-115 | Cierre de `<head>` y marcado: `header` con `#roleSel`, `#brSel`/`#brWrap`, botón Datos; `#banner`, `nav#nav`, `main#view`, `#modal`, `#toast` |
| 116-635 | Un único `<script>` con una IIFE (l. 117-634) |
| 118-137 | Constantes (`KEY`, `SLA`, `SECTORS` l. 128, `ST` l. 129, `REASONS` l. 132), `esc` (l. 120), `fmt` (l. 121), generador `rng` |
| 138-203 | `seed(clean)`: sucursales, 23 productos, stock, clientes, ventas de 46 días, 40 pedidos |
| 204-207 | `S=load()`, estado de interfaz `U`, `save()` (únicos usos de `localStorage`) |
| 208-268 | Selectores y reglas: `setStock` 225, `makeSale` 226, `pickDriver` 233, `pushMsg` 234, `newOrder` 238, `advance` 244, `cancelOrder` 250, `move` 255, `suggestions` 257 |
| 269-503 | Vistas: gráficos 269, Resumen 286, Caja 323, Pedidos 371, Mi ruta 389, Inventario 404, Clientes 423, Reportes 436, Requerimientos 464, Portal 489 |
| 504-529 | `ROLES` 505, `TABS`, `VIEWS`, `banner` 508, `modal` 514, `render` 517, `commit` 528 |
| 530-601 | Acciones `A` (l. 541-601) |
| 602-634 | Listeners, manejadores de entrada `IN` (l. 609), refresco de 30 s (l. 629) y arranque |

Métricas: 21 líneas de más de 400 caracteres (la mayor, 968); 0 `<h1>`; 0 `data-testid`; 27 `id` distintos; 23 valores de `data-act`; 21 de `data-in`.

## 4. Herramientas disponibles y limitaciones del entorno

| Herramienta | Estado observado |
|---|---|
| Node.js / npm | v22.23.5 / 10.9.9 (`npm` imprime un error de configuración de `.npmrc` sin relación con este trabajo; no se instaló nada) |
| Playwright (Node) | 1.63.0, resuelto con `require('playwright')` sin `package.json` |
| Playwright (Python) | 1.63.0 (no se usará; se mantiene Node, como el fragmento heredado) |
| Chromium | 157.0.8103.78; `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` con `chromium`, `chromium_headless_shell` y `ffmpeg` |
| API de reloj | `page.clock` presente y funcional con la app (Apéndice A.2) |
| Accesibilidad | `page.accessibility` **no existe** en esta versión; sí `locator.ariaSnapshot()`. El nombre accesible se calculará por DOM (aproximación; se informará como tal) |
| Sistema | Zona horaria del contenedor: **UTC**. `sha256sum`, `zip`, `unzip`, Python 3.12.3 |
| Red | Deshabilitada por configuración; el comando de prueba no obtuvo respuesta. Las pruebas bloquean de todas formas las fuentes de Google |

**Limitaciones.** Solo Chromium (sin Firefox ni WebKit); sin dispositivo físico, lector de pantalla ni impresión; sin navegación a enlaces externos (WhatsApp, Maps); sin permisos de portapapeles verificados; tipografías reales no disponibles (se usa el *fallback* del sistema); sin backend. Estos puntos pasan a NOVERIF (§9.7).

## 5. Resumen de módulos y flujos existentes (observado en el código)

**Roles (`ROLES`, l. 505).** `dueno`: Resumen, Caja, Pedidos, Inventario, Clientes, Reportes, Requerimientos · `cajera`: Caja, Pedidos, Inventario, Clientes · `rep:Jhonny` y `rep:Yeison`: Mi ruta · `contador`: Reportes · `cliente`: Mis pedidos. El rol vive en `S.ui.role` y se cambia con `#roleSel`; ningún manejador `A.*` consulta el rol. No existe Encargado de inventario.

| Pestaña (id) | Funciones | Acciones y selectores relevantes |
|---|---|---|
| Resumen `dash` | `vDash` (292), `lineChart` (272), `prodStats` | `[data-in=prodSort]`, `[data-in=branch]`; sin período |
| Caja `caja` | `vPOS` (329), `renderGrid` (333), `renderCart` (342), `calcCart` (324), `receipt` (359), `A.confirmSale` (550) | `[data-in=posBranch]`, `#q`, `.chip`, `.pt[data-v]`, `[data-act=qty]`, `[data-act=mode]`, `[data-in=custId]`, `[data-in=cashIn]`, `[data-in=pay]`, `[data-act=confirmSale]`, `pre.rc` |
| Pedidos `delivery` | `vDeliv` (379), `oCard` (372) | `[data-act=adv]`, `[data-act=cancelAsk]`, `[data-act=cancelDo]`, `#cr`, `[data-in=odrv]` |
| Mi ruta `ruta` | `vRuta` (394), `timeline` (390) | mismos `adv`/`cancelAsk` («No pude entregar» = cancelación), enlaces Maps/WhatsApp |
| Inventario `inv` | `vInv` (405), `openMove` (418), `suggestions` (257), `A.doMove` (574) | `[data-act=mv]`, `#mvT #mvP #mvB #mvTo #mvQ #mvR`, `[data-act=applySug]` |
| Clientes `cli` | `vCli` (425), `custStats` (424), `A.addCust` (586) | `#ncN #ncP #ncA #ncS`, `[data-in=custQ]`, `#custRows` |
| Reportes `rpt` | `vRpt` (448), `range` (437), `csvOf` (443) | `[data-in=period]`, `#csv`, `[data-act=copyCsv]` |
| Requerimientos `req` | `vReq` (483), constante `REQ` (465) | tabla de 17 filas (12 RF + 5 RNF del curso) |
| Mis pedidos `pedir` | `vPedir` (490), `A.cOrder` (591) | `[data-in=cSector]`, `[data-in=cAddr]`, `[data-act=cq]`, `[data-in=cPay]`, `[data-in=trackCode]`, `#trackOut` |
| Transversal | `render` (517), `modal` (514), `toast`, `openData` (537), `banner` (508) | `[data-act=openData]`, `[data-act=resetDo]`, `[data-act=closeModal]`, `#toast`, `#banner`, `#modal` |

**Reglas de negocio presentes en el código (candidatas a REG, siempre que no contradigan el Registro).**
- Venta de mostrador: `makeSale` + `setStock` al confirmar; ITBIS incluido `total*18/118`; puntos `floor(total/10)`; canje de 100 puntos por −RD$ 50 solo en mostrador.
- Domicilio (RN-02): `newOrder` descuenta stock al crear; `advance` hasta `entregado` genera una venta `ch:'delivery'` (RN-03) sin volver a descontar.
- Estados: `recibido → preparando → listo → ruta → entregado`, más `cancelado` con motivo (5 en `REASONS`); `cancelOrder` devuelve **todas** las cantidades y se protege con `if(!active(o))return`.
- Parámetros fijos en código: SLA 45 min, 8 sectores con sucursal y tarifa (100-170), niveles Plata/Oro desde RD$ 5 000/15 000, inactivo > 30 d, `moves` limitado a 60 y `msgs` a 40, refresco de 30 s.
- Semilla: 3 sucursales (`b1` Naco, `b2` Villa Mella, `b3` Herrera), 23 productos, 8 clientes, 40 pedidos (34 históricos y 6 explícitos: DP-1068 a DP-1071 activos, DP-1072 entregado, DP-1073 cancelado). Stock fijado a mano: `b2.p12=0`, `b3.p07=3`, `b1.p12=34`, `b3.p12=24`.

**Convención de nombres.** El Registro (DEC-07) fija Centro, Norte y Este; el código usa Naco, Villa Mella y Herrera. Para no mezclar ambos asuntos, las pruebas identificarán sucursales por **id** (`b1`-`b3`) y leerán el nombre del estado; el cambio de nombres es el criterio FUT-01.

## 6. Contraste entre la auditoría y el código

Método de esta parte: lectura completa del código y `grep`. **No se re-ejecutó** ninguno de los 30 flujos «PROBADO» de la auditoría; su reproducción corresponde a las partes 3 a 7.

### 6.1 Hallazgos de la auditoría y su estado tras la Parte 1

| Hallazgo | Verificación en la Parte 1 | Caso que lo confirma |
|---|---|---|
| H-01 Sin capa de datos | **Confirmado por lectura**: las vistas leen `S` y acciones/reglas lo mutan; `localStorage` solo aparece en `load`/`save` (l. 205, 207) | FUT-14 |
| H-02 Faltan producción, caja y bitácora | **Confirmado por grep**: 0 de «bitácora», «apertura», «fondo», «incidencia», «encargado»; 1 de «producción» (en «Entrada (compra o producción)») | FUT-02/03/04/07 |
| H-03 Roles solo visuales | **Confirmado por lectura**: `ROLES[].t` solo oculta pestañas; `A.*` no consulta el rol. «Cajera ejecuta merma» queda por reproducir | FUT-07/08 |
| H-04 Cancelar pedido sembrado infla stock | **Confirmado por lectura**: `mk()` (l. 180-189) no llama `setStock` y `cancelOrder` suma siempre. No reproducido en ejecución | PED-08 |
| H-05 Delivery sembrado sin ventas | **Confirmado por lectura**: la semilla solo crea ventas `ch:'caja'` | PED-09 |
| H-06 Sucursal inconsistente | **Confirmado por lectura**: Caja usa `U.posBranch`; el portal usa `SECTORS[...].b` | CAJ-13 |
| H-07 Requerimientos chocan con el Maestro | **Confirmado por lectura** (`REQ`, l. 465-482; «cierre fiscal» en l. 472) | LEN-01, LEN-04 |
| H-08 Pestañas se pisan; estado parcial rompe la app | **Plausible por lectura** (`load` acepta cualquier objeto con `v===1`; `save` reescribe todo). Por reproducir | CDN-10, CDN-11 |
| H-09 Accesibilidad | **Parcial por lectura**: etiquetas `.fld label` sin `for`; modal sin `aria-labelledby`; `nav` sin roles; 0 `<h1>`. El recuento de 24 controles sin reproducir | ACC-01 a ACC-05 |
| H-10 Reportes incompletos | **Parcial**: el rango de «Mes anterior» existe; el recuento de 17 días depende de la semilla | RPT-05, FUT-11 |
| H-11 Resumen sin período ni actividad; alertas truncadas | **Confirmado por lectura** (`alerts.slice(0,8)`, l. 317) | DSH-04, FUT-12 |
| H-12 Diseño y contraste | **Confirmado** que la paleta difiere de la aprobada (`--accent:#A8590E`, `--bg:#F4F6F4`); los ratios no se recalcularon | FUT-13, ACC-08 |
| H-13 KPI pegados / montos partidos | **Plausible por lectura**: `.kpi b` sin `display` (inline) y `fmt` con espacio normal. Por reproducir | RES-03, RES-04 |
| D.2 (inferidos por lectura) | **Confirmados por lectura**: reasignar sin historial (`IN.odrv`); `makeSale` usa precios vigentes; «Por forma de pago» suma `total+fee` y el KPI solo `total`; interpolaciones sin `esc`; `cancelAsk` falla si el pedido no existe; «Cerrados hoy» filtra por `o.ts` | PED-10, RPT-06 (y notas) |

### 6.2 Discrepancias y observaciones nuevas (señaladas, no resueltas)

1. **«Semilla determinista» (A, B.4) es inexacta.** `seed` usa `rng(20081122)`, pero para `d===0` el número de ventas depende de la hora actual (l. 165) y cada venta consume números aleatorios; por tanto las ventas y los pedidos históricos cambian con la hora. Comprobado en ejecución (Apéndice A.2). Consecuencia: las cifras de la auditoría (1 857 ventas, RD$ 14,299, «Mes anterior = 17 días») son ilustrativas y no reproducibles sin reloj fijo.
2. **README «45 días de ventas» frente a 46 días calendario** en el código (`for(let d=45;d>=0;d--)`, l. 161). Diferencia menor; no se corrige.
3. **«0 coincidencias de producción» (A, H-02) frente a 1 real** («Entrada (compra o producción)»). La propia auditoría lo recoge en RF-10; es solo imprecisión de redacción.
4. **ID huérfano.** La auditoría cita «H-17» (D.1 #19, consulta de pedidos ajenos) pero su tabla de hallazgos termina en H-13. Se interpreta como el hallazgo del portal; pendiente de aclarar (§12).
5. **Observaciones nuevas por lectura (marcadas ⚑):** el pago en efectivo sin «Efectivo recibido» se confirma sin validar (l. 560-561, CAJ-14); el validador de teléfono usa `<10` y por tanto acepta 11 o más dígitos aunque el mensaje dice «10 dígitos» (l. 587, CLI-08); `load` descarta un estado con `v` distinto de 1 y el primer `save` lo sobrescribe (CDN-13).
6. **Confirmación positiva:** `cancelOrder` es idempotente a nivel de estado (guarda `!active(o)`), lo que sustenta la regla «liberar una sola vez» para un pedido con reserva real (PED-07); el defecto es la cancelación de pedidos **sin** reserva (PED-08).
7. **Registro frente a código.** Producción, caja, bitácora, incidencia/reintento, recuperable/merma, Encargado de inventario, sucursales Centro/Norte/Este, estado «Confirmado» y paleta aprobada son decisiones **aprobadas pero no implementadas**: se tratan como FUT y no como defectos. Requieren decisión del equipo si se desea reclasificarlas (§12).

### 6.3 Estabilidad de la semilla (resumen del sondeo A.2)

Con el mismo reloj fijo, dos cargas dieron estados idénticos. Con horas distintas el número de ventas cambió y los pedidos históricos (DP-1034 a DP-1067) también. Los seis pedidos explícitos se mantuvieron: DP-1068 (recibido, c1: 2 × p12 + 2 × p20), DP-1069 (preparando), DP-1070 (listo), DP-1071 (ruta); `cnt.order=1073`. Esto permite casos exactos sobre esos pedidos y obliga a usar aserciones relativas (recomputadas desde `dulcepan.v1`) para ventas e históricos.

## 7. Criterios de clasificación de resultados

**Estados de ejecución (por caso).** **EJECUTADA**: corrió en este entorno y su resultado está guardado. **NO EJECUTADA**: escrita pero no corrida. **PENDIENTE**: aún no escrita o no autorizada. Hoy todos los casos están PENDIENTE.

| Tipo | Qué afirma el caso | Si la aserción… | Etiqueta en el informe |
|---|---|---|---|
| **REG** | Comportamiento que existe y debe conservarse | pasa | REGRESIÓN APROBADA |
| | | falla | FALLO DE REGRESIÓN (bloquea refactorizar) |
| **DEF** | El comportamiento **correcto** según una fuente citada (Registro, Maestro o hallazgo reproducible) | falla | DEFECTO REPRODUCIDO |
| | | pasa | DEFECTO NO REPRODUCIDO (se revisa; no se da por corregido sin análisis) |
| **FUT** | Capacidad aprobada que aún no existe; el caso es una **sonda** que registra evidencia de ausencia | — | CRITERIO FUTURO; nunca cuenta como éxito ni como fallo. Se convierte en REG al implementarse |
| **NOVERIF** | No ejecutable por límite del entorno | — | NO VERIFICADO, con motivo |

**Reglas.**
1. **DEF frente a FUT:** DEF = algo que existe y produce un resultado incorrecto. FUT = una capacidad aprobada que falta. Por eso «movimientos sin usuario» y «cajera registra merma» son FUT, no DEF.
2. **⚑ (por confirmar):** el comportamiento esperado no está definido en un documento aprobado (regla «propuesta», hallazgo nuevo o decisión abierta). El caso se ejecuta para documentar, se informa como «DEFECTO REPRODUCIDO (por confirmar)» y **no** pasa a REG ni se descarta sin decisión del equipo.
3. Un caso **no cambia de tipo para pasar**. Un DEF corregido se promueve a REG en la etapa que lo corrija.
4. Todo REG falla además si aparece un `pageerror` o un `console.error` (salvo el bloqueo de fuentes deliberado), salvo casos declarados con errores esperados (CDN-10).
5. Cada resultado guarda: ID, tipo, etiqueta, detalle, duración, comando, versiones (Node, Playwright, Chromium), fecha y hashes inicial/final.
6. Las siglas de las columnas «Fuente» son: **A.** = informe de auditoría (A.D.1 #n = sección D.1, prueba n; A.E.n = sección E, punto n; A.G = sección G); **RN-/DEC-/RF-/RNF-** = Registro y Maestro; **H-** = hallazgo de la auditoría; **l.** = línea de `index.html`.

## 8. Aislamiento de datos y riesgos de prueba

**Estrategia de aislamiento.**
- Un **contexto de navegador nuevo por caso** (perfil y `localStorage` vacíos, descartables); para CDN-11 se usan dos páginas del mismo contexto, a propósito.
- Las pruebas abren `dulcepan/index.html` por `file://` **solo para lectura**; nunca escriben en `dulcepan/` ni en `uploads/`. Las pruebas destructivas o de mutación usan copias en `qa/work/` con su hash registrado.
- **Reloj fijo** con `page.clock.install({time})` antes de cargar y **zona horaria explícita** en el contexto (propuesta: `America/Santo_Domingo`; el contenedor es UTC).
- Bloqueo de Google Fonts y registro de todas las peticiones; ninguna navegación a enlaces externos (solo se leen los `href`); los `popup` se cierran y se cuentan.
- Guarda de integridad: SHA-256 de `index.html` y `README.md` al inicio y al final de cada ejecución; el ejecutor aborta si difieren.

| Riesgo | Efecto | Mitigación |
|---|---|---|
| Semilla dependiente de la hora (§6.2.1) | Aserciones exactas inestables | Reloj fijo; aserciones relativas recomputadas desde `dulcepan.v1`; no fijar 1 857 ni RD$ 14,299 |
| Zona horaria UTC frente a la del equipo | `sd()` y `range()` usan hora local; cambian los límites de «hoy» | `timezoneId` explícito y documentado; caso de medianoche (PED-10) |
| Selectores sin `data-testid` y `localStorage` con forma interna | Las pruebas se romperán al modularizar o introducir `DataService` | Selectores y lectura de estado centralizados (`sel.js`, `state()`); separar «contrato de comportamiento» (sobrevive) de «contrato de implementación» (se adapta); PER-02 documenta la forma actual |
| Toast de 2,8 s, re-render por tecla, refresco de 30 s | Lecturas inestables | Leer de inmediato; con `page.clock` avanzar el tiempo explícitamente; ACC-05 con `fastForward` (variante real de 31 s opcional) |
| Dos pestañas (H-08) | Orden no determinista entre A y B | Secuencia fija A→B y comprobación del estado final |
| Enlaces externos y portapapeles | Efectos reales o fallos de permisos | No hacer clic en enlaces `_blank`; verificar `href`; copiar queda en NOVERIF parcial |
| API de accesibilidad limitada (§4) | Falsos positivos en nombre accesible | Cálculo DOM documentado como aproximación; `ariaSnapshot` como apoyo |
| Casos largos (61 movimientos, 16 × 3 combinaciones, 31 s reales) | Ejecuciones lentas y pérdida de avance | Lotes por parte; filtros `QA_ONLY` y `QA_SLOW`; guardar resultados tras cada lote |
| Resultados históricos no verificados | Tomarlos como línea base | No se usan; este plan cuenta sus propios casos |
| Casos ⚑ | Convertir hipótesis en reglas | Regla 2 de §7 y confirmación en §12 |
| Reproducción de DEF atada a datos (p. ej. DP-1068) | Falsos «no reproducido» si cambia la semilla | Ids 1068-1071 estables (§6.3); validar precondición dentro del caso |

## 9. Matriz inicial de pruebas

**Leyenda de precondiciones.** **L** = contexto nuevo con `localStorage` vacío y semilla cargada con reloj fijo · **R** = reloj controlado con `page.clock` · **2P** = dos páginas del mismo contexto · **X** = estado de `localStorage` o `setItem` alterado por un script de inicio · **COPIA** = copia descartable en `qa/work/`. Prioridad: Alta (protege el comportamiento central o un defecto crítico), Media, Baja.

**Totales propuestos:** 91 casos de comportamiento (63 REG + 28 DEF; 13 DEF con ⚑) · 15 FUT · 5 NOVERIF · 6 de infraestructura. Prioridad de los 91 casos: 42 altas, 32 medias, 17 bajas. Estos conteos son propuestas del plan, no resultados. **Las frases «hoy …» y las cifras entre paréntesis describen lo que reporta la auditoría o lo que se infiere del código; ninguna se reprodujo en esta parte.**

### 9.1 Parte 3 — Carga, datos, roles y navegación (13 casos)

| ID | Objetivo | Tipo | Prio. | Precondiciones / datos | Evidencia esperada | Fuente |
|---|---|---|---|---|---|---|
| CDN-01 | Carga inicial sin errores: título, rol por defecto «Don Rafael · Dueño», 7 pestañas | REG | Alta | L | title; 0 pageerror; 0 consoleError (salvo fuentes bloqueadas); lista de pestañas | l. 6, 517-527; A.B.1 |
| CDN-02 | Sin peticiones de red inesperadas: la única URL externa es la hoja de Google Fonts | REG | Alta | L | Lista de requests; 0 hosts fuera de `fonts.googleapis.com` | Línea 7; grep: 0 fetch/XHR/WebSocket |
| CDN-03 | Matriz de roles: cada uno de los 6 roles muestra exactamente sus pestañas y cada pestaña renderiza sin error | REG | Alta | L | Por rol: pestañas observadas = `ROLES[].t`; 0 pageerror | Línea 505; A.D.1 #2 |
| CDN-04 | Cambiar de rol abre su primera pestaña; rol y pestaña persisten tras recargar | REG | Media | L | Pestaña activa; `ui.role`/`ui.tab` en `dulcepan.v1` tras `reload` | `IN.role`, `render` (l. 517, 610) |
| CDN-05 | `nav` vacío en roles de una sola pestaña; `#brWrap` visible solo en Resumen, Pedidos y Reportes | REG | Baja | L | `#nav` sin hijos; atributo `hidden` de `#brWrap` por pestaña | `render` (l. 517-527) |
| CDN-06 | Datos → «Restaurar datos de ejemplo»: exige doble confirmación y restaura la semilla (23 productos, 8 clientes, 40 pedidos, ventas > 0) | REG | Alta | L + una venta previa | Primer clic cambia a «Confirmar…» sin tocar datos; segundo restaura; conteos del estado | `openData`, `resetDo` (l. 537, 599) |
| CDN-07 | Datos → «Empezar limpio»: 0 ventas/clientes/pedidos, 23 productos; todas las pestañas sin error; portal avisa que falta la clienta de ejemplo | REG | Alta | L | Conteos en `dulcepan.v1`; 0 pageerror en recorrido; texto del aviso | `seed(true)`, `vPedir` (l. 138, 490) |
| CDN-08 | Aviso «Datos de ejemplo…» visible en cada carga y «Entendido» lo oculta hasta recargar | REG | Baja | L | `#banner` antes/después del clic y tras `reload` | `banner`, `U.noteOff` (l. 508) |
| CDN-09 | `localStorage.setItem` forzado a fallar muestra «No se pudo guardar…» y el banner se retira al recuperarse | REG | Alta | L + script de init que lanza en `setItem` | Texto del banner; ausencia tras restaurar `setItem` | `save` (l. 207); A.D.1 #23 |
| CDN-10 | Estado parcial `{v:1,branches:[],products:[]}` en `localStorage`: la app debe arrancar utilizable (hoy TypeError y pantalla en blanco) | DEF | Alta | X: `localStorage` precargado antes de la app | pageerror (esperado ninguno); `#view` con contenido | H-08; `load` (l. 205); A.D.1 #24 |
| CDN-11 | Dos pestañas del mismo contexto: A vende, B (estado previo en memoria) vende → deben persistir 2 ventas nuevas (hoy se pierde 1) | DEF | Alta | L + 2P | Conteo de `sales` tras ambas ventas = base + 2 | H-08, F-4; A.D.1 #22 |
| CDN-12 | La carga inicial persiste la semilla (hoy `localStorage` queda vacío hasta la primera acción) | DEF⚑ | Media | L | `getItem('dulcepan.v1')` tras `goto` | F-4; A.D.1 #1; ningún documento aprobado lo exige |
| CDN-13 | Un estado guardado con `v` distinto de 1 no debe sobrescribirse en silencio al primer guardado | DEF⚑ | Baja | X: `{v:2,…}` precargado | Valor original conservado o respaldado tras una acción | F-4; `load` descarta y `save` reemplaza (l. 205-207) |

### 9.2 Parte 4 — Caja, ventas, pagos y recibos (14 casos)

| ID | Objetivo | Tipo | Prio. | Precondiciones / datos | Evidencia esperada | Fuente |
|---|---|---|---|---|---|---|
| CAJ-01 | Carrito: agregar, ±, quitar; subtotal, ITBIS incluido (18/118) y total correctos | REG | Alta | L | Textos de `#cart`; cálculo independiente en el test | `calcCart`, `renderCart` (l. 324, 342) |
| CAJ-02 | Límite por stock: producto con 3 unidades se deshabilita al 4.º; agotado no se puede agregar; «+» respeta stock | REG | Alta | L (Quipe Herrera = 3; Tres leches Villa Mella = 0) | Atributo `disabled` de `.pt`; cantidad máxima en carrito | `renderGrid`, `A.qty` (l. 333, 545); A.D.1 #5 |
| CAJ-03 | Efectivo insuficiente: «El efectivo recibido no alcanza»; sin venta y sin cambio de stock | REG | Alta | L | `#toast`; `sales.length` y stock sin cambios | `A.confirmSale` (l. 550-561); A.D.1 #3 |
| CAJ-04 | Venta en efectivo: cambio calculado, modal «Venta registrada», ventas +1, stock −cantidad exactamente una vez, carrito vacío | REG | Alta | L | `pre.rc`; stock antes/después; `sales.length` | `confirmSale`, `makeSale` (l. 226); RF-03/04 |
| CAJ-05 | Contenido del recibo: sucursal, número `F-######`, líneas, ITBIS, total, forma de pago, recibido/cambio | REG | Media | L | Texto de `pre.rc` contra la venta guardada | `receipt` (l. 359) |
| CAJ-06 | Tarjeta y Transferencia: no exigen efectivo, no muestran el campo, la venta guarda el `pay` correcto | REG | Media | L | Presencia de `[data-in=cashIn]`; `sales[-1].pay` | l. 354, 562 |
| CAJ-07 | Doble clic rápido en «Cobrar»: no duplica venta ni descuento de stock | REG | Media | L | `sales.length` = base + 1; stock −qty una vez | Guarda `if(!U.cart.length)return` (l. 551) |
| CAJ-08 | Carrito armado en una sucursal y cambio a otra sin stock: «Sin stock suficiente…» al cobrar | REG | Alta | L | `#toast`; sin venta | `confirmSale` (l. 552); A.D.1 #6 |
| CAJ-09 | Puntos: acumula `floor(total/10)`; canje de 100 pts = −RD$ 50 y saldo correcto; sin canje en domicilio ni con < 100 | REG | Media | L (c1 con puntos) | Descuento, total, puntos antes/después | `makeSale`, `calcCart` (l. 226, 324); A.D.1 #7 |
| CAJ-10 | «Vaciar» limpia carrito y efectivo; «Cobrar» deshabilitado con carrito vacío | REG | Media | L | `disabled`; `#cart` | `A.clearCart` (l. 549) |
| CAJ-11 | Domicilio: validación de nombre, teléfono (≥ 10 dígitos) y dirección bloquea la creación | REG | Media | L | `#toast`; `orders.length` sin cambio | `confirmSale` (l. 554); A.D.1 #8 |
| CAJ-12 | Domicilio: elegir cliente rellena nombre/teléfono/dirección/sector; el sector actualiza la tarifa de delivery | REG | Media | L | Valores de campos; línea «Delivery» del total | `IN.custId`, `SECTORS` (l. 128, 616) |
| CAJ-13 | Domicilio con sector de otra sucursal (p. ej. Herrera atendido en caja Naco): la sucursal del pedido debe seguir la tabla sector→sucursal (hoy usa la de la caja) | DEF⚑ | Alta | L | `orders[-1].branch` = `SECTORS[sector].b` | H-06; RN-07 (regla propuesta); A.D.1 #9 |
| CAJ-14 | Pago en efectivo sin monto recibido: hoy se confirma la venta; comportamiento esperado por definir | DEF⚑ | Baja | L | Venta creada con `cashIn:0` y recibo sin línea «Recibido» | Hallazgo nuevo por lectura (l. 560-561) |

### 9.3 Parte 5 — Pedidos, entregas, estados, cancelaciones, reserva y portal (20 casos)

| ID | Objetivo | Tipo | Prio. | Precondiciones / datos | Evidencia esperada | Fuente |
|---|---|---|---|---|---|---|
| PED-01 | Pedido de domicilio completo desde Caja: código DP-(cnt+1), estado Recibido, stock reservado en la sucursal del pedido, mensaje simulado, sin venta todavía | REG | Alta | L | `orders[-1]`; stock −qty; `msgs[0]`; `sales.length` sin cambio | `newOrder` (l. 238); RN-02 |
| PED-02 | Repartidor automático = el de menos pedidos activos; el manual respeta la selección | REG | Media | L | `orders[-1].driver` frente al cálculo del test | `pickDriver` (l. 233) |
| PED-03 | Avance Recibido→En preparación→Listo→En ruta→Entregado: etiqueta del botón, hora en `hist` y mensaje simulado por estado | REG | Alta | L + pedido nuevo | Etiquetas de `NEXT`; `hist`; `msgs` | `advance` (l. 244); DEC flujo 4.1 |
| PED-04 | Al entregar se crea exactamente 1 venta `ch:'delivery'` (fee aparte, ITBIS sobre productos) y el stock no se descuenta otra vez | REG | Alta | L + pedido llevado a Entregado | `sales` (+1, `ch`, `fee`, `itbis`); stock igual al post-reserva | RN-02, RN-03; A.D.1 #10 |
| PED-05 | Pedido entregado o cancelado no ofrece más acciones y `advance` no altera datos | REG | Media | L | Botones ausentes; `hist` y `sales` sin cambio | `oCard` (l. 372) |
| PED-06 | Cancelar un pedido creado en la sesión: 5 motivos; el stock vuelve exactamente al valor previo a crearlo; estado, motivo y mensaje correctos | REG | Alta | L + pedido nuevo | Stock antes de crear / después de cancelar; `reason` | `cancelOrder` (l. 250); RN-04 |
| PED-07 | Liberación única: cancelar de nuevo (o forzar `cancelDo`) sobre un pedido ya cancelado no vuelve a sumar stock | REG | Alta | L + pedido cancelado | Stock estable; `hist` con un solo `cancelado` | Guarda `if(!active(o))return` (l. 251); RN-04 |
| PED-08 | Cancelar pedido sembrado activo (DP-1068, sin reserva previa): el stock no debe aumentar (la auditoría reporta +2 y +2) | DEF | Alta | L (ids 1068-1071 estables, ver §6.3) | Stock p12/p20 de b1 antes/después | H-04; RN-04; `mk()` no llama `setStock` (l. 180-189) |
| PED-09 | Los pedidos sembrados entregados deben tener su venta de delivery (hoy «Delivery cobrado» = RD$ 0 en todos los períodos) | DEF | Alta | L | Conteo `sales` con `ch==='delivery'` frente a pedidos entregados | H-05; RN-03 |
| PED-10 | «Cerrados hoy» y «Entregados hoy» filtran por fecha de entrega (hoy por fecha de creación) | DEF | Baja | L + R (crear 23:50, entregar 00:10) | Presencia del pedido en la lista del día correcto | D.2 (LECTURA); l. 379, 394 |
| PED-11 | Mi ruta: Jhonny y Yeison ven solo sus pedidos; «Por entregar» = Listo + En ruta | REG | Alta | L | IDs mostrados por repartidor frente a `orders` | `vRuta` (l. 394); A.D.1 #12 |
| PED-12 | Entrega desde rol repartidor: «Salí a entregar» y «Entregado» producen el mismo efecto en ventas y stock que PED-04 | REG | Media | L | `sales` +1; stock; estado | `vRuta` + `A.adv` |
| PED-13 | Enlaces Maps y WhatsApp bien formados (query codificada; `wa.me/1…` si hay 10 dígitos), `target=_blank rel=noopener`; no se navega | REG | Media | L | `href`, `target`, `rel` (sin abrir popups) | `waLink`, `mapLink` (l. 219-220) |
| PED-14 | Reasignar repartidor en el tablero persiste y el pedido aparece en la ruta del nuevo repartidor | REG | Media | L | `driver` en estado; vista del otro repartidor | `IN.odrv` (l. 623) |
| PED-15 | Tablero: 4 columnas con conteos coherentes con el estado y píldoras SLA (a tiempo/por vencer/atrasado) con reloj fijo | REG | Baja | L + R | Conteos por columna; clases de píldora | `vDeliv`, `slaPill` (l. 379, 222) |
| POR-01 | Portal: sector→sucursal y tarifa (Piantini→b1/100; Herrera→b3/150; Las Caobas→170); valida dirección; crea pedido de c1 y lo muestra en seguimiento | REG | Alta | L (rol cliente) | Pedido nuevo con `branch`/`fee`; `#trackOut` | `vPedir`, `A.cOrder` (l. 490, 591); A.D.1 #19 |
| POR-02 | Portal: «+» se deshabilita al agotarse el stock en la sucursal del sector; pedido rechazado si el stock cambió | REG | Media | L (Tres leches b2 = 0) | `disabled`; `#toast` | `vPedir` (l. 490-497); `A.cOrder` (l. 594) |
| POR-03 | Seguimiento por código: acepta mayúsculas/minúsculas y espacios; inexistente → «No encontramos ese código.» | REG | Baja | L | `#trackOut` | `vPedir` (l. 490-503) |
| POR-04 | El seguimiento de un pedido ajeno (p. ej. DP-1040) exige verificación adicional (hoy se muestra sin ella) | DEF⚑ | Media | L | `#trackOut` no debe mostrar el pedido | RN-11 (diseño recomendado); «H-17» (ver §6) |
| POR-05 | La UI no promete un tiempo no real: «Llega en aprox. N min» es un cálculo (`Math.max(5,SLA-mins)`) | DEF⚑ | Baja | L | Texto del portal | RN-14; l. 500; A.E.9 |

### 9.4 Parte 6 — Inventario, clientes, resumen, reportes y persistencia (27 casos)

| ID | Objetivo | Tipo | Prio. | Precondiciones / datos | Evidencia esperada | Fuente |
|---|---|---|---|---|---|---|
| INV-01 | Entrada: suma en la sucursal elegida, registra movimiento y muestra «Movimiento guardado» | REG | Alta | L | Stock antes/después; `moves[0]` | `A.doMove` (l. 574-581); RF-08 |
| INV-02 | Merma: valida stock, resta, guarda motivo | REG | Alta | L | Stock; `moves[0].reason` | `A.doMove` (l. 574-581) |
| INV-03 | Transferencia: origen −qty, destino +qty, movimiento con `to` | REG | Alta | L | Ambos stocks; `moves[0].to` | `A.doMove` (l. 574-581) |
| INV-04 | Validaciones: cantidad 0/negativa/no numérica; merma > stock; destino = origen; transferencia > stock → mensaje y sin cambios | REG | Alta | L | `#toast` por caso; stock y `moves` sin cambio | `A.doMove` (l. 574-581); A.D.1 #14 |
| INV-05 | «Aplicar» en reposición sugerida mueve la cantidad propuesta y registra el movimiento | REG | Media | L | Stocks donante/receptor; `moves[0]` | `suggestions`, `A.applySug` (l. 257, 582) |
| INV-06 | Alertas: píldoras Agotado/Bajo/OK y KPI de Resumen coinciden con el recuento calculado desde el estado y `p.min` | REG | Alta | L | Recuento del test = KPI mostrado | `stockPill`, `vDash`; RF-09 |
| INV-07 | El historial de movimientos no pierde registros (hoy se trunca a 60) | DEF⚑ | Baja | L + 61 movimientos | `moves.length` ≥ 61 | `move()` (l. 255); F-5; DEC-01 |
| CLI-01 | Alta válida (nombre + teléfono ≥ 10 dígitos): aparece en la tabla, contador +1, puntos 0 | REG | Alta | L | Filas; `customers.length` | `A.addCust` (l. 586) |
| CLI-02 | Alta con nombre vacío o teléfono corto es rechazada | REG | Alta | L | `#toast`; sin cambio | `A.addCust` (l. 586-587) |
| CLI-03 | Búsqueda por nombre y por teléfono filtra; sin resultados deja la tabla vacía; el foco se conserva al teclear | REG | Media | L | Filas visibles; `activeElement` | `IN.custQ` (l. 622) |
| CLI-04 | Un nombre con HTML (`<img onerror>`) se escapa y no ejecuta script | REG | Alta | L | Sin diálogo/efecto; texto literal en la celda | `esc` (l. 120); A.D.1 #15 |
| CLI-05 | Niveles Bronce/Plata/Oro (umbrales 5 000 / 15 000) e «Inactivo > 30 d» coinciden con `custStats` del estado | REG | Media | L + R | Píldoras por cliente frente al cálculo | `vCli` (l. 425) |
| CLI-06 | Enlace «Escribir» con `wa.me` bien formado (sin abrirlo) | REG | Baja | L | `href` | `waLink` (l. 219) |
| CLI-07 | Un teléfono ya registrado se rechaza o advierte (hoy se permite duplicar) | DEF⚑ | Media | L | `customers.length` o aviso | A.D.1 #15; RNF-02; regla de duplicados pendiente (A.G) |
| CLI-08 | El validador acepta exactamente 10 dígitos como dice el mensaje (hoy acepta 11 o más) | DEF⚑ | Baja | L | Alta con 12 dígitos debe rechazarse | l. 587 (`<10`); hallazgo nuevo por lectura |
| DSH-01 | Resumen: KPI (tickets hoy, pedidos activos, agotados/bajos, entrega promedio) coinciden con el cálculo desde el estado | REG | Alta | L + R | KPI frente a recomputo en el test | `vDash` (l. 292) |
| DSH-02 | Ordenar «Qué productos rinden» por Utilidad/Unidades/Margen cambia el orden; hay 5 «Estrella» y 5 «Bajo rendimiento» | REG | Media | L | Orden de filas; conteo de píldoras | `IN.prodSort`, `prodStats` |
| DSH-03 | Gráfico de ventas: `svg[role=img]` con 14 días y una serie por sucursal en alcance | REG | Baja | L | N.º de `polyline` = sucursales | `lineChart` (l. 272) |
| DSH-04 | «Atención ahora» no recorta en silencio (hoy máx. 8) ni omite los «stock bajo» | DEF⚑ | Baja | L | Elementos mostrados frente a alertas existentes | H-11; `alerts.slice(0,8)` |
| RPT-01 | Los 5 períodos funcionan y las ventas del KPI = suma de las ventas del estado en ese rango | REG | Alta | L + R | KPI frente a suma recomputada | `range`, `vRpt` (l. 437, 448); A.D.1 #17 |
| RPT-02 | Filtro de sucursal: suma por sucursal = total de «Todas» | REG | Alta | L + R | Totales por sucursal | `salesBetween` (l. 214) |
| RPT-03 | Coherencia Resumen ↔ Reportes (hoy): «Ventas de hoy» = «Ventas (ITBIS incluido)» | REG | Alta | L + R | Ambos importes | A.D.1 #16 |
| RPT-04 | ITBIS = Σ `itbis`; neta = ventas − ITBIS; CSV con N líneas = Σ ítems, comillas escapadas, cabecera esperada | REG | Alta | L + R | `#csv` parseado frente al estado | `csvOf` (l. 443) |
| RPT-05 | «Mes anterior» cubre el mes completo (hoy 17 días en la semilla) | DEF | Media | L + R (2026-11-30) | Fecha mínima de ventas ≤ 1 oct | H-10; A.D.1 #17 |
| RPT-06 | Con ventas de delivery, «Por forma de pago» y «Ventas» cuadran o se etiquetan (hoy uno suma `total+fee` y el otro `total`) | DEF⚑ | Media | L + pedido entregado | Σ pagos frente a KPI «Ventas» | D.2 (LECTURA); `vRpt` payRow/gross |
| PER-01 | Venta, stock, rol y pestaña sobreviven a la recarga | REG | Alta | L | Estado antes/después de `reload` | A.D.1 #21 |
| PER-02 | Contrato interno de `dulcepan.v1`: claves y forma (`v`, `branches`, `products`, `stock`, `customers`, `sales`, `orders`, `moves`, `msgs`, `drivers`, `cnt`, `ui`) | REG | Media | L + primer guardado | Esquema verificado; sirve de base para el `LocalRepository` | `seed` (l. 138-203), A.B.4 |

### 9.5 Parte 7 — Responsive, accesibilidad y textos (17 casos)

| ID | Objetivo | Tipo | Prio. | Precondiciones / datos | Evidencia esperada | Fuente |
|---|---|---|---|---|---|---|
| RES-01 | Sin desbordamiento horizontal: 6 roles × pestañas × 375/768/1280 px, incluida Caja con carrito y un modal abierto | REG | Alta | L | `scrollWidth ≤ innerWidth` por combinación | A.D.1 #2; RNF-01 |
| RES-02 | Controles clave operables a 375 px (Cobrar, pestañas, modal) tras desplazarse | REG | Media | L; viewport 375 | Acción completada por clic | A.E.7-8 |
| RES-03 | KPI: valor y subtítulo en líneas distintas (hoy pegados: `.kpi b` es inline) | DEF | Media | L; 1280 | Cajas de `b` y `em` sin misma línea | H-13; CSS l. 47 |
| RES-04 | Importes «RD$ n» no se parten en dos líneas en columnas estrechas | DEF | Media | L; 375 y 1280 | Altura de celda ≤ una línea | H-13; `fmt` (l. 121) |
| ACC-01 | Todos los `input/select/textarea/button` tienen nombre accesible (auditoría: 24 sin nombre) | DEF | Alta | L; recorrer pestañas y modales | Lista de controles sin nombre; recuento | H-09; A.D.1 #25 |
| ACC-02 | Modal: `aria-labelledby`, foco inicial dentro, Tab atrapado y foco devuelto al cerrar | DEF | Alta | L | `activeElement` tras abrir/Tab/cerrar | H-09; `modal` (l. 514) |
| ACC-03 | Escape cierra el modal | REG | Media | L | `#modal` vacío | l. 608 |
| ACC-04 | Semántica: `h1`, `nav` con `aria-label`, pestañas con `aria-selected`/`aria-current`, chips con `aria-pressed`, enlace «saltar» | DEF | Media | L | Atributos por elemento (detalle por criterio) | H-09; 0 `<h1>` en el HTML |
| ACC-05 | El refresco automático de 30 s conserva el foco de un botón (hoy pasa a `BODY`) | DEF | Alta | L + R (`fastForward` 31 s); variante real opcional | `document.activeElement` antes/después | H-09, F-8; `setInterval` (l. 629) |
| ACC-06 | Teclado: Tab alcanza Vista, pestañas y acciones; Enter/Espacio activan; hay `outline` visible | REG | Media | L | Secuencia de foco; estilo computado | `:focus-visible` (l. 26) |
| ACC-07 | `prefers-reduced-motion`: sin transición del toast | REG | Baja | L + `emulateMedia` | `transition` computado | l. 96 |
| ACC-08 | Contraste ≥ 4,5:1 en texto normal (píldoras de 11 px: 4,19 / 4,38 / 4,46 según auditoría) | DEF | Media | L | Ratios calculados de estilos computados | H-12; A.D.1 #27 |
| ACC-09 | Modo oscuro por `prefers-color-scheme` renderiza todas las pestañas sin error ni desbordamiento (opcional) | REG | Baja | L + `emulateMedia` | 0 pageerror; sin overflow | A.D.1 #28 |
| LEN-01 | La UI no usa lenguaje fiscal: «cierre fiscal», «factura(s)» (aprobado: «recibo», «resumen mensual demostrativo») | DEF | Alta | L; texto de todas las pestañas y cabecera del CSV | Coincidencias por pestaña | DEC-19, RN-09, H-07; l. 218, 444, 457, 472 |
| LEN-02 | La UI no afirma notificaciones automáticas ni datos compartidos («Se avisa al cliente…», «Tus datos se guardan en este teléfono») | DEF | Media | L | Textos de Pedidos y Mi ruta | Registro §10; A.E.9 |
| LEN-03 | README sin «NCF»/factura fiscal como si fuera objetivo del producto (solo lectura estática) | DEF⚑ | Baja | Archivo `README.md` (sin modificarlo) | `grep` con número de línea | README l. 43; DEC-19 |
| LEN-04 | Pestaña «Requerimientos»: IDs RF-01…RF-12 con significado distinto al del Maestro §9 y estados «Hecho» inflados | DEF⚑ | Baja | L (rol dueño) | IDs y estados mostrados | H-07; DEC-26 (la matriz va a documentación) |

### 9.6 Parte 7 — Criterios futuros aprobados y aún inexistentes (sondas FUT, 15)

Cada sonda observa el estado actual y devuelve la evidencia de ausencia; no se considera aprobada ni fallida (§7).

| ID | Objetivo | Tipo | Prio. | Precondiciones / datos | Evidencia esperada | Fuente |
|---|---|---|---|---|---|---|
| FUT-01 | Sucursales «Centro», «Norte» y «Este» (hoy Naco, Villa Mella, Herrera) | FUT | Media | L | Nombres en `branches` | DEC-07 |
| FUT-02 | Producción básica: elaborado, aprovechable, merma; solo lo aprovechable suma stock | FUT | Alta | L | Sin pestaña ni acción; única mención: «Entrada (compra o producción)» | DEC-10, RN-10, RF-10 |
| FUT-03 | Apertura y cierre de caja (fondo, esperado, contado, diferencia, observación) | FUT | Alta | L | Sin controles; «Cierre de caja por sucursal» es solo un resumen | DEC-12, RN-08, RF-13 |
| FUT-04 | Bitácora transversal (fecha/hora, usuario, rol, sucursal, módulo, acción, registro, descripción); movimientos con usuario | FUT | Alta | L | Sin pantalla; `moves` sin `user`; ventas/cancelaciones sin evento | RN-12, RF-14, RF-08 |
| FUT-05 | Incidencia de entrega con motivo, fecha/hora e intento; reintento sin cancelar ni liberar stock | FUT | Alta | L + pedido En ruta | «No pude entregar» abre el modal de cancelación y promete liberar stock | DEC-09, RN-06 |
| FUT-06 | Cancelación de pedido preparado: unidades recuperables vs merma | FUT | Media | L + pedido Listo | Modal sin cantidades recuperables | DEC-08, RN-05 |
| FUT-07 | Rol «Encargado de inventario» y permisos por acción con mensaje de acceso restringido | FUT | Alta | L; rol cajera | `#roleSel` sin Encargado; cajera registra merma/transferencia; `A.*` sin guarda | DEC-16/17, Registro §5, H-03; permisos por acción sin detallar (A.H.6) |
| FUT-08 | Cajero limitado a su sucursal | FUT | Media | L; rol cajera | Caja y Pedidos permiten cualquier sucursal | Registro §5 |
| FUT-09 | Mínimos de stock por sucursal | FUT | Baja | L | `p.min` único por producto | RN-13 |
| FUT-10 | Portal con datos propios del cliente (no cliente fijo `c1`) | FUT | Media | L; rol cliente | Sin campos de nombre/teléfono | DEC-11, RN-11 |
| FUT-11 | Reportes ampliados: rango libre, mermas, productos destacados, descarga CSV real, resumen mensual demostrativo | FUT | Media | L; rol contador | Ausentes (solo período fijo, KPI de merma y «Copiar CSV») | DEC-15, RF-12 |
| FUT-12 | Resumen con filtro de período y actividad reciente | FUT | Baja | L | Sin selector de período ni bloque de actividad | Maestro §4.1 |
| FUT-13 | Identidad visual aprobada: paleta, logo, favicon, sidebar contraíble, barra superior (no se cambian colores durante QA) | FUT | Baja | L | `--bg`, `--accent` ≠ aprobados; sin `link[rel=icon]`; navegación en pestañas | DEC-21/22/25 |
| FUT-14 | Capa de servicios: vistas sin acceso directo a `S`/`localStorage` (verificación estática) | FUT | Media | Código `index.html` (sin modificarlo) | `localStorage` solo en `load`/`save` (positivo); `S` mutado desde vistas y acciones | RNF-04, DEC-05/06, H-01 |
| FUT-15 | Estado «Confirmado» en el flujo de pedidos | FUT | Baja | L | `ST`/`STL` sin «Confirmado» | Registro §4.1 |

### 9.7 No verificables en este entorno (NOVERIF, 5)

| ID | Objetivo | Tipo | Prio. | Motivo | Cobertura parcial | Fuente |
|---|---|---|---|---|---|---|
| NOV-01 | Abrir realmente WhatsApp/Google Maps y escribir en el portapapeles | NOVERIF | — | Navegación externa y permisos no disponibles | Solo se verifica la estructura de los `href`; copiar queda con el fallback | A.D.3 |
| NOV-02 | Firefox, Safari, dispositivo físico, lector de pantalla, impresión | NOVERIF | — | Solo hay familia Chromium | — | A.D.3 |
| NOV-03 | RNF-05 (50 ventas/min) y «cobro en < 3 s» contra servidor | NOVERIF | — | Requiere backend | Solo cabe una medición local informativa | Maestro §9 RNF-05 |
| NOV-04 | Tipografías reales (Bricolage Grotesque / Instrument Sans) | NOVERIF | — | Sin red; la prueba bloquea Google Fonts | Se usa el *fallback* del sistema | l. 7 |
| NOV-05 | Agotamiento real de la cuota de `localStorage` | NOVERIF | — | Solo se simula un `setItem` que lanza | CDN-09 cubre el comportamiento ante error | A.D.3 |

### 9.8 Parte 2 — Controles de la infraestructura (6)

Validan la herramienta, no el prototipo.

| ID | Objetivo | Tipo | Prio. | Precondiciones | Evidencia esperada | Fuente |
|---|---|---|---|---|---|---|
| INF-01 | Con reloj fijo, dos cargas producen el mismo estado semilla (requisito para aserciones exactas) | Infra | — | R | Igualdad de `dulcepan.v1` entre dos contextos | Sondeo del Apéndice A |
| INF-02 | Aislamiento: dos contextos nuevos no comparten `localStorage` | Infra | — | L | Estados independientes | — |
| INF-03 | Control negativo: una aserción falsa deliberada sobre una copia se clasifica como fallo | Infra | — | COPIA | Clasificación del ejecutor | — |
| INF-04 | Control de mutación: romper una regla en una copia descartable (p. ej. quitar el descuento de stock) hace fallar CAJ-04 | Infra | — | COPIA | CAJ-04 en FALLO; proyecto real intacto | Nota de estado QA anterior |
| INF-05 | Clasificación de resultados: REG/DEF/FUT/NOVERIF producen la etiqueta correcta en el informe | Infra | — | — | Tabla de resultados | §7 |
| INF-06 | Guarda de integridad: el ejecutor calcula SHA-256 de `index.html` y `README.md` antes y después y aborta si difieren | Infra | — | — | Hashes en el informe | §10 |

### 9.9 Cobertura frente a las 14 pruebas mínimas del prompt anterior

Es el mapa de cobertura (solo orientativo; el prompt anterior no se ejecuta). 1 Carga/restauración/limpio → CDN-01, 06, 07 · 2 Roles → CDN-03, 04 · 3 Responsive → RES-01 a 04 · 4 Caja → CAJ-01 a 10 · 5 Delivery → PED-01 a 04 · 6 Cancelación → PED-06 a 08 · 7 Incidencia/reintento → FUT-05 · 8 Inventario → INV-01 a 05 · 9 Clientes → CLI-01 a 04 · 10 Portal → POR-01 a 04 · 11 Reportes → RPT-01 a 06, PED-09 · 12 Persistencia → PER-01, CDN-10, CDN-11 · 13 Accesibilidad → ACC-01 a 08 · 14 Consola/red → CDN-01, CDN-02 y monitor global en todos los casos.

## 10. Hashes SHA-256 iniciales

Calculados al extraer, tras la comprobación de entorno y tras el sondeo de semilla; los tres cálculos fueron idénticos entre sí y con los del manifiesto del paquete. Una verificación final se hace antes de entregar.

| Archivo | SHA-256 |
|---|---|
| ZIP del paquete recibido | `6708e5e9fb9c5d0b1b4bd10bd5d62f23b85e3e7f1f04241b54f61f3cefb289fe` |
| `proyecto/dulcepan-proyecto.zip` (sin modificar) | `d98d3f268bf1dfe905595b5c7ca375b0fa6a14d503c314389f09095d0c3cc406` |
| `dulcepan/index.html` | `47ec2b716534fd2b08be68d278a580d33368fc8ad410d0fd5a7785ba9bb5d0a6` |
| `dulcepan/README.md` | `e8536103fe65df047eaa259c2a08ed8f7a23b7d05f3e0ba05e05084abc78a292` |

## 11. Tareas propuestas de la Parte 2 en adelante

Cada parte termina con archivos guardados, ejecución real registrada, verificación de rutas y hashes, un ZIP de avance y una nota de continuidad, y se detiene para revisión.

| Parte | Tareas | Entregables | Criterio de «hecho» |
|---|---|---|---|
| **2 · Infraestructura** | Crear `qa/` y la estructura: `README.md`, `run.js` (ejecutor con filtros y clasificación), `tests/lib/app.js` (contexto aislado, reloj, zona horaria, bloqueo de fuentes, registro de errores y peticiones, helpers de estado y flujos), `tests/lib/sel.js`, `tests/lib/integridad.js`, `results/`, `work/`. Escribir y ejecutar INF-01 a INF-06. Decidir y documentar cómo se resuelve `playwright` sin `package.json` | Estructura de `qa/`, `qa/README.md`, resultados de INF | 6 de 6 controles pasan y se guardan; hashes sin cambios; el ejecutor clasifica correctamente un REG, un DEF, un FUT y un NOVERIF de demostración |
| **3 · Carga, datos, roles, navegación** | CDN-01 a CDN-13 | `tests/carga-roles.test.js`, resultados | Casos ejecutados y clasificados; DEF reproducidos con pasos; sin cambios en `dulcepan/` |
| **4 · Caja** | CAJ-01 a CAJ-14 | `tests/caja.test.js`, resultados | ídem |
| **5 · Pedidos, entregas, portal** | PED-01 a PED-15 y POR-01 a POR-05 | `tests/pedidos.test.js`, `tests/portal.test.js` | ídem; PED-08/09 con evidencia de antes y después |
| **6 · Inventario, clientes, resumen, reportes, persistencia** | INV, CLI, DSH, RPT y PER (27 casos) | `tests/inventario.test.js`, `clientes.test.js`, `reportes.test.js`, `persistencia.test.js` | ídem |
| **7 · Responsive, accesibilidad, textos y futuros** | RES, ACC, LEN (17 casos), sondas FUT-01 a FUT-15 y documentación de NOV-01 a NOV-05 | `tests/responsive-a11y.test.js`, `tests/futuros.test.js` | ídem; FUT sin contarse como éxito ni fallo |
| **8 · Consolidación** | Suite completa; comparar hashes; control de mutación en copias descartables (si se autoriza); `qa/informe-linea-base.md` con conteos reales, limitaciones y pasos para repetir; ZIP final de la Etapa 2A | Informe final y ZIP | Todo ejecutado o marcado con su motivo; conteos del informe = resultados guardados |

## 12. Confirmaciones que necesito antes de la Parte 2

1. **Ubicación.** ¿Se acepta `qa/` como carpeta hermana de `dulcepan/` (raíz `DulcePan_trabajo/`)? Es lo que presupone el Fragmento A.
2. **Reloj y zona horaria.** ¿Se acepta un reloj fijo (propuesta: 30-nov-2026 10:00) y `America/Santo_Domingo` como zona de las pruebas?
3. **Casos ⚑.** ¿Se ejecutan tal como están definidos (§7, regla 2)? Son CDN-12, CDN-13, CAJ-13, CAJ-14, POR-04, POR-05, INV-07, CLI-07, CLI-08, DSH-04, RPT-06, LEN-03 y LEN-04.
4. **Clasificación de permisos.** Se trató «cajera con acceso a inventario» como FUT-07 porque el Registro (§5) asigna inventario al Encargado —rol que aún no existe— pero no detalla permisos por acción ni quién cancela o reasigna. Si el equipo lo considera un defecto ya aprobado, pasaría a DEF.
5. **«H-17».** ¿Corresponde al hallazgo del portal (código ajeno sin verificación)?
6. **Fuente vigente.** El paquete indica que, si existe una copia más reciente de `index.html`, debe sustituirse. ¿La incluida es la vigente?
7. **Mutación.** ¿Se autoriza el control de mutación sobre copias descartables en la Parte 8 (INF-04)?

## Apéndice A — Comprobaciones exploratorias ejecutadas en la Parte 1

No son parte de la suite. Se ejecutaron desde `/tmp` y no se guardaron en el proyecto; aquí se documentan para poder repetirlas.

### A.1 Entorno y carga de la app

Chromium se lanzó con un contexto nuevo (1280 × 900, fuentes de Google bloqueadas) y abrió `file:///…/dulcepan/index.html`. Resultado real: `chromium 157.0.8103.78`; título `DulcePan Gestión`; 6 opciones en `#roleSel`; pestañas del dueño `dash,caja,delivery,inv,cli,rpt,req`; `localStorage['dulcepan.v1']` vacío tras la carga; 0 `pageerror`. Se verificó también que existe `page.clock` y `locator.ariaSnapshot()` y que **no** existe `page.accessibility`.

### A.2 Sondeo de la semilla con reloj fijo

Para cada instante se creó un contexto nuevo, se instaló el reloj con `page.clock.install({time})`, se cargó la app, se seleccionó el rol `dueno` para forzar el primer guardado y se leyó `dulcepan.v1`.

```js
const ctx = await b.newContext({viewport:{width:1280,height:900}});
await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
const p = await ctx.newPage();
await p.clock.install({time: new Date(iso)});
await p.goto('file:///home/claude/DulcePan_trabajo/dulcepan/index.html');
await p.selectOption('#roleSel', 'dueno');
const s = await p.evaluate(() => JSON.parse(localStorage.getItem('dulcepan.v1')));
```

| Reloj fijo (zona UTC) | Ventas | Pedidos | `cnt.order` | Primer pedido histórico (DP-1034) | Pedidos activos |
|---|---:|---:|---:|---|---|
| 2026-11-30 10:00 (1.ª carga) | 1 850 | 40 | 1073 | p22×3 + p14×2 + p18×2 | 1068-1071 (recibido, preparando, listo, ruta) |
| 2026-11-30 10:00 (2.ª carga) | 1 850 | 40 | 1073 | idéntico a la 1.ª | idénticos |
| 2026-11-30 18:00 | 1 870 | 40 | 1073 | p03×1 + p07×3 + p12×1 | 1068-1071 idénticos |
| 2026-11-30 03:00 | 1 838 | 40 | 1073 | p07×1 + p06×3 + p22×2 + p08×3 | 1068-1071 idénticos |

Lectura: con el mismo reloj la semilla se repite; con otra hora cambian las ventas y los pedidos históricos; los pedidos DP-1068 a DP-1071 no cambian. Este resultado respalda INF-01 y la estrategia de reloj fijo.

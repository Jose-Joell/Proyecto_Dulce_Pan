# DulcePan — Cierre del frontend (Partes 7 y 8)

Fecha: 1 de diciembre de 2026.

## 1. Estado final

**El frontend queda cerrado como prototipo y puede pasar a la preparación del backend.** No está «completamente validado»: hay defectos abiertos (sección 4) y comprobaciones pendientes (sección 5). No existe backend ni conexión con ninguna API.

| Archivo | SHA-256 |
|---|---|
| Recibido (`versiones_anteriores/index/DulcePan_Redisenado_Final.html`), sin cambios | `f53358f073218b77dc9b401a765fca35a75560a21cbb032666d562d7667f1235` |
| Cierre antes del logo (`versiones_anteriores/index/DulcePan_Frontend_Final_sin_logo.html`) | `40f03e6a8c8f2d7db2c5a50c6c57fc8ce9c9e381aa2cc2cbe5e10e836244c080` |
| Con logo, antes de 1.2 (`versiones_anteriores/index/DulcePan_Frontend_Final_con_logo.html`) | `239ab730a07ed98c8997968cf02d6474ca5ee748ad237bc933e4b01195dd2e00` |
| HTML oficial previo (`versiones_anteriores/index/DulcePan_Frontend_Final.html`) | `e996572585f8c3b1f7a6e9e987fa0db7df36821d4e0f06cab49a00be7699566c` |

**Cambios sobre el HTML recibido:** el ajuste de legibilidad de esta sección, el logo (1.1) y el modo oscuro con los estados de pedido (1.2).

**Ajuste de legibilidad:** 3 líneas añadidas en CSS (un comentario y dos reglas `@media`).

| Problema | Antes | Después |
|---|---|---|
| Motivos de cancelación cortados con «…» a 360 y 390 px (el original no los cortaba a esos anchos) | 3 de 3 cortados | completos, en dos líneas |
| Texto de los ejes del gráfico, 360 / 390 / 768 px | 4,4 / 4,9 / 7,2 px (original: 4,6 / 5,0 / 10,8) | 8,9 / 9,8 / 9,8 px; sin solapes entre etiquetas, sin salirse de la tarjeta ni desbordar la página |

A 1280 px los ejes miden 9,1 px, sin cambio (original: 9,0).

### 1.1 Logo añadido

Pedido después del cierre. Se usó el **Concepto 1** (espiga y «DulcePan») de la imagen de marca aportada. La elección del concepto fue una interpretación: es el que repiten el menú lateral y la tarjeta de marca de la imagen.

- Sustituye el icono y el nombre en texto del menú. En escritorio va apilado y centrado; en tablet y móvil, en horizontal. Se añadió además el icono de la pestaña.
- Son imágenes PNG recortadas de la imagen, con fondo transparente, incrustadas en el HTML (sin peticiones externas). El nombre tiene texto alternativo «DulcePan».
- Se conserva «Gestión de sucursales» (oculto hasta 560 px de ancho, como antes). No se incluyó «PAN · DULCES · CAFÉ», que quedaría diminuto en el menú.
- No se aplicó el resto de la imagen: paleta, tipografía Playfair Display, portada, menú ni tarjetas de tienda.
- Comprobado a 360, 390, 768, 901 y 1280 px: imágenes cargadas, sin desbordamiento, sin solaparse con el selector y sin errores. A 360, 375 y 390 px la marca y el selector comparten fila (antes, a 360 px ocupaban dos).
- Scripts, `id`, `data-act` y `data-in` iguales. CDN-01..13 y los 16 casos de la Parte 7 repetidos: **mismas etiquetas** que antes del logo (`qa/resultados/LOGO_*`).

Las cifras y capturas de las secciones 2 y 3 son anteriores al logo, salvo la repetición indicada. La revisión visual completa no se repitió; solo la cabecera y el menú.

### 1.2 Modo oscuro y estados de pedido

Pedidos después del logo.

**Modo oscuro.** Los colores ya existían en el CSS, pero no había forma de activarlos. Ahora hay un botón en la barra superior (hasta 560 px, solo el icono, con nombre accesible). El tema inicial es el claro y no sigue la preferencia del sistema. La elección se guarda en una clave aparte, `dulcepan.tema`, que se crea solo al usar el botón; no cambia `dulcepan.v1`. Se corrigieron en oscuro el texto de la tarjeta de puntos (contraste 2,14) y la visibilidad del filtro y la pestaña seleccionados de Caja.

**Estados.** Encabezado de columna con color y número de paso: 1 Recibido (azul), 2 En preparación (ámbar), 3 Listo (verde), 4 En ruta (morado, antes terracota). Cada tarjeta lleva una franja de su color. El atraso ya no tiñe la tarjeta: se marca con contorno y etiqueta rojos. En «Cerrados hoy», franja verde para entregado y roja para cancelado. Mi ruta y Mis pedidos no cambian su indicación de estado. No cambian los estados ni sus reglas.

**Comprobaciones:**

- En claro y oscuro, a 1280 y 390 px (15 vistas, 4 modales y Pedidos con todo atrasado): sin errores ni desbordamiento horizontal, y 0 textos bajo 4,5:1 (3:1 si son grandes). Es una **medición aproximada propia**: no cubre texto del gráfico, controles deshabilitados, opciones desplegadas, textos de ejemplo de los campos, bordes ni estados al pasar el cursor.
- El tema se activa con clic y teclado y se conserva al recargar.
- CDN-01..13 y los 16 casos de la Parte 7: mismas etiquetas que con el logo (`qa/resultados/TEMA_*`). Los scripts anteriores no cambian; se añade uno para el tema.

**Incidencia detectada y resuelta antes de entregar.** Una primera versión leía el tema en `<head>`, para evitar un parpadeo. En pruebas de recarga con `file://` en Chromium automatizado, a veces desaparecía todo lo guardado, incluido `dulcepan.v1`: 5 de unas 330 recargas, sumando varias tandas, una de ellas con la secuencia que lo detectó. Sin modo oscuro hubo 0 de 300, y sin ese script de cabecera, 0 de 200. La lectura se movió al final de la página: después, 0 pérdidas en 450 recargas sin preferencia guardada y en 150 con el tema oscuro guardado. **No se determinó el mecanismo** y las pruebas no garantizan que no ocurra en otros navegadores.

Esta versión no se revisó completa a la vista en todas las pantallas y anchos.

## 2. Parte 7: validación final express

**Entorno:** Chromium 158.0.8127.36, Playwright 1.63.0, Node 22.23.5; reloj fijo 2026-11-30 10:00 (America/Santo_Domingo); Google Fonts bloqueado. Los casos del plan §9.5 se automatizaron en `qa/responsive-a11y.test.js` y se ejecutaron sobre una **copia** del frontend. El plan apunta al prototipo original; aquí se aplican al rediseño.

### 2.1 Aprobado con nueva comprobación

| Caso | Resultado sobre el archivo final |
|---|---|
| RES-01 | 60 comprobaciones a 375, 768 y 1280 px (15 vistas, Caja con carrito, 4 modales): sin desbordamiento horizontal |
| RES-02 | A 375 px con toque emulado: pestañas, agregar, cobrar y modales operables |
| RES-03 | Defecto no reproducido: 6 KPI con subtítulo en líneas separadas |
| RES-04 | Defecto no reproducido: 406 importes sin partirse (no cubre botones de modales ni opciones de listas) |
| ACC-03 | Escape cierra los 4 modales |
| ACC-06 | En 14 pulsaciones de Tab, todos los controles alcanzados muestran indicador de foco; Enter y Espacio activan pestañas. No es un recorrido completo de tabulación |
| ACC-07 | Con movimiento reducido, el aviso no tiene transición |
| ACC-09 | Con preferencia oscura del sistema: 15 vistas sin errores ni desborde. Los colores no cambian (la Etapa 4 retiró el modo oscuro automático) |

**Revisión visual nueva** (capturas inspeccionadas, hechas sobre el HTML recibido): a 1280 px, Resumen, Caja, Pedidos, Inventario, Clientes, Reportes, Requerimientos, Mi ruta y Mis pedidos; los 4 modales a 1280 y 390 px; Resumen, Inventario y Requerimientos a 390 px. De ahí salieron los dos problemas de la sección 1, vueltos a revisar tras corregirlos. A 390 px las tablas anchas se desplazan horizontalmente dentro de su contenedor.

### 2.2 Aprobado con evidencia anterior (Etapa 4, no repetido)

Según el resumen de la Etapa 4 (70 combinaciones de escenario y resolución a 1440, 1280, 768, 390 y 360 px, y 2 comprobaciones de tema):

- **ACC-08, contraste:** 0 casos por debajo del mínimo. **Los JSON de esa auditoría no se adjuntaron**; se acepta el resultado declarado en el resumen.
- Sin importes ni fechas partidos, sin objetivos táctiles menores de 32 px y sin modales fuera de pantalla.

El cambio de este cierre no toca colores ni objetivos táctiles.

### 2.3 Observaciones y defectos

| Caso | Resultado |
|---|---|
| ACC-01 | **Defecto reproducido.** Aproximación por DOM: 25 entradas sin nombre accesible y 4 que dependen solo de `placeholder`/`title` (se cuenta por vista o modo, así que algunos controles se repiten entre los dos modos de Caja). En los casos inspeccionados en el código hay un `<label>` visible que no está asociado. Detalle en `qa/resultados/ACC-01_detalle.json` |
| ACC-02 | **Defecto reproducido.** Modal sin `aria-labelledby`, sin foco inicial, Tab sale del modal (9 de 12) y el foco no vuelve |
| ACC-04 | **Defecto reproducido.** Sin `h1`, `nav` sin etiqueta, sin `aria-current`, chips sin `aria-pressed`, sin enlace para saltar |
| ACC-05 | **Defecto reproducido.** El refresco de 30 s hace perder el foco de un botón |
| Observación ACC-06 | Tras activar una pestaña con el teclado, el foco vuelve a `BODY` |
| LEN-01 | **Defecto reproducido.** «cierre fiscal», «facturas» y columna `factura` del CSV |
| LEN-02 | **Defecto reproducido.** «Se avisa al cliente…», «Mensajes enviados al cliente», «Tus datos se guardan en este teléfono» |
| LEN-03 ⚑ | Observación pendiente de confirmación, reproducida: el README del **prototipo original** menciona NCF |
| LEN-04 ⚑ | Observación pendiente de confirmación, reproducida: la pestaña Requerimientos sigue (17 filas, 14 «Hecho…»), frente a DEC-26 |

En el plan, LEN trata las afirmaciones de los textos. La legibilidad (cortes, solapes y deformaciones) se revisó con la revisión visual, RES-04 y la evidencia de la Etapa 4.

**Por qué no se corrigieron:** son semántica, nombres accesibles, gestión del foco o redacción, no bloqueos visuales, y cambiarlos excede las correcciones de presentación autorizadas. Asociar las etiquetas (ACC-01) es el candidato más pequeño para una siguiente iteración.

**Corrección del propio script:** en la primera ejecución, ACC-06 dio «fallo» porque contó `BODY` (la vuelta del ciclo de Tab) como control, y ACC-01 sumó controles del fondo al medir los modales (31 entradas sin nombre y 6 de respaldo). Se corrigió el script y se repitieron esos casos. Se conservan la primera ejecución y la primera versión del script.

## 3. Parte 8: consolidación

| Comprobación | Resultado |
|---|---|
| El HTML ejecuta | CDN-01 aprobado; sin errores en los recorridos de CDN-03 y CDN-07 |
| Módulos y roles | CDN-03, 04 y 05 aprobados: 9 módulos, 6 perfiles |
| Datos y persistencia | CDN-06 a 09 aprobados |
| Selectores | No falta ningún `id` (27), `data-act` (23) ni `data-in` (21) detectado en el original; hay un `id` nuevo del rediseño, `crumb` |
| `localStorage` y `dulcepan.v1` | Conservados |
| JavaScript | Idéntico al del HTML recibido |
| Frente al prototipo original | De 93 declaraciones de nivel superior comparadas, 84 idénticas y 9 distintas: `vDash`, `vPOS`, `vDeliv`, `vRuta`, `vInv`, `vCli`, `vRpt`, `vReq`, `vPedir` (funciones de vista). El rediseño añade un script que actualiza la miga de pan |
| Red | Sin `fetch`, XHR, WebSocket ni `sendBeacon` en el código. Quedan enlaces externos a WhatsApp y Maps |

**CDN-01 a CDN-13 sobre el archivo final:** 8 regresiones aprobadas, 1 fallo, 2 defectos reproducidos y 2 observaciones.

- **CDN-02, fallo de regresión:** la prueba exige que la única petición externa sea la hoja de Google Fonts y el rediseño no hace ninguna. Es una diferencia respecto al contrato de la prueba, que **no se modificó**.

Los resultados oficiales anteriores sobre el prototipo (Partes 3 y 6) no se alteraron. El prototipo, su README y el plan conservan sus huellas de referencia.

## 4. Defectos y observaciones que se conservan

| Origen | ID | Descripción | Estado en este cierre |
|---|---|---|---|
| Parte 3 | CDN-10 | Un estado parcial deja la aplicación en blanco | reproducido en el archivo final |
| Parte 3 | CDN-11 | Con dos pestañas se pierde una venta y se repite el número | reproducido |
| Parte 3 | CDN-12 ⚑ | La carga inicial no guarda la semilla | observación reproducida |
| Parte 3 | CDN-13 ⚑ | Un estado con otra versión se sobrescribe sin aviso al primer guardado | observación reproducida |
| Parte 6 | INV-07 ⚑ | Solo se conservan 60 movimientos | comparación propia: igual que el original |
| Parte 6 | DSH-04 ⚑ | «Atención ahora» omite alertas (se ven 2; la Parte 6 contó 14) | comparación propia: igual texto visible |
| Parte 6 | CLI-07 ⚑ | Admite teléfono duplicado | comparación propia: igual |
| Parte 6 | CLI-08 ⚑ | Admite teléfono de 12 dígitos | comparación propia: igual |
| Parte 6 | RPT-05, RPT-06 ⚑ | No reproducidos en la Parte 6 | RPT-06: mismas cifras en el reporte de hoy (comparación propia). RPT-05: no repetido |
| Parte 7 | ACC-01, 02, 04, 05; LEN-01, 02; LEN-03 ⚑, LEN-04 ⚑ | Ver 2.3 | abiertos |

La «comparación propia» (`qa/parte8_comparacion.js`) no es una ejecución de los casos oficiales de la Parte 6; sus pruebas no se repitieron sobre el rediseño. En RPT-06 el indicador automático marca diferencia solo por un espacio en el texto extraído.

**Parte 5:** no se adjuntaron sus resultados, así que sus defectos no se enumeran ni se verificaron aquí. Este cierre no modificó JavaScript.

**Reglas aprobadas sin implementar** (incidencias de entrega, cancelación con recuperación y merma, producción, caja, permisos, bitácora, lenguaje demostrativo): ver la especificación, A.4.

## 5. Pendiente o no ejecutado

- Lectores de pantalla y recorrido completo de tabulación.
- Auditoría completa de contraste del tema oscuro (solo se hizo la medición aproximada de 1.2).
- Otros navegadores (solo Chromium) y dispositivos físicos.
- Contraste de ACC-08: no se repitió y no se pudo revisar su JSON.
- Casos funcionales de la Parte 6 sobre el rediseño y todo lo de la Parte 5.
- FUT-01 a FUT-15: funcionalidades futuras, fuera de esta ejecución. NOV-01 a NOV-05: no verificables según el plan.
- Rendimiento y carga (50 ventas por minuto requiere backend).
- Antecedente de la Parte 3.4: INF-05 aún espera la etiqueta anterior «DEFECTO REPRODUCIDO (por confirmar)» y se prevé que falle con el clasificador actual. No se modificó ni se ejecutó.

## 6. Integridad de la entrega

El ZIP incluye `SHA256SUMS.txt` con la huella de cada archivo. Para verificarlo, desde la carpeta extraída: `sha256sum -c SHA256SUMS.txt`.

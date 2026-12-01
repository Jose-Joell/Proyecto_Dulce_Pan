# Resultados CIERRE_PARTE7_FINAL

Comando: `node qa/run.js --only=RES-01,RES-02,RES-03,RES-04,ACC-01,ACC-02,ACC-03,ACC-04,ACC-05,ACC-06,ACC-07,ACC-09,LEN-01,LEN-02,LEN-03,LEN-04 --out=CIERRE_PARTE7_FINAL --results-dir=/home/claude/cierre/qa_run/DulcePan_trabajo/qa/results_cierre`
Fecha: 2026-12-01T07:34:35.148Z · Reloj: 2026-11-30T10:00:00-04:00 · Zona: America/Santo_Domingo
Versiones: Node v22.23.5 · Playwright 1.63.0 · Chromium 158.0.8127.36
Integridad: sin cambios

| Etiqueta | Casos |
|---|---:|
| REGRESIÓN APROBADA | 6 |
| DEFECTO NO REPRODUCIDO | 2 |
| DEFECTO REPRODUCIDO | 6 |
| OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN | 2 |

| ID | Tipo | Ejecución | Etiqueta | Detalle | ms |
|---|---|---|---|---|---:|
| RES-01 | REG | EJECUTADA | REGRESIÓN APROBADA | 60 comprobaciones en 375, 768 y 1280 px (15 vistas, Caja con carrito y 4 modales por ancho); sin desbordamiento horizontal | 5992 |
| RES-02 | REG | EJECUTADA | REGRESIÓN APROBADA | 375 px con eventos táctiles emulados: 7 pestañas, agregar y Cobrar (venta +1), cerrar recibo, abrir y cerrar Datos | 1105 |
| RES-03 | DEF | EJECUTADA | DEFECTO NO REPRODUCIDO | 6 KPI con subtítulo a 1280 px: valor y subtítulo en líneas distintas | 430 |
| RES-04 | DEF | EJECUTADA | DEFECTO NO REPRODUCIDO | 406 importes medidos en 15 vistas a 375 y 1280 px; ninguno partido (no incluye botones de modales ni texto de <option>) | 2584 |
| ACC-01 | DEF | EJECUTADA | DEFECTO REPRODUCIDO | sin nombre=25; solo placeholder/title=4; lista: caja:select[data-in=custId], caja:select[data-in=pay], caja:input[data-in=cashIn], cli:input#ncN, cli:input#ncP, cli:input#ncA, cli:select#ncS, rpt:textarea#csv, pedir:select[data-in=cSector], pedir:input[data-in=cAddr], pedir:select[data-in=cPay], caja-domicilio:select[data-in=custId], caja-domicilio:input[data-in=dName], caja-domicilio:input[data-in=dPhone], caja-domicilio:input[data-in=dAddr], caja-domicilio:select[data-in=dSector], caja-domicilio:select[data-in=dDriver], caja-domicilio:select[data-in=pay], modal Movimiento:select#mvT, modal Movimiento:select#mvP, modal Movimiento:select#mvB, modal Movimiento:select#mvTo, modal Movimiento:input#mvQ, modal Movimiento:select#mvR, modal Cancelar pedido:select#cr · respaldo: caja:input#q[data-in=search], cli:input[data-in=custQ], pedir:input[data-in=trackCode], caja-domicilio:input#q[data-in | 2134 |
| ACC-02 | DEF | EJECUTADA | DEFECTO REPRODUCIDO | aria-labelledby=null; foco inicial dentro=false; pulsaciones de Tab con foco fuera=9/12; foco devuelto al botón=false | 249 |
| ACC-03 | REG | EJECUTADA | REGRESIÓN APROBADA | Escape cierra los 4 modales | 767 |
| ACC-04 | DEF | EJECUTADA | DEFECTO REPRODUCIDO | h1=0; nav con etiqueta=false; pestaña activa con aria-current/selected=false; chips con aria-pressed=0/5; enlace saltar=false; <main>=true; lang=es | 284 |
| ACC-05 | DEF | EJECUTADA | DEFECTO REPRODUCIDO | foco antes=BUTTON[adv=1068]; tras 31 s simulados=BODY | 275 |
| ACC-06 | REG | EJECUTADA | REGRESIÓN APROBADA | 14 pulsaciones de Tab: dash → caja → delivery → inv → cli → rpt → req → roleSel → brSel → openData → noteOff → prodSort → DIV → BODY; todos con indicador (outline o sombra); Enter y Espacio activan pestañas. Observación: tras activar una pestaña el foco queda en BODY | 286 |
| ACC-07 | REG | EJECUTADA | REGRESIÓN APROBADA | transición del aviso: normal=opacity/0.2s; con prefers-reduced-motion=none/0s | 200 |
| ACC-09 | REG | EJECUTADA | REGRESIÓN APROBADA | con prefers-color-scheme:dark las 15 vistas cargan sin errores ni desborde; fondo rgb(245, 243, 239) → rgb(245, 243, 239) (la Etapa 4 retiró el cambio automático) | 1221 |
| LEN-01 | DEF | EJECUTADA | DEFECTO REPRODUCIDO | lenguaje fiscal (4): rpt: «rtes y cierre fiscal» \| rpt: «12 facturas. Copia y » \| csv: «fecha,hora,factura,sucursal,» \| req: «l para cierre fiscal con ITBIS» | 1401 |
| LEN-02 | DEF | EJECUTADA | DEFECTO REPRODUCIDO | afirmaciones (3): delivery: «Se avisa al cliente en cada cambio de estado» \| delivery: «Mensajes enviados al cliente» \| ruta: «Tus datos se guardan en este teléfono» | 1476 |
| LEN-03 | DEF | EJECUTADA | OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN | README del prototipo original: l.43 «3. Impresión de facturas con comprobante fiscal (NCF).» | 1 |
| LEN-04 | DEF | EJECUTADA | OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN | la pestaña sigue presente: 17 filas (12 RF); 14 marcadas «Hecho…»; DEC-26 la sitúa en documentación | 279 |

## Observaciones pendientes de confirmación

| ID | Resultado en esta ejecución |
|---|---|
| LEN-03 | reproducida |
| LEN-04 | reproducida |

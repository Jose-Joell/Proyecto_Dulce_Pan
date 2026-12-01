# DulcePan — Resumen de la Etapa 4 (pulido visual y auditoría)

Fecha: 2026-12-01 · Punto de partida: `original/DulcePan_redisenado_v3.html` (SHA-256 `172f66fe…98208`) · Resultado: `DulcePan_Redisenado_Final.html` (SHA-256 `f53358f0…1235`).
Entorno: Node v22.23.5 · Playwright 1.63.0 · Chromium 157.0.8103.78 (ya instalados; no se instaló nada). Auditor: `herramientas/auditar.js` **original, sin modificar** (SHA-256 `539593e9…3876`; llegó como texto en el mensaje, no como archivo adjunto, y se guardó tal cual). No hizo falta `auditar_corregido.js`.

## 1. Estado inicial
- Adjuntos: los cuatro pares `…_1` son idénticos a sus originales (HTML, plan, infraestructura QA, resultados de la Parte 6). `PLAN_ETAPA_2A.txt` coincide con el hash del plan aprobado (`cf4f5e3f…0dd6d`).
- Selectores del auditor comprobados contra el v3: `#nav`, `#view`, `#roleSel`, `.side`, `#modal`, `.pt[data-v]`, `.board`, `.pos`, `.kpi` y los `data-act` usados existen (`.shell` es parte de `class="app shell"`). Los 14 escenarios, incluidos los 4 modales, se ejecutan sin errores.
- **Auditoría inicial: 70 de 70 combinaciones escenario×resolución medidas + 2 comprobaciones de tema** (verificado en el JSON). 0 errores de consola o de página.

## 2. Cambios realizados (solo presentación)
| # | Cambio | Motivo |
|---|---|---|
| 1 | Caja ≤720 px: `.pos-tools` sin `wrap`, `#q` con `flex:0 0 auto; width:100%`, `.chips` con `min-width:0` | Causa raíz: en columna, la línea flex tomaba el ancho de los chips (350 px) y `#q` heredaba `flex-basis:220px` como **alto** (campo de búsqueda ovalado de 220 px). Provocaba desborde horizontal de toda la página a 360 px |
| 2 | `.cli-pts{--muted:#5A615C}`, `.pill.acc{color:var(--accent-hover)}` | Contraste 4,46:1 y 4,37:1 (mínimo 4,5:1) |
| 3 | `td:first-child{white-space:nowrap}` solo en las tablas del primer par de tarjetas de Reportes | Fecha `2026-11-30` partida en móvil |
| 4 | `.btn.sm`, `select`, `.qty button` con mínimo 32 px | Objetivos de 29–30 px |
| 5 | Espacio no divisible tras `RD$` en las 4 cifras de «Programa de puntos» | Cifras partidas en tableta y móvil pequeño |
| 6 | Retirado el `@media (prefers-color-scheme:dark)`; se conserva `:root[data-theme="dark"]` | La app cambiaba sola a oscuro; la identidad aprobada es clara |

Todo el CSS nuevo está en un bloque final del `<head>` (`/* etapa4-pulido */`) y el diff completo (21 líneas añadidas, 2 retiradas) está en `evidencia/07_diff_v3_vs_final.diff`. **Único cambio dentro de un `<script>`**: el punto 5 (cadenas de texto de la tarjeta de puntos). Comprobado: al revertir esos 4 `&nbsp;`, ambos bloques `<script>` son idénticos al v3. Paleta, ids, `data-*`, funciones, datos y `dulcepan.v1` no se tocaron.

## 3. Módulos y resoluciones revisados
Medición automática: los 9 módulos y 4 modales en 1440×900, 1280×800, 768×1024, 390×844 y 360×740. Disposición verificada: barra lateral vertical a la izquierda en 1440/1280/768 (248 px, 248 px, 220 px); barra horizontal superior solo en 390 y 360; Pedidos 4→2→1 columnas (1440/1280/≤899); Caja en 2 columnas y apilada en tableta y móvil; ningún desborde de página en ninguna combinación (final).

Capturas inspeccionadas **a ojo** (hojas de contacto): inicial — escritorio (Resumen, Caja, Pedidos, Inventario, Clientes, Reportes), tableta (los 9 módulos), 360 px (los 9 módulos y los 4 modales); final — escritorio (Caja, Pedidos, Clientes, Reportes, Mi ruta, Mis pedidos), 390 px (Caja, Pedidos, Clientes, Reportes, Mi ruta), 360 px (Caja, Caja a domicilio, Clientes, Reportes, Mis pedidos). **No se revisaron visualmente**: 1280 px, los modales finales, y Requerimientos/Inventario/Resumen en las capturas finales; para ellos solo hay mediciones.

## 4. Resultados de la auditoría (suma sobre las 70 combinaciones)
| Métrica | Inicial | Final |
|---|---:|---:|
| Desborde horizontal de la página | 3 | 0 |
| Elementos fuera de la ventana | 3 | 0 |
| Cifras `RD$` partidas | 2 | 0 |
| Fechas/horas partidas | 2 | 0 |
| Contenido que desborda su tarjeta | 6 | 0 |
| Botones con texto en varias líneas | 2 | 2 |
| Objetivos táctiles < 32 px | 880 | 0 |
| Contraste por debajo del mínimo | 20 | 0 |
| Modales fuera de pantalla / botones ocultos | 0 | 0 |
| Tema del sistema `dark` cambia colores | sí | no |

Ejecuciones: `auditoria/etapa4_baseline.json` y `auditoria/etapa4_final.json`; dos iteraciones intermedias conservadas en `auditoria/intermedias/` (iter1: botones de cantidad del portal aún de 30 px; iter2: el bloque CSS llevaba un `id` que se retiró; iter2 y final miden igual).

## 5. Clasificación de lo hallado
- **Corregidos (reales)**: desborde de Caja a 360 px y campo de búsqueda deformado en móvil; tarjeta de productos recortada; cifras y fecha partidas; dos contrastes; modo oscuro automático.
- **Permanece, falso positivo**: «Empezar limpio (mismo catálogo, sin ventas ni clientes)» en el modal Datos (390 y 360 px). Es una etiqueta larga que ocupa 2 líneas, bien alineada y sin recorte; acortarla cambiaría el texto.
- **Advertencias de la herramienta, no incumplimientos**: el umbral de 32 px es más estricto que WCAG 2.2 AA (2.5.8, 24 px); los 880 avisos iniciales eran de 29–30 px. Se subió a 32 px por comodidad táctil, no por obligación normativa.
- **No reproducidos / no ejecutados**: el auditor no mide el tema oscuro explícito (`data-theme="dark"`), el orden de tabulación completo ni lectores de pantalla.

## 6. Validaciones ejecutadas
- Paridad funcional v3 ↔ final (`evidencia/05_…`): 15 vistas de los 6 roles — ids, atributos `data-act`/`data-in`, texto visible (normalizando U+00A0), recibo de una venta y `localStorage` `dulcepan.v1` idénticos; 0 errores.
- Foco por teclado (`evidencia/06_…`, suplemento propio, no es `auditar.js`): 7 tipos de elemento enfocados con Tab, todos con indicador visible.
- Integridad: scripts idénticos salvo los 4 `&nbsp;`.

## 7. Defectos funcionales preservados (Parte 6, no corregidos)
Documentados contra `dulcepan/index.html` original; el código que los causa sigue presente en el final (lectura estática, **no** se re-ejecutaron las pruebas sobre el v3): **INV-07** `S.moves.slice(0,60)` (l. 491), **DSH-04** `alerts.slice(0,8)` (l. 553), **CLI-07** y **CLI-08** validación de `addCust` sin duplicados ni tope de dígitos. **RPT-06** (no reproducida) y **RPT-05** (no reproducido) se conservan como están. Los resultados de la Parte 5 **no venían en los adjuntos**, así que no se listan.

## 8. Limitaciones
Solo Chromium; sin Firefox/WebKit. Reloj de pruebas que sigue avanzando. Las capturas son de página completa a calidad JPEG 72. La inspección visual es de una muestra (ver §3). No se midió el tema oscuro explícito. No se auditó rendimiento ni impresión.

## 9. Pendientes para la Parte 7
Ver `CONTINUIDAD_ETAPA4.md`. Esta etapa **no** declara completada la Parte 7 ni sustituye sus casos oficiales (RES, ACC, LEN).

# Continuidad — Etapa 4 cerrada, preparación de la Parte 7

## Estado
Rediseño visual final listo: `DulcePan_Redisenado_Final.html`. Auditoría inicial y final completas (70 combinaciones + tema, sin errores). Parte 7 del plan QA **no iniciada**.

## Archivos del paquete
`DulcePan_Redisenado_Final.html` · `original/DulcePan_redisenado_v3.html` (no tocar) · `herramientas/` (`auditar.js` original; `resumir.js`, `comparar_dom.js`, `foco_teclado.js`, `hoja.py` son apoyos propios) · `auditoria/` · `capturas/baseline` y `capturas/final` (70 + 70) · `evidencia/` (ejecuciones, resúmenes, paridad, foco, diff, hashes) · `DULCEPAN_RESUMEN_ETAPA4.md`.

## Cómo repetir
```bash
cd herramientas
node auditar.js ../DulcePan_Redisenado_Final.html NOMBRE_NUEVO   # escribe auditoria/ y capturas_NOMBRE_NUEVO/ junto al script
node resumir.js auditoria/NOMBRE_NUEVO.json --detalle
node comparar_dom.js ../original/DulcePan_redisenado_v3.html ../DulcePan_Redisenado_Final.html
```
Usar siempre una etiqueta nueva para no sobrescribir resultados.

## Para empezar la Parte 7 (RES, ACC, LEN y criterios futuros)
1. Recalcular los hashes de este paquete (`evidencia/08_hashes.txt`).
2. Los casos oficiales apuntan al prototipo `dulcepan/index.html` protegido por hash (distinto del rediseño). Decidir con el equipo contra qué HTML se ejecuta la Parte 7; si es el rediseño, colocar una copia con su SHA-256 en `qa/work/` (la infraestructura rechaza `DULCEPAN_URL` fuera de `qa/work/`) y no tocar `qa/PLAN_ETAPA_2A.md` ni la guarda.
3. Las métricas de `auditar.js` orientan pero no sustituyen RES/ACC/LEN; no mezclar resultados.
4. Selectores y atributos `data-*` siguen idénticos al v3 (comprobado), por lo que `qa/tests/lib/sel.js` es reutilizable, pero deben verificarse contra el DOM del rediseño antes de ejecutar.

## Pendientes y decisiones abiertas
- Defectos preservados (INV-07, DSH-04, CLI-07, CLI-08; RPT-05/06 no reproducidos): sin corregir; deben re-verificarse sobre el rediseño con la infraestructura QA.
- Sin interruptor de tema en la interfaz: el tema oscuro solo existe vía `data-theme="dark"`. Decidir si se añade un control explícito o se elimina el CSS oscuro.
- Falsos positivos conocidos: botón «Empezar limpio…» (etiqueta larga).
- Sucursales: la app usa Naco, Villa Mella y Herrera (coincide con el enunciado de esta etapa; una nota previa de la Etapa 2A mencionaba Centro, Norte y Este).
- Revisión visual no hecha: 1280 px, modales finales, Resumen/Inventario/Requerimientos finales.
- Los resultados de la Parte 5 no estaban en los adjuntos.

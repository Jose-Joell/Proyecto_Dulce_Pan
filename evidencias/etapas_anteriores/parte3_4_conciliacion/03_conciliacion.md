# Conciliación de la Parte 3.4 con la autorización escrita (30-11-2026, 17:15)

El documento llegó después de la ejecución (17:10 hora local), que se hizo con el alcance elegido en el chat.
No se repitió ningún caso, ni se modificó el clasificador, las pruebas o los resultados.

## Comprobado después
- Base: el manifiesto previo de la 3.4 coincide 99/99 con el respaldo hasta CDN-09 extraído (ZIP SHA-256 e37013097a5157b7e5953931d87c5a276df95248662b29200ce46a0928641126).
- Frente a esa base solo difieren `qa/run.js` y `qa/tests/carga-roles.test.js`; lo demás son archivos nuevos.
- JSON y Markdown coinciden en los cuatro casos.
- Comparación del clasificador anterior y actual: `02_comparar_clasificadores.{js,log}`.
- Fichas individuales `CDN-10.md` a `CDN-13.md`: derivadas del JSON.

## Diferencias respecto del documento
1. Texto en datos: el JSON guarda `observacion` = «reproducida», sin «en esta ejecución». La variante negativa sí lleva el texto completo.
   Las fichas y el informe muestran la forma completa. Resultados y clasificador no se reescribieron.
2. El ajuste aplica a todo DEF con `porConfirmar`; en las pruebas escritas hasta ahora solo CDN-12 y CDN-13 lo tienen.
3. CDN-10: no se probó interacción con controles.
4. CDN-11: ventas sucesivas con dos pestañas abiertas; faltan los registros completos de ambas ventas.
5. Archivos del ejecutor: solo `qa/run.js` (comentario de cabecera, constante, `observacionPendiente`, `clasificar`, `ejecutarCaso`, sección Markdown, línea de consola y exportación).
   Motivo: decisión sobre casos por confirmar. Diff: `../03_cambio_run_js.diff`.
6. Además de los cuatro casos se ejecutaron el diagnóstico técnico sintético (19/19) y la comprobación del clasificador (`../04_*`); no son INF-05, INF-06 ni casos CDN.
7. INF-05: su evidencia histórica sigue intacta. `infra24.test.js` aún espera la etiqueta anterior; no se modificó ni ejecutó.

## Incidencia de esta conciliación
El primer intento de la comparación terminó con código 1 por un error de mi script (rutas como argumentos). No llegó a comparar.
Registro: `02_comparar_clasificadores_intento1_error_del_script.log`. Se corrigió solo ese script.

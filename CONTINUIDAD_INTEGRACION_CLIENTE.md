# DulcePan — Integración del portal de clientes

## Entrega

- `versiones_anteriores/index/DulcePan_Frontend_Integrado_v1.html`: versión integrada previa, conservada como referencia histórica.
- `auditar_integracion_cliente.js`: auditor autónomo que utiliza Node.js y Microsoft Edge headless en un perfil temporal.
- `DulcePan_Frontend_Integrado_v1_distribucion.zip`: paquete completo con el proyecto y sus recursos, más el manifiesto SHA-256 actualizado.
- `versiones_anteriores/index/` conserva `DulcePan_Frontend_Final.html`, su backup, `DulcePan_Cliente_v1.html` y la integración v1. Los recursos visuales y ZIP previo se conservaron sin cambios.

El HTML oficial y el backup conservan el SHA-256 original `e996572585f8c3b1f7a6e9e987fa0db7df36821d4e0f06cab49a00be7699566c`. La referencia independiente del portal sigue disponible; no se cargan iframes ni se redirige a otro HTML.

## Integración funcional

- Se reutilizó el selector de rol existente «Sra. Pérez · Clienta» (`cliente`), que abre la vista `pedir` para Carmen Pérez (`c1`). No se agregó autenticación ni un segundo acceso.
- Se integraron estilos `.client-*`, catálogo con filtros y búsqueda, controles de cantidad, carrito adaptable, cálculo por sector y entrega estimada, más la sección existente de «Mis pedidos».
- El carrito de cliente es `U.ccart` y permanece separado de `U.cart` (Caja). Las interacciones del catálogo, el carrito y el sector solo modifican estado temporal en memoria.
- Se conserva la definición heredada `A.cOrder` para compatibilidad, pero se retiró el botón que la invocaba. Ningún control del portal la llama ni ejecuta `newOrder()` o `setStock()`. La continuidad de Caja conserva sus operaciones preexistentes.
- El selector global de roles mantiene su guardado existente. El auditor reinicia el contador tras entrar a la vista cliente y verifica que las acciones del portal y los ocho sectores no escriben ni alteran el contenido de `localStorage`.
- El botón «Continuar compra» permanece deshabilitado. No se implementaron entrega definitiva, revisión, confirmación ni registro de pedidos.

## Verificación

Ejecutados `node --check auditar_integracion_cliente.js`, comprobación sintáctica de los tres scripts inline y `node auditar_integracion_cliente.js` con Microsoft Edge headless y perfil aislado. Resultado: **90/90 comprobaciones aprobadas**.

El auditor cubre el acceso de la clienta, navegación administrativa (Resumen, Caja, Pedidos, Inventario, Clientes, Reportes y Requerimientos), acceso a Mi ruta, catálogo, filtros, búsqueda, carrito, historial, sectores, aislamiento de Caja, ausencia de escrituras y cambios de pedidos/inventario, recursos locales, errores de JavaScript y vistas a 1440, 1280, 768, 390 y 360 px.

En cada ancho se midieron texto principal mínimo de 17 px, botones principales de al menos 48 px, controles de cantidad de 48 × 48 px y foco visible con contorno sólido de 2 px. Cinco combinaciones de contraste muestreadas superaron 4.5:1: título 14.93:1, precio 5.35:1, disponibilidad 7.94:1, botón principal 5.35:1 y categoría activa 13.97:1. Esos valores son muestras cuantitativas, no una auditoría exhaustiva de todos los colores y estados.

El ZIP contiene 77 archivos del proyecto completo y el manifiesto actualizado `SHA256SUMS_Integrado.txt` (que lista los demás archivos, excepto a sí mismo). Se extrajo en un directorio temporal; la lista y los hashes de todos los archivos extraídos coincidieron con el contenido empaquetado. El ZIP anterior permanece intacto.

## Pendientes y límites

La Etapa 2 sigue pendiente: completar y confirmar la entrega, registrar pedidos y gestionar pagos. No existe backend; el catálogo lee las existencias locales actuales y el carrito no reserva inventario. Los defectos heredados fuera del alcance se mantienen pendientes.

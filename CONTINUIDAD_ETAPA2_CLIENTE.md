# DulcePan — Etapa 2: datos de entrega y revisión

## Entrega

- `DulcePan_Frontend_Integrado_v2.html`: versión independiente con la segunda etapa integrada dentro del portal de clientes.
- `auditar_etapa2_cliente.js`: auditor funcional y responsivo para la versión v2.
- `DulcePan_Frontend_Integrado_v2_distribucion.zip`: distribución completa del proyecto con manifiesto SHA-256.

La versión integrada v1 y sus artefactos de Etapa 1 permanecen intactos. También se conservaron el HTML oficial, su backup, el portal de referencia, el ZIP anterior y los recursos originales.

## Flujo implementado

1. El catálogo y el carrito de Etapa 1 permiten continuar a los datos de entrega solo cuando hay productos y disponibilidad local suficiente.
2. El formulario precarga el nombre, teléfono, dirección y sector existentes de Carmen Pérez (`c1`). La clienta puede editar contacto y dirección, elegir cualquiera de los ocho sectores y seleccionar Efectivo, Tarjeta o Transferencia.
3. La revisión muestra cada producto, cantidad, precio unitario, subtotal por línea, subtotal general, costo de entrega, sucursal asignada, total estimado, dirección, contacto y método de pago. Permite volver a modificar datos o productos.

Los cambios del carrito y del formulario permanecen en memoria; no actualizan el perfil de clientes ni escriben en `localStorage`. La disponibilidad se vuelve a revisar al avanzar y se advierte si cambia antes de la revisión. El botón de confirmación final permanece deshabilitado: esta entrega termina en la revisión solicitada y no registra pedidos, no ejecuta `cOrder()`/`newOrder()`/`setStock()` y no descuenta inventario. La orden solo podrá confirmarse en una etapa posterior.

## Verificación

Ejecutados `node --check auditar_etapa2_cliente.js`, validación sintáctica de los scripts inline y el auditor en Microsoft Edge headless con perfil aislado. Resultado: **124/124 comprobaciones aprobadas**.

La auditoría cubre regresión de módulos administrativos y Caja, navegación existente de Sra. Pérez y Mi ruta, catálogo y carrito, validación de datos requeridos, tarifas de los ocho sectores, revisión detallada, retorno a edición, historial, ausencia de escrituras/pedidos/ventas/mensajes/cambios de stock, recursos locales y errores JavaScript.

Se verificaron los anchos 1440, 1280, 768, 390 y 360 px en catálogo y formulario. Los campos miden al menos 48 px de alto con tipografía de 18 px; las etiquetas principales, al menos 17 px; las acciones, al menos 48 px. El foco de teclado se observó con contorno sólido de 3 px y no hubo desbordamiento horizontal.

El paquete ZIP se extrajo y verificó: la lista de archivos y sus hashes coincidieron con el contenido empaquetado. `SHA256SUMS_Etapa2.txt` enumera todos los archivos de la distribución salvo el propio manifiesto. El HTML oficial y el backup conservan el SHA-256 original `e996572585f8c3b1f7a6e9e987fa0db7df36821d4e0f06cab49a00be7699566c`.

## Límite de alcance

La confirmación definitiva del pedido, su registro, notificaciones y descuento de inventario no forman parte de esta etapa. La app continúa usando datos locales; el resumen es temporal y no reserva existencias.

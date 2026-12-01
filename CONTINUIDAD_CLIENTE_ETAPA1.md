# DulcePan · Continuidad del portal de clientes (Etapa 1)

## Entrega

- `versiones_anteriores/index/DulcePan_Cliente_v1.html`: aplicación basada en el HTML final oficial; se conserva como referencia histórica.
- `versiones_anteriores/index/DulcePan_Frontend_Final_backup.html`: copia exacta del HTML oficial anterior a los cambios.
- `auditar_cliente.js`: auditor independiente que usa Node.js y Microsoft Edge instalados; no requiere paquetes adicionales.
- `DulcePan_Cliente_v1_distribucion.zip`: distribución completa creada en la entrega inicial. Se dejó intacta durante esta ampliación, tal como se solicitó; por tanto, no contiene la versión actualizada del auditor ni esta actualización documental.

El HTML oficial previo `versiones_anteriores/index/DulcePan_Frontend_Final.html` y sus recursos originales no se modificaron. Se volvió a comprobar que tanto ese HTML como su backup tienen el SHA-256 `e996572585f8c3b1f7a6e9e987fa0db7df36821d4e0f06cab49a00be7699566c`. El HTML conserva su favicon y logos embebidos como data URI, y el ZIP mantiene además los PNG originales en `logo/`.

## Cambios funcionales

- Se reemplazó `vPedir()` solo en la versión independiente y se integró el CSS aislado `.client-*` del fragmento disponible en `C:\Users\Joel\Downloads\Style y js.txt`.
- Se añadieron búsqueda, filtros por las categorías originales, disponibilidad por sucursal, cantidades, eliminación y resumen de subtotal, tarifa de entrega y total estimado.
- En pantallas de hasta 1080 px el carrito se abre como panel inferior; incluye cierre evidente, Escape y navegación de foco contenida.
- Se distinguen «Hacer un pedido» y «Consultar Mis pedidos». El botón de continuación está deshabilitado y comunica que pertenece a la próxima etapa.
- `U.ccart` y el sector seleccionado cambian solo en memoria. Las interacciones no llaman a `save()`/`commit()`, no escriben en `localStorage` ni cambian `U.cart`.
- Se conservó el manejador heredado `A.cOrder`, sin conectarlo al portal. Ningún control nuevo invoca `cOrder`, `newOrder()` o `setStock()`; esta etapa no registra pedidos, ventas o mensajes ni modifica inventario.

## Verificación ejecutada

Ejecutado `node --check auditar_cliente.js` y `node auditar_cliente.js` con Microsoft Edge headless en un perfil temporal aislado (Node.js v24.14.1). Resultado de la última ejecución: **80 comprobaciones aprobadas**. Incluye catálogo real, filtros, búsqueda, operaciones del carrito, importes, las ocho tarifas, aislamiento del carrito de caja, preservación del historial y ausencia de errores de JavaScript.

Tras recorrer los ocho sectores, el contador instrumentado de escrituras a `localStorage` siguió en cero y la instantánea completa del almacenamiento coincidió con la inicial. El auditor también comprobó que no hubo pedidos, ventas, mensajes ni cambios de inventario. No se usaron ni modificaron datos de un navegador habitual.

En cada uno de los cinco anchos (1440, 1280, 768, 390 y 360 px) se midieron texto principal mínimo de **17 px**, altura mínima de botones principales de **48 px**, y controles de cantidad con dimensión mínima de **48 px**. Tras navegación con teclado se observó un foco visible con contorno sólido de **2 px**. No hubo desbordamiento horizontal. Los cinco pares de color muestreados superaron 4.5:1 en cada viewport: título **14.93:1**, precio **5.35:1**, disponibilidad **7.94:1**, botón principal **5.35:1** y categoría activa **13.97:1**. Es una comprobación cuantitativa de esos elementos muestreados, no una auditoría exhaustiva de contraste para cada texto, estado, recurso gráfico o combinación posible.

También se verificó la sintaxis de los tres scripts inline del HTML y de `auditar_cliente.js`. El ZIP no se regeneró ni se alteró para respetar la instrucción expresa de conservarlo intacto; si se necesita una distribución con esta versión ampliada del auditor y la documentación actual, deberá generarse posteriormente como una nueva copia.

`auditar.js` y `DulcePan_Cliente_Etapa1_Parcial.txt` no estaban disponibles con esos nombres en el proyecto recibido. El contenido parcial sí se encontró e inspeccionó en `Style y js.txt`. La prueba preexistente `qa/responsive-a11y.test.js` requiere un ejecutor de QA externo no incluido en el proyecto, por lo que no se reporta como ejecutada.

## Fuera de alcance

No se implementaron los datos de entrega, la revisión, la confirmación ni el registro del pedido (Etapa 2). Los datos permanecen locales a cada navegador; el catálogo muestra existencias actuales, pero el carrito temporal no reserva inventario. No se corrigieron defectos heredados fuera del alcance.

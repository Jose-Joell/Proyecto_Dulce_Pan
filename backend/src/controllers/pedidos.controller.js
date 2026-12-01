const { randomUUID } = require('node:crypto');

const {
    productos,
    sucursales,
    sectores,
    clientes,
    repartidores
} = require('../data/mock.data');

const {
    pedidos,
    ventas,
    existencias,
    movimientos,
    actividades
} = require('../data/operaciones.data');

function error(res, status, code, message) {
    return res.status(status).json({
        error: { code, message, details: [] }
    });
}

function listar(req, res, datos) {
    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.pageSize || 20);

    if (!Number.isInteger(page) ||
        !Number.isInteger(pageSize) ||
        page < 1 || pageSize < 1 || pageSize > 100) {
        return error(res, 400, 'PAGINACION_INVALIDA',
            'Paginación incorrecta.');
    }

    const inicio = (page - 1) * pageSize;

    return res.json({
        items: datos.slice(inicio, inicio + pageSize),
        page,
        pageSize,
        total: datos.length
    });
}

function registrarHistorial(pedido, req, nota) {
    const fecha = new Date().toISOString();

    pedido.historial.push({
        id: randomUUID(),
        estado: pedido.estado,
        ocurrido_en: fecha,
        usuario_id: req.usuario.id,
        nota
    });

    actividades.push({
        id: randomUUID(),
        tipo: 'pedido',
        descripcion: `${pedido.codigo}: ${nota}`,
        creado_en: fecha,
        usuario_id: req.usuario.id
    });
}

function buscarPedido(req) {
    return pedidos.find(p => p.id === req.params.id);
}

function repartidorActual(req) {
    return repartidores.find(r =>
        r.nombre === req.usuario.nombre && r.activo
    );
}

function puedeConsultar(req, pedido) {
    if (req.usuario.rol === 'cliente') {
        return req.usuario.login === 'cliente' &&
            pedido.cliente_id === 'c1';
    }

    if (req.usuario.rol === 'repartidor') {
        const repartidor = repartidorActual(req);

        return !!repartidor &&
            pedido.repartidor_id === repartidor.id;
    }

    return ['dueno', 'cajera'].includes(req.usuario.rol);
}

function presentarPedido(req, pedido) {
    if (['cliente', 'repartidor'].includes(req.usuario.rol)) {
        return {
            ...pedido,
            lineas: pedido.lineas.map(
                ({ costo_unitario, ...linea }) => linea
            )
        };
    }

    return pedido;
}

// Crear pedido
function crearPedido(req, res) {
    const {
        cliente_id,
        nombre_contacto,
        telefono,
        direccion,
        sector_id,
        metodo_pago,
        lineas
    } = req.body || {};

    const clienteId = req.usuario.rol === 'cliente'
        ? 'c1'
        : cliente_id;

    const cliente = clientes.find(c => c.id === clienteId);

    if (clienteId && !cliente) {
        return error(res, 404, 'CLIENTE_INVALIDO',
            'El cliente no existe.');
    }

    const sector = sectores.find(
        s => s.id === Number(sector_id) && s.activo
    );

    if (!sector) {
        return error(res, 400, 'SECTOR_INVALIDO',
            'El sector no existe.');
    }

    const sucursal = sucursales.find(
        s => s.id === sector.sucursal_id && s.activo
    );

    if (!sucursal) {
        return error(res, 400, 'SUCURSAL_INVALIDA',
            'La sucursal no está disponible.');
    }

    if (typeof nombre_contacto !== 'string' ||
        !nombre_contacto.trim() ||
        typeof direccion !== 'string' ||
        !direccion.trim() ||
        typeof telefono !== 'string' ||
        !/^\d{10,15}$/.test(telefono.replace(/\D/g, ''))) {
        return error(res, 400, 'CONTACTO_INVALIDO',
            'Completa correctamente los datos de entrega.');
    }

    if (!['Efectivo', 'Tarjeta', 'Transferencia']
        .includes(metodo_pago)) {
        return error(res, 400, 'PAGO_INVALIDO',
            'Método de pago inválido.');
    }

    if (!Array.isArray(lineas) || !lineas.length) {
        return error(res, 400, 'PEDIDO_VACIO',
            'Agrega al menos un producto.');
    }

    const cantidades = new Map();

    for (const linea of lineas) {
        if (!linea || typeof linea !== 'object') {
            return error(res, 400, 'LINEA_INVALIDA',
                'Producto inválido.');
        }

        const cantidad = Number(linea.cantidad);

        if (!Number.isSafeInteger(cantidad) || cantidad <= 0) {
            return error(res, 400, 'CANTIDAD_INVALIDA',
                'Cantidad inválida.');
        }

        const acumulado =
            (cantidades.get(linea.producto_id) || 0) + cantidad;

        if (!Number.isSafeInteger(acumulado)) {
            return error(res, 400, 'CANTIDAD_INVALIDA',
                'Cantidad demasiado grande.');
        }

        cantidades.set(linea.producto_id, acumulado);
    }

    const detalles = [];
    let subtotal = 0;

    for (const [producto_id, cantidad] of cantidades) {
        const producto = productos.find(
            p => p.id === producto_id && p.activo
        );

        if (!producto) {
            return error(res, 404, 'PRODUCTO_INVALIDO',
                'Uno de los productos no existe.');
        }

        const stock = existencias.find(
            e => e.producto_id === producto_id &&
                 e.sucursal_id === sucursal.id
        );

        if (!stock || stock.cantidad < cantidad) {
            return error(res, 409, 'STOCK_INSUFICIENTE',
                `No hay suficiente existencia de ${producto.nombre}.`);
        }

        detalles.push({
            id: randomUUID(),
            producto_id,
            nombre_producto: producto.nombre,
            cantidad,
            precio_unitario: producto.precio,
            costo_unitario: producto.costo
        });

        subtotal += producto.precio * cantidad;
    }

    subtotal = Number(subtotal.toFixed(2));

    const pedido = {
        id: randomUUID(),
        codigo: `DP-${randomUUID().slice(0, 12).toUpperCase()}`,
        creado_en: new Date().toISOString(),
        sucursal_id: sucursal.id,
        cliente_id: cliente ? cliente.id : null,
        nombre_contacto: nombre_contacto.trim(),
        telefono: telefono.replace(/\D/g, ''),
        direccion: direccion.trim(),
        sector_id: sector.id,
        subtotal,
        cargo_delivery: sector.cargo_delivery,
        total: Number((subtotal + sector.cargo_delivery).toFixed(2)),
        metodo_pago,
        repartidor_id: null,
        estado: 'recibido',
        motivo_cancelacion: null,
        entregado_en: null,
        version: 1,
        lineas: detalles,
        historial: [],
        incidencias: []
    };

    // Reservar los productos
    for (const detalle of detalles) {
        const stock = existencias.find(
            e => e.producto_id === detalle.producto_id &&
                 e.sucursal_id === sucursal.id
        );

        stock.cantidad -= detalle.cantidad;

        movimientos.push({
            id: randomUUID(),
            creado_en: pedido.creado_en,
            tipo: 'salida',
            producto_id: detalle.producto_id,
            sucursal_id: sucursal.id,
            cantidad: detalle.cantidad,
            motivo: 'Reserva de pedido',
            costo_unitario: detalle.costo_unitario,
            pedido_id: pedido.id,
            usuario_id: req.usuario.id
        });
    }

    pedidos.push(pedido);

    registrarHistorial(pedido, req, 'Pedido recibido');

    return res.status(201).json(
        presentarPedido(req, pedido)
    );
}

// Listar pedidos
function listarPedidos(req, res) {
    let resultado = [...pedidos];

    if (req.query.estado) {
        resultado = resultado.filter(
            p => p.estado === req.query.estado
        );
    }

    if (req.query.sucursal_id) {
        resultado = resultado.filter(
            p => p.sucursal_id === Number(req.query.sucursal_id)
        );
    }

    return listar(req, res, resultado.reverse());
}

// Consultar pedido individual
function obtenerPedido(req, res) {
    const pedido = buscarPedido(req);

    if (!pedido || !puedeConsultar(req, pedido)) {
        return error(res, 404, 'PEDIDO_NO_ENCONTRADO',
            'El pedido no está disponible.');
    }

    return res.json(presentarPedido(req, pedido));
}

// Asignar repartidor
function asignarRepartidor(req, res) {
    const pedido = buscarPedido(req);

    if (!pedido) {
        return error(res, 404, 'PEDIDO_NO_ENCONTRADO',
            'El pedido no existe.');
    }

    if (['entregado', 'cancelado', 'ruta'].includes(pedido.estado)) {
        return error(res, 409, 'PEDIDO_NO_MODIFICABLE',
            'No se puede cambiar el repartidor.');
    }

    const repartidor = repartidores.find(
        r => r.id === Number(req.body?.repartidor_id) && r.activo
    );

    if (!repartidor) {
        return error(res, 404, 'REPARTIDOR_INVALIDO',
            'El repartidor no existe.');
    }

    pedido.repartidor_id = repartidor.id;
    pedido.version++;

    registrarHistorial(
        pedido, req, `Repartidor asignado: ${repartidor.nombre}`
    );

    return res.json(pedido);
}

// Cambiar estado
function cambiarEstado(req, res) {
    const pedido = buscarPedido(req);

    if (!pedido || !puedeConsultar(req, pedido)) {
        return error(res, 404, 'PEDIDO_NO_ENCONTRADO',
            'El pedido no está disponible.');
    }

    const estado = req.body?.estado;

    const transiciones = {
        recibido: 'preparando',
        preparando: 'listo',
        listo: 'ruta',
        ruta: 'entregado'
    };

    if (!estado || transiciones[pedido.estado] !== estado) {
        return error(res, 409, 'ESTADO_INVALIDO',
            'El cambio de estado no está permitido.');
    }

    if (req.usuario.rol === 'repartidor' &&
        !['ruta', 'entregado'].includes(estado)) {
        return error(res, 403, 'ACCESO_DENEGADO',
            'No puedes realizar este cambio.');
    }

    if (estado === 'ruta' && !pedido.repartidor_id) {
        return error(res, 409, 'REPARTIDOR_REQUERIDO',
            'Debes asignar un repartidor.');
    }

    if (estado === 'entregado') {
        if (ventas.some(v => v.pedido_id === pedido.id)) {
            return error(res, 409, 'VENTA_EXISTENTE',
                'El pedido ya tiene una venta registrada.');
        }

        const cliente = clientes.find(
            c => c.id === pedido.cliente_id
        );

        const puntos = cliente
            ? Math.floor(pedido.total / 10)
            : 0;

        const venta = {
            id: randomUUID(),
            numero: `V-${String(ventas.length + 1).padStart(5, '0')}`,
            creado_en: new Date().toISOString(),
            sucursal_id: pedido.sucursal_id,
            cliente_id: pedido.cliente_id,
            pedido_id: pedido.id,
            canal: 'delivery',
            metodo_pago: pedido.metodo_pago,
            total: pedido.total,
            descuento: 0,
            cargo_delivery: pedido.cargo_delivery,
            itbis: Number((pedido.total * 18 / 118).toFixed(2)),
            efectivo_recibido: null,
            cambio: 0,
            puntos_ganados: puntos,
            usuario_id: req.usuario.id,
            lineas: pedido.lineas.map(l => ({
                ...l,
                id: randomUUID()
            }))
        };

        ventas.push(venta);

        if (cliente) cliente.saldo_puntos += puntos;

        pedido.entregado_en = venta.creado_en;
        pedido.venta_id = venta.id;

        // No descontar inventario nuevamente.
    }

    pedido.estado = estado;
    pedido.version++;

    registrarHistorial(pedido, req, `Estado cambiado a ${estado}`);

    return res.json(presentarPedido(req, pedido));
}

// Cancelar pedido y devolver mercancía
function cancelarPedido(req, res) {
    const pedido = buscarPedido(req);

    if (!pedido) {
        return error(res, 404, 'PEDIDO_NO_ENCONTRADO',
            'El pedido no existe.');
    }

    if (['entregado', 'cancelado'].includes(pedido.estado)) {
        return error(res, 409, 'CANCELACION_INVALIDA',
            'Este pedido no puede cancelarse.');
    }

    const motivo = req.body?.motivo;

    if (typeof motivo !== 'string' || !motivo.trim()) {
        return error(res, 400, 'MOTIVO_REQUERIDO',
            'Debes indicar el motivo.');
    }

    for (const linea of pedido.lineas) {
        const stock = existencias.find(
            e => e.producto_id === linea.producto_id &&
                 e.sucursal_id === pedido.sucursal_id
        );

        stock.cantidad += linea.cantidad;

        movimientos.push({
            id: randomUUID(),
            creado_en: new Date().toISOString(),
            tipo: 'entrada',
            producto_id: linea.producto_id,
            sucursal_id: pedido.sucursal_id,
            cantidad: linea.cantidad,
            motivo: 'Cancelación de pedido',
            costo_unitario: linea.costo_unitario,
            pedido_id: pedido.id,
            usuario_id: req.usuario.id
        });
    }

    pedido.estado = 'cancelado';
    pedido.motivo_cancelacion = motivo.trim();
    pedido.version++;

    registrarHistorial(pedido, req, 'Pedido cancelado');

    return res.json(pedido);
}

// Registrar incidencias
function registrarIncidencia(req, res) {
    const pedido = buscarPedido(req);

    if (!pedido || !puedeConsultar(req, pedido)) {
        return error(res, 404, 'PEDIDO_NO_ENCONTRADO',
            'El pedido no está disponible.');
    }

    const descripcion = req.body?.descripcion;

    if (typeof descripcion !== 'string' || !descripcion.trim()) {
        return error(res, 400, 'DESCRIPCION_REQUERIDA',
            'Debes describir la incidencia.');
    }

    const incidencia = {
        id: randomUUID(),
        pedido_id: pedido.id,
        descripcion: descripcion.trim(),
        creado_en: new Date().toISOString(),
        usuario_id: req.usuario.id
    };

    pedido.incidencias.push(incidencia);
    pedido.version++;

    registrarHistorial(pedido, req, 'Incidencia registrada');

    return res.status(201).json(incidencia);
}

// Pedidos asignados al repartidor
function miRuta(req, res) {
    const repartidor = repartidorActual(req);

    if (!repartidor) {
        return error(res, 403, 'REPARTIDOR_INVALIDO',
            'No tienes una ruta asignada.');
    }

    const resultado = pedidos.filter(p =>
        p.repartidor_id === repartidor.id &&
        ['listo', 'ruta'].includes(p.estado)
    );

    return listar(req, res,
        resultado.map(p => presentarPedido(req, p))
    );
}

// Pedidos del cliente
function misPedidos(req, res) {
    const resultado = pedidos.filter(
        p => p.cliente_id === 'c1'
    );

    return listar(req, res,
        resultado.reverse().map(p => presentarPedido(req, p))
    );
}

// Seguimiento público
function seguimiento(req, res) {
    const { codigo, telefono } = req.body || {};

    if (typeof codigo !== 'string' ||
        typeof telefono !== 'string') {
        return error(res, 400, 'DATOS_REQUERIDOS',
            'Debes indicar el código y teléfono.');
    }

    const pedido = pedidos.find(p =>
        p.codigo === codigo.trim().toUpperCase() &&
        p.telefono === telefono.replace(/\D/g, '')
    );

    if (!pedido) {
        return error(res, 404, 'PEDIDO_NO_ENCONTRADO',
            'No se encontró el pedido.');
    }

    return res.json({
        codigo: pedido.codigo,
        estado: pedido.estado,
        creado_en: pedido.creado_en,
        entregado_en: pedido.entregado_en,
        total: pedido.total
    });
}

module.exports = {
    crearPedido,
    listarPedidos,
    obtenerPedido,
    asignarRepartidor,
    cambiarEstado,
    cancelarPedido,
    registrarIncidencia,
    miRuta,
    misPedidos,
    seguimiento
};
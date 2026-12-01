const { randomUUID } = require('node:crypto');

const {
    productos,
    sucursales,
    clientes
} = require('../data/mock.data');

const {
    ventas,
    existencias,
    movimientos,
    actividades
} = require('../data/operaciones.data');

function error(res, status, code, message) {
    return res.status(status).json({
        error: {
            code,
            message,
            details: []
        }
    });
}

function crearVenta(req, res) {
    const {
        sucursal_id,
        cliente_id,
        metodo_pago,
        lineas,
        efectivo_recibido
    } = req.body || {};

    const sucursal = sucursales.find(
        s => s.id === Number(sucursal_id) && s.activo
    );

    if (!sucursal) {
        return error(res, 400, 'SUCURSAL_INVALIDA',
            'La sucursal no existe.');
    }

    const metodos = ['Efectivo', 'Tarjeta', 'Transferencia'];

    if (!metodos.includes(metodo_pago)) {
        return error(res, 400, 'PAGO_INVALIDO',
            'El método de pago no es válido.');
    }

    if (!Array.isArray(lineas) || lineas.length === 0) {
        return error(res, 400, 'VENTA_VACIA',
            'Debes agregar al menos un producto.');
    }

    const cliente = cliente_id
        ? clientes.find(c => c.id === cliente_id)
        : null;

    if (cliente_id && !cliente) {
        return error(res, 404, 'CLIENTE_NO_ENCONTRADO',
            'El cliente no existe.');
    }

    const cantidades = new Map();

    for (const linea of lineas) {
        if (!linea || typeof linea !== 'object') {
            return error(res, 400, 'LINEA_INVALIDA',
                'La línea de venta no es válida.');
        }

        const cantidad = Number(linea.cantidad);

        if (!Number.isSafeInteger(cantidad) || cantidad <= 0) {
            return error(res, 400, 'CANTIDAD_INVALIDA',
                'La cantidad debe ser un número entero positivo.');
        }

        cantidades.set(
            linea.producto_id,
            (cantidades.get(linea.producto_id) || 0) + cantidad
        );
    }

    const detalles = [];
    let total = 0;

    for (const [producto_id, cantidad] of cantidades) {
        const producto = productos.find(
            p => p.id === producto_id && p.activo
        );

        if (!producto) {
            return error(res, 404, 'PRODUCTO_NO_ENCONTRADO',
                'Uno de los productos no existe.');
        }

        const stock = existencias.find(
            e => e.sucursal_id === sucursal.id &&
                 e.producto_id === producto.id
        );

        if (!stock || stock.cantidad < cantidad) {
            return error(res, 409, 'STOCK_INSUFICIENTE',
                `No hay suficiente existencia de ${producto.nombre}.`);
        }

        detalles.push({
            id: randomUUID(),
            producto_id: producto.id,
            nombre_producto: producto.nombre,
            cantidad,
            precio_unitario: producto.precio,
            costo_unitario: producto.costo
        });

        total += producto.precio * cantidad;
    }

    total = Number(total.toFixed(2));

    let cambio = 0;

    if (metodo_pago === 'Efectivo') {
        const recibido = Number(efectivo_recibido);

        if (!Number.isFinite(recibido) || recibido < total) {
            return error(res, 400, 'EFECTIVO_INSUFICIENTE',
                'El efectivo recibido debe cubrir el total.');
        }

        cambio = Number((recibido - total).toFixed(2));
    }

    const puntos = cliente ? Math.floor(total / 10) : 0;

    const venta = {
        id: randomUUID(),
        numero: `V-${String(ventas.length + 1).padStart(5, '0')}`,
        creado_en: new Date().toISOString(),
        sucursal_id: sucursal.id,
        cliente_id: cliente ? cliente.id : null,
        usuario_id: req.usuario.id,
        canal: 'mostrador',
        metodo_pago,
        total,
        descuento: 0,
        cargo_delivery: 0,
        itbis: Number((total * 18 / 118).toFixed(2)),
        efectivo_recibido: metodo_pago === 'Efectivo'
            ? Number(efectivo_recibido)
            : null,
        cambio,
        puntos_ganados: puntos,
        lineas: detalles
    };

    for (const detalle of detalles) {
        const stock = existencias.find(
            e => e.sucursal_id === sucursal.id &&
                 e.producto_id === detalle.producto_id
        );

        stock.cantidad -= detalle.cantidad;

        movimientos.push({
            id: randomUUID(),
            creado_en: venta.creado_en,
            tipo: 'salida',
            producto_id: detalle.producto_id,
            sucursal_id: sucursal.id,
            cantidad: detalle.cantidad,
            motivo: 'Venta de mostrador',
            costo_unitario: detalle.costo_unitario,
            usuario_id: req.usuario.id,
            venta_id: venta.id
        });
    }

    if (cliente) {
        cliente.saldo_puntos += puntos;
    }

    ventas.push(venta);

    actividades.push({
        id: randomUUID(),
        tipo: 'venta',
        descripcion: `Venta ${venta.numero} registrada`,
        creado_en: venta.creado_en,
        usuario_id: req.usuario.id
    });

    return res.status(201).json(venta);
}

function listarVentas(req, res) {
    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.pageSize || 20);

    if (
        !Number.isInteger(page) ||
        !Number.isInteger(pageSize) ||
        page < 1 ||
        pageSize < 1 ||
        pageSize > 100
    ) {
        return error(res, 400, 'PAGINACION_INVALIDA',
            'Los valores de paginación no son válidos.');
    }

    let resultado = [...ventas];

    if (req.query.sucursal_id) {
        resultado = resultado.filter(
            v => v.sucursal_id === Number(req.query.sucursal_id)
        );
    }

    resultado.reverse();

    const inicio = (page - 1) * pageSize;

    return res.json({
        items: resultado.slice(inicio, inicio + pageSize),
        page,
        pageSize,
        total: resultado.length
    });
}

function obtenerVenta(req, res) {
    const venta = ventas.find(
        v => v.id === req.params.id
    );

    if (!venta) {
        return error(res, 404, 'VENTA_NO_ENCONTRADA',
            'La venta solicitada no existe.');
    }

    return res.json(venta);
}

module.exports = {
    crearVenta,
    listarVentas,
    obtenerVenta
};
const { productos } = require('../data/mock.data');

const {
    existencias,
    movimientos
} = require('../data/operaciones.data');

function listar(req, res, datos) {
    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.pageSize || 20);

    if (
        !Number.isInteger(page) ||
        !Number.isInteger(pageSize) ||
        page < 1 ||
        pageSize < 1 ||
        pageSize > 100
    ) {
        return res.status(400).json({
            error: {
                code: 'PAGINACION_INVALIDA',
                message: 'Paginación inválida.',
                details: []
            }
        });
    }

    const inicio = (page - 1) * pageSize;

    return res.json({
        items: datos.slice(inicio, inicio + pageSize),
        page,
        pageSize,
        total: datos.length
    });
}

function consultar(req, res) {
    let resultado = [...existencias];

    if (req.query.sucursal_id) {
        resultado = resultado.filter(
            e => e.sucursal_id === Number(req.query.sucursal_id)
        );
    }

    resultado = resultado.map(e => {
        const producto = productos.find(
            p => p.id === e.producto_id
        );

        return {
            ...e,
            nombre_producto: producto.nombre,
            categoria: producto.categoria,
            stock_bajo: e.cantidad <= e.stock_minimo
        };
    });

    return listar(req, res, resultado);
}

function listarMovimientos(req, res) {
    let resultado = [...movimientos];

    if (req.query.sucursal_id) {
        resultado = resultado.filter(
            m => m.sucursal_id === Number(req.query.sucursal_id)
        );
    }

    return listar(req, res, resultado.reverse());
}

const { randomUUID } = require('node:crypto');
const { sucursales } = require('../data/mock.data');
const { actividades } = require('../data/operaciones.data');

function error(res, status, code, message) {
    return res.status(status).json({
        error: {
            code,
            message,
            details: []
        }
    });
}

// Registrar entradas, salidas y mermas
function crearMovimiento(req, res) {
    const {
        sucursal_id,
        producto_id,
        tipo,
        cantidad,
        motivo
    } = req.body || {};

    const unidades = Number(cantidad);

    if (!['entrada', 'salida', 'merma'].includes(tipo)) {
        return error(res, 400, 'TIPO_INVALIDO',
            'El tipo de movimiento no es válido.');
    }

    if (!Number.isSafeInteger(unidades) || unidades <= 0) {
        return error(res, 400, 'CANTIDAD_INVALIDA',
            'La cantidad debe ser un entero positivo.');
    }

    if (typeof motivo !== 'string' || !motivo.trim()) {
        return error(res, 400, 'MOTIVO_REQUERIDO',
            'Debes indicar el motivo del movimiento.');
    }

    const producto = productos.find(
        p => p.id === producto_id && p.activo
    );

    const stock = existencias.find(
        e => e.sucursal_id === Number(sucursal_id) &&
             e.producto_id === producto_id
    );

    if (!producto || !stock) {
        return error(res, 404, 'EXISTENCIA_NO_ENCONTRADA',
            'El producto o la sucursal no existe.');
    }

    if (tipo !== 'entrada' && stock.cantidad < unidades) {
        return error(res, 409, 'STOCK_INSUFICIENTE',
            'No hay suficientes productos.');
    }

    if (tipo === 'entrada') {
        if (!Number.isSafeInteger(stock.cantidad + unidades)) {
            return error(res, 400, 'CANTIDAD_INVALIDA',
                'La cantidad supera el límite permitido.');
        }

        stock.cantidad += unidades;
    } else {
        stock.cantidad -= unidades;
    }

    const movimiento = {
        id: randomUUID(),
        creado_en: new Date().toISOString(),
        tipo,
        producto_id,
        sucursal_id: Number(sucursal_id),
        cantidad: unidades,
        motivo: motivo.trim(),
        costo_unitario: producto.costo,
        usuario_id: req.usuario.id
    };

    movimientos.push(movimiento);

    actividades.push({
        id: randomUUID(),
        tipo: 'inventario',
        descripcion: `${tipo}: ${producto.nombre}`,
        creado_en: movimiento.creado_en,
        usuario_id: req.usuario.id
    });

    return res.status(201).json({
        mensaje: 'Movimiento registrado correctamente.',
        movimiento,
        existencia_actual: stock.cantidad
    });
}

// Transferir productos entre sucursales
function transferir(req, res) {
    const {
        producto_id,
        sucursal_id,
        sucursal_destino_id,
        cantidad
    } = req.body || {};

    const unidades = Number(cantidad);
    const origenId = Number(sucursal_id);
    const destinoId = Number(sucursal_destino_id);

    if (origenId === destinoId) {
        return error(res, 400, 'SUCURSALES_IGUALES',
            'Las sucursales deben ser diferentes.');
    }

    if (!Number.isSafeInteger(unidades) || unidades <= 0) {
        return error(res, 400, 'CANTIDAD_INVALIDA',
            'La cantidad debe ser un entero positivo.');
    }

    const producto = productos.find(
        p => p.id === producto_id && p.activo
    );

    const origen = existencias.find(
        e => e.sucursal_id === origenId &&
             e.producto_id === producto_id
    );

    const destino = existencias.find(
        e => e.sucursal_id === destinoId &&
             e.producto_id === producto_id
    );

    if (!producto || !origen || !destino) {
        return error(res, 404, 'DATOS_INVALIDOS',
            'El producto o las sucursales no existen.');
    }

    if (origen.cantidad < unidades) {
        return error(res, 409, 'STOCK_INSUFICIENTE',
            'La sucursal de origen no tiene suficiente mercancía.');
    }

    if (!Number.isSafeInteger(destino.cantidad + unidades)) {
        return error(res, 400, 'CANTIDAD_INVALIDA',
            'La cantidad supera el límite permitido.');
    }

    origen.cantidad -= unidades;
    destino.cantidad += unidades;

    const movimiento = {
        id: randomUUID(),
        creado_en: new Date().toISOString(),
        tipo: 'transferencia',
        producto_id,
        sucursal_id: origenId,
        sucursal_destino_id: destinoId,
        cantidad: unidades,
        motivo: 'Transferencia entre sucursales',
        costo_unitario: producto.costo,
        usuario_id: req.usuario.id
    };

    movimientos.push(movimiento);

    actividades.push({
        id: randomUUID(),
        tipo: 'transferencia',
        descripcion: `Transferencia de ${producto.nombre}`,
        creado_en: movimiento.creado_en,
        usuario_id: req.usuario.id
    });

    return res.status(201).json({
        mensaje: 'Transferencia realizada correctamente.',
        movimiento,
        existencia_origen: origen.cantidad,
        existencia_destino: destino.cantidad
    });
}

// Generar sugerencias de abastecimiento
function generarSugerencias() {
    const resultado = [];

    for (const stock of existencias) {
        if (stock.cantidad >= stock.stock_minimo) {
            continue;
        }

        const producto = productos.find(
            p => p.id === stock.producto_id && p.activo
        );

        if (!producto) continue;

        const origen = existencias
            .filter(e =>
                e.producto_id === stock.producto_id &&
                e.sucursal_id !== stock.sucursal_id &&
                e.cantidad > e.stock_minimo
            )
            .sort((a, b) =>
                (b.cantidad - b.stock_minimo) -
                (a.cantidad - a.stock_minimo)
            )[0];

        if (!origen) continue;

        const cantidad = Math.min(
            stock.stock_minimo - stock.cantidad,
            origen.cantidad - origen.stock_minimo
        );

        const sucursalOrigen = sucursales.find(
            s => s.id === origen.sucursal_id
        );

        const sucursalDestino = sucursales.find(
            s => s.id === stock.sucursal_id
        );

        resultado.push({
            id: `${producto.id}-${origen.sucursal_id}-${stock.sucursal_id}`,
            producto_id: producto.id,
            nombre_producto: producto.nombre,
            sucursal_id: origen.sucursal_id,
            sucursal_origen: sucursalOrigen.nombre,
            sucursal_destino_id: stock.sucursal_id,
            sucursal_destino: sucursalDestino.nombre,
            cantidad,
            motivo: 'Existencia por debajo del mínimo'
        });
    }

    return resultado;
}

function sugerencias(req, res) {
    return listar(req, res, generarSugerencias());
}

// Aplicar una sugerencia
function aplicarSugerencia(req, res) {
    const { sugerencia_id } = req.body || {};

    const sugerencia = generarSugerencias().find(
        s => s.id === sugerencia_id
    );

    if (!sugerencia) {
        return error(res, 404, 'SUGERENCIA_NO_ENCONTRADA',
            'La sugerencia no existe o ya no es necesaria.');
    }

    req.body = {
        producto_id: sugerencia.producto_id,
        sucursal_id: sugerencia.sucursal_id,
        sucursal_destino_id: sugerencia.sucursal_destino_id,
        cantidad: sugerencia.cantidad
    };

    return transferir(req, res);
}

// Disponibilidad sin costos ni movimientos administrativos.
function disponibilidad(req, res) {
    const datos = existencias.filter(e =>
        productos.some(p => p.id === e.producto_id && p.activo) &&
        sucursales.some(s => s.id === e.sucursal_id && s.activo) &&
        (!req.query.sucursal_id || e.sucursal_id === Number(req.query.sucursal_id))
    ).map(e => ({ sucursal_id: e.sucursal_id, producto_id: e.producto_id, cantidad: e.cantidad }));
    return listar(req, res, datos);
}

module.exports = {
    disponibilidad,
    consultar,
    listarMovimientos,
    crearMovimiento,
    transferir,
    sugerencias,
    aplicarSugerencia
};
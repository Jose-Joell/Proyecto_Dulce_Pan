const { sucursales } = require('../data/mock.data');

const {
    ventas,
    pedidos,
    existencias,
    movimientos
} = require('../data/operaciones.data');

function dinero(valor) {
    return Number(valor.toFixed(2));
}

function fechaLocal(fecha) {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Santo_Domingo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date(fecha));
}

function filtrarVentas(req) {
    let resultado = [...ventas];

    const { desde, hasta, sucursal_id, metodo_pago } = req.query;

    if (desde) {
        resultado = resultado.filter(
            v => fechaLocal(v.creado_en) >= desde
        );
    }

    if (hasta) {
        resultado = resultado.filter(
            v => fechaLocal(v.creado_en) <= hasta
        );
    }

    if (sucursal_id) {
        resultado = resultado.filter(
            v => v.sucursal_id === Number(sucursal_id)
        );
    }

    if (metodo_pago) {
        resultado = resultado.filter(
            v => v.metodo_pago === metodo_pago
        );
    }

    return resultado;
}

function calcularTotales(datos) {
    const total = datos.reduce(
        (suma, v) => suma + v.total, 0
    );

    const itbis = datos.reduce(
        (suma, v) => suma + v.itbis, 0
    );

    const costo = datos.reduce((suma, venta) => {
        return suma + venta.lineas.reduce(
            (acumulado, linea) =>
                acumulado + linea.cantidad * linea.costo_unitario,
            0
        );
    }, 0);

    const delivery = datos.reduce(
        (suma, v) => suma + v.cargo_delivery, 0
    );

    return {
        cantidad_ventas: datos.length,
        total_ventas: dinero(total),
        total_itbis: dinero(itbis),
        ventas_netas: dinero(total - itbis),
        costo_productos: dinero(costo),
        ingresos_delivery: dinero(delivery),
        utilidad_bruta_estimada: dinero(total - itbis - costo),
        ticket_promedio: datos.length
            ? dinero(total / datos.length)
            : 0
    };
}

// Resumen general
function resumen(req, res) {
    const hoy = fechaLocal(new Date());

    const ventasHoy = ventas.filter(
        v => fechaLocal(v.creado_en) === hoy
    );

    const pedidosActivos = pedidos.filter(
        p => !['entregado', 'cancelado'].includes(p.estado)
    );

    const pedidosAtrasados = pedidosActivos.filter(
        p => Date.now() - new Date(p.creado_en).getTime()
            > 45 * 60 * 1000
    );

    const stockBajo = existencias.filter(
        e => e.cantidad <= e.stock_minimo
    );

    const entregados = pedidos.filter(
        p => p.estado === 'entregado'
    );

    const cancelados = pedidos.filter(
        p => p.estado === 'cancelado'
    );

    const ventasPorSucursal = sucursales.map(sucursal => ({
        sucursal_id: sucursal.id,
        nombre: sucursal.nombre,
        ...calcularTotales(
            ventasHoy.filter(v => v.sucursal_id === sucursal.id)
        )
    }));

    return res.json({
        fecha: hoy,
        ventas_hoy: calcularTotales(ventasHoy),
        pedidos_activos: pedidosActivos.length,
        pedidos_atrasados: pedidosAtrasados.length,
        pedidos_entregados: entregados.length,
        pedidos_cancelados: cancelados.length,
        productos_stock_bajo: stockBajo.length,
        ventas_por_sucursal: ventasPorSucursal
    });
}

// Reporte de ventas
function reporteVentas(req, res) {
    const datos = filtrarVentas(req);

    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.pageSize || 20);

    if (!Number.isInteger(page) ||
        !Number.isInteger(pageSize) ||
        page < 1 || pageSize < 1 || pageSize > 100) {

        return res.status(400).json({
            error: {
                code: 'PAGINACION_INVALIDA',
                message: 'Paginación incorrecta.',
                details: []
            }
        });
    }

    const ventasPorSucursal = sucursales.map(sucursal => ({
        sucursal_id: sucursal.id,
        nombre: sucursal.nombre,
        ...calcularTotales(
            datos.filter(v => v.sucursal_id === sucursal.id)
        )
    }));

    const ventasPorMetodo = [
        'Efectivo',
        'Tarjeta',
        'Transferencia'
    ].map(metodo => ({
        metodo_pago: metodo,
        ...calcularTotales(
            datos.filter(v => v.metodo_pago === metodo)
        )
    }));

    const mermas = movimientos.filter(m =>
        m.tipo === 'merma' &&
        (!req.query.desde ||
            fechaLocal(m.creado_en) >= req.query.desde) &&
        (!req.query.hasta ||
            fechaLocal(m.creado_en) <= req.query.hasta) &&
        (!req.query.sucursal_id ||
            m.sucursal_id === Number(req.query.sucursal_id))
    );

    const costoMermas = mermas.reduce(
        (suma, m) => suma + m.cantidad * m.costo_unitario,
        0
    );

    const inicio = (page - 1) * pageSize;

    return res.json({
        resumen: calcularTotales(datos),
        costo_mermas: dinero(costoMermas),
        ventas_por_sucursal: ventasPorSucursal,
        ventas_por_metodo_pago: ventasPorMetodo,
        items: datos.reverse().slice(inicio, inicio + pageSize),
        page,
        pageSize,
        total: datos.length
    });
}

// Proteger los valores exportados a CSV
function valorCSV(valor) {
    let texto = String(valor ?? '');

    if (/^[\s]*[=+\-@]/.test(texto)) {
        texto = "'" + texto;
    }

    return '"' + texto.replace(/"/g, '""') + '"';
}

// Exportar ventas para Excel
function exportarCsv(req, res) {
    const datos = filtrarVentas(req);

    const encabezados = [
        'Numero',
        'Fecha',
        'Sucursal',
        'Canal',
        'Metodo de pago',
        'Total',
        'ITBIS',
        'Delivery'
    ];

    const filas = datos.map(venta => {
        const sucursal = sucursales.find(
            s => s.id === venta.sucursal_id
        );

        return [
            venta.numero,
            venta.creado_en,
            sucursal ? sucursal.nombre : '',
            venta.canal,
            venta.metodo_pago,
            venta.total,
            venta.itbis,
            venta.cargo_delivery
        ].map(valorCSV).join(',');
    });

    const csv = [
        encabezados.join(','),
        ...filas
    ].join('\r\n');

    res.setHeader(
        'Content-Type',
        'text/csv; charset=utf-8'
    );

    res.setHeader(
        'Content-Disposition',
        'attachment; filename="ventas-dulcepan.csv"'
    );

    return res.send('\uFEFF' + csv);
}

module.exports = {
    resumen,
    reporteVentas,
    exportarCsv
};
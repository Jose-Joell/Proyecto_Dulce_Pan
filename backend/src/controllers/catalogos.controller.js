const {
    sucursales,
    sectores,
    productos,
    repartidores
} = require('../data/mock.data');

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
                message: 'Los valores de paginación no son válidos.',
                details: []
            }
        });
    }

    const inicio = (page - 1) * pageSize;

    return res.status(200).json({
        items: datos.slice(inicio, inicio + pageSize),
        page,
        pageSize,
        total: datos.length
    });
}

function listarSucursales(req, res) {
    return listar(req, res, sucursales);
}

function listarSectores(req, res) {
    return listar(req, res, sectores);
}

function listarProductos(req, res) {
    let resultado = productos.filter(p => p.activo);

    const categoria = String(req.query.categoria || '').toLowerCase();
    const q = String(req.query.q || '').toLowerCase();

    if (categoria && categoria !== 'todos') {
        resultado = resultado.filter(
            p => p.categoria.toLowerCase() === categoria
        );
    }

    if (q) {
        resultado = resultado.filter(
            p => p.nombre.toLowerCase().includes(q)
        );
    }

    // No exponer costos mientras no exista autorización por roles.
    resultado = resultado.map(({ costo, ...producto }) => producto);

    return listar(req, res, resultado);
}

function listarRepartidores(req, res) {
    return listar(req, res, repartidores);
}

module.exports = {
    listarSucursales,
    listarSectores,
    listarProductos,
    listarRepartidores
};
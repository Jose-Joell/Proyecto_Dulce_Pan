const { actividades } = require('../data/operaciones.data');
const { usuarios } = require('../data/mock.data');

function listarActividades(req, res) {
    let resultado = [...actividades];

    if (req.query.tipo) {
        resultado = resultado.filter(
            a => a.tipo === req.query.tipo
        );
    }

    if (req.query.usuario_id) {
        resultado = resultado.filter(
            a => a.usuario_id === Number(req.query.usuario_id)
        );
    }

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

    resultado = resultado.reverse().map(actividad => {
        const usuario = usuarios.find(
            u => u.id === actividad.usuario_id
        );

        return {
            ...actividad,
            nombre_usuario: usuario
                ? usuario.nombre
                : 'Desconocido'
        };
    });

    const inicio = (page - 1) * pageSize;

    return res.json({
        items: resultado.slice(inicio, inicio + pageSize),
        page,
        pageSize,
        total: resultado.length
    });
}

module.exports = {
    listarActividades
};
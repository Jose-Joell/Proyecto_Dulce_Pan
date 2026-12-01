const sesiones = new Map();

function autenticar(req, res, next) {
    const authorization = req.headers.authorization || '';

    const token = authorization.startsWith('Bearer ')
        ? authorization.slice(7)
        : null;

    const sesion = sesiones.get(token);

    if (!sesion || sesion.expira <= Date.now()) {
        sesiones.delete(token);

        return res.status(401).json({
            error: {
                code: 'NO_AUTORIZADO',
                message: 'Debes iniciar sesión.',
                details: []
            }
        });
    }

    req.usuario = sesion.usuario;
    req.token = token;

    next();
}

function permitirRoles(...roles) {
    return (req, res, next) => {
        if (!req.usuario || !roles.includes(req.usuario.rol)) {
            return res.status(403).json({
                error: {
                    code: 'ACCESO_DENEGADO',
                    message: 'No tienes permisos para realizar esta acción.',
                    details: []
                }
            });
        }

        next();
    };
}

module.exports = {
    sesiones,
    autenticar,
    permitirRoles
};
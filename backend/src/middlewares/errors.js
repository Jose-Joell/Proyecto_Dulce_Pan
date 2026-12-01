function notFound(req, res) {
  res.status(404).json({ error: { code: 'RUTA_NO_ENCONTRADA', message: `No existe ${req.method} ${req.originalUrl}`, details: [] } });
}
function errorHandler(err, _req, res, _next) {
  console.error(err);
  res.status(err.status || 500).json({ error: { code: err.code || 'ERROR_INTERNO', message: err.status ? err.message : 'Ocurrió un error interno.', details: err.details || [] } });
}
module.exports = { notFound, errorHandler };

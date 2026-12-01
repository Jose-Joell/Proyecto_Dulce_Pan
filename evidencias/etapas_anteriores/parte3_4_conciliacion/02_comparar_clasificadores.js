// Uso: QA_ANTERIOR=<run.js de la base CDN-09> QA_ACTUAL=<run.js actual> node 02_comparar_clasificadores.js  (sin argumentos: run.js lee process.argv al cargarse)
// Solo llama funciones puras: no abre el navegador, no ejecuta casos ni escribe resultados.
const path = require('path'), assert = require('node:assert/strict');
const [viejo, nuevo] = [process.env.QA_ANTERIOR, process.env.QA_ACTUAL].map((f) => require(path.resolve(f)));
const P = 'OBSERVACIÓN PENDIENTE DE CONFIRMACIÓN';
let total = 0, iguales = 0; const cambios = [];
for (const tipo of ['REG', 'DEF', 'FUT', 'NOVERIF']) for (const est of ['PASS', 'FAIL', 'ERROR', 'NOVERIF']) for (const pc of [false, true]) {
  const a = viejo.clasificar(tipo, est, { porConfirmar: pc }), b = nuevo.clasificar(tipo, est, { porConfirmar: pc });
  const obs = nuevo.observacionPendiente(tipo, est, { porConfirmar: pc }); total++;
  const debeCambiar = tipo === 'DEF' && pc && (est === 'PASS' || est === 'FAIL');
  if (debeCambiar) {
    assert.equal(b, P); assert.equal(obs, est === 'FAIL' ? 'reproducida' : 'no reproducida en esta ejecución');
    cambios.push(`${tipo}/${est}/porConfirmar: «${a}» -> «${b}» + «${obs}»`);
  } else { assert.equal(b, a, `${tipo}/${est}/${pc} no debía cambiar`); assert.equal(obs, null); iguales++; }
}
for (const f of [viejo.clasificar, nuevo.clasificar]) assert.throws(() => f('XYZ', 'PASS'), /Tipo desconocido/);
// códigos de salida: requiereAtencion igual para todas las etiquetas anteriores
for (const tipo of ['REG', 'DEF', 'FUT', 'NOVERIF']) for (const est of ['PASS', 'FAIL', 'ERROR', 'NOVERIF']) {
  const e = viejo.clasificar(tipo, est); assert.equal(nuevo.requiereAtencion(e), viejo.requiereAtencion(e));
}
assert.equal(nuevo.requiereAtencion(P), false);
console.log(`combinaciones: ${total}; sin cambios: ${iguales}; cambiadas: ${cambios.length}`); cambios.forEach((c) => console.log('  ' + c));
console.log('tipo desconocido rechazado en ambos; requiereAtencion() sin cambios: OK');

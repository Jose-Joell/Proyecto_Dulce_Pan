'use strict';
/* Cierre — Parte 7 express: RES, ACC y LEN (plan §9.5). ACC-08 no se repite (evidencia de la Etapa 4).
 * Se ejecuta contra la copia del rediseño en qa/work/ mediante DULCEPAN_URL. */
const fs = require('fs'), path = require('path');
const { ROLES } = require('./lib/sel');
const pre = (ok, m) => { if (!ok) throw new Error('Precondición incumplida: ' + m); };
const VISTAS = Object.entries(ROLES).flatMap(([r, ts]) => ts.map((t) => [r, t]));
const ir = async (a, rol, tab) => { await a.role(rol); if (ROLES[rol].length > 1) await a.tab(tab); };
const ancho = (p) => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const cerrar = (a) => a.page.click('#modal .acts [data-act="closeModal"]');
// Modales alcanzables: [nombre, función que lo abre]
const MODALES = [
  ['Datos', async (a) => { await a.page.click('[data-act="openData"]'); }],
  ['Movimiento', async (a) => { await ir(a, 'dueno', 'inv'); await a.page.click('button.btn.pri[data-act="mv"]'); }],
  ['Cancelar pedido', async (a) => { await ir(a, 'dueno', 'delivery'); await a.page.click('[data-act="cancelAsk"]'); }],
  ['Recibo', async (a) => { await ir(a, 'dueno', 'caja'); await a.page.click('.pt:not([disabled])'); await a.page.click('[data-act="confirmSale"]'); }],
];
const sinErrores = (a) => { const p = a.problemas(); return p.pageErrors.concat(p.consoleErrors); };

async function res01({ mk, assert }) {
  const malos = []; let n = 0;
  for (const w of [375, 768, 1280]) {
    const a = await mk({ context: { viewport: { width: w, height: 800 } } }), p = a.page;
    for (const [r, t] of VISTAS) { await ir(a, r, t); n++; const d = await ancho(p); if (d > 0) malos.push(`${w} ${r}/${t} +${d}px`); }
    await ir(a, 'dueno', 'caja'); await p.click('.pt:not([disabled])'); n++; if (await ancho(p) > 0) malos.push(`${w} caja con carrito`);
    for (const [nom, abrir] of MODALES) {
      await abrir(a); await p.waitForSelector('#modal .md'); n++;
      const fuera = await p.$eval('#modal .md', (e) => { const b = e.getBoundingClientRect(); return b.left < -0.5 || b.right > window.innerWidth + 0.5; });
      if (fuera || await ancho(p) > 0) malos.push(`${w} modal ${nom}`);
      await cerrar(a);
    }
    assert.deepEqual(sinErrores(a), [], 'errores de página o consola');
  }
  assert.deepEqual(malos, [], 'desbordamientos: ' + malos.join('; '));
  return `${n} comprobaciones en 375, 768 y 1280 px (15 vistas, Caja con carrito y 4 modales por ancho); sin desbordamiento horizontal`;
}

async function res02({ mk, assert }) {
  const a = await mk({ context: { viewport: { width: 375, height: 700 }, hasTouch: true, isMobile: true } }), p = a.page;
  for (const t of ROLES.dueno) { await p.locator(`#nav button[data-v="${t}"]`).tap(); assert.equal(await p.getAttribute('#nav button.on', 'data-v'), t, 'pestaña ' + t); }
  await p.locator('#nav button[data-v="caja"]').tap();
  const antes = (await a.state()).sales.length;
  await p.locator('.pt:not([disabled])').first().tap();
  await p.locator('[data-act="confirmSale"]').tap();
  await p.waitForSelector('pre.rc', { timeout: 3000 });
  assert.equal((await a.state()).sales.length, antes + 1, 'la venta debía guardarse');
  await p.locator('#modal .acts [data-act="closeModal"]').tap();
  await p.locator('[data-act="openData"]').tap(); await p.locator('#modal .acts [data-act="closeModal"]').tap();
  assert.equal((await p.$eval('#modal', (e) => e.innerHTML)), '', 'modal cerrado');
  assert.deepEqual(sinErrores(a), [], 'errores');
  return '375 px con eventos táctiles emulados: 7 pestañas, agregar y Cobrar (venta +1), cerrar recibo, abrir y cerrar Datos';
}

async function res03({ mk, assert }) {
  const a = await mk({ context: { viewport: { width: 1280, height: 900 } } });
  const malos = []; let n = 0;
  for (const [r, t] of [['dueno', 'dash'], ['dueno', 'rpt'], ['rep:Jhonny', 'ruta']]) {
    await ir(a, r, t);
    const x = await a.page.$$eval('.kpi', (ks) => ks.map((k) => { const b = k.querySelector('b'), s = k.querySelector('em'); return b && s && s.textContent.trim() ? { t: k.innerText.replace(/\s+/g, ' '), ok: b.getBoundingClientRect().bottom <= s.getBoundingClientRect().top + 0.5 } : null; }).filter(Boolean));
    n += x.length; x.filter((y) => !y.ok).forEach((y) => malos.push(`${t}: ${y.t}`));
  }
  pre(n > 0, 'debía haber KPI con subtítulo');
  assert.equal(malos.length, 0, 'KPI con valor y subtítulo en la misma línea: ' + malos.join('; '));
  return `${n} KPI con subtítulo a 1280 px: valor y subtítulo en líneas distintas`;
}

async function res04({ mk, assert }) {
  const malos = []; let n = 0;
  for (const w of [375, 1280]) {
    const a = await mk({ context: { viewport: { width: w, height: 800 } } });
    for (const [r, t] of VISTAS) {
      await ir(a, r, t);
      const x = await a.page.evaluate(() => {
        const out = { n: 0, malos: [] }, it = document.createTreeWalker(document.querySelector('#view'), NodeFilter.SHOW_TEXT);
        for (let nd; (nd = it.nextNode());) {
          if (nd.parentElement.closest('textarea,option,svg')) continue;
          for (const m of nd.textContent.matchAll(/RD\$\s[\d,]+/g)) {
            const rg = document.createRange(); rg.setStart(nd, m.index); rg.setEnd(nd, m.index + m[0].length);
            const lineas = new Set([...rg.getClientRects()].filter((c) => c.width > 0).map((c) => Math.round(c.top)));
            if (lineas.size) out.n++; if (lineas.size > 1) out.malos.push(m[0]);
          }
        }
        return out;
      });
      n += x.n; x.malos.forEach((m) => malos.push(`${w} ${t}: ${m}`));
    }
  }
  pre(n > 100, 'se esperaban importes visibles');
  assert.equal(malos.length, 0, `importes partidos (${malos.length}): ${malos.slice(0, 8).join('; ')}`);
  return `${n} importes medidos en 15 vistas a 375 y 1280 px; ninguno partido (no incluye botones de modales ni texto de <option>)`;
}

// Nombre accesible: APROXIMACIÓN por DOM (plan §4). placeholder y title cuentan como nombre de respaldo y se informan aparte.
const medirNombres = (p, donde, raiz = 'body') => p.evaluate(([donde, raiz]) => [...document.querySelectorAll(['input','select','textarea','button'].map((x) => raiz + ' ' + x).join(','))].filter((e) => e.type !== 'hidden' && e.getClientRects().length).map((e) => {
  const txt = (x) => (x || '').trim();
  const fuerte = txt(e.getAttribute('aria-label')) || txt((e.getAttribute('aria-labelledby') || '').split(/\s+/).map((i) => document.getElementById(i)?.textContent || '').join(' ')) ||
    [...(e.labels || [])].map((l) => txt(l.textContent)).join('') || (e.tagName === 'BUTTON' ? txt(e.textContent) : '');
  const debil = txt(e.getAttribute('title')) || txt(e.getAttribute('placeholder'));
  const quien = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.dataset.in ? `[data-in=${e.dataset.in}]` : '') + (e.dataset.act ? `[data-act=${e.dataset.act}]` : '');
  return { donde, quien, nivel: fuerte ? 'ok' : debil ? 'respaldo' : 'sin' };
}), [donde, raiz]);

async function acc01({ mk, L, assert }) {
  const a = await mk(), todos = [];
  for (const [r, t] of VISTAS) { await ir(a, r, t); todos.push(...await medirNombres(a.page, t)); }
  await ir(a, 'dueno', 'caja'); await a.page.click('[data-act="mode"][data-v="domicilio"]'); todos.push(...await medirNombres(a.page, 'caja-domicilio'));
  await a.page.click('[data-act="mode"][data-v="mostrador"]');
  for (const [nom, abrir] of MODALES) { await abrir(a); todos.push(...(await medirNombres(a.page, 'modal ' + nom, '#modal'))); await cerrar(a); }
  const unicos = (nivel) => [...new Set(todos.filter((x) => x.nivel === nivel).map((x) => `${x.donde}:${x.quien}`.replace(/^rep.*?:/, '')))];
  const sin = unicos('sin'), resp = unicos('respaldo');
  fs.writeFileSync(path.join(L.RAIZ, 'qa', 'results_cierre', 'ACC-01_detalle.json'), JSON.stringify({ sinNombre: sin, soloPlaceholderOTitle: resp }, null, 2));
  const ev = `sin nombre=${sin.length}; solo placeholder/title=${resp.length}; lista: ${sin.join(', ')} · respaldo: ${resp.join(', ')}`;
  assert.equal(sin.length, 0, ev);
  return ev;
}

async function acc02({ mk, assert }) {
  const a = await mk(), p = a.page;
  await p.focus('[data-act="openData"]'); await p.keyboard.press('Enter'); await p.waitForSelector('#modal .md');
  const dentro = () => p.evaluate(() => !!document.activeElement.closest('#modal .md'));
  const lbl = await p.getAttribute('#modal [role=dialog]', 'aria-labelledby');
  const inicial = await dentro(); let fugas = 0;
  for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); if (!await dentro()) fugas++; }
  await p.keyboard.press('Escape');
  const vuelve = await p.evaluate(() => document.activeElement?.dataset?.act === 'openData');
  const ev = `aria-labelledby=${lbl}; foco inicial dentro=${inicial}; pulsaciones de Tab con foco fuera=${fugas}/12; foco devuelto al botón=${vuelve}`;
  assert.ok(lbl && inicial && fugas === 0 && vuelve, ev);
  return ev;
}

async function acc03({ mk, assert }) {
  const a = await mk();
  for (const [nom, abrir] of MODALES) { await abrir(a); await a.page.waitForSelector('#modal .md'); await a.page.keyboard.press('Escape'); assert.equal(await a.page.$eval('#modal', (e) => e.innerHTML), '', 'Escape no cerró ' + nom); }
  return 'Escape cierra los 4 modales';
}

async function acc04({ mk, assert }) {
  const a = await mk(), p = a.page;
  await ir(a, 'dueno', 'caja');
  const x = await p.evaluate(() => ({
    h1: document.querySelectorAll('h1').length, navLabel: !!document.querySelector('nav[aria-label],nav[aria-labelledby]'),
    activa: !!document.querySelector('#nav button.on[aria-current],#nav button.on[aria-selected="true"]'),
    chips: document.querySelectorAll('.chip').length, chipsPressed: document.querySelectorAll('.chip[aria-pressed]').length,
    saltar: !!document.querySelector('a[href="#view"],a[href^="#"].skip,a.skip-link'), main: !!document.querySelector('main'), lang: document.documentElement.lang,
  }));
  pre(x.chips > 0, 'Caja debía tener chips');
  const ev = `h1=${x.h1}; nav con etiqueta=${x.navLabel}; pestaña activa con aria-current/selected=${x.activa}; chips con aria-pressed=${x.chipsPressed}/${x.chips}; enlace saltar=${x.saltar}; <main>=${x.main}; lang=${x.lang}`;
  assert.ok(x.h1 >= 1 && x.navLabel && x.activa && x.chipsPressed === x.chips && x.saltar, ev);
  return ev;
}

async function acc05({ mk, assert }) {
  const a = await mk(), p = a.page; await ir(a, 'dueno', 'delivery');
  await p.focus('[data-act="adv"]');
  const quien = () => p.evaluate(() => { const e = document.activeElement; return e.tagName + (e.dataset.act ? `[${e.dataset.act}=${e.dataset.v || ''}]` : ''); });
  const antes = await quien(); pre(antes.startsWith('BUTTON[adv'), 'el botón debía tener el foco');
  await a.avanzar(31000); const despues = await quien();
  const ev = `foco antes=${antes}; tras 31 s simulados=${despues}`;
  assert.equal(despues, antes, ev);
  return ev;
}

async function acc06({ mk, assert }) {
  const a = await mk(), p = a.page, vistos = [], sinMarca = [];
  for (let i = 0; i < 14; i++) {
    await p.keyboard.press('Tab');
    const f = await p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return { id: e.id || e.dataset.v || e.dataset.act || e.dataset.in || e.tagName, marca: (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none' }; });
    vistos.push(f.id); if (!f.marca && f.id !== 'BODY') sinMarca.push(f.id); // BODY = vuelta del ciclo de Tab, no es un control
  }
  for (const id of ['dash', 'caja', 'req', 'roleSel', 'openData']) assert.ok(vistos.includes(id), `Tab no alcanzó ${id}: ${vistos.join(',')}`);
  assert.deepEqual(sinMarca, [], 'sin indicador visible: ' + sinMarca.join(','));
  await p.focus('#nav button[data-v="caja"]'); await p.keyboard.press('Enter'); assert.equal(await p.getAttribute('#nav button.on', 'data-v'), 'caja', 'Enter');
  await p.focus('#nav button[data-v="inv"]'); await p.keyboard.press('Space'); assert.equal(await p.getAttribute('#nav button.on', 'data-v'), 'inv', 'Espacio');
  const trasActivar = await p.evaluate(() => document.activeElement.tagName);
  return `14 pulsaciones de Tab: ${vistos.join(' → ')}; todos con indicador (outline o sombra); Enter y Espacio activan pestañas. Observación: tras activar una pestaña el foco queda en ${trasActivar}`;
}

async function acc07({ mk, assert }) {
  const a = await mk(); const dur = () => a.page.$eval('#toast', (e) => { const s = getComputedStyle(e); return `${s.transitionProperty}/${s.transitionDuration}`; });
  const normal = await dur(); await a.page.emulateMedia({ reducedMotion: 'reduce' }); const red = await dur();
  assert.ok(/\/0s$/.test(red) || /^none\//.test(red), `con reduced-motion: ${red}`);
  pre(normal !== red, 'sin la preferencia debía haber transición');
  return `transición del aviso: normal=${normal}; con prefers-reduced-motion=${red}`;
}

async function acc09({ mk, assert }) {
  const a = await mk(), p = a.page; const fondo = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const claro = await fondo(); await p.emulateMedia({ colorScheme: 'dark' }); const oscuro = await fondo(); const malos = [];
  for (const [r, t] of VISTAS) { await ir(a, r, t); if (await ancho(p) > 0) malos.push(t); }
  assert.deepEqual(malos.concat(sinErrores(a)), [], 'errores o desborde');
  return `con prefers-color-scheme:dark las 15 vistas cargan sin errores ni desborde; fondo ${claro} → ${oscuro} (la Etapa 4 retiró el cambio automático)`;
}

async function textos(a) {
  const out = [];
  for (const [r, t] of VISTAS) { await ir(a, r, t); out.push([t, await a.page.evaluate(() => document.body.innerText)]); if (t === 'rpt') out.push(['csv', await a.page.$eval('#csv', (e) => e.value.split('\n')[0])]); }
  await MODALES[3][1](a); out.push(['recibo', await a.page.$eval('pre.rc', (e) => e.innerText)]); await cerrar(a);
  return out;
}
const buscar = (tx, re) => { const h = {}; for (const [d, s] of tx) for (const m of s.match(re) || []) h[`${d}: «${m}»`] = (h[`${d}: «${m}»`] || 0) + 1; return Object.keys(h); };
async function len01({ mk, assert }) {
  const tx = await textos(await mk()); const h = buscar(tx, /[^\n\t]{0,14}(fiscal(?:es)?|facturas?|NCF)[^\n\t]{0,10}/gi);
  assert.equal(h.length, 0, `lenguaje fiscal (${h.length}): ${h.join(' | ')}`); return 'sin coincidencias';
}
async function len02({ mk, assert }) {
  const tx = await textos(await mk()); const h = buscar(tx, /Se avisa al cliente[^.\n]*|Mensajes enviados al cliente|Tus datos se guardan en este teléfono/g);
  assert.equal(h.length, 0, `afirmaciones (${h.length}): ${h.join(' | ')}`); return 'sin coincidencias';
}
async function len03({ L, assert }) {
  const l = fs.readFileSync(path.join(L.RAIZ, 'dulcepan', 'README.md'), 'utf8').split('\n').map((s, i) => [i + 1, s]).filter(([, s]) => /NCF|factura|fiscal/i.test(s));
  assert.equal(l.length, 0, 'README del prototipo original: ' + l.map(([n, s]) => `l.${n} «${s.trim().slice(0, 70)}»`).join(' | ')); return 'sin coincidencias';
}
async function len04({ mk, assert }) {
  const a = await mk(); await ir(a, 'dueno', 'req');
  const f = await a.page.$$eval('.req-t tr', (rs) => rs.slice(1).map((r) => [r.cells[0].textContent, r.cells[6].textContent]));
  const rf = f.filter(([i]) => /^RF-/.test(i)), hechos = f.filter(([, e]) => e.startsWith('Hecho'));
  assert.equal(f.length, 0, `la pestaña sigue presente: ${f.length} filas (${rf.length} RF); ${hechos.length} marcadas «Hecho…»; DEC-26 la sitúa en documentación`); return 'sin matriz en la interfaz';
}

const c = (id, tipo, titulo, fn, extra = {}) => ({ id, tipo, titulo, fn, fuente: 'Plan §9.5', ...extra });
module.exports = { casos: [
  c('RES-01', 'REG', 'Sin desbordamiento horizontal (375/768/1280, carrito y modales)', res01),
  c('RES-02', 'REG', 'Controles clave operables a 375 px', res02),
  c('RES-03', 'DEF', 'KPI: valor y subtítulo en líneas distintas', res03),
  c('RES-04', 'DEF', 'Importes RD$ sin partirse', res04),
  c('ACC-01', 'DEF', 'Controles con nombre accesible (aproximación DOM)', acc01),
  c('ACC-02', 'DEF', 'Modal: etiqueta, foco inicial, Tab atrapado y foco devuelto', acc02),
  c('ACC-03', 'REG', 'Escape cierra el modal', acc03),
  c('ACC-04', 'DEF', 'Semántica: h1, nav, pestaña activa, chips, enlace saltar', acc04),
  c('ACC-05', 'DEF', 'El refresco de 30 s conserva el foco de un botón', acc05),
  c('ACC-06', 'REG', 'Teclado: Tab, Enter/Espacio y foco visible', acc06),
  c('ACC-07', 'REG', 'prefers-reduced-motion: sin transición del aviso', acc07),
  c('ACC-09', 'REG', 'prefers-color-scheme dark: vistas sin error ni desborde (opcional)', acc09),
  c('LEN-01', 'DEF', 'Sin lenguaje fiscal en la interfaz', len01),
  c('LEN-02', 'DEF', 'Sin afirmaciones de notificación automática o datos compartidos', len02),
  c('LEN-03', 'DEF', 'README sin NCF/factura fiscal como objetivo', len03, { porConfirmar: true }),
  c('LEN-04', 'DEF', 'Pestaña Requerimientos frente al Maestro §9', len04, { porConfirmar: true }),
] };

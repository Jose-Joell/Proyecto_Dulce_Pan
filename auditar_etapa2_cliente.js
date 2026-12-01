'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const ROOT = __dirname;
const HTML = path.join(ROOT, 'DulcePan_Frontend_Integrado_v2.html');
const KEY = 'dulcepan.v1';
const EXPECTED_BASELINE_HASH = 'e996572585f8c3b1f7a6e9e987fa0db7df36821d4e0f06cab49a00be7699566c';
const EXPECTED_SECTORS = [
  ['Naco', 'Naco', 100], ['Piantini', 'Naco', 100], ['Bella Vista', 'Naco', 120],
  ['Villa Mella', 'Villa Mella', 150], ['Sabana Perdida', 'Villa Mella', 150],
  ['Los Mina', 'Herrera', 150], ['Herrera', 'Herrera', 150], ['Las Caobas', 'Herrera', 170],
];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function findEdge() {
  const candidates = [
    process.env.DP_EDGE_PATH,
    path.join(process.env['ProgramFiles(x86)'] || '', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    path.join(process.env.ProgramFiles || '', 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
  ].filter(Boolean);
  return candidates.find(file => fs.existsSync(file));
}

async function unusedPort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  return port;
}

async function waitForEndpoint(port) {
  const end = Date.now() + 15000;
  while (Date.now() < end) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (response.ok) return await response.json();
    } catch {}
    await sleep(150);
  }
  throw new Error('Edge no abrió su endpoint local de depuración.');
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const pending = new Map();
    let nextId = 0;
    ws.addEventListener('open', () => resolve({
      ws,
      send(method, params = {}) {
        const id = ++nextId;
        return new Promise((ok, fail) => {
          pending.set(id, { ok, fail });
          ws.send(JSON.stringify({ id, method, params }));
        });
      },
      onMessage(callback) {
        ws.addEventListener('message', event => callback(JSON.parse(event.data)));
      },
      close() { ws.close(); },
    }));
    ws.addEventListener('error', reject, { once: true });
    ws.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (!message.id || !pending.has(message.id)) return;
      const task = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) task.fail(new Error(message.error.message));
      else task.ok(message.result || {});
    });
  });
}

async function main() {
  assert.ok(fs.existsSync(HTML), `No existe ${HTML}`);
  const html = fs.readFileSync(HTML, 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match => match[1]).filter(Boolean);
  assert.ok(scripts.length, 'El HTML no contiene scripts ejecutables.');
  const source = scripts.join('\n');

  const clientView = source.match(/function vPedir\(\)\s*\{([\s\S]*?)\n\}\s*\/\* ---------- estructura general/);
  assert.ok(clientView, 'No se encontró la función vPedir() del portal.');
  assert.doesNotMatch(clientView[1], /\b(?:cOrder|newOrder|setStock|save|commit)\s*\(/, 'La vista del portal contiene una operación prohibida.');
  const portalCode = source.match(/portal de clientes: etapa 1([\s\S]*?)\/\* ---------- estructura general/);
  assert.ok(portalCode, 'No se encontró el bloque del portal de Etapa 1.');
  assert.doesNotMatch(portalCode[1], /\b(?:cOrder|newOrder|setStock|save|commit)\s*\(/, 'El bloque del portal contiene una operación prohibida.');
  const clientAction = source.match(/cq:t=>\{([\s\S]*?)\n \},\n pdCat:t=>/);
  assert.ok(clientAction, 'No se encontró el manejador nuevo del carrito cliente.');
  assert.doesNotMatch(clientAction[1], /\b(?:cOrder|newOrder|setStock|save|commit)\s*\(/, 'El manejador del carrito contiene una operación prohibida.');
  const stage2Actions = source.match(/pdContinue:\(\)=>\{([\s\S]*?)\n \},\n cOrder:/);
  assert.ok(stage2Actions, 'No se encontraron las acciones de datos y revisión de Etapa 2.');
  assert.doesNotMatch(stage2Actions[1], /\b(?:cOrder|newOrder|setStock|save|commit)\s*\(/, 'La revisión ejecuta una operación final prohibida.');
  assert.doesNotMatch(html, /data-act=["']cOrder["']/, 'El portal conserva un botón conectado a cOrder.');
  assert.match(source, /\bcOrder\s*:/, 'Se esperaba conservar el manejador heredado cOrder.');
  assert.ok(fs.existsSync(path.join(ROOT, 'logo', 'espiga.png')), 'Falta logo/espiga.png.');
  assert.ok(fs.existsSync(path.join(ROOT, 'logo', 'nombre.png')), 'Falta logo/nombre.png.');

  const relativeAssets = [];
  for (const tag of html.matchAll(/<(?:img|link|script)\b[^>]*>/gi)) {
    for (const attr of tag[0].matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)) {
      const ref = attr[1];
      if (/^(?:data:|https?:|#|javascript:|mailto:|tel:)/i.test(ref)) continue;
      relativeAssets.push(ref);
    }
  }
  for (const ref of relativeAssets) assert.ok(fs.existsSync(path.resolve(ROOT, ref)), `No existe el recurso relativo ${ref}`);

  const edge = findEdge();
  assert.ok(edge, 'No se encontró Microsoft Edge. Use DP_EDGE_PATH para indicar su ruta sin instalar herramientas.');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'dulcepan-cliente-audit-'));
  const port = await unusedPort();
  const browser = spawn(edge, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--no-sandbox', '--remote-allow-origins=*',
    `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, 'about:blank',
  ], { stdio: 'ignore', windowsHide: true });

  let browserCdp, pageCdp;
  const errors = [];
  const checks = [];
  const accessibilityMetrics = [];
  const check = (name, condition, details = '') => {
    assert.ok(condition, `${name}${details ? ': ' + details : ''}`);
    checks.push(name);
  };
  const evaluate = async expression => {
    const result = await pageCdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  const readStorage = () => evaluate('(()=>{try{const all={};for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);all[key]=localStorage.getItem(key)}return JSON.stringify(all)}catch(e){return "unavailable:"+e.name}})()');
  const waitUntil = async (expression, label) => {
    const end = Date.now() + 8000;
    while (Date.now() < end) {
      if (await evaluate(expression)) return;
      await sleep(100);
    }
    throw new Error(`Tiempo de espera agotado: ${label}`);
  };
  const click = async selector => {
    const found = await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw new Error('No existe '+${JSON.stringify(selector)});e.focus();e.click();return true})()`);
    assert.equal(found, true);
  };
  const selectValue = async (selector, value) => {
    await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw new Error('No existe selector');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  };
  const setViewport = async width => {
    await pageCdp.send('Emulation.setDeviceMetricsOverride', {
      width, height: 900, deviceScaleFactor: 1, mobile: width <= 768,
    });
    await sleep(120);
    return evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth})');
  };

  try {
    const version = await waitForEndpoint(port);
    browserCdp = await connect(version.webSocketDebuggerUrl);
    const targetsResponse = await fetch(`http://127.0.0.1:${port}/json/list`);
    const targets = await targetsResponse.json();
    let target = targets.find(item => item.type === 'page');
    if (!target) {
      const created = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
      target = await created.json();
    }
    pageCdp = await connect(target.webSocketDebuggerUrl);
    pageCdp.onMessage(message => {
      if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
      if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry.text);
    });
    await pageCdp.send('Runtime.enable');
    await pageCdp.send('Log.enable');
    await pageCdp.send('Page.enable');
    await pageCdp.send('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{
      window.__dpAuditWrites=0;
      for(const method of ['setItem','removeItem','clear']){
        const original=Storage.prototype[method];
        Storage.prototype[method]=function(...args){
          window.__dpAuditWrites++;
          return original.apply(this,args);
        };
      }
    })();` });
    await pageCdp.send('Page.navigate', { url: pathToFileURL(HTML).href });
    await waitUntil('document.readyState==="complete"&&!!document.querySelector("#roleSel")', 'carga del HTML local');
    check('Carga local de la aplicación integrada', await evaluate('!!document.querySelector("#roleSel")'));
    check('Selector existente incluye Sra. Pérez como clienta c1', await evaluate('[...document.querySelectorAll("#roleSel option")].some(option=>option.value==="cliente"&&option.textContent.includes("Sra. Pérez"))'));
    const delegatedListeners=['click','input','keydown'].map(type=>(source.match(new RegExp(`document\\.addEventListener\\('${type}'`,'g'))||[]).length);
    check('Navegación y eventos delegados únicos', delegatedListeners.every(count=>count===1), JSON.stringify(delegatedListeners));
    for (const [tab, title] of [
      ['dash','Resumen'],['caja','Caja'],['delivery','Pedidos a domicilio'],['inv','Inventario por sucursal'],
      ['cli','Clientes'],['rpt','Reportes y cierre fiscal'],['req','Requerimientos'],
    ]) {
      await click(`#nav [data-v="${tab}"]`);
      check(`Módulo administrativo ${title} conserva su acceso`, await evaluate(`document.querySelector(".page-title")?.textContent===${JSON.stringify(title)}`));
    }
    await selectValue('#roleSel', 'rep:Jhonny');
    await waitUntil('document.querySelector(".page-title")?.textContent==="Mi ruta"', 'vista de repartidor');
    check('Acceso existente del repartidor a Mi ruta', await evaluate('document.querySelector(".page-title")?.textContent==="Mi ruta"'));
    await selectValue('#roleSel', 'dueno');
    await waitUntil('document.querySelector(".page-title")?.textContent==="Resumen"', 'retorno a resumen');

    await selectValue('#roleSel', 'cliente');
    await waitUntil('!!document.querySelector(".client-portal")', 'vista de cliente');
    await evaluate('window.__dpAuditWrites=0');
    const initialStorage = await readStorage();
    check('Almacenamiento accesible en el perfil de prueba', !initialStorage.startsWith('unavailable:'));
    const dataBefore = await evaluate(`(()=>{try{const s=JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}));return JSON.stringify({orders:s.orders,sales:s.sales,msgs:s.msgs,stock:s.stock})}catch(e){return "unavailable:"+e.name}})()`);
    check('Acceso integrado a la vista de cliente y catálogo real', await evaluate('document.querySelector("#roleSel").value==="cliente"&&document.querySelectorAll(".client-item").length===23'), '23 productos del catálogo local');
    check('Acceso diferenciado a pedido e historial', await evaluate('!!document.querySelector("a[href=\\"#pdWorkflow\\"]")&&!!document.querySelector("a[href=\\"#clientOrders\\"]")&&!!document.querySelector("#clientOrders h2")'));

    await click('[data-act="pdCat"][data-v="Pan"]');
    check('Filtro Pan', await evaluate('document.querySelectorAll(".client-item").length===6&&document.activeElement.dataset.v==="Pan"'));
    await click('[data-act="pdCat"][data-v="Salado"]');
    check('Filtro Salado', await evaluate('document.querySelectorAll(".client-item").length===5'));
    await click('[data-act="pdCat"][data-v="Dulce"]');
    check('Filtro Dulce', await evaluate('document.querySelectorAll(".client-item").length===7'));
    await click('[data-act="pdCat"][data-v="Bebida"]');
    check('Filtro Bebida', await evaluate('document.querySelectorAll(".client-item").length===5'));
    await click('[data-act="pdCat"][data-v="Todos"]');

    await evaluate(`(()=>{const e=document.querySelector("#pdQ");e.focus();e.value="Croissant";e.dispatchEvent(new Event("input",{bubbles:true}))})()`);
    check('Búsqueda de productos', await evaluate('document.querySelectorAll(".client-item").length===1&&document.querySelector(".client-item h3").textContent==="Croissant"&&document.activeElement.id==="pdQ"'));
    await evaluate(`(()=>{const e=document.querySelector("#pdQ");e.focus();e.value="producto-inexistente";e.dispatchEvent(new Event("input",{bubbles:true}))})()`);
    check('Estado sin resultados y limpiar búsqueda', await evaluate('!!document.querySelector("[data-act=\\"pdClear\\"]")'));
    await click('[data-act="pdClear"]');
    check('Limpiar restaura catálogo y foco', await evaluate('document.querySelectorAll(".client-item").length===23&&document.activeElement.id==="pdQ"'));

    const historyBefore = await evaluate('document.querySelector("#clientOrders").innerText');
    const stockBefore = await evaluate('document.querySelector(".client-item h3").textContent==="Pan de agua" ? document.querySelector(".client-item .client-avail").textContent : ""');
    const addPan = '[data-act="cq"][data-v="p01"][data-d="1"]';
    await click(addPan);
    check('Agregar al carrito de cliente', await evaluate('document.querySelector(".client-line-name")?.textContent==="Pan de agua"&&document.querySelector(".client-qty")?.textContent==="1"'));
    await click(addPan);
    check('Aumentar cantidad y conservar foco', await evaluate('document.querySelector(".client-line-sub").textContent.includes("16")&&document.activeElement.dataset.act==="cq"&&document.activeElement.dataset.v==="p01"'));
    const totals = await evaluate(`(()=>{const d=document.querySelector(".client-tot");return [...d.querySelectorAll("span,b")].map(x=>x.textContent.trim())})()`);
    check('Subtotal y total estimado separados', totals.includes('Subtotal de productos') && totals.includes('Total estimado') && totals.includes('RD$ 16'));
    check('El inventario mostrado no se reduce', await evaluate('document.querySelector(".client-item .client-avail").textContent==='+JSON.stringify(stockBefore)));
    await click('[data-act="cq"][data-v="p01"][data-d="-1"]');
    check('Disminuir cantidad', await evaluate('document.querySelector(".client-qty").textContent==="1"'));
    await click('[data-act="pdRemove"][data-v="p01"]');
    check('Eliminar producto', await evaluate('!document.querySelector(".client-line")&&document.querySelector(".client-cart-empty")'));
    await click(addPan);
    await evaluate(`(()=>{if(matchMedia("(max-width:1080px)").matches)document.querySelector('[data-act="pdCartOpen"]').click()})()`);
    await click('[data-act="pdContinue"]');
    await waitUntil('!!document.querySelector("#pdCheckoutTitle")', 'datos de entrega');
    check('Etapa 2 abre datos precargados de Carmen', await evaluate('document.querySelector("#pdName").value==="Carmen Pérez"&&document.querySelector("#pdPhone").value==="809-555-0142"&&document.querySelector("#pdAddress").value==="C/ Fantino Falcó #45"'));
    check('Sector, dirección y métodos de pago disponibles', await evaluate('document.querySelectorAll("#pdSector option").length===8&&document.querySelector("#pdPay").options.length===3&&!!document.querySelector("#pdAddress")'));
    await selectValue('#pdSector', 'Piantini');
    await selectValue('#pdPay', 'Tarjeta');
    await evaluate(`(()=>{const e=document.querySelector("#pdAddress");e.value="Calle de prueba 123";e.dispatchEvent(new Event("input",{bubbles:true}))})()`);
    await evaluate(`(()=>{const e=document.querySelector("#pdName");e.value="";e.dispatchEvent(new Event("input",{bubbles:true}))})()`);
    await click('[data-act="pdReview"]');
    const validationState=await evaluate('({error:document.querySelector("#pdDeliveryError")?.textContent,focus:document.activeElement?.id,step:document.querySelector(".client-stepnow")?.textContent,name:document.querySelector("#pdName")?.value})');
    check('Validación de datos requeridos antes de revisar', !!validationState.error&&validationState.focus==='pdName'&&validationState.name==='', JSON.stringify(validationState));
    await evaluate(`(()=>{const e=document.querySelector("#pdName");e.value="Carmen Pérez";e.dispatchEvent(new Event("input",{bubbles:true}))})()`);
    await evaluate(`(()=>{const e=document.querySelector("#pdPhone");e.value="809-555-0142";e.dispatchEvent(new Event("input",{bubbles:true}))})()`);
    await click('[data-act="pdReview"]');
    await waitUntil('!!document.querySelector("#pdReviewTitle")', 'revisión del pedido');
    check('Revisión detallada de productos e importes', await evaluate('document.querySelector(".client-review-product").textContent==="Pan de agua"&&document.querySelector(".client-review-detail").textContent.includes("1 × RD$ 8")&&document.querySelector(".client-tot").innerText.includes("RD$ 100")&&document.querySelector(".client-tot").innerText.includes("RD$ 108")'));
    check('Revisión muestra contacto, dirección, sector y pago', await evaluate('document.querySelector(".client-review-data").innerText.includes("Carmen Pérez")&&document.querySelector(".client-review-data").innerText.includes("Calle de prueba 123")&&document.querySelector(".client-review-data").innerText.includes("Piantini")&&document.querySelector(".client-review-data").innerText.includes("Tarjeta")'));
    check('Confirmación final sigue deshabilitada en Etapa 2', await evaluate('document.querySelector(".client-checkout-actions button[disabled]")?.textContent.includes("Confirmar pedido")'));
    check('Revisión no registra pedido ni escribe almacenamiento', await evaluate('window.__dpAuditWrites===0')&&(await readStorage())===initialStorage);
    await click('[data-act="pdEditDelivery"]');
    check('Editar datos conserva las selecciones temporales', await evaluate('document.querySelector("#pdName").value==="Carmen Pérez"&&document.querySelector("#pdSector").value==="Piantini"&&document.querySelector("#pdPay").value==="Tarjeta"&&document.querySelector("#pdAddress").value==="Calle de prueba 123"'));
    await click('[data-act="pdBackCatalog"]');
    check('Volver a catálogo conserva el carrito temporal', await evaluate('document.querySelector(".client-line-name").textContent==="Pan de agua"&&document.querySelector(".client-qty").textContent==="1"'));
    check('Historial de pedidos preservado', await evaluate('document.querySelector("#clientOrders").innerText=== '+JSON.stringify(historyBefore)));
    check('El portal no escribe en localStorage', await evaluate('window.__dpAuditWrites===0'));
    const afterStorage = await readStorage();
    check('Persistencia sin cambios durante interacciones del cliente', afterStorage === initialStorage, `${String(initialStorage)} -> ${String(afterStorage)}`);

    for (const [sector, branch, fee] of EXPECTED_SECTORS) {
      await selectValue('#pdSector', sector);
      const actual = await evaluate('({hint:document.querySelector("#pdBranchInfo").textContent,fee:[...document.querySelectorAll(".client-tot span")].find(x=>x.textContent.includes("Entrega"))?.nextElementSibling?.textContent})');
      check(`Tarifa y sucursal ${sector}`, actual.hint.includes(branch) && actual.hint.includes(`RD$ ${fee}`) && actual.fee === `RD$ ${fee}`);
    }
    check('Cambiar de sector no escribe en localStorage', await evaluate('window.__dpAuditWrites===0'));
    const sectorStorage = await readStorage();
    check('localStorage completo conserva la instantánea inicial tras los 8 sectores', sectorStorage === initialStorage, `${String(initialStorage)} -> ${String(sectorStorage)}`);
    check('El portal no presenta acción de crear pedido', await evaluate('!document.querySelector(".client-portal [data-act=\\"cOrder\\"]")'));

    await selectValue('#roleSel', 'dueno');
    await waitUntil('!document.querySelector(".client-portal")', 'cambio a rol administrativo');
    const dataAfter = await evaluate(`(()=>{try{const s=JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}));return JSON.stringify({orders:s.orders,sales:s.sales,msgs:s.msgs,stock:s.stock})}catch(e){return "unavailable:"+e.name}})()`);
    check('Sin pedidos, ventas, mensajes ni cambios de inventario', dataAfter === dataBefore);
    await click('#nav [data-v="caja"]');
    await click('.pt:not([disabled])');
    const posBefore = await evaluate('document.querySelector("#cart").innerText');
    await selectValue('#roleSel', 'cliente');
    await waitUntil('!!document.querySelector(".client-portal")', 'retorno a cliente');
    await evaluate('window.__dpAuditWrites=0');
    await click('[data-act="cq"][data-v="p01"][data-d="1"]');
    check('Carrito de caja aislado del carrito del cliente', await evaluate('!!document.querySelector(".client-line")&&window.__dpAuditWrites===0'));
    await selectValue('#roleSel', 'dueno');
    await waitUntil('!document.querySelector(".client-portal")', 'retorno a caja');
    await click('#nav [data-v="caja"]');
    const posAfter = await evaluate('document.querySelector("#cart").innerText');
    check('Contenido del carrito de caja conservado', posAfter === posBefore);

    await selectValue('#roleSel', 'cliente');
    await waitUntil('!!document.querySelector(".client-portal")', 'vista móvil de cliente');
    await click('[data-act="cq"][data-v="p01"][data-d="1"]');
    for (const width of [1440, 1280, 768, 390, 360]) {
      const dimensions = await setViewport(width);
      check(`Sin desbordamiento horizontal a ${width}px`, dimensions.scroll <= dimensions.width && dimensions.body <= dimensions.width, JSON.stringify(dimensions));
      const accessibility = await evaluate(`(()=>{
        const fontSelectors=['.client-title','.client-lead','.client-item-name','.client-item-price','.client-field label','#clientOrders h2'];
        const fonts=fontSelectors.map(selector=>{const e=document.querySelector(selector);return{selector,size:e?parseFloat(getComputedStyle(e).fontSize):0}});
        const buttons=[...document.querySelectorAll('.client-shortcuts a,.client-chip,.client-item-ctl button,.client-bar-btn')].filter(e=>e.getClientRects().length).map(e=>({label:(e.getAttribute('aria-label')||e.textContent).trim(),height:e.getBoundingClientRect().height}));
        const steppers=[...document.querySelectorAll('.client-stepper button')].filter(e=>e.getClientRects().length).map(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}));
        return{fonts,buttons,steppers};
      })()`);
      check(`Texto principal >=17px a ${width}px`, accessibility.fonts.every(item => item.size >= 17), JSON.stringify(accessibility.fonts));
      check(`Botones principales >=48px a ${width}px`, accessibility.buttons.length > 0 && accessibility.buttons.every(item => item.height >= 48), JSON.stringify(accessibility.buttons));
      check(`Controles de cantidad ~48x48px a ${width}px`, accessibility.steppers.length > 0 && accessibility.steppers.every(item => item.width >= 47 && item.width <= 49 && item.height >= 47 && item.height <= 49), JSON.stringify(accessibility.steppers));
      await evaluate('document.querySelector("#pdQ").focus()');
      await pageCdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
      await pageCdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
      const focus = await evaluate(`(()=>{const e=document.activeElement,s=getComputedStyle(e);return{tag:e.tagName,className:e.className,visible:e.matches(':focus-visible'),outlineWidth:parseFloat(s.outlineWidth),outlineStyle:s.outlineStyle}})()`);
      check(`Foco visible tras Tab a ${width}px`, focus.visible && focus.outlineWidth >= 2 && focus.outlineStyle !== 'none', JSON.stringify(focus));
      const contrast = await evaluate(`(()=>{
        const rgb=value=>{const parts=value.match(/[0-9.]+/g);if(!parts||parts.length<3)return null;return[Number(parts[0]),Number(parts[1]),Number(parts[2]),parts.length>3?Number(parts[3]):1]};
        const bg=e=>{for(let n=e;n;n=n.parentElement){const c=getComputedStyle(n).backgroundColor,p=rgb(c);if(p&&p[3]>.98)return c}return getComputedStyle(document.body).backgroundColor};
        const linear=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4};
        const lum=c=>{const p=rgb(c);return .2126*linear(p[0])+.7152*linear(p[1])+.0722*linear(p[2])};
        const samples=[['Título',document.querySelector('.client-title')],['Precio',document.querySelector('.client-item-price')],['Disponibilidad',document.querySelector('.client-avail')],['Botón principal',document.querySelector('.client-shortcuts .btn.pri')],['Categoría activa',document.querySelector('.client-chip[aria-pressed="true"]')]];
        return samples.filter(x=>x[1]).map(([label,e])=>{const fg=getComputedStyle(e).color,back=bg(e),a=lum(fg),b=lum(back);return{label,ratio:+((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2),foreground:fg,background:back}});
      })()`);
      check(`Contraste de elementos principales >=4.5:1 a ${width}px`, contrast.length === 5 && contrast.every(item => item.ratio >= 4.5), JSON.stringify(contrast));
      accessibilityMetrics.push({
        width,
        mainTextMinimumPx: Math.min(...accessibility.fonts.map(item => item.size)),
        primaryButtonMinimumHeightPx: Math.min(...accessibility.buttons.map(item => item.height)),
        quantityControlMinimumPx: Math.min(...accessibility.steppers.flatMap(item => [item.width, item.height])),
        keyboardFocus: focus,
        contrastRatios: contrast.map(item => ({ element: item.label, ratio: item.ratio })),
      });
      if (width <= 1080) {
        await click('[data-act="pdCartOpen"]');
        check(`Hoja móvil visible a ${width}px`, await evaluate('document.querySelector("#pdCartWrap").classList.contains("open")&&getComputedStyle(document.querySelector("#pdCartWrap")).display!=="none"'));
        await evaluate(`(()=>document.querySelector("#pdCartTitle").dispatchEvent(new KeyboardEvent("keydown",{key:"Tab",shiftKey:true,bubbles:true,cancelable:true})))()`);
        check(`Foco atrapado en hoja móvil a ${width}px`, await evaluate('(()=>{const p=document.querySelector("#pdCartWrap .client-cart"),f=[...p.querySelectorAll("button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex=\\"-1\\"])")];return document.activeElement===f[f.length-1]})()'));
        await evaluate(`(()=>document.querySelector("#pdCartTitle").dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true,cancelable:true})))()`);
        check(`Cerrar hoja móvil a ${width}px`, await evaluate('!document.querySelector("#pdCartWrap").classList.contains("open")&&document.activeElement.dataset.act==="pdCartOpen"'));
        check(`Catálogo sigue disponible a ${width}px`, await evaluate('document.querySelectorAll(".client-item").length===23'));
      }
    }
    await evaluate(`(()=>{if(matchMedia("(max-width:1080px)").matches)document.querySelector('[data-act="pdCartOpen"]').click()})()`);
    await click('[data-act="pdContinue"]');
    await waitUntil('!!document.querySelector("#pdCheckoutTitle")', 'vista responsiva de entrega');
    const checkoutMetrics=[];
    for (const width of [1440, 1280, 768, 390, 360]) {
      const dimensions=await setViewport(width);
      check(`Etapa 2 sin desbordamiento horizontal a ${width}px`, dimensions.scroll<=dimensions.width&&dimensions.body<=dimensions.width, JSON.stringify(dimensions));
      const controls=await evaluate(`(()=>{const labels=[...document.querySelectorAll(".client-checkout label")].map(e=>parseFloat(getComputedStyle(e).fontSize));const fields=[...document.querySelectorAll(".client-checkout input,.client-checkout select")].map(e=>({font:parseFloat(getComputedStyle(e).fontSize),height:e.getBoundingClientRect().height}));const buttons=[...document.querySelectorAll(".client-checkout-actions button")].map(e=>e.getBoundingClientRect().height);return{labels,fields,buttons}})()`);
      check(`Etiquetas de entrega legibles a ${width}px`, controls.labels.length>=4&&controls.labels.every(size=>size>=17), JSON.stringify(controls.labels));
      check(`Campos de entrega accesibles a ${width}px`, controls.fields.length>=4&&controls.fields.every(field=>field.font>=17&&field.height>=48), JSON.stringify(controls.fields));
      check(`Acciones de Etapa 2 >=48px a ${width}px`, controls.buttons.length>=2&&controls.buttons.every(height=>height>=48), JSON.stringify(controls.buttons));
      await evaluate('document.querySelector("#pdName").focus()');
      await pageCdp.send('Input.dispatchKeyEvent', { type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9 });
      await pageCdp.send('Input.dispatchKeyEvent', { type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9 });
      const focus=await evaluate(`(()=>{const e=document.activeElement,s=getComputedStyle(e);return{tag:e.tagName,id:e.id,visible:e.matches(":focus-visible"),outlineWidth:parseFloat(s.outlineWidth),outlineStyle:s.outlineStyle}})()`);
      check(`Foco visible en datos de entrega a ${width}px`, focus.visible&&focus.outlineWidth>=2&&focus.outlineStyle!=="none", JSON.stringify(focus));
      checkoutMetrics.push({width,minimumLabelPx:Math.min(...controls.labels),minimumFieldFontPx:Math.min(...controls.fields.map(field=>field.font)),minimumFieldHeightPx:Math.min(...controls.fields.map(field=>field.height)),minimumButtonHeightPx:Math.min(...controls.buttons),keyboardFocus:focus});
    }

    const resources = await evaluate(`(()=>({images:[...document.images].map(x=>({complete:x.complete,width:x.naturalWidth})),icon:!!document.querySelector('link[rel="icon"]')&&document.querySelector('link[rel="icon"]').href.startsWith('data:image/')}))()`);
    check('Logo e icono se cargan localmente', resources.images.every(image => image.complete && image.width > 0) && resources.icon);
    check('Sin errores JavaScript de navegador', errors.length === 0, errors.join(' | '));
    const originalHash = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'versiones_anteriores', 'index', 'DulcePan_Frontend_Final.html'))).digest('hex');
    const backupHash = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'versiones_anteriores', 'index', 'DulcePan_Frontend_Final_backup.html'))).digest('hex');
    check('HTML oficial conserva su hash recibido', originalHash === EXPECTED_BASELINE_HASH);
    check('Backup conserva el hash original', backupHash === EXPECTED_BASELINE_HASH);

    console.log(JSON.stringify({ status: 'passed', count: checks.length, checks, accessibilityMetrics, checkoutMetrics, responsiveWidths: [1440, 1280, 768, 390, 360], browser: path.basename(edge) }, null, 2));
  } finally {
    if (pageCdp) pageCdp.close();
    if (browserCdp) {
      try { await browserCdp.send('Browser.close'); } catch {}
      browserCdp.close();
    }
    if (browser && browser.exitCode === null) {
      await Promise.race([new Promise(resolve => browser.once('exit', resolve)), sleep(3000)]);
      if (browser.exitCode === null) browser.kill();
    }
    fs.rmSync(profile, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error.stack || error.message || String(error));
  process.exitCode = 1;
});

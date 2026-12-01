const fs=require('fs');
const L=require('/home/claude/cierre/qa_run/DulcePan_trabajo/qa/tests/lib/app.js');
const F={original:L.APP_ORIGINAL,final:'/home/claude/cierre/qa_run/DulcePan_trabajo/qa/work/final/index.html'};
const set=(s,re)=>[...new Set([...s.matchAll(re)].map(m=>m[1]))].sort();
const out={estatico:{},ejecucion:{}};
const src={};for(const k in F)src[k]=fs.readFileSync(F[k],'utf8');
for(const [n,re] of Object.entries({'id':/\sid=["']([\w-]+)/g,'data-act':/data-act=["']([\w-]+)/g,'data-in':/data-in=["']([\w-]+)/g,'KEY':/\bKEY\s*=\s*'([^']+)'/g})){
 const a=set(src.original,re),b=set(src.final,re);out.estatico[n]={original:a.length,final:b.length,faltanEnFinal:a.filter(x=>!b.includes(x)),nuevosEnFinal:b.filter(x=>!a.includes(x))};}
(async()=>{const l=await L.lanzar();
for(const k in F){const r=out.ejecucion[k]={};const nuevo=async()=>{const a=await L.newApp(l.browser,{url:'file://'+F[k]});await a.role('dueno');return a};
 let a=await nuevo(),p=a.page;
 // DSH-04
 await a.tab('dash');r['DSH-04 alertas visibles']=await p.evaluate(()=>{const h=[...document.querySelectorAll('#view h2')].find(e=>e.textContent.includes('Atención ahora'));return h.closest('section,.card').innerText.replace(/\s+/g,' ')});
 // RPT-06
 await a.tab('rpt');r['RPT-06 reporte hoy']=await p.evaluate(()=>{const t=document.querySelector('#view').innerText;return t.slice(t.indexOf('Ventas (ITBIS'),t.indexOf('Ventas por día')).replace(/\s+/g,' ')});
 // INV-07: 61 entradas por la interfaz
 await a.tab('inv');for(let q=1;q<=61;q++){await p.click('button.btn.pri[data-act="mv"]');await p.fill('#mvQ',String(q));await p.click('[data-act="doMove"]');}
 let s=await a.state();r['INV-07']={moves:s.moves.length,qtyMin:Math.min(...s.moves.map(m=>m.qty)),qtyMax:Math.max(...s.moves.map(m=>m.qty))};await a.ctx.close();
 // CLI-07 / CLI-08
 for(const [id,tel] of [['CLI-07',null],['CLI-08','809555014299']]){a=await nuevo();p=a.page;await a.tab('cli');s=await a.state();const antes=s.customers.length;
  await p.fill('#ncN','Prueba Cierre');await p.fill('#ncP',tel||s.customers[0].phone);await p.fill('#ncA','Calle 1');await p.click('[data-act="addCust"]');
  r[id]={antes,despues:(await a.state()).customers.length,aviso:await a.toast()};await a.ctx.close();}
}
await l.browser.close();
const o=out.ejecucion;out.coinciden=Object.fromEntries(Object.keys(o.original).map(k=>[k,JSON.stringify(o.original[k])===JSON.stringify(o.final[k])]));
fs.writeFileSync('/home/claude/cierre/work/parte8_comparacion.json',JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,1));})();

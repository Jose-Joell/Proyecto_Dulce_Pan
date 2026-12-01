const L=require('/home/claude/cierre/qa_run/DulcePan_trabajo/qa/tests/lib/app.js');
(async()=>{const l=await L.lanzar();
for(const url of ['file://'+L.APP_ORIGINAL, process.env.COPIA]){for(const w of [360,390,768,1280]){
const a=await L.newApp(l.browser,{url,context:{viewport:{width:w,height:844}}});await a.role('dueno');
const r=await a.page.evaluate(()=>{const svg=[...document.querySelectorAll('#view svg')].filter(s=>s.querySelector('text'))[0];let eje=null;if(svg){const k=svg.getBoundingClientRect().width/svg.viewBox.baseVal.width;const fs=parseFloat(getComputedStyle(svg.querySelector('text')).fontSize);eje=+(fs*k).toFixed(1)}
const cort=[...document.querySelectorAll('#view *')].filter(e=>!e.children.length&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).textOverflow==='ellipsis').map(e=>e.textContent);return{ejePx:eje,cortados:cort}});
console.log(url.includes('rediseno')||url.includes('final')?'redisenado':'original',w,JSON.stringify(r));await a.ctx.close();}}
await l.browser.close();})();

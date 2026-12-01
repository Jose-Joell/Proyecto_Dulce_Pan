const L=require('/home/claude/cierre/qa_run/DulcePan_trabajo/qa/tests/lib/app.js');
const {ROLES}=require('/home/claude/cierre/qa_run/DulcePan_trabajo/qa/tests/lib/sel.js');
// Contraste APROXIMADO: texto visible contra el fondo opaco compuesto de sus ancestros. 4.5:1, o 3:1 si es grande.
const medir=()=>{const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true});
const rgba=c=>{cx.clearRect(0,0,1,1);cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]};
const mezcla=(f,b)=>[0,1,2].map(i=>f[i]*f[3]+b[i]*(1-f[3])).concat(1);
const lum=c=>{const v=c.slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const out={medidos:0,malos:[]};const md=document.querySelector('#modal .md');
for(const e of (md||document.body).querySelectorAll('*')){if(e.closest('option,script,style,svg')||e.closest(':disabled'))continue;
 const txt=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()).join(' ')||(e.tagName==='SELECT'?e.selectedOptions[0]?.text:e.tagName==='INPUT'?e.value:'');
 if(!txt||!e.getClientRects().length)continue;const st=getComputedStyle(e);if(st.visibility==='hidden')continue;
 let op=1,cadena=[];for(let n=e;n;n=n.parentElement){op*=+getComputedStyle(n).opacity;cadena.unshift(n)}if(op<.99)continue;
 let bg=[255,255,255,1];for(const n of cadena)bg=mezcla(rgba(getComputedStyle(n).backgroundColor),bg);
 const fg=mezcla(rgba(st.color),bg),a=lum(fg),b=lum(bg),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 const grande=parseFloat(st.fontSize)>=24||(parseFloat(st.fontSize)>=18.66&&+st.fontWeight>=700);out.medidos++;
 if(r<(grande?3:4.5))out.malos.push(`${e.tagName.toLowerCase()}.${e.className} «${txt.slice(0,28)}» ${r.toFixed(2)}`)}
return out};
(async()=>{const l=await L.lanzar();const out='/home/claude/cierre/work/';
for(const tema of ['claro','oscuro'])for(const w of [1280,390]){
 const a=await L.newApp(l.browser,{context:{viewport:{width:w,height:800}}}),p=a.page;if(tema==='oscuro')await p.click('#themeBtn');
 let n=0;const malos=new Set(),desb=[];
 const rev=async d=>{await p.waitForTimeout(0);const r=await p.evaluate(medir);n+=r.medidos;r.malos.forEach(m=>malos.add(d+' '+m));if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))desb.push(d)};
 for(const [r,ts] of Object.entries(ROLES))for(const t of ts){await a.role(r);if(ts.length>1)await a.tab(t);await rev(t);if(r==='dueno'&&['delivery','dash','caja','inv','rpt'].includes(t))await p.screenshot({path:`${out}t_${tema}_${w}_${t}.png`})}
 await a.role('dueno');
 for(const [nom,f] of [['datos',async()=>p.click('[data-act="openData"]')],['mov',async()=>{await a.tab('inv');await p.click('button.btn.pri[data-act="mv"]')}],['cancel',async()=>{await a.tab('delivery');await p.click('[data-act="cancelAsk"]')}],['recibo',async()=>{await a.tab('caja');await p.click('.pt:not([disabled])');await p.click('[data-act="confirmSale"]')}]]){await f();await a.avanzar(4000);await p.waitForTimeout(400);await rev('modal-'+nom);if(nom==='mov')await p.screenshot({path:`${out}t_${tema}_${w}_modal.png`});await p.click('#modal .acts [data-act="closeModal"]')}
 // pedidos todos atrasados, como en la captura aportada
 await a.avanzar(36*3600e3);await a.tab('caja');await a.tab('delivery');await rev('delivery-atrasados');await p.screenshot({path:`${out}t_${tema}_${w}_atrasados.png`});
 console.log(tema,w,'textos medidos',n,'bajo contraste',malos.size,'desborde',JSON.stringify(desb),'errores',JSON.stringify(a.problemas()));[...malos].slice(0,40).forEach(m=>console.log('   ',m));await a.ctx.close()}
// persistencia de la preferencia y aislamiento del estado
const a=await L.newApp(l.browser),p=a.page;
const claves=()=>p.evaluate(()=>Object.keys(localStorage).sort().join(','));
console.log('al cargar: tema=',await p.getAttribute('html','data-theme'),'claves=',await claves());
await a.tab('caja');const antes=await p.evaluate(()=>localStorage.getItem('dulcepan.v1'));await p.click('#themeBtn');
console.log('tras activar: dulcepan.v1 sin cambios=',antes===await p.evaluate(()=>localStorage.getItem('dulcepan.v1')),'claves=',await claves());
await p.reload();console.log('tras recargar: tema=',await p.getAttribute('html','data-theme'),await p.textContent('#themeBtn'));
await p.focus('#themeBtn');await p.keyboard.press('Enter');await p.reload();console.log('teclado + recarga: tema=',await p.getAttribute('html','data-theme'),await p.textContent('#themeBtn'));
await l.browser.close()})();

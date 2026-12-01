const L=require('/home/claude/cierre/qa_run/DulcePan_trabajo/qa/tests/lib/app.js');
(async()=>{const l=await L.lanzar();let N=+process.env.N||100,fallos=0;
for(let i=0;i<N;i++){const a=await L.newApp(l.browser),p=a.page;await a.tab('caja');await p.waitForTimeout(500*(i%2));
 await p.reload();if(!(await p.evaluate(()=>localStorage.getItem('dulcepan.v1'))))fallos++;await a.ctx.close()}
console.log(`${process.env.ETIQ}: ciclos=${N}, dulcepan.v1 perdido tras recargar=${fallos}`);await l.browser.close()})();

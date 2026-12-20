// Usage : node mobilier-2d.js ../index.html
// v180 : mobilier filaire — survol (nom), déplacer, tourner, annuler, Suppr ; verrou du plan 3D d'origine
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BJS=fs.readFileSync(process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js'));
const ok=(n,c,x)=>{if(!c)process.exitCode=1;console.log((c?'OK  ':'ÉCHEC ')+n+(x!==undefined?' → '+JSON.stringify(x):''))};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1400,height:1000},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/babylon.js',r=>r.fulfill({body:BJS,contentType:'application/javascript'}));await p.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForFunction(()=>document.getElementById('ldr').classList.contains('out'),null,{timeout:90000});await p.waitForTimeout(1500);
await p.evaluate(()=>{chairs.push({id:'qf',k:'f',x:-1,z:1,ry:0});chairs.push({id:'qc',x:1.5,z:-1,ry:0});buildChairs()});
await p.evaluate(()=>$('plb').click());await p.waitForTimeout(2000);
await p.evaluate(()=>document.querySelector('[data-tool="sel"]').click());
const scr=async id=>p.evaluate(id=>{const c=chairs.find(z=>z.id===id),r=pxc.getBoundingClientRect();return [r.left+sx(c.x),r.top+sz(c.z)]},id);
const names=await p.evaluate(()=>chairs.map(c=>pxFurnName(c)));ok('noms numérotés',names.includes('Fauteuil 1')&&names.some(n=>/^Chaise \d/.test(n)),names);
let [X,Y]=await scr('qf');await p.mouse.move(X,Y);await p.waitForTimeout(150);
const tip=await p.evaluate(()=>{const t=document.getElementById('pxftip');return t.style.display+'|'+t.textContent});ok('info-bulle au survol',tip==='block|Fauteuil 1',tip);
await p.mouse.down();await p.mouse.move(X+40,Y+20,{steps:5});await p.mouse.move(X+80,Y+40,{steps:5});await p.mouse.up();await p.waitForTimeout(300);
let st=await p.evaluate(()=>{const c=chairs.find(z=>z.id==='qf');return {x:c.x,z:c.z,nx:+c._n.position.x.toFixed(2),nz:+c._n.position.z.toFixed(2),sel:window._PXF.sel===c,ms:PX.ms.length}});
ok('glisser déplace le meuble (2D + 3D)',st.x!==-1&&Math.abs(st.nx-st.x)<.01&&st.sel&&st.ms===0,st);
// rotation par la poignée
const h=await p.evaluate(()=>{const c=_PXF.sel,r=pxc.getBoundingClientRect();const [w,d]=[.72,.8];const lz=d/2+24/PX.v.ps;const P=[c.x+lz*Math.sin(c.ry),c.z+lz*Math.cos(c.ry)];return [r.left+sx(P[0]),r.top+sz(P[1]),r.left+sx(c.x),r.top+sz(c.z)]});
await p.mouse.move(h[0],h[1]);await p.mouse.down();await p.mouse.move(h[2]+60,h[3],{steps:6});await p.keyboard.down('Shift');await p.mouse.move(h[2]+60,h[3]+3,{steps:2});await p.mouse.up();await p.keyboard.up('Shift');await p.waitForTimeout(300);
st=await p.evaluate(()=>{const c=chairs.find(z=>z.id==='qf');return {ry:c.ry,deg:Math.round(c.ry*180/Math.PI),n:+c._n.rotation.y.toFixed(4)}});
ok('poignée : rotation (Maj = pas de 15°)',st.deg%15===0&&Math.abs(Math.abs(st.deg)-90)<20&&Math.abs(st.n-st.ry)<1e-3,st);
await p.waitForTimeout(400);await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);const st3=await p.evaluate(()=>chairs.find(z=>z.id==='qf').x);
await p.waitForTimeout(400);const hl=await p.evaluate(()=>_PXH.L.slice(-4).map(e=>e.l));ok('historique',hl.some(l=>/^Déplacer : Fauteuil 1/.test(l))&&hl.some(l=>/^Pivoter : Fauteuil 1/.test(l)),hl);
// annuler x4 → position d'origine
for(let i=0;i<3;i++){await p.evaluate(()=>$('pxun').click());await p.waitForTimeout(150)}
st=await p.evaluate(()=>{const c=chairs.find(z=>z.id==='qf');return {x:c.x,z:c.z,ry:c.ry,nx:+c._n.position.x.toFixed(2)}});ok('Annuler revient à la position et l’orientation d’origine',st.x===-1&&st.z===1&&st.ry===0&&st.nx===-1,st);
// Suppr puis annuler
await p.evaluate(()=>{_PXF.sel=chairs.find(z=>z.id==='qc');pxDraw()});await p.keyboard.press('Delete');await p.waitForTimeout(400);
const n1=await p.evaluate(()=>chairs.some(z=>z.id==='qc'));await p.evaluate(()=>$('pxun').click());/* la 3D du meuble remis peut arriver un peu après (rendu logiciel chargé) */await p.waitForFunction(()=>{const c=chairs.find(z=>z.id==='qc');return c&&c._n},null,{timeout:10000}).catch(()=>{});const n2=await p.evaluate(()=>chairs.some(z=>z.id==='qc')&&!!chairs.find(z=>z.id==='qc')._n);
ok('Suppr retire le meuble, Annuler le remet',!n1&&n2,[n1,n2]);
// verrou du plan d'origine
await p.evaluate(()=>{_PXF.sel=null;PX.ms=[];PX.sel=null;document.querySelector('[data-tool="sel"]').click();pxDraw()});
const base0=await p.evaluate(()=>{const q=S.rects.find(q=>q.base);return {x:q.x,z:q.z,lk:PX.lk.or,orig:!!S.orig}});
const pt=await p.evaluate(()=>{const q=S.rects.find(q=>q.base),r=pxc.getBoundingClientRect();for(let i=1;i<60;i++)for(const j of [0,1]){const X=sx(q.x+q.w*i/60),Y=sz(q.z+q.d*j),h=pxHit(X,Y);if(h&&h.base&&!slotHit(X,Y)&&!chairs.some(c=>Math.hypot(c.x-wx(X),c.z-wz(Y))<.8))return [r.left+X,r.top+Y]}});
await p.mouse.move(pt[0],pt[1]);await p.evaluate(()=>{window._om=0;const o=orMsg;orMsg=function(){window._om++;return o()}});await p.evaluate(()=>{const e=$('pxht');const d=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');window._st=[];Object.defineProperty(e,'textContent',{set(v){window._st.push(v.slice(0,20)+' @ '+new Error().stack.split('\n').slice(2,5).join(' | '));d.set.call(this,v)},get(){return d.get.call(this)}})});await p.mouse.down();await p.mouse.move(pt[0]+60,pt[1]+30,{steps:6});await p.mouse.up();await p.waitForTimeout(600);
let b1=await p.evaluate(()=>{const q=S.rects.find(q=>q.base);return {x:q.x,z:q.z,st:window._st.map(x=>x.split(' @')[0]),ms:PX.ms.length}});
ok('cadenas fermé : la pièce d’origine ne bouge pas à la souris',b1.x===base0.x&&b1.z===base0.z&&b1.st.some(x=>/^Pièce d’origine verr/.test(x)),{base0,b1});
await p.keyboard.press('ArrowRight');await p.waitForTimeout(100);b1=await p.evaluate(()=>S.rects.find(q=>q.base).x);ok('cadenas fermé : flèches du clavier bloquées',b1===base0.x,b1);
const B0=await p.evaluate(()=>JSON.stringify(shapePoly(S.rects.find(q=>q.base))));await p.evaluate(()=>document.querySelector('[data-tool="dsel"]').click());await p.waitForTimeout(100);
const v=await p.evaluate(()=>{const q=S.rects.find(q=>q.base),P=shapePoly(q),r=pxc.getBoundingClientRect();return [r.left+sx(P[0][0]),r.top+sz(P[0][1])]});
await p.mouse.move(v[0],v[1]);await p.mouse.down();await p.mouse.move(v[0]+40,v[1]+40,{steps:5});await p.mouse.up();await p.waitForTimeout(200);
b1=await p.evaluate(()=>{const q=S.rects.find(q=>q.base);return JSON.stringify(shapePoly(q))});const b0=await p.evaluate(()=>JSON.stringify(shapePoly(S.rects.find(q=>q.base))));
ok('cadenas fermé : flèche blanche (point) bloquée',b1===B0,b1.slice(0,60));
// ouvrir le cadenas → déplacement possible
await p.evaluate(()=>{PX.lk.or=0;document.querySelector('[data-tool="sel"]').click()});
await p.mouse.move(pt[0],pt[1]);await p.mouse.down();await p.mouse.move(pt[0]+60,pt[1]+30,{steps:6});await p.mouse.up();await p.waitForTimeout(300);
b1=await p.evaluate(()=>{const q=S.rects.find(q=>q.base);return {x:q.x,z:q.z}});ok('cadenas ouvert : la pièce se déplace',b1.x!==base0.x||b1.z!==base0.z,b1);
console.log('erreurs',errs);await b.close()})();

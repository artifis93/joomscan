// Usage : node performances/rendu-repos.js ../index.html
// R6 (audit Babylon) : à l'arrêt complet, la scène est dessinée au plus 4 fois par seconde ; l'image reste stable,
// un changement fait sans geste apparaît quand même, et le moindre geste remet le rythme normal.
const {ok,ouvrir,attendre}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:360,height:260},console:'avert',pause:3000});
await p.evaluate(()=>{window.__n=0;scene.onAfterRenderObservable.add(()=>__n++)});
const compte=ms=>p.evaluate(async ms=>{const n=__n,t=performance.now();await new Promise(z=>setTimeout(z,ms));return Math.round((__n-n)/(performance.now()-t)*1e4)/10},ms);
const auRepos=()=>attendre(p,()=>performance.now()-(window._g3dReposT||0)<600,null,40000);
await auRepos();const r=await compte(4000);ok('au repos : 4 images par seconde au plus',r>0&&r<=4.3,r);
const img=()=>p.evaluate(()=>new Promise(z=>{const o=scene.onAfterRenderObservable.addOnce(()=>z($('c').toDataURL('image/png')))}));
const a=await img(),c=await img();ok('au repos : deux images de suite identiques (pas de grain qui clignote)',a===c,a.length);
// changement sans aucun geste : visible en moins d'une seconde
const vu=await p.evaluate(async()=>{const t=performance.now();cam.rotation.y+=.5;const n=__n;while(__n===n&&performance.now()-t<3000)await new Promise(z=>setTimeout(z,10));return Math.round(performance.now()-t)});
ok('caméra déplacée sans geste : redessinée tout de suite',vu<1000,vu+' ms');
const act=await compte(1500);ok('elle bouge : rythme normal ('+act+' i/s ici) au-dessus du repos',act>r,{repos:r,actif:act});
const d=await img();ok('l’image a bien changé',d!==a);
await auRepos();const e=await p.evaluate(async()=>{const t=performance.now();dispatchEvent(new PointerEvent('pointermove'));await new Promise(z=>setTimeout(z,300));return performance.now()-_g3dReposT>200});ok('un geste de souris suffit à sortir du repos',e);
// visite guidée : elle avance seule, sans geste
await auRepos();const p0=await p.evaluate(()=>{const o=[cam.position.x,cam.position.z];goal={x:cam.position.x+1,z:cam.position.z};return o});
await p.waitForTimeout(4000);const p1=await p.evaluate(()=>[cam.position.x,cam.position.z]);ok('déplacement automatique mené à bien depuis le repos',Math.abs(p1[0]-p0[0])>.8,{p0,p1});
ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();

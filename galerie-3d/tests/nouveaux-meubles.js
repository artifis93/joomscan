// Usage : node nouveaux-meubles.js ../index.html   (SHOT=prefixe pour enregistrer des vues)
// v188 : fauteuil lounge, chaise coque, table réfectoire, table bois + bouton cible revenu à 40 px
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BJS=fs.readFileSync(process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js'));
const ok=(n,c,x)=>{if(!c)process.exitCode=1;console.log((c?'OK  ':'ÉCHEC ')+n+(x!==undefined?' → '+JSON.stringify(x):''))};
const SHOT=process.env.SHOT;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1500,height:1000},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/Galerie3D/.test(m.text()))errs.push(m.text())});
await p.route('**/babylon.js',r=>r.fulfill({body:BJS,contentType:'application/javascript'}));await p.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForFunction(()=>document.getElementById('ldr').classList.contains('out'),null,{timeout:90000});await p.waitForTimeout(1500);
await p.evaluate(()=>{const x=document.getElementById('plx');if(x&&!x.hidden)document.getElementById('pxok').click()});await p.waitForTimeout(2500);
// 1. bouton cible : taille d'avant
const ct=await p.evaluate(()=>{const b=$('ctr').getBoundingClientRect(),s=$('ctr').querySelector('svg').getBoundingClientRect();return [Math.round(b.width),Math.round(b.height),Math.round(s.width)]});
ok('bouton cible revenu à 40 px (icône 24 px)',ct[0]===40&&ct[1]===40&&ct[2]===24,ct);
// 2. tuiles présentes dans les bonnes familles
const tl=await p.evaluate(()=>['lf','ct','tv','tb'].map(k=>{const b=document.getElementById('nf_'+k);return b?b.closest('.fam').dataset.f:null}));
ok('tuiles : fauteuil lounge + chaise coque dans Assises, 2 tables dans Tables',tl.join()==='assises,assises,tables,tables',tl);
// 3. construction et dimensions
const R=await p.evaluate(()=>{const out={};chairs.length=0;['lf','ct','tv','tb'].forEach(k=>{const c=window.g3dAddFurn(k);});buildChairs();
  chairs.forEach(c=>{const ms=c._n.getChildMeshes().filter(m=>m.isVisible&&m.metadata&&m.metadata.chair===c&&m.getTotalVertices()>0&&!/^cl|sg|shadow/i.test(m.name)&&m.isEnabled());
    let mn=new BABYLON.Vector3(1e9,1e9,1e9),mx=mn.scale(-1);const ry=c._n.rotation.y;c._n.rotation.y=0;c._n.computeWorldMatrix(true);
    ms.filter(m=>/^rz/.test(m.name)).forEach(m=>{m.computeWorldMatrix(true);const b=m.getBoundingInfo().boundingBox;mn=BABYLON.Vector3.Minimize(mn,b.minimumWorld);mx=BABYLON.Vector3.Maximize(mx,b.maximumWorld)});c._n.rotation.y=ry;
    out[c.k]={w:+(mx.x-mn.x).toFixed(3),d:+(mx.z-mn.z).toFixed(3),h:+(mx.y-mn.y).toFixed(3),y0:+(mn.y-c._n.position.y).toFixed(3),n:ms.length}});return out});
console.log(JSON.stringify(R));
const near=(a,b,t)=>Math.abs(a-b)<=t;
ok('chaise coque : 55,5 × 53 × 79 cm (±3 cm)',R.ct&&near(R.ct.w,.555,.03)&&near(R.ct.d,.53,.04)&&near(R.ct.h,.79,.02),R.ct);
ok('fauteuil lounge construit (≈74 × 82 cm, hauteur ≈80)',R.lf&&near(R.lf.w,.74,.03)&&near(R.lf.d,.82,.04)&&R.lf.h>.7&&R.lf.h<.9,R.lf);
ok('table réfectoire 1,8 × 0,8 × 0,74',R.tv&&near(R.tv.w,1.8,.02)&&near(R.tv.d,.8,.02)&&near(R.tv.h,.74,.02),R.tv);
ok('table bois 1,8 × 0,9 × 0,75',R.tb&&near(R.tb.w,1.8,.02)&&near(R.tb.d,.9,.02)&&near(R.tb.h,.75,.02),R.tb);
ok('posés au sol',Object.values(R).every(o=>Math.abs(o.y0)<.02),Object.values(R).map(o=>o.y0));
// 4. variantes / structures + longueur
const V2=await p.evaluate(()=>{const c=chairs.find(c=>c.k==='ct');c.v='rouge';c.f='noir';const t=chairs.find(c=>c.k==='tb');t.L=2.4;t.v='fonce';buildChairs();selChair(t);rzSel();const l=!document.getElementById('rzll').hidden;
  const f=chairs.find(c=>c.k==='lf');f.v='taupe';f.f='noyer';buildChairs();return {l,opts:[...document.querySelectorAll('#rzv option')].length,d:RZD(t)}});
ok('table bois : champ Longueur visible, 4 plateaux, longueur 2,4 prise en compte',V2.l&&V2.opts===4&&V2.d[0]===2.4,V2);
// 5. plan 2D : familles
const F=await p.evaluate(()=>['lf','ct','tv','tb'].map(k=>window.pxFurnFamOf({k}).id));
ok('plan : fauteuil/chaise dans « Chaises », tables dans « Tables »',F.join()==='ch,ch,tb,tb',F);
// vues
if(SHOT){await p.evaluate(()=>{const xs=[-1.6,-.3,1.4,3.6];const c0=rzCenter();chairs.forEach((c,i)=>{c.x=c0.cx+xs[i];c.z=c0.cz;c.ry=0});chairs.find(c=>c.k==='tb').L=1.8;buildChairs();
   cam.position.set(c0.cx+.9,1.45,c0.cz-3.1);cam.setTarget(new BABYLON.Vector3(c0.cx+.9,.5,c0.cz))});await p.waitForTimeout(4000);await p.screenshot({path:SHOT+'_3d.png'});
  await p.evaluate(()=>{const c0=rzCenter();cam.position.set(c0.cx-1.6,1.1,c0.cz-1.35);cam.setTarget(new BABYLON.Vector3(c0.cx-.95,.42,c0.cz))});await p.waitForTimeout(4000);await p.screenshot({path:SHOT+'_zoom.png'});
  await p.evaluate(()=>{const c0=rzCenter();chairs.forEach(c=>c.ry=Math.PI*.8);buildChairs();cam.position.set(c0.cx-1.0,1.25,c0.cz-1.6);cam.setTarget(new BABYLON.Vector3(c0.cx-.95,.42,c0.cz))});await p.waitForTimeout(4000);await p.screenshot({path:SHOT+'_dos.png'});
  await p.evaluate(()=>$('plb').click());await p.waitForTimeout(2500);await p.evaluate(()=>{const x=document.getElementById('plx');x&&!x.hidden});await p.screenshot({path:SHOT+'_plan.png'})}
ok('aucune erreur JS',!errs.length,errs.slice(0,4));
await b.close()})();

// Usage : node ecran/linteaux.js ../index.html
// Avec un toit, chaque ouverture garde 10 cm de mur au-dessus : un linteau de 10 cm sur l'ouverture de la pièce,
// et le haut des fenêtres s'arrête 10 cm sous le haut du mur (5 cm sans toit, comme avant).
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1400,height:950},console:'avert'});
const r=v=>Math.round(v*1000)/1000;
const etat=()=>p.evaluate(()=>{const r=v=>Math.round(v*1000)/1000,L=scene.meshes.filter(m=>m.name==='linteau'&&!m.isDisposed());
  const o={toit:(S.roof||{}).t||'none',h:r(h),linteaux:L.length};
  if(L[0]){const m=L[0];m.computeWorldMatrix(true);const bb=m.getBoundingInfo().boundingBox,g=GE.gap,cx=g.e.m[0]+g.e.d[0]*g.a,cz=g.e.m[1]+g.e.d[1]*g.a;
    o.bas=r(bb.minimumWorld.y);o.haut=r(bb.maximumWorld.y);o.largeur=r(bb.extendSize.x*2);o.ouverture=r(g.W);
    const d=s=>Math.hypot(bb.centerWorld.x-(cx+s*g.e.n[0]*.1),bb.centerWorld.z-(cz+s*g.e.n[1]*.1));o.ecartCentre=r(Math.min(d(1),d(-1)))}
  if(GE.WIN&&GE.WIN[0])o.hautFenetre=r(GE.WIN[0].y+GE.WIN[0].hh);return o});
const toit=t=>p.evaluate(t=>{const e=$('rft');e.value=t;e.dispatchEvent(new Event('change',{bubbles:true}))},t);
// sans toit, l'ombre des côtés de l'ouverture monte jusqu'en haut du mur (défaut : les 10 cm du haut restaient clairs) ; avec un toit, le linteau prend cette place
const ombre=()=>p.evaluate(()=>{let haut=0;scene.meshes.forEach(m=>{if(m.material===aoMat&&m.metadata&&m.metadata.chantOuv&&m.isEnabled()){m.computeWorldMatrix(true);haut=Math.max(haut,m.getBoundingInfo().boundingBox.maximumWorld.y)}});return {haut:Math.round(haut*1000)/1000,h:Math.round(h*1000)/1000}});
await p.evaluate(async()=>{S.roof={t:'none'};rebuildAll();await new Promise(z=>setTimeout(z,800))});let om=await ombre();
ok('sans toit : l’ombre des côtés de l’ouverture va jusqu’en haut du mur',om.haut===om.h,om);
await toit('flat');await p.waitForTimeout(2500);om=await ombre();
ok('toit plat : la part du haut de l’ombre est masquée sous le linteau',om.haut===0,om);
// une fenêtre très haute (elle irait jusqu'en haut du mur) sur le mur 0, sans toit
await p.evaluate(async()=>{S.roof={t:'none'};S.win=[{e:0,a:0,w:1.2,hh:9,y:1}];rebuildAll();await new Promise(z=>setTimeout(z,800))});
let e=await etat();
ok('sans toit : pas de linteau, fenêtre jusqu’à 5 cm du haut',e.linteaux===0&&e.hautFenetre===r(e.h-.05),e);
await toit('flat');await p.waitForTimeout(2500);e=await etat();
ok('toit plat : un linteau de 10 cm en haut de l’ouverture',e.linteaux===1&&e.bas===r(e.h-.1)&&e.haut===e.h,e);
ok('le linteau couvre toute la largeur de l’ouverture, à sa place',Math.abs(e.largeur-e.ouverture)<.01&&e.ecartCentre<.01,e);
ok('toit plat : la fenêtre s’arrête à 10 cm du haut',e.hautFenetre===r(e.h-.1),e);
for(const t of ['gable','glass','vault','lantern','cat','cathall']){await toit(t);await p.waitForTimeout(1500);e=await etat();ok('toit « '+t+' » : un seul linteau, fenêtre à 10 cm du haut',e.linteaux===1&&e.hautFenetre===r(e.h-.1),e)}
// l'ouverture change de largeur : le linteau suit
await p.evaluate(async()=>{S.door.w=2.5;rebuildAll();await new Promise(z=>setTimeout(z,1200))});e=await etat();
ok('ouverture élargie/rétrécie : le linteau suit',e.linteaux===1&&Math.abs(e.largeur-2.5)<.01&&e.ouverture===2.5,e);
// hauteur des murs changée : le linteau reste en haut
await p.evaluate(async()=>{S.wh=4;rebuildAll();await new Promise(z=>setTimeout(z,1200))});e=await etat();
ok('murs de 4 m : linteau de 3,90 à 4 m',e.h===4&&e.bas===3.9&&e.haut===4,e);
// enregistrer, rouvrir
const j=await p.evaluate(()=>JSON.parse(projectText()));await p.evaluate(j=>loadProject(j),j);await p.waitForTimeout(2500);e=await etat();
ok('réouverture : linteau et fenêtre à 10 cm du haut',e.linteaux===1&&e.hautFenetre===r(e.h-.1),e);
// enlever le toit : retour à l'état sans toit
await toit('none');await p.waitForTimeout(2500);e=await etat();
ok('toit enlevé : plus de linteau, fenêtre à 5 cm du haut',e.linteaux===0&&e.hautFenetre===r(e.h-.05),e);
ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();

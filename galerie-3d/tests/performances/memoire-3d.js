// Usage : node performances/memoire-3d.js ../index.html
// Étape 0.4 : la mémoire 3D reste stable quand on répète une opération.
// Pour chaque opération : un premier passage (il peut remplir un cache, par
// exemple les matières du panneau Formes), puis on compte les objets Babylon
// (maillages, matières, textures, géométries, nœuds, lumières) ; on répète
// l'opération plusieurs fois et on recompte : les nombres doivent être égaux.
// Même contrôle pour les écouteurs d'événements de window et document.
// Les 2 derniers cycles se font gorges lumineuses allumées (correction R2).
// Dernier contrôle : une ouverture construit les œuvres une seule fois (R3).
// Puis : les objets fixes de la salle sont figés au bon endroit (R5).
// La taille du tas JavaScript est seulement affichée : elle varie avec le
// ramasse-miettes et ne prouve rien à elle seule.
const {ok,ouvrir}=require('../outils');const fs=require('fs'),path=require('path');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1500,height:950},console:'avert',pause:3000});
// une vraie exposition (œuvres, textes, mobilier) + 2 volumes + toit à deux pans
const PJ=JSON.parse(fs.readFileSync(path.join(__dirname,'../exemple.json'),'utf8'));
await p.evaluate(async j=>{j.blocks=[{w:80,h:80,d:80,x:1,z:1,c:'#aa3333'},{w:50,h:120,d:50,x:-1,z:2,c:'#3333aa'}];j.S.roof=Object.assign({},j.S.roof||{},{t:'gable'});loadProject(j);await new Promise(z=>setTimeout(z,4000))},PJ);
const cdp=await p.context().newCDPSession(p);
const ecouteurs=async()=>{const n={};for(const x of ['window','document']){const {result}=await cdp.send('Runtime.evaluate',{expression:x});n[x]=(await cdp.send('DOMDebugger.getEventListeners',{objectId:result.objectId})).listeners.length}return n};
const compter=async()=>({...await p.evaluate(()=>({maillages:scene.meshes.length,matieres:scene.materials.length,textures:scene.textures.length,geometries:scene.geometries.length,noeuds:scene.transformNodes.length,lumieres:scene.lights.length})),...await ecouteurs()});
const tas=()=>p.evaluate(()=>performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):null);
const ecart=(a,c)=>Object.keys(a).filter(k=>a[k]!==c[k]).map(k=>k+' '+a[k]+' → '+c[k]);
const ops=[
  ['reconstruire la salle',()=>rebuildAll(),5],
  ['reconstruire le toit',()=>buildRoof(),5],
  ['reconstruire les sièges',()=>buildChairs(),5],
  ['reconstruire les œuvres',()=>buildWorks(),5],
  /* correction 3 : l'image d'une œuvre supprimée est libérée, y compris la copie sur le chant d'une œuvre ronde */
  ['ajouter puis supprimer 2 œuvres (dont une ronde)',()=>{const im=()=>{const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').fillText(String(Math.random()),2,20);return c.toDataURL()},
    rond=Array.from({length:36},(_,q)=>[.499*Math.cos(q/18*Math.PI),.499*Math.sin(q/18*Math.PI)]);
    for(const x of [{},{cont:rond,t:1.5}]){const id='mem'+Math.random();works.push({id,title:'x',w:50,h:50,f:0,m:0,fc:'#000000',mc:'#ffffff',a:1,y:1.5,wall:2,img:im(),...x});buildWorks();buildWorks();sel=id;del()}},5],
  ['changer de toit (4 formes)',()=>{for(const t of ['flat','glass','gable','mono']){S.roof=Object.assign({},S.roof,{t});buildRoof()}},3],
  ['rouvrir l’exposition',()=>loadProject(JSON.parse(projectText())),3],
  ['ouvrir et fermer le plan 2D',async()=>{$('plb').click();await new Promise(z=>setTimeout(z,600));$('pxok').click()},3],
  ['appliquer le plan 2D',async()=>{$('plb').click();await new Promise(z=>setTimeout(z,600));for(let i=0;i<3;i++){pxApply();await new Promise(z=>setTimeout(z,300))}$('pxok').click()},2],
  ['plan 2D : panneau Formes',async()=>{$('plb').click();await new Promise(z=>setTimeout(z,800));_PXM.showForms('new');document.getElementById('pxfmgo').click();await new Promise(z=>setTimeout(z,800));$('pxhb').click();await new Promise(z=>setTimeout(z,800));$('pxok').click()},3],
  /* R2 (audit Babylon F2) : mêmes cycles avec les gorges lumineuses allumées */
  ['gorges allumées : reconstruire la salle',()=>{S.cove={on:1,c:'#ffd6a0',i:.9};rebuildAll()},4],
  ['gorges allumées : rouvrir l’exposition',()=>{S.cove={on:1,c:'#ffd6a0',i:.9};loadProject(JSON.parse(projectText()))},3]
];
const tas0=await tas();
for(const [nom,fn,n] of ops){
  await p.evaluate(fn);await p.waitForTimeout(1500);const a=await compter();
  for(let i=0;i<n;i++){await p.evaluate(fn);await p.waitForTimeout(400)}
  await p.waitForTimeout(1500);const c=await compter();const e=ecart(a,c);
  ok(nom+' ×'+n+' : mêmes nombres d’objets 3D et d’écouteurs',e.length===0,e.length?e:a)}
// R3 (audit Babylon F3) : une ouverture d'exposition construit les œuvres une seule fois
// (avant : deux fois ; les images des œuvres étaient créées puis détruites aussitôt)
{const r=await p.evaluate(async()=>{const nt=new Set();let rt=0,n=0;const bw=buildWorks;buildWorks=function(){n++;return bw.apply(this,arguments)};
  const o1=scene.onNewTextureAddedObservable.add(t=>{if(/buildWorks/.test(new Error().stack))nt.add(t)}),o2=scene.onTextureRemovedObservable.add(t=>{if(nt.has(t))rt++});
  try{loadProject(JSON.parse(projectText()));await new Promise(z=>setTimeout(z,2500))}finally{buildWorks=bw;scene.onNewTextureAddedObservable.remove(o1);scene.onTextureRemovedObservable.remove(o2)}
  return {constructionsDesOeuvres:n,imagesDesOeuvres:nt.size,detruitesAussitot:rt}});
 ok('1 ouverture = les œuvres construites une fois, aucune image d’œuvre jetée',r.constructionsDesOeuvres===1&&r.detruitesAussitot===0&&r.imagesDesOeuvres>0,r)}
// R5 (audit Babylon) : murs, sol et toit figés au bon endroit ; œuvres et halos des lampes (tournés vers la caméra) libres
{const r=await p.evaluate(async()=>{S.roof=Object.assign({},S.roof,{t:'gable',lt:'spot'});rebuildAll();await new Promise(z=>setTimeout(z,1200));cam.position.set(3,1.7,-2);scene.render();
  const T=[...room,...roofN].flatMap(n=>[n,...(n.getChildMeshes?n.getChildMeshes(false):[])]).filter(n=>n.freezeWorldMatrix),F=T.filter(n=>n.isWorldMatrixFrozen);
  const ecart=n=>{const a=n.getWorldMatrix().asArray().slice();n.unfreezeWorldMatrix();n.computeWorldMatrix(true);const c=n.getWorldMatrix().asArray();return Math.max(...a.map((v,i)=>Math.abs(v-c[i])))};
  const o={figes:F.length,libres:T.length-F.length,halosFiges:F.filter(n=>n.billboardMode).length,oeuvresFigees:nodes.filter(n=>n.isWorldMatrixFrozen).length};o.malPlaces=F.filter(n=>ecart(n)>1e-5).length;rebuildAll();return o});
 ok('murs et toit figés au bon endroit, œuvres et halos libres',r.figes>50&&!r.halosFiges&&!r.oeuvresFigees&&!r.malPlaces,r);await p.waitForTimeout(800)}
const tas1=await tas();console.log('info tas JavaScript : '+tas0+' Mo au départ, '+tas1+' Mo à la fin');
ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();

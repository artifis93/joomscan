// Usage : node e2e/fiche-meubles.js ../index.html   (SHOT=prefixe pour enregistrer des vues)
// v189 : fiche à gauche par meuble (matière principale / structure, texture importée), panneau « Couleurs du mobilier » retiré, cube dans le plan 2D, coussins arrondis
const {ok,attendre,ouvrir}=require('../outils');const fs=require('fs'),path=require('path');
const SHOT=process.env.SHOT;
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{echelle:1,console:'avert'});
await p.evaluate(()=>{const x=document.getElementById('plx');if(x&&!x.hidden)document.getElementById('pxok').click()});await p.waitForTimeout(2000);
const vis=id=>p.evaluate(id=>{const e=document.getElementById(id);if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).display!=='none'},id);
// 1. panneau « Couleurs du mobilier » retiré
await p.evaluate(()=>document.querySelector('[data-t="mobilier"]')&&0);
ok('panneau « Couleurs du mobilier » retiré',await p.evaluate(()=>{const c=document.getElementById('ccw').closest('.cd2');return c.hidden&&getComputedStyle(c).display==='none'}));
// 2. chaise simple : fiche à gauche
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();selChair(chairs.find(c=>!c.k))});await p.waitForTimeout(800);
const f1=await p.evaluate(()=>{const P=$('erz'),r=P.getBoundingClientRect(),T=[...P.querySelectorAll('.ptabs>button')].map(b=>(b.hidden?'-':'')+b.textContent.trim());
  const ec=$('ec'),vis=[...ec.querySelectorAll('select,input')].filter(e=>e.getBoundingClientRect().width>0).length;return {hid:P.hidden,left:Math.round(r.left),w:Math.round(r.width),T,title:$('erzt').textContent,ecFields:vis}});
ok('chaise : fiche visible à gauche, titre « Chaise n »',!f1.hid&&f1.left<40&&f1.w>250&&/Chaise \d/.test(f1.title),f1);
ok('onglets : Assise et dossier + Pieds + Actions (Modèle et Tronc cachés, rien à régler)',f1.T.join('|')==='-Modèle|Assise et dossier|Pieds|-|Actions',f1.T);
ok('barre du bas sans champs vides (Modèle, Longueur… sont dans la fiche)',f1.ecFields===0,f1.ecFields);
// 3. couleur unie sur l'assise
await p.evaluate(()=>{const s=$('erz_pt');s.value='none';s.dispatchEvent(new Event('change'))});await p.waitForTimeout(300);
await p.evaluate(()=>{const i=$('erz_pc');i.value='#c62f3b';i.dispatchEvent(new Event('input'))});await p.waitForTimeout(500);
const m1=await p.evaluate(()=>{const c=selC;const ms=c._n.getChildMeshes().filter(m=>m.metadata&&m.metadata.chair===c&&m.material&&m.name!=='cs'&&m.isVisible);return {mo:c.mo,cols:[...new Set(ms.map(m=>(m.material.albedoColor||m.material.diffuseColor).toHexString().toLowerCase()))],other:chairs.filter(z=>!z.k&&z!==c).map(z=>z._n.getChildMeshes().some(m=>m.material===chW))}});
const lin=await p.evaluate(()=>[col('#c62f3b').toHexString().toLowerCase(),col('#c62f3b').toLinearSpace().toHexString().toLowerCase()]);m1.lin=lin;
ok('assise de CETTE chaise en rouge uni, pieds inchangés, autres chaises inchangées',lin.some(h=>m1.cols.includes(h))&&m1.cols.length>=2&&m1.other.every(Boolean),m1);
// 4. texture importée pour les pieds
await p.evaluate(()=>[...document.querySelectorAll('#erz .ptabs>button')][2].click());
await p.setInputFiles('#erz_sif',path.resolve(__dirname,'../damier.png'));await p.waitForFunction(()=>selC&&selC.mo&&selC.mo.s&&selC.mo.s.i,null,{timeout:20000}).catch(()=>{});await p.waitForTimeout(800);
const m2=await p.evaluate(()=>{const c=selC;const o=c.mo&&c.mo.s;const ms=c._n.getChildMeshes().filter(m=>m.metadata&&m.metadata.chair===c&&m.name!=='cs'&&m.material&&m.material.albedoTexture&&(m.material.albedoTexture.url||m.material.albedoTexture.name||'').startsWith('data:image'));return {t:o&&o.t,img:!!(o&&o.i),n:ms.length,sel:$('erz_st').value,rs:!$('erz_sr').hidden}});
ok('pieds : texture importée appliquée (matière « Image importée »)',m2.t==='img'&&m2.img&&m2.n>0&&m2.sel==='img'&&m2.rs,m2);
await p.evaluate(()=>$('erz_pr').click());await attendre(p,()=>!selC.mo.p&&selC._n.getChildMeshes().some(m=>m.material===chW));
ok('« Revenir aux réglages d’origine » remet l’assise d’origine',await p.evaluate(()=>!selC.mo.p&&selC._n.getChildMeshes().some(m=>m.material===chW)));
// 5. un meuble paramétrable : banc capitonné → onglet Modèle présent avec ses champs
const f2=await p.evaluate(()=>{const c={id:'cbn',k:'bn',x:chairs[0].x+1.5,z:chairs[0].z,ry:0,v:'noir',f:'chrome'};chairs.push(c);buildChairs();selChair(c);
  const T=[...document.querySelectorAll('#erz .ptabs>button')].map(b=>(b.hidden?'-':'')+b.textContent.trim());const P=$('erz');return {T,inF:P.contains($('rzv')),vis:$('rzop').hidden===false}});
ok('banc : onglet Modèle avec Modèle / Structure / Longueur dans la fiche',f2.T[0]==='Modèle'&&f2.inF&&f2.vis,f2);
// 6. nouveaux meubles : rôles et coussins arrondis
const f3=await p.evaluate(()=>{const c=window.g3dAddFurn('lf');const ms=c._n.getChildMeshes();const r=ms.filter(m=>m.name==='rzc').length,b=ms.filter(m=>m.name==='rzb').length;selChair(c);const T=[...document.querySelectorAll('#erz .ptabs>button')].map(b=>(b.hidden?'-':'')+b.textContent.trim());
  const ct=window.g3dAddFurn('ct');ct.mo={p:{t:'wood',c:'#ffffff'}};buildChairs();const sh=ct._n.getChildMeshes().filter(m=>m.name==='rzm');return {r,b,T,shellTex:sh.every(m=>m.material.albedoTexture),uv:sh.every(m=>m.isVerticesDataPresent('uv'))}});
ok('fauteuil lounge : 2 coussins arrondis (plus de blocs)',f3.r===2&&f3.b===0,f3);
ok('fauteuil lounge : onglets Coussins / Cadre bois',f3.T[1]==='Coussins'&&f3.T[2]==='Cadre bois',f3.T);
ok('chaise coque : texture bois sur la coque (UV présentes)',f3.shellTex&&f3.uv,f3);
// 7. sauvegarde
ok('réglages enregistrés dans le fichier (mo)',await p.evaluate(()=>/"mo":\{"s":\{/.test(projectText())));
// 8. cube dans le plan 2D
await p.evaluate(()=>{const c0=rzCenter();blocks.push({id:'b1',x:c0.cx-2,z:c0.cz+1.5,w:80,h:80,d:80,ry:0,c:'#e0b83c'});buildBlocks();selC=null;syncPanel()});
await p.evaluate(()=>$('plb').click());await p.waitForTimeout(2500);await p.evaluate(()=>{document.querySelector('[data-tool="sel"]').click();pxDraw()});await p.waitForTimeout(400);
const px=await p.evaluate(()=>{const b=blocks[0],r=pxc.getBoundingClientRect(),X=sx(b.x),Y=sz(b.z),d=pxc.getContext('2d').getImageData(Math.round(X*pxc.width/r.width)+6,Math.round(Y*pxc.height/r.height)+3,1,1).data;return {X,Y,rgb:[d[0],d[1],d[2]],L:r.left,T:r.top}});
ok('cube dessiné dans le plan 2D (dans sa couleur)',Math.abs(px.rgb[0]-224)<25&&Math.abs(px.rgb[1]-184)<25&&px.rgb[2]<110,px);
/* le clic ne vaut que si le plan est ouvert, l'outil flèche choisi et rien ne couvre le cube (message, fenêtre) : l'attendre, et dire ce qui couvrait sinon (échec intermittent du 26/12 : clic sans effet) */
const pt=[px.L+px.X,px.T+px.Y],pret=await attendre(p,a=>{const e=document.elementFromPoint(a[0],a[1]),x=document.getElementById('plx');return e===pxc&&PX.tool==='sel'&&!!x&&!x.hidden},pt),dessus=pret?undefined:await p.evaluate(a=>{const e=document.elementFromPoint(a[0],a[1]);return e?e.tagName+'#'+e.id+'.'+e.className:null},pt);
/* mouchard : ce que la page reçoit pendant le geste, affiché seulement s'il rate (échecs intermittents du 26/12 et du 31/12, jamais reproduits à la demande) */
await p.evaluate(()=>{window.__cube=blocks[0];window.__recu=[];for(const t of ['pointerdown','pointermove','pointerup','pointercancel'])addEventListener(t,e=>__recu.push([t.slice(7),e.target.id||e.target.tagName,Math.round(e.clientX),Math.round(e.clientY),PX.tool,!!PX.space,!!window._PXF.drag]),true)});
await p.mouse.move(px.L+px.X,px.T+px.Y);await p.mouse.down();await p.mouse.move(px.L+px.X+40,px.T+px.Y,{steps:4});await p.mouse.move(px.L+px.X+80,px.T+px.Y,{steps:4});await p.mouse.up();await p.waitForTimeout(500);
const mv=await p.evaluate(()=>({x:blocks[0].x,mx:blocks[0]._n.position.x,ps:PX.v.ps,sel:window._PXF.sel===blocks[0],memeCube:blocks[0]===__cube,choisi:!!window._PXF.sel,recu:__recu}));const x0=await p.evaluate(()=>rzCenter().cx-2);
ok('cube déplacé à la souris dans le plan (3D suit)',mv.sel&&Math.abs(mv.x-(x0+80/mv.ps))<.15&&Math.abs(mv.mx-mv.x)<.01,mv.sel?{x:mv.x,mx:mv.mx,ps:mv.ps,att:x0+80/mv.ps}:{...mv,att:x0+80/mv.ps,pret,dessus});
if(SHOT)await p.screenshot({path:SHOT+'_plan.png'});
await p.keyboard.press('Delete');await attendre(p,()=>blocks.length===0);ok('Suppr retire le cube choisi',await p.evaluate(()=>blocks.length===0));
if(SHOT){await p.evaluate(()=>$('pxok')&&$('pxok').click());await p.evaluate(()=>{const x=$('plx');if(x&&!x.hidden)$('plb').click()});await p.waitForTimeout(1500);
  await p.evaluate(()=>{if(mode!=='edit')$('mode').click();const c=chairs.find(c=>c.k==='lf'),c0=rzCenter();chairs.forEach(z=>{if(z!==c&&z.k!=='ct'){}});c.x=c0.cx;c.z=c0.cz;c.ry=Math.PI;const t=chairs.find(c=>c.k==='ct');t.x=c0.cx+1;t.z=c0.cz;t.ry=Math.PI;buildChairs();selChair(c);
    cam.position.set(c0.cx+.3,1.25,c0.cz+1.9);cam.setTarget(new BABYLON.Vector3(c0.cx+.4,.4,c0.cz))});await p.waitForTimeout(4000);await p.screenshot({path:SHOT+'_fiche.png'})}
ok('aucune erreur JS',!errs.length,errs.slice(0,4));
await b.close()})();

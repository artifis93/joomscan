// Usage : node e2e-plan2d/hauteur-murs.js ../index.html [image du plan]
// Plan 2D : hauteur d'extrusion réglée dans la barre du haut ; la 3D, le panneau Salle, Annuler et Rétablir suivent
const {ok,ouvrir,attendre}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1400,height:1000},echelle:1});
await p.evaluate(()=>{blocks=[{id:'c',x:1,z:0,w:60,h:80,d:60,c:'#e0b84a',ry:0}];buildBlocks();$('plb').click()});await attendre(p,()=>!$('plx').hidden&&PX.v.ps>0);await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__h=()=>{const L=[...document.querySelectorAll('#pxinfo label')].find(l=>l.textContent.startsWith('Hauteur des murs'));const haut=Math.max(...WALLP.flat().filter(m=>m&&!m.isDisposed()).map(m=>{m.computeWorldMatrix(true);return m.getBoundingInfo().boundingBox.maximumWorld.y}));return {barre:L&&L.querySelector('input').value,h,wh:S.wh||3,pwh:$('pwh').value,mur3d:+haut.toFixed(2),cubes:blocks.length}};PX.ms=[];PX.sel=null;PX.ss=[];_PXF.ms=[];pxFill();pxDraw()});
const lire=()=>p.evaluate(()=>__h()),taper=async v=>{const i=p.locator('#pxinfo label',{hasText:'Hauteur des murs'}).locator('input');await i.fill(v,{timeout:60000});await i.press('Enter');await p.waitForTimeout(600)};
let e=await lire();ok('rien de choisi : la hauteur est dans la barre',e.barre==='3'&&e.mur3d===3,e);
await taper('4,5');e=await lire();ok('4,5 m : les murs montent en 3D, le panneau Salle suit',e.barre==='4,5'&&e.h===4.5&&e.mur3d===4.5&&e.pwh==='4,5'&&e.cubes===1,e);
await taper('20');e=await lire();ok('20 m refusé : la hauteur reste, avec un message',e.barre==='4,5'&&e.h===4.5&&/entre 2,4 et 12/.test(await p.evaluate(()=>$('g3dnote')?.textContent||'')),e);
await p.locator('#pxinfo select.pre').first().selectOption('6',{timeout:60000});await p.waitForTimeout(600);e=await lire();ok('réglage prédéfini : 6 m',e.h===6&&e.mur3d===6,e);
const hl=await p.evaluate(()=>_PXH.L.map(x=>x.l));ok('nommée dans l’historique',hl.filter(l=>/^Hauteur des murs/.test(l)).length===2,hl);
await p.click('#pxun',{timeout:60000});await attendre(p,()=>h===4.5);e=await lire();ok('Annuler : 4,5 m',e.h===4.5&&e.mur3d===4.5&&e.barre==='4,5',e);
await p.click('#pxun',{timeout:60000});await attendre(p,()=>h===3);e=await lire();ok('Annuler encore : 3 m',e.h===3&&e.mur3d===3,e);
await p.click('#pxre',{timeout:60000});await attendre(p,()=>h===4.5);e=await lire();ok('Rétablir : 4,5 m',e.h===4.5&&e.mur3d===4.5,e);
await p.evaluate(()=>{pxCreate('rect',-2,-1,1,1);pxApply();const q=S.rects[S.rects.length-1];PX.ms=[q];PX.sel=q;pxFill();pxDraw()});e=await lire();ok('forme choisie : la hauteur est aussi dans la barre',e.barre==='4,5',e);if(process.argv[3])await p.screenshot({path:process.argv[3]});
const j=await p.evaluate(()=>JSON.parse(projectText()).S.wh);ok('enregistrée dans le projet',j===4.5,j);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

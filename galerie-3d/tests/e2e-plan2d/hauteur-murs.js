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
/* murs trop bas : refusés sous 2,4 m et sous l'objet le plus haut */
const msg=()=>p.evaluate(()=>$('g3dnote')?.textContent||''),essai=(v,prep)=>p.evaluate(([v,prep])=>{new Function(prep)();$('pwh').value=String(v);$('pwh').dispatchEvent(new Event('change'))},[v,prep]);
await essai(1,'');e=await lire();ok('1 m refusé : au moins 2,4 m',e.h===4.5&&e.mur3d===4.5&&/entre 2,4 et 12/.test(await msg()),[e,await msg()]);
await essai(3,'blocks[0].h=350;buildBlocks()');e=await lire();ok('cube de 3,5 m : murs de 3 m refusés, avec la raison',e.h===4.5&&/un cube monte à 3,5 m/.test(await msg()),[e,await msg()]);
await essai('3,5','');e=await lire();ok('juste à la hauteur du cube : accepté',e.h===3.5&&e.mur3d===3.5,e);
await essai('2,5',"blocks[0].h=80;buildBlocks();works.push({id:'g',wall:0,a:0,y:1.6,w:100,h:300,f:0,m:0,title:'Grand',dim:'300 x 100 cm',img:''});buildWorks()");e=await lire();ok('tableau de 3 m : murs de 2,5 m refusés, avec la raison',e.h===3.5&&/un tableau monte à 3 m/.test(await msg()),[e,await msg()]);
await essai('2,4','works=[];buildWorks()');e=await lire();ok('plus rien de haut : 2,4 m accepté',e.h===2.4&&e.mur3d===2.4,[e,await msg()]);await essai('4,5','');
const j=await p.evaluate(()=>JSON.parse(projectText()).S.wh);ok('enregistrée dans le projet',j===4.5,j);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

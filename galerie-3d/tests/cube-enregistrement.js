// Usage : node cube-enregistrement.js ../index.html
// v190 : un cube dans la salle — enregistrement (.json), réouverture, historique du plan 2D (déplacer, Ctrl+Z / Ctrl+Y, Suppr)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BJS=fs.readFileSync(process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js'));
const ok=(n,c,x)=>{if(!c)process.exitCode=1;console.log((c?'OK  ':'ÉCHEC ')+n+(x!==undefined?' → '+JSON.stringify(x):''))};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1400,height:1000},deviceScaleFactor:1,acceptDownloads:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.route('**/babylon.js',r=>r.fulfill({body:BJS,contentType:'application/javascript'}));await p.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForFunction(()=>document.getElementById('ldr').classList.contains('out'),null,{timeout:90000});await p.waitForTimeout(1500);
// ajouter un cube (mode édition)
const n0=await p.evaluate(()=>blocks.length);
await p.evaluate(()=>$('mode').click());await p.waitForTimeout(600);await p.evaluate(()=>$('ab').click());await p.waitForTimeout(800);
await p.evaluate(()=>{const c=blocks[blocks.length-1];c.x=0;c.z=0;buildBlocks()});
const cb=await p.evaluate(()=>{const c=blocks[blocks.length-1];return {id:c.id,x:c.x,z:c.z,w:c.w,n:blocks.length}});
ok('ajout d’un cube',cb.n===n0+1,cb);
// projectText ne doit pas planter (référence circulaire _s avant v190)
const pt=await p.evaluate(()=>{try{const j=JSON.parse(projectText());return {n:(j.blocks||[]).length,cles:Object.keys((j.blocks||[])[0]||{}).filter(k=>k[0]==='_')}}catch(e){return {err:e.message.split('\n')[0]}}});
ok('projectText avec un cube',!pt.err&&pt.n===cb.n&&!pt.cles.length,pt);
// Enregistrer : un fichier .json est téléchargé et contient le cube
const dl=p.waitForEvent('download',{timeout:20000}).catch(()=>null);
await p.evaluate(()=>{window.showSaveFilePicker=undefined;$('sv').click()});const d=await dl;
let J=null;if(d){try{J=JSON.parse(fs.readFileSync(await d.path(),'utf8'))}catch(_){}}
const fb=J&&(J.blocks||[]).find(x=>x.id===cb.id);
ok('Enregistrer télécharge un .json avec le cube',!!d&&/\.json$/i.test(d.suggestedFilename())&&!!fb&&fb.x===cb.x&&fb.z===cb.z,d?{fichier:d.suggestedFilename(),cubes:J&&(J.blocks||[]).length}:'aucun fichier');
// réouverture : supprimer le cube puis recharger le fichier
if(J){await p.evaluate(()=>{blocks.forEach(c=>{try{c._n&&c._n.dispose()}catch(_){}});blocks.length=0;buildBlocks()});
  await p.evaluate(j=>loadProject(j),J);await p.waitForTimeout(1500);
  const ro=await p.evaluate(id=>{const c=blocks.find(x=>x.id===id);return {n:blocks.length,x:c&&c.x,z:c&&c.z,mesh:!!(c&&c._n)}},cb.id);
  ok('réouverture : le cube revient',ro.n===cb.n&&ro.x===cb.x&&ro.z===cb.z&&ro.mesh,ro)}
// plan 2D : déplacer le cube, Ctrl+Z, Ctrl+Y, Suppr, Ctrl+Z
await p.evaluate(()=>$('plb').click());await p.waitForTimeout(2000);
await p.evaluate(()=>document.querySelector('[data-tool="sel"]').click());
const pos=()=>p.evaluate(id=>{const c=blocks.find(x=>x.id===id);return c?[c.x,c.z]:null},cb.id);
const scr=await p.evaluate(id=>{const c=blocks.find(x=>x.id===id),r=pxc.getBoundingClientRect();return [r.left+sx(c.x),r.top+sz(c.z)]},cb.id);
const p0=await pos();
await p.mouse.move(scr[0],scr[1]);await p.mouse.down();await p.mouse.move(scr[0]+40,scr[1]+20,{steps:5});await p.mouse.move(scr[0]+80,scr[1]+40,{steps:5});await p.mouse.up();await p.waitForTimeout(800);
await p.waitForFunction(()=>/cube/.test(_PXH.L[_PXH.cur].l),null,{timeout:15000}).catch(()=>{});
const p1=await pos();ok('plan 2D : glisser déplace le cube',p1&&(p1[0]!==p0[0]||p1[1]!==p0[1]),{avant:p0,apres:p1});
const lb=await p.evaluate(()=>_PXH.L[_PXH.cur].l);ok('historique : « Déplacer : cube »',/cube/i.test(lb),lb);
await p.keyboard.press('Control+z');await p.waitForTimeout(800);const p2=await pos();
ok('Ctrl+Z remet le cube en place',p2&&p2[0]===p0[0]&&p2[1]===p0[1],p2);
await p.keyboard.press('Control+y');await p.waitForTimeout(800);const p3=await pos();
ok('Ctrl+Y le redéplace',p3&&p3[0]===p1[0]&&p3[1]===p1[1],p3);
await p.evaluate(id=>{const c=blocks.find(x=>x.id===id);window._PXB.sel=c;pxDraw()},cb.id);await p.keyboard.press('Delete');await p.waitForFunction(()=>/^Supprimer/.test(_PXH.L[_PXH.cur].l),null,{timeout:15000}).catch(()=>{});
const del=await p.evaluate(id=>({la:blocks.some(x=>x.id===id),l:_PXH.L[_PXH.cur].l}),cb.id);
ok('Suppr retire le cube (historique « Supprimer : cube »)',!del.la&&/^Supprimer/.test(del.l),del);
await p.keyboard.press('Control+z');await p.waitForTimeout(800);
const back=await p.evaluate(id=>{const c=blocks.find(x=>x.id===id);return c?{x:c.x,z:c.z,mesh:!!c._n&&!c._n.isDisposed()}:null},cb.id);
ok('Ctrl+Z remet le cube supprimé (2D + 3D)',back&&back.x===p1[0]&&back.z===p1[1]&&back.mesh,back);
// Suppr puis Ctrl+Z tout de suite (avant l'enregistrement différé de l'historique) : Annuler ne doit reculer que d'une étape
await p.evaluate(id=>{window._PXB.sel=blocks.find(x=>x.id===id);pxDraw()},cb.id);await p.keyboard.press('Delete');await p.keyboard.press('Control+z');
await p.waitForFunction(id=>blocks.some(x=>x.id===id),cb.id,{timeout:15000}).catch(()=>{});await p.waitForTimeout(500);
const vite=await p.evaluate(id=>{const c=blocks.find(x=>x.id===id);return c?[c.x,c.z]:null},cb.id);
ok('Suppr + Ctrl+Z immédiat : une seule étape annulée',vite&&vite[0]===p1[0]&&vite[1]===p1[1],vite);
ok('aucune erreur JavaScript',!errs.length,errs.slice(0,3));
await b.close()})();

// Usage : node e2e-plan2d/cube-comme-meuble.js ../index.html [image du plan]
// Le cube est un meuble comme un autre : les mêmes gestes sur un cube et sur un fauteuil donnent le même résultat (plan 2D et vue 3D)
const {ok,ouvrir,attendre}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1400,height:1000},echelle:1});
await p.evaluate(()=>{chairs=[{id:'f',k:'f',x:-1,z:1,ry:0}];blocks=[{id:'c',x:1,z:1,w:60,h:80,d:60,c:'#e0b84a',ry:0}];buildChairs();buildBlocks();window.__o=id=>[...chairs,...blocks].find(o=>o.id===id);
  window.__e=id=>{const o=__o(id);return o&&{x:o.x,z:o.z,ry:o.ry,nx:+o._n.position.x.toFixed(2),nz:+o._n.position.z.toFixed(2),nr:+o._n.rotation.y.toFixed(3)}};$('plb').click()});
await attendre(p,()=>!$('plx').hidden&&PX.v.ps>0);await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('[data-tool="sel"]').click());
const E=id=>p.evaluate(id=>__e(id),id),scr=(x,z)=>p.evaluate(([x,z])=>{const r=pxc.getBoundingClientRect();return [r.left+sx(x),r.top+sz(z)]},[x,z]);
const NOM={f:'Fauteuil 1',c:'Cube 1'},PROF={f:.8,c:.6},suivi=e=>Math.abs(e.nx-e.x)<.011&&Math.abs(e.nz-e.z)<.011&&Math.abs(e.nr-e.ry)<.002;
for(const id of ['f','c']){const n=NOM[id];let e=await E(id),[X,Y]=await scr(e.x,e.z);const d0=e;
  await p.mouse.move(X,Y);await attendre(p,()=>$('pxftip').style.display==='block');let t=await p.evaluate(()=>$('pxftip').textContent);ok(n+' : nom au survol',t===n,t);
  await p.mouse.down();await p.mouse.move(X+30,Y+30,{steps:3});await p.mouse.move(X+60,Y+60,{steps:3});await p.mouse.up();e=await E(id);
  const ps=await p.evaluate(()=>PX.v.ps);ok(n+' : déplacé à la souris, la 3D suit',Math.abs(e.x-d0.x-60/ps)<.03&&Math.abs(d0.z-e.z-60/ps)<.03&&suivi(e),{d0,e,att:60/ps});
  const [hx,hy]=await p.evaluate(([x,z,d])=>{const r=pxc.getBoundingClientRect();return [r.left+sx(x),r.top+sz(z+d/2+24/PX.v.ps)]},[e.x,e.z,PROF[id]]),[cx,cy]=await scr(e.x,e.z);
  await p.mouse.move(hx,hy);await p.mouse.down();await p.keyboard.down('Shift');await p.mouse.move(cx+60,cy,{steps:4});await p.mouse.up();await p.keyboard.up('Shift');e=await E(id);
  ok(n+' : tourné par la poignée (Maj : par 15°)',Math.abs(e.ry-Math.PI/2)<.01&&suivi(e),e);
  const x0=e.x;await p.keyboard.press('ArrowRight');e=await E(id);ok(n+' : flèche, 5 cm',Math.abs(e.x-x0-.05)<.001&&suivi(e),[x0,e]);
  t=await p.evaluate(()=>[$('pxsel').textContent,[...document.querySelectorAll('#pxinfo label')].map(l=>l.firstChild.textContent)]);ok(n+' : nom, orientation et position dans la barre du haut',t[0]===n&&['Orientation','X','Z'].every(k=>t[1].includes(k)),t);
  await p.evaluate(()=>{const i=[...document.querySelectorAll('#pxinfo label')].find(l=>l.textContent.startsWith('Orientation')).querySelector('input,select');i.value='30';i.dispatchEvent(new Event('change',{bubbles:true}))});e=await E(id);
  ok(n+' : orientation tapée dans la barre',Math.abs(e.ry-Math.PI/6)<.001&&suivi(e),e);
  await p.waitForTimeout(400);t=await p.evaluate(()=>_PXH.L.map(x=>x.l));ok(n+' : gestes nommés dans l’historique',t.includes('Déplacer : '+n)&&t.includes('Pivoter : '+n),t)}
let t=await p.evaluate(()=>{const i=[...document.querySelectorAll('#pxinfo label')].filter(l=>/^[LPH]/.test(l.textContent)).map(l=>l.querySelector('input'));const v=i.map(x=>x.value);i[0].value='90';i[0].dispatchEvent(new Event('change',{bubbles:true}));return {v,w:__o('c').w,m:__o('c')._n.getBoundingInfo().boundingBox.extendSize.x*2}});
ok('Cube 1 : dimensions dans la barre du haut',t.v.join()==='60,60,80'&&t.w===90&&Math.abs(t.m-.9)<.01,t);
// les deux ensemble
const av=[await E('f'),await E('c')],A=await scr(-3,2.2),B=await scr(3,-2.2);await p.evaluate(()=>{_PXF.ms=[];PX.ms=[];PX.sel=null;pxDraw()});
await p.mouse.move(A[0],A[1]);await p.mouse.down();await p.mouse.move(B[0],B[1],{steps:4});await p.mouse.up();t=await p.evaluate(()=>_PXF.ms.map(o=>o.id).sort().join());ok('rectangle : fauteuil et cube choisis ensemble',t==='c,f',t);
await p.evaluate(()=>{PX.ms=[];PX.sel=null;PX.ss=[];pxFill();pxDraw()});if(process.argv[3])await p.screenshot({path:process.argv[3]});
const Q=await scr(av[1].x,av[1].z);await p.mouse.move(Q[0],Q[1]);await p.mouse.down();await p.mouse.move(Q[0]-40,Q[1],{steps:4});await p.mouse.up();const ap=[await E('f'),await E('c')];
ok('déplacés ensemble de la même distance',ap.every((e,i)=>suivi(e)&&Math.abs(e.x-av[i].x-(ap[0].x-av[0].x))<.011)&&ap[0].x<av[0].x-.1,{av,ap});
await p.waitForTimeout(400);await p.keyboard.press('Delete');await attendre(p,()=>!chairs.length&&!blocks.length);ok('Suppr les retire tous les deux',await p.evaluate(()=>!chairs.length&&!blocks.length));
await p.waitForTimeout(400);await p.click('#pxun');await attendre(p,()=>['f','c'].every(i=>__o(i)&&__o(i)._n));t=[await E('f'),await E('c')];ok('Annuler les remet tous les deux à leur place',t.every((e,i)=>e&&e.x===ap[i].x&&e.z===ap[i].z&&suivi(e)),{t,ap});
t=await p.evaluate(()=>{document.querySelector('#gxA [data-gt="mob"]').click();document.querySelector('#pxmobl [data-f="cu"] .mch').click();return [_PXF.ms.map(o=>o.id).join(),$('pxlist').textContent.match(/Mobilier \(\d+\)/)?.[0]]}).catch(e=>String(e));ok('onglet Mobilier : « Choisir » les cubes ; le calque les compte',t[0]==='c'&&t[1]==='Mobilier (2)',t);
await p.evaluate(()=>{PX.lk.mb=1;pxDraw()});const v0=await E('c'),V=await scr(v0.x,v0.z);await p.mouse.move(V[0],V[1]);await p.mouse.down();await p.mouse.move(V[0]+40,V[1],{steps:3});await p.mouse.up();ok('calque verrouillé : le cube ne bouge pas',(await E('c')).x===v0.x);
// vue 3D : fiche du cube
t=await p.evaluate(()=>{PX.lk.mb=0;$('pxcl')?$('pxcl').click():$('plx').hidden=true;mode='edit';selBlock(__o('c'));const r0=__o('c').ry;$('eb_rr').click();const r1=__o('c').ry;document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'r',bubbles:true}));const r2=__o('c').ry;$('eb_dup').click();return {d1:r1-r0,d2:r2-r1,n:blocks.length,ids:new Set(blocks.map(x=>x.id)).size,choisi:CHOIX.cube===blocks[1],w:blocks[1].w,ry:blocks[1].ry===r2,r2,champ:+$('eb_r').value}});
ok('vue 3D : bouton et touche R tournent le cube de 15°',Math.abs(t.d1-Math.PI/12)<1e-6&&Math.abs(t.d2-Math.PI/12)<1e-6,t);ok('vue 3D : Dupliquer copie le cube et choisit la copie',t.n===2&&t.ids===2&&t.choisi&&t.w===90&&t.ry,t);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

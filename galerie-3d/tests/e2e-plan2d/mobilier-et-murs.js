// Usage : node e2e-plan2d/mobilier-et-murs.js ../index.html
// Plan 2D : un meuble ou un cube ne sort pas de la salle (souris, flèches, champs
// X et Z), et quand la salle change (avancée, pilier, mur tiré, salle déplacée),
// il reste dedans ; « Annuler » le remet exactement où il était.
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1200,height:800},console:'avert'});
/* d'abord, l'exposition de départ : chaque modèle d'espace, avec les chaises posées par le logiciel */
{const r=await p.evaluate(async()=>{eng.stopRenderLoop();const j=projectText(),o=[];if(mode!=='edit')$('mode').click();for(const c of document.querySelectorAll('#sp3g .cd')){spOpen();c.click();$('sp3o').click();await new Promise(r=>setTimeout(r,30));if([...chairs,...blocks].some(q=>!auSol(q.x,q.z)))o.push(c.querySelector('b').textContent)}const n=chairs.length;loadProject(JSON.parse(j));return [n,o]});ok('espaces proposés : aucune chaise de départ dans un mur',r[0]>2&&!r[1].length,r)}
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();chairs=[{id:'a',x:0,z:0,ry:0},{id:'t',k:'f',x:2,z:0,ry:0}];blocks=[{id:'q',x:-2,z:0,w:60,h:60,d:60,ry:0,c:'#aa3333'}];buildChairs();buildBlocks();$('plb').click()});await p.waitForTimeout(1200);
await p.evaluate(()=>{PX.lk.or=0;document.querySelector('[data-tool=sel]').click();
 window.__o=id=>[...chairs,...blocks].find(o=>o.id===id);window.__e=()=>Object.fromEntries(['a','t','q'].map(i=>{const o=__o(i);return [i,[+o.x.toFixed(2),+o.z.toFixed(2),inRoom(o.x,o.z),o._n?+o._n.position.x.toFixed(2):null]]}))});
const ecran=(x,z)=>p.evaluate(([x,z])=>{const r=pxc.getBoundingClientRect();return [r.left+sx(x),r.top+sz(z)]},[x,z]);
const tirer=async(id,x,z)=>{const [a,c]=await p.evaluate(i=>[__o(i).x,__o(i).z],id),A=await ecran(a,c),B=await ecran(x,z);await p.mouse.move(...A);await p.mouse.down();await p.mouse.move(...B,{steps:6});await p.mouse.up();await p.waitForTimeout(150);return p.evaluate(()=>__e())};
const lim=await p.evaluate(()=>({x:Math.max(...GE.pts.map(q=>q[0])),z:Math.max(...GE.pts.map(q=>q[1]))}));
let r=await tirer('a',1,lim.z+.8);ok('meuble tiré à travers un mur : il glisse le long et reste dans la salle',r.a[2]!==undefined&&r.a[1]<lim.z&&Math.abs(r.a[0]-1)<.1&&r.a[0]===r.a[3],r.a);
r=await tirer('q',-1,lim.z+.8);ok('cube tiré à travers un mur : de même',r.q[1]<lim.z&&Math.abs(r.q[0]+1)<.1,r.q);
r=await tirer('t',2,1);ok('déplacement ordinaire inchangé',Math.abs(r.t[0]-2)<.06&&Math.abs(r.t[1]-1)<.06,r.t);
r=await p.evaluate(()=>{const c=__o('t');_PXF.ms=[c];PX.ms=[];PX.sel=null;pxFill();pxDraw();const i=[...document.querySelectorAll('#pxinfo label')].find(l=>l.textContent.trim().startsWith('X')).querySelector('input');i.value='500';i.dispatchEvent(new Event('change',{bubbles:true}));return {x:c.x,msg:$('g3dnote')?.textContent}});
ok('X = 500 : refusé, avec la raison',Math.abs(r.x-2)<.06&&/hors de la salle/.test(r.msg),r);
/* flèches jusqu'au mur */
r=await p.evaluate(z=>{const c=__o('t');_PXF.ms=[c];for(let i=0;i<60;i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp',shiftKey:true,bubbles:true}));return c.z<z},lim.z);ok('flèches : le meuble s’arrête au mur',r);
/* avancée posée sur la chaise ; annuler */
const remettre=()=>p.evaluate(()=>{const P={a:[0,0],t:[2,0],q:[-2,0]};for(const i in P){const o=__o(i);o.x=P[i][0];o.z=P[i][1]}buildChairs();buildBlocks();_PXF.ms=[];PX.ms=[];PX.sel=null;document.getElementById('g3dnote')?.remove();dispatchEvent(new PointerEvent('pointerup'))}).then(()=>p.waitForTimeout(250));
await remettre();
r=await p.evaluate(()=>{const q=S.rects.find(q=>q.base),P=shapePoly(q).map(x=>x.slice());const i=P.findIndex((a,i)=>{const b=P[(i+1)%P.length];return Math.abs(a[1]-b[1])<1e-6&&a[1]>0}),a=P[i],b=P[(i+1)%P.length],s=Math.sign(b[0]-a[0]);toPoly(q);P.splice(i+1,0,[-.6*s,a[1]],[-.6*s,-.5],[.6*s,-.5],[.6*s,a[1]]);setPts(q,P);_pxAct('Avancée');pxApply();pxDraw();dispatchEvent(new PointerEvent('pointerup'));return {...__e(),n:$('g3dnote')?.textContent}});
ok('avancée sur la chaise : elle se pose à côté, les autres ne bougent pas',r.a[2]&&Math.abs(r.a[0])<2.5&&r.t.slice(0,2).join()==='2,0'&&r.q.slice(0,2).join()==='-2,0'&&/^Un meuble/.test(r.n||''),r);
await p.waitForTimeout(300);await p.evaluate(()=>$('pxhb').click());await p.waitForTimeout(200);r=await p.evaluate(()=>__e());ok('Annuler : la chaise revient exactement où elle était',r.a.slice(0,2).join()==='0,0'&&r.a[3]===0,r.a);
/* pilier dessiné sur le cube */
r=await p.evaluate(()=>{_pxAct('Pilier');pxCreate('rect',-2.5,-.5,1,1);pxApply();dispatchEvent(new PointerEvent('pointerup'));return __e()});ok('pilier sur le cube : le cube se pose à côté',r.q[2]&&(r.q[0]!==-2||r.q[1]!==0)&&r.a.slice(0,2).join()==='0,0',r);
await p.waitForTimeout(300);await p.evaluate(()=>$('pxhb').click());await p.waitForTimeout(200);r=await p.evaluate(()=>__e());ok('Annuler : le cube revient aussi',r.q.slice(0,2).join()==='-2,0',r.q);
/* salle entière déplacée */
r=await p.evaluate(()=>{const q=S.rects.find(q=>q.base);q.x+=3;if(q.P&&0)0;pxApply();return __e()});ok('salle déplacée de 3 m : son mobilier la suit',r.a.slice(0,2).join()==='3,0'&&r.t.slice(0,2).join()==='5,0'&&r.q.slice(0,2).join()==='1,0'&&r.a[3]===3,r);
r=await p.evaluate(()=>{const q=S.rects.find(q=>q.base);PX.ms=[q];PX.sel=q;_PXB.sel=null;_PXF.ms=[__o('a')];document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',shiftKey:true,bubbles:true}));return __e()});ok('salle et chaise choisies ensemble, flèche : la chaise n’avance qu’une fois',r.a[0]===3.25&&r.t[0]===5.25,r);
/* affiche : Annuler rend les proportions automatiques */
r=await p.evaluate(()=>{$('plx').hidden=true;newText('poster','x');const t=selT;delete t._ar;const w=t.w;rtOpenText(t);const i=document.querySelector('#rte [data-c=pw]');i.value='333';i.oninput();document.querySelector('#rte [data-c=cancel]').click();return {w:t.w===w,ar:'_ar' in t}});ok('éditeur d’affiche : Annuler rend la taille et les proportions automatiques',r.w&&!r.ar,r);
/* dernier meuble de la liste ajouté puis supprimé : Annuler et Rétablir l'enlèvent et le remettent vraiment */
await p.evaluate(()=>{$('plb').click()});await p.waitForTimeout(700);
r=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),n=()=>chairs.some(c=>c.id==='nouveau'),o=[];$('pxhcl').click();_pxAct('Ajouter');poserMeuble({id:'nouveau',k:'f',x:2,z:1,ry:0});$('pxhsn').click();o.push(n());$('pxhb').click();await W(50);o.push(n());$('pxhf').click();await W(50);o.push(n());
 chairs=chairs.filter(c=>c.id!=='nouveau');buildChairs();$('pxhsn').click();$('pxhb').click();await W(50);o.push(n());$('pxhf').click();await W(50);o.push(n());$('pxok').click();return o});
ok('meuble ajouté en dernier : Annuler le retire, Rétablir le remet',!r[1]&&r[2],r);ok('dernier meuble supprimé : Annuler le remet, Rétablir le retire',r[3]&&!r[4],r);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

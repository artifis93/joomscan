// Usage : node rotation-arrondis.js ../index.html   (SHOT=1 pour les captures)
// v183 : orientation libre + préréglages, flèche de rotation au coin, arrondis de coins façon Illustrator, options d'arrondi
// v183 : orientation libre + préréglages, flèche de rotation dans les coins, ronds d'arrondi façon Illustrator, options d'arrondi
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BJS=fs.readFileSync(process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js'));
const ok=(n,c,x)=>{if(!c)process.exitCode=1;console.log((c?'OK  ':'ÉCHEC ')+n+(x!==undefined?' → '+JSON.stringify(x):''))};
const SHOT=process.env.SHOT;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1500,height:1000},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/Galerie3D/.test(m.text()))errs.push(m.text())});
await p.route('**/babylon.js',r=>r.fulfill({body:BJS,contentType:'application/javascript'}));await p.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForFunction(()=>document.getElementById('ldr').classList.contains('out'),null,{timeout:90000});await p.waitForTimeout(1500);
await p.evaluate(()=>$('plb').click());await p.waitForTimeout(2000);await p.evaluate(()=>document.querySelector('[data-tool="sel"]').click());
const mk=(x,z,w,d)=>p.evaluate(([x,z,w,d])=>{const q=pxCreate('rect',x,z,w,d);pxApply();PX.ms=[q];PX.sel=q;pxFill();pxDraw();return S.rects.indexOf(q)},[x,z,w,d]);
const Q=i=>p.evaluate(i=>{const q=S.rects[i];return {t:q.t,ang:q.ang,r:q.r,cr:q.cr,ck:q.ck,n:shapePoly(q).length,nr:pxRoundPoly(q).length,P:shapePoly(q).map(a=>a.map(v=>Math.round(v*100)/100))}},i);
const sel=i=>p.evaluate(i=>{PX.ms=[S.rects[i]];PX.sel=S.rects[i];pxFill();pxDraw()},i);
const fld=async(lbl,v)=>{await p.evaluate(lbl=>{const l=[...document.querySelectorAll('#pxinfo .tf')].find(x=>x.firstChild.textContent===lbl);const el=l.querySelector('input');el.focus();el.select()},lbl);await p.keyboard.type(String(v));await p.keyboard.press('Enter');await p.waitForTimeout(250)};
// 1. orientation saisie
let i1=await mk(-4,-3,3,1.6);await fld('Orientation','30');let q=await Q(i1);
const edgeAng=P=>{const a=P[0],c=P[1];return Math.round(Math.atan2(c[1]-a[1],c[0]-a[0])*180/Math.PI)};
ok('orientation 30° saisie dans la barre du haut',q.ang===30&&q.t==='poly',{ang:q.ang,t:q.t});
// préréglage
await p.evaluate(()=>{const s=[...document.querySelectorAll('#pxinfo .tf')].find(x=>x.firstChild.textContent==='Orientation').parentNode.querySelector('select.pre');s.value='90';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(250);
q=await Q(i1);ok('réglage prédéfini 90°',q.ang===90,q.ang);
const pre=await p.evaluate(()=>[...document.querySelectorAll('#pxinfo select.pre option')].map(o=>o.value).filter(Boolean));ok('liste de réglages prédéfinis',pre.length>=10,pre);
// bouton « vers la droite » = +90° (sens des aiguilles d'une montre)
let i2=await mk(1,-3,3,1);await p.evaluate(()=>$('pxrotr').click());await p.waitForTimeout(200);q=await Q(i2);ok('bouton « Pivoter vers la droite » : orientation 90°',q.ang===90&&q.t==='rect',{ang:q.ang,t:q.t});
await p.evaluate(()=>$('pxrotl').click());q=await Q(i2);ok('bouton « vers la gauche » : retour à 0°',q.ang===0,q.ang);
// 2. flèche de rotation dans le coin
const cor=await p.evaluate(i=>{const q=S.rects[i],P=shapePoly(q),b=bboxOf(P),r=pxc.getBoundingClientRect();return {x:r.left+sx(b.x1)+12,y:r.top+sz(b.z1)-12,cx:r.left+sx((b.x0+b.x1)/2),cy:r.top+sz((b.z0+b.z1)/2)}},i2);
await p.mouse.move(cor.x,cor.y);await p.waitForTimeout(150);const cur=await p.evaluate(()=>pxc.style.cursor);ok('curseur de rotation près du coin',/url\(/.test(cur),cur.slice(0,40));
const ca=await p.evaluate(()=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,z])=>+(decodeURIComponent(_pxRotCur(sx(x),sz(z),[0,0])).match(/rotate\((\d+)/)||[])[1]));ok('flèche de rotation tournée selon le coin (HG, HD, BD, BG)',JSON.stringify(ca)==='[0,90,180,270]',ca);
// tourner de ~45° dans le sens horaire (sur l'écran : le coin haut-droit descend)
const R=Math.hypot(cor.x-cor.cx,cor.y-cor.cy),a0=Math.atan2(cor.y-cor.cy,cor.x-cor.cx);
await p.mouse.down();for(let k=1;k<=6;k++){const a=a0+(Math.PI/4)*k/6;await p.mouse.move(cor.cx+R*Math.cos(a),cor.cy+R*Math.sin(a))}
await p.keyboard.down('Shift');await p.mouse.move(cor.cx+R*Math.cos(a0+Math.PI/4)+1,cor.cy+R*Math.sin(a0+Math.PI/4));await p.mouse.up();await p.keyboard.up('Shift');await p.waitForTimeout(1500);
q=await Q(i2);ok('glisser depuis le coin : rotation horaire 45° (Maj : pas de 15°)',q.ang===45,q.ang);
const hl=await p.evaluate(()=>_PXH.L.map(e=>e.l));ok('historique « Pivoter »',hl.includes('Pivoter'),hl);
// 3. ronds d'arrondi — flèche noire = tous les coins
let i3=await mk(-4,1,3,2);
const wg=await p.evaluate(i=>{const q=S.rects[i],r=pxc.getBoundingClientRect();const P=shapePoly(q);const V=P.find(v=>v[0]===q.x&&v[1]===q.z+q.d)||P[0];const off=16/PX.v.ps;return {x:r.left+sx(V[0]+off*.7071),y:r.top+sz(V[1]-off*.7071),ps:PX.v.ps}},i3);
await p.mouse.move(wg.x,wg.y);await p.mouse.down();await p.mouse.move(wg.x+40,wg.y+40,{steps:6});if(SHOT)await p.screenshot({path:'rr183a.png'});await p.mouse.up();await p.waitForTimeout(300);
q=await Q(i3);ok('rond d’arrondi (flèche noire) : les 4 coins arrondis',q.cr&&q.cr.length===4&&q.cr.every(r=>r>0&&r===q.cr[0])&&q.nr>4,{cr:q.cr,nr:q.nr});
const h3=await p.evaluate(i=>S.holes.some(h=>h.length>8),i3);ok('3D : la forme arrondie devient un volume arrondi',h3);
// Alt+clic : type inversé
const wg2=await p.evaluate(i=>{const q=S.rects[i];PX.ms=[q];PX.sel=q;pxFill();pxDraw();const r=pxc.getBoundingClientRect();return null},i3);
const ws=await p.evaluate(()=>{const r=pxc.getBoundingClientRect();const q=PX.ms[0];return null});
// lit la position du rond via le rendu : coin haut-gauche
const w0=await p.evaluate(i=>{const q=S.rects[i],P=shapePoly(q),N=P.length,r=pxc.getBoundingClientRect();const k=P.findIndex(v=>v[0]===q.x&&v[1]===q.z+q.d);const rr=q.cr[k],s=Math.SQRT1_2,dd=Math.max(16/PX.v.ps,rr/s);return {x:r.left+sx(q.x+dd*s),y:r.top+sz(q.z+q.d-dd*s),k}},i3);
await p.keyboard.down('Alt');await p.mouse.click(w0.x,w0.y);await p.keyboard.up('Alt');await p.waitForTimeout(250);q=await Q(i3);ok('Alt+clic sur un rond : arrondi → inversé',q.ck&&q.ck.every(k=>k==='i'),q.ck);
// flèche blanche : un seul coin
await p.evaluate(()=>document.querySelector('[data-tool="dsel"]').click());await sel(i3);
const w1=await p.evaluate(i=>{const q=S.rects[i],r=pxc.getBoundingClientRect();const P=shapePoly(q);const k=P.findIndex(v=>v[0]===q.x+q.w&&v[1]===q.z);const rr=q.cr[k],s=Math.SQRT1_2,dd=Math.max(16/PX.v.ps,rr/s);return {x:r.left+sx(q.x+q.w-dd*s),y:r.top+sz(q.z+dd*s),k}},i3);
const cr0=(await Q(i3)).cr.slice();await p.mouse.move(w1.x,w1.y);await p.mouse.down();await p.mouse.move(w1.x-50,w1.y-50,{steps:6});await p.mouse.up();await p.waitForTimeout(300);
q=await Q(i3);ok('flèche blanche : un seul coin modifié',q.cr[w1.k]>cr0[w1.k]&&q.cr.filter((r,j)=>j!==w1.k).every((r,j)=>true)&&q.cr.filter((r,j)=>r!==cr0[j]).length===1,{avant:cr0,apres:q.cr});
await p.evaluate(()=>document.querySelector('[data-tool="sel"]').click());
// 4. panneau « Options d'arrondi »
await sel(i3);const pn=await p.evaluate(()=>{const b=document.getElementById('pxround');return {vis:!b.classList.contains('off')&&!!b.offsetParent,n:b.querySelectorAll('input[data-ci]').length,lk:!!b.querySelector('.lk')}});ok('Options d’arrondi : 4 coins + chaîne',pn.vis&&pn.n===4&&pn.lk,pn);
await p.evaluate(()=>{const b=document.getElementById('pxround');if(b.querySelector('.lk.on'))b.querySelector('.lk').click()});

const ci=await p.evaluate(()=>+document.querySelector('#pxround input[data-ci]').dataset.ci);
await p.click('#pxround input[data-ci]',{clickCount:3});await p.keyboard.type('0,6');await p.keyboard.press('Enter');await p.waitForTimeout(300);
q=await Q(i3);ok('coins déliés : un seul rayon changé (0,6 m)',q.cr[ci]===.6&&q.cr.filter(r=>r===.6).length===1,q.cr);
await p.evaluate(ci=>{const s=document.querySelector('#pxround select[data-ct="'+ci+'"]');s.value='c';s.dispatchEvent(new Event('change',{bubbles:true}))},ci);await p.waitForTimeout(250);
q=await Q(i3);ok('type de coin : chanfrein sur ce coin seulement',q.ck[ci]==='c'&&q.ck.filter(k=>k==='c').length===1,q.ck);
if(SHOT){await p.evaluate(()=>document.getElementById('pxround').scrollIntoView({block:'center'}));await p.screenshot({path:'rr183b.png'})}
// pièce d'origine : pas d'options d'arrondi ; cadenas Formes : rond bloqué
await p.evaluate(()=>{const q=S.rects.find(q=>q.base);PX.ms=[q];PX.sel=q;pxFill()});ok('pièce d’origine : pas d’options d’arrondi',await p.evaluate(()=>document.getElementById('pxround').classList.contains('off')));
await sel(i3);await p.evaluate(()=>{PX.lk.sh=1;pxFill()});const crb=(await Q(i3)).cr.slice();
const w2=await p.evaluate(i=>{const q=S.rects[i],r=pxc.getBoundingClientRect();const P=shapePoly(q);const k=P.findIndex(v=>v[0]===q.x&&v[1]===q.z);const rr=q.cr[k],s=Math.SQRT1_2,dd=Math.max(16/PX.v.ps,rr/s);return {x:r.left+sx(q.x+dd*s),y:r.top+sz(q.z+dd*s)}},i3);
await p.mouse.move(w2.x,w2.y);await p.mouse.down();await p.mouse.move(w2.x+40,w2.y-40,{steps:4});await p.mouse.up();q=await Q(i3);ok('cadenas « Formes du plan » : arrondi bloqué',JSON.stringify(q.cr)===JSON.stringify(crb),q.cr);
await p.evaluate(()=>{PX.lk.sh=0;pxFill()});
if(SHOT){await p.evaluate(()=>{PX.ms=[];PX.sel=null;pxFill();pxDraw()});await p.screenshot({path:'rr183c.png'})}
console.log('erreurs',errs);await b.close()})();

// Usage : node performances/grandes-photos.js ../index.html
// Grandes photos : la mémoire suit la distance, sans aucune perte de qualité.
//  1. de loin, à mi-distance, de biais, regard tourné, de près : image identique
//     au pixel près à celle obtenue avec toutes les photos en pleine définition ;
//     (photo 3200 × 2133, qui ne se divise pas exactement : moins d'écart
//     qu'en déplaçant la caméra d'un millimètre) ;
//  2. contre-épreuve : une réduction trop forte est bien vue par la comparaison ;
//  3. en partant vers une œuvre, l'original est remis avant l'arrivée ;
//     et en marchant, elle ne manque à aucun moment ;
//  4. la mémoire baisse ; une petite image n'est pas touchée ;
//  5. œuvre ronde (image partagée avec son chant) : pleine définition ;
//  6. carte graphique réinitialisée, exposition rouverte, original illisible.
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:900,height:620},console:'avert',pause:1500});
await p.evaluate(()=>{let g=11;const R=()=>(g=(g*16807)%2147483647)/2147483647;
 window.__im=(n,W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle=`hsl(${n*67},40%,45%)`;x.fillRect(0,0,W,H);for(let i=0;i<2600;i++){x.strokeStyle=`hsl(${R()*360},${30+R()*60}%,${10+R()*80}%)`;x.lineWidth=1+R()*12;const a=R()*W,q=R()*H;x.beginPath();x.moveTo(a,q);x.lineTo(a+(R()-.5)*300,q+(R()-.5)*300);x.stroke()}x.fillStyle='#fff';x.font='italic 60px serif';x.fillText('Signature 2026',W*.6,H*.95);return c.toDataURL('image/jpeg',.93)};
 /* tailles d'appareils courants */
 const D=[[3200,2400],[2400,3200],[3200,2400],[2048,1536],[600,450]];
 works=D.map(([W,H],i)=>({id:'e'+i,title:'E'+i,w:W>H?90:68,h:Math.round((W>H?90:68)*H/W),f:2,m:0,fc:'#222222',mc:'#ffffff',a:(i-2)*1.25,y:1.55,wall:0,img:__im(i+1,W,H)}));_photos.arreter(true);buildWorks()});
await p.waitForFunction(()=>works.every(k=>TX[k.id]&&TX[k.id].isReady()));
await p.evaluate(()=>{eng.stopRenderLoop();try{_PP.grainEnabled=false}catch(_){}updLights=()=>{};S.q='high';
 /* pleine résolution tenue : sur une machine chargée, la galerie la baisse en mouvement, et une photo réduite suffit alors vraiment */
 BABYLON.Engine.prototype.setHardwareScalingLevel.call(eng,BASE);eng.setHardwareScalingLevel=()=>{};
 window.__stable=async()=>{scene.render();for(let i=0;i<60;i++){_photos.passage();await new Promise(z=>setTimeout(z,30));if(!_photos.charge.size&&_photos.etat().every(e=>!e.plein||e.n===_photos.besoins().find(r=>r.it===TX[e.id]._texture).large))return true}return false};
 window.__presser=()=>{Object.values(TX).forEach(t=>{if(t._texture)t._texture.vu=0})};
 window.__lire=async()=>{scene.render();scene.render();const d=await eng.readPixels(0,0,eng.getRenderWidth(),eng.getRenderHeight());return new Uint8Array(d.buffer.slice(0))};
 window.__pose=(dist,lat,rot)=>{const o=pos(0,works[2].a,1.55),n=nO(0),x=o[0]+n[0]*dist+n[1]*lat,z=o[2]+n[1]*dist-n[0]*lat;goal=null;goalYaw=null;viewPitch=0;viewY=1.55;cam.position.set(x,1.55,z);cam.rotation.set(0,Math.atan2(o[0]-x,o[2]-z)+rot,0)};
 window.__cmp=(A,B)=>{let n=0,mx=0;for(let i=0;i<A.length;i++){const e=Math.abs(A[i]-B[i]);if(e){n++;if(e>mx)mx=e}}return {valeurs:n,ecartMax:mx}}});
const V=[['loin',4.2,0,0],['visite',2.4,0,0],['biais',1.5,2.6,0],['regard tourné',2,.5,.45],['proche',1,0,0],['très près',.4,.1,0]];
const mem=[];
for(const [nom,d,l,rot] of V){const r=await p.evaluate(async([d,l,rot])=>{__pose(d,l,rot);
   _photos.arreter(true);for(const k of works){const it=TX[k.id]._texture;if(it.niv)_photos.recharger(it,0)}while(_photos.charge.size)await new Promise(z=>setTimeout(z,20));
   for(let i=0;i<6;i++)await __lire();const A=await __lire(),A2=await __lire(),plein=Object.values(TX).every(t=>!t._texture.niv);
   _photos.arreter(false);__presser();const st=await __stable();const B=await __lire(),E=_photos.etat().sort((a,b)=>a.id<b.id?-1:1);return {plein,st,temoin:__cmp(A,A2).valeurs,...__cmp(A,B),n:E.map(e=>e.n),mo:Math.round(E.reduce((s,e)=>s+(e.mo||0),0)),moPlein:Math.round(E.reduce((s,e)=>s+(e.plein?e.plein[0]*e.plein[1]*16/3/1e6:0),0))}},[d,l,rot]);
 mem.push(r);ok(nom+' : image identique au pixel près',r.plein&&r.st&&r.temoin===0&&r.valeurs===0,r)}
ok('mémoire : au moins 4 fois moins de loin, pleine définition de près',mem[0].mo*4<mem[0].moPlein&&mem[5].n[2]===0,mem.map(r=>r.mo+'/'+r.moPlein+' Mo'));
ok('image de 600 px : jamais touchée',mem.every(r=>r.n[4]===0));
{const r=await p.evaluate(async()=>{__pose(1,0,0);_photos.arreter(false);await __stable();const A=await __lire(),it=TX.e2._texture;/* deux niveaux de trop par rapport au besoin du moment */const n=_photos.besoins().find(q=>q.it===it).juste+2;_photos.arreter(true);/* sinon la galerie peut remettre l'original avant la prise de vue */_photos.reduire(it,n);const B=await __lire();return {niveau:n,...__cmp(A,B)}});ok('contre-épreuve : une réduction trop forte est détectée',r.valeurs>1000&&r.ecartMax>10,r)}
/* format 3:2 : la moitié de 2133 n'est pas entière */
for(const [nom,d,l] of [['de face',2.4,0],['de biais',1.5,2.6]]){const r=await p.evaluate(async([d,l])=>{_photos.arreter(true);if(!works[2]._32){works[2]._32=1;works[2].img=__im(9,3200,2133);works[2].h=60;TX.e2.dispose();delete TX.e2;buildWorks();while(!TX.e2.isReady())await new Promise(z=>setTimeout(z,30))}
   if(TX.e2._texture.niv)_photos.recharger(TX.e2._texture,0);while(_photos.charge.size)await new Promise(z=>setTimeout(z,20));__pose(d,l,0);for(let i=0;i<6;i++)await __lire();const A=await __lire();__pose(d+.001,l,0);const M=await __lire();__pose(d,l,0);await __lire();const A2=await __lire();
   _photos.arreter(false);__presser();await __stable();const B=await __lire();let s=0;for(let i=0;i<A.length;i++)s+=B[i]-A[i];return {temoin:__cmp(A,A2).valeurs,n:TX.e2._texture.niv,allege:__cmp(A,B),unMillimetre:__cmp(A,M),total:A.length,biaisMoyen:s/A.length}},[d,l]);
 ok('photo 3:2 '+nom+' : écart plus petit que pour un pas de 1 mm',r.temoin===0&&r.n>0&&r.allege.valeurs*5<r.unMillimetre.valeurs&&r.allege.valeurs<r.total*.001&&Math.abs(r.biaisMoyen)<.001,r)}
/* départ vers une œuvre */
{const r=await p.evaluate(async()=>{__pose(4.2,0,0);__presser();await __stable();const n0=TX.e2._texture.niv;eng.runRenderLoop(()=>scene.render());toWork(works[2]);const t=performance.now();let pret=0,arrive=0,flou=0;
   while(performance.now()-t<60000&&!(pret&&arrive)){await new Promise(z=>setTimeout(z,15));const it=TX.e2._texture,q=_photos.besoins().find(r=>r.it===it);if(!pret&&it.niv<=q.vite)pret=performance.now()-t;if(!arrive&&!goal)arrive=performance.now()-t}
   eng.stopRenderLoop();return {n0,n1:TX.e2._texture.niv,pret:Math.round(pret),arrive:Math.round(arrive)}});ok('départ vers une œuvre : l’original est remis avant l’arrivée',r.n0>0&&r.pret>0&&r.arrive>0&&r.pret<r.arrive,r)}
/* en marchant droit vers une œuvre à 1,5 m par seconde : à aucun moment il ne manque de définition (besoin : celui de l'arrivée, qui dépend de la résolution d'affichage) */
{const r=await p.evaluate(async()=>{const o={mesures:0,manques:0,niveaux:[]};__pose(6,0,0);__presser();await __stable();const it=TX.e2._texture,t0=performance.now();let der=0;
   for(;;){const t=(performance.now()-t0)/1000,d=6-1.5*t;if(d<.6)break;__pose(d,0,0);if(performance.now()-der>100){der=performance.now();_photos.passage()}const q=_photos.besoins().find(x=>x.it===it);o.mesures++;o.besoin=q.juste;if(it.niv>q.juste)o.manques++;if(o.niveaux.at(-1)!==it.niv)o.niveaux.push(it.niv);await new Promise(z=>setTimeout(z,5))}return o});
 ok('en marchant vers une œuvre : la définition nécessaire est toujours là',r.mesures>50&&r.manques===0&&r.niveaux[0]>r.besoin&&r.niveaux.at(-1)<=r.besoin,r)}
/* œuvre ronde */
{const r=await p.evaluate(async()=>{works.find(k=>k.id==='e0').cont=Array.from({length:36},(_,q)=>[.499*Math.cos(q/18*Math.PI),.499*Math.sin(q/18*Math.PI)]);buildWorks();__pose(4.2,0,0);await new Promise(z=>setTimeout(z,300));
   while(!TX.e0.isReady())await new Promise(z=>setTimeout(z,50));scene.render();for(let i=0;i<8;i++){_photos.passage();await new Promise(z=>setTimeout(z,60))}buildWorks();buildWorks();scene.render();const f=scene.meshes.find(m=>m.name==='f'+works.findIndex(k=>k.id==='e0'));while(!f.material.albedoTexture.isReady())await new Promise(z=>setTimeout(z,50));return {n:TX.e0._texture.niv,ref:TX.e0._texture._references,chant:!!f.material.albedoTexture&&f.material.albedoTexture.isReady()}});ok('œuvre ronde : jamais floue sur le chant',r.chant&&(r.n===0||r.ref===1),r)}
/* galerie publiée : la photo est un fichier .jpg (autre format dans la carte graphique : sans transparence) */
{const u=await p.evaluate(()=>works.find(k=>k.id==='e1').img);await p.route('https://essai.test/*.jpg',q=>q.fulfill({body:Buffer.from(u.split(',')[1],'base64'),contentType:'image/jpeg',headers:{'access-control-allow-origin':'*'}}));
 const r=await p.evaluate(async()=>{_photos.arreter(true);const k=works[2];k.img='https://essai.test/photo.jpg';k.w=68;k.h=90;TX.e2.dispose();delete TX.e2;buildWorks();while(!TX.e2.isReady())await new Promise(z=>setTimeout(z,30));__pose(3,0,0);for(let i=0;i<6;i++)await __lire();const A=await __lire();
   _photos.arreter(false);__presser();await __stable();const B=await __lire(),it=TX.e2._texture,n=it.niv;__pose(.5,0,0);await __stable();const n2=it.niv;_photos.arreter(true);__pose(3,0,0);await __lire();const C=await __lire();return {format:it.format,n,n2,allege:__cmp(A,B).valeurs,relu:__cmp(A,C).valeurs}});
 ok('photo en fichier .jpg (galerie publiée) : allégée puis relue, image identique',r.n>0&&r.n2===0&&r.allege===0&&r.relu===0,r)}
/* original illisible : l'image réduite reste, puis nouvel essai */
{const r=await p.evaluate(async()=>{_photos.arreter(false);__pose(4.2,0,0);__presser();await __stable();const it=TX.e2._texture,bon=it.adr,n=it.niv;it.adr='data:image/png;base64,AAAA';__pose(.5,0,0);_photos.passage();while(_photos.charge.size)await new Promise(z=>setTimeout(z,20));const garde=it.niv===n&&!!it._hardwareTexture.underlyingResource&&it.isReady;it.adr=bon;await new Promise(z=>setTimeout(z,5200));await __stable();return {n,garde,apres:it.niv}});
 ok('original illisible : l’image reste affichée, puis nouvel essai réussi',r.n>0&&r.garde&&r.apres===0,r);const i=errs.findIndex(e=>/photo non relue/.test(e));if(i>=0)errs.splice(i,1)}
/* carte graphique réinitialisée */
{const r=await p.evaluate(async()=>{const x=eng._gl.getExtension('WEBGL_lose_context');__pose(4.2,0,0);__presser();await __stable();const n0=TX.e2._texture.niv;x.loseContext();await new Promise(z=>setTimeout(z,500));x.restoreContext();const t=performance.now();while(performance.now()-t<20000&&!(works.every(k=>TX[k.id].isReady())&&!eng._gl.isContextLost()))await new Promise(z=>setTimeout(z,100));await new Promise(z=>setTimeout(z,800));
   const n1=TX.e2._texture.niv;__presser();const st=await __stable();return {n0,n1,st,n2:TX.e2._texture.niv,erreurGL:eng._gl.getError()}});ok('carte graphique réinitialisée : originaux relus puis allégés de nouveau',r.n0>0&&r.st&&r.n2===r.n0&&!r.erreurGL,r)}
/* rouvrir l'exposition plusieurs fois : rien ne s'accumule */
{const r=await p.evaluate(async()=>{const c=[];for(let i=0;i<3;i++){loadProject(JSON.parse(projectText()));await new Promise(z=>setTimeout(z,1500));__presser();await __stable();c.push(eng.getLoadedTexturesCache().length)}return c});ok('exposition rouverte 3 fois : même nombre de textures',r[1]===r[2],r)}
/* la carte graphique a été coupée exprès : le logiciel doit l'avoir noté, une fois, et rien d'autre */const autres=errs.filter(e=>!/carte graphique interrompue/.test(e));ok('coupure de la carte graphique notée une fois, aucune autre erreur',errs.length-autres.length===1&&!autres.length,errs.map(e=>e.slice(0,120)));await b.close()})();

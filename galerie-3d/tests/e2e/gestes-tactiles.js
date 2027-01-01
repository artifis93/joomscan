// Gestes au doigt, écran tactile simulé : marcher, tourner, pincer, toucher une œuvre, déplacer œuvre, texte, cube et meuble de la même façon.
// Usage : node e2e/gestes-tactiles.js ../index.html     Limite : vrais événements tactiles de Chromium, mais pas un vrai téléphone.
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:820,height:1100},tactile:true,dialogues:true});
const cdp=await p.context().newCDPSession(p),W=ms=>p.waitForTimeout(ms),doigts=(type,L)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:L.map(([x,y],id)=>({x,y,id}))});
/* glissé de un ou deux doigts, de A vers B */
const glisser=async(A,B,n=8)=>{await doigts('touchStart',A);for(let i=1;i<=n;i++){await doigts('touchMove',A.map(([x,y],k)=>[x+(B[k][0]-x)*i/n,y+(B[k][1]-y)*i/n]));await W(40)}await doigts('touchEnd',[])};
const toucher=async([x,y])=>{await doigts('touchStart',[[x,y]]);await W(40);await doigts('touchEnd',[])};
const vue=()=>p.evaluate(()=>({x:cam.position.x,z:cam.position.z,ry:cam.rotation.y,fov:cam.fov}));
/* la vue ne bouge plus : deux relevés identiques de suite */
const calme=async()=>{await W(400);let a=await vue();for(let i=0;i<80;i++){await p.waitForFunction(()=>!VISITE.but&&VISITE.cap===null,null,{timeout:20000}).catch(()=>{});await W(400);const c=await vue();if(Object.keys(a).every(k=>Math.abs(a[k]-c[k])<1e-4))return c;a=c}return a};
const poser=()=>p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=8;
  loadProject({S:{title:'E'},works:[{id:'a',title:'A',img:c.toDataURL(),w:100,h:100,f:2,m:3,wall:0,a:-1.2,y:1.5}],texts:[{id:'t',kind:'text',text:'Bonjour',wall:0,a:1.3,y:1.6}],blocks:[{id:'c',x:.5,z:-.9,w:50,h:50,d:50}],chairs:[{id:'m',k:'f',x:-.5,z:-.9,ry:0}]});
  const w=works[0]._r.getAbsolutePosition(),t=texts[0]._r.getAbsolutePosition(),m={x:(w.x+t.x)/2,z:(w.z+t.z)/2},n=Math.hypot(m.x,m.z);VISITE.arreter();VISITE.regarderDroit();cam.position.set(-m.x/n*3.3,1.7,-m.z/n*3.3);cam.rotation.set(0,Math.atan2(m.x,m.z),0);VISITE.changer({place:{x:cam.position.x,z:cam.position.z}})});
/* point de l'écran où se trouve un objet */
/* poignée la plus à droite : les autres peuvent être sous le panneau */
const ou=n=>p.evaluate(n=>{const vueX=m=>BABYLON.Vector3.Project(m.getAbsolutePosition(),BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(eng.getRenderWidth(),eng.getRenderHeight())).x,q={oeuvre:()=>works[0]._r,texte:()=>texts[0]._r,cube:()=>blocks[0]._n,meuble:()=>chairs[0]._n,poignee:()=>scene.meshes.filter(m=>m.metadata&&m.metadata.thandle).sort((a,b)=>vueX(b)-vueX(a))[0]}[n](),a=q.getAbsolutePosition().clone();if(n==='meuble')a.y+=.35;
  const r=$('c').getBoundingClientRect(),w=eng.getRenderWidth(),h=eng.getRenderHeight(),v=BABYLON.Vector3.Project(a,BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(w,h));return [r.left+v.x*r.width/w,r.top+v.y*r.height/h]},n);
await p.evaluate(()=>{if(mode==='edit')$('mode').click()});await poser();let a=await calme(),c;const M=[410,620];
await glisser([M],[[M[0]+90,M[1]]]);c=await calme();ok('visite, un doigt vers la droite : la vue tourne, le visiteur reste sur place',Math.abs(c.ry-a.ry)>.1&&Math.hypot(c.x-a.x,c.z-a.z)<.15,{a,c});
await poser();a=await calme();await glisser([M],[[M[0],M[1]-120]]);c=await calme();ok('visite, un doigt vers le haut : le visiteur marche',Math.hypot(c.x-a.x,c.z-a.z)>.15&&Math.abs(c.ry-a.ry)<.05,{a,c});
await poser();a=await calme();await glisser([[350,620],[470,620]],[[250,620],[570,620]]);c=await calme();ok('deux doigts qui s’écartent : la vue se rapproche, sans marcher',c.fov<a.fov-.1&&Math.hypot(c.x-a.x,c.z-a.z)<.05,{a,c});
await glisser([[250,620],[570,620]],[[330,620],[490,620]]);const d=await calme();ok('deux doigts qui se rejoignent : la vue s’éloigne',d.fov>c.fov+.1,{avant:c.fov,apres:d.fov});
await poser();await calme();await W(500);await toucher(await ou('oeuvre'));await calme();ok('toucher une œuvre : le visiteur se place devant',await p.evaluate(()=>!!VISITE.tableau&&VISITE.tableau.id==='a'&&$('card').hidden));
/* rendu logiciel très lent : la marche est arrêtée au bout de 7 s, parfois avant l'arrivée ; un nouveau toucher la reprend */
for(let i=0;i<4&&await p.evaluate(()=>Math.hypot(cam.position.x-VISITE.cadre.x,cam.position.z-VISITE.cadre.z)>.5);i++){await toucher(await ou('oeuvre'));await calme()}
await p.evaluate(()=>{$('card').hidden=true});await toucher(await ou('oeuvre'));await p.waitForFunction(()=>!$('card').hidden,null,{timeout:8000}).catch(()=>{});ok('la toucher encore : sa fiche s’ouvre',await p.evaluate(()=>!$('card').hidden));
await p.evaluate(()=>{$('card').hidden=true;$('mode').click()});
/* édition : les quatre sortes d'objets suivent le doigt, sont choisies, et la vue ne bouge pas */
const etat=n=>p.evaluate(n=>{const o={oeuvre:works,texte:texts,cube:blocks,meuble:chairs}[n][0];return {o:n==='oeuvre'||n==='texte'?[o.a,o.y]:[o.x,o.z],choisi:({oeuvre:()=>sel===o.id,texte:()=>selT===o,cube:()=>selB===o,meuble:()=>selC===o})[n]()}},n);
for(const n of ['oeuvre','texte','cube','meuble']){await poser();a=await calme();const e0=await etat(n),q=await ou(n);await glisser([q],[[q[0]+(n==='texte'||n==='cube'?-70:70),q[1]-(n==='cube'||n==='meuble'?25:0)]]);c=await calme();const e1=await etat(n);
  ok('édition, '+n+' tiré au doigt : choisi et déplacé, la vue ne bouge pas',e1.choisi&&Math.hypot(e1.o[0]-e0.o[0],e1.o[1]-e0.o[1])>.1&&Math.hypot(c.x-a.x,c.z-a.z)<.05&&Math.abs(c.ry-a.ry)<.02,{avant:e0.o,apres:e1.o,choisi:e1.choisi,vue:[c.x-a.x,c.z-a.z,c.ry-a.ry]})}
await poser();await calme();await toucher(await ou('texte'));a=await calme();{const l=await p.evaluate(()=>texts[0].w),q=await ou('poignee');const m=await ou('texte');await glisser([q],[[q[0]+(q[0]>m[0]?50:-50),q[1]+(q[1]>m[1]?25:-25)]]);c=await calme();const l2=await p.evaluate(()=>texts[0].w);
  ok('édition, poignée d’un texte tirée au doigt : il change de taille, la vue ne bouge pas',Math.abs(l2-l)>1&&Math.hypot(c.x-a.x,c.z-a.z)<.05&&Math.abs(c.ry-a.ry)<.02,{avant:l,apres:l2,vue:[c.x-a.x,c.z-a.z,c.ry-a.ry]})}
ok('aucune erreur',!errs.length,errs.slice(0,4));await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,500));process.exit(1)});

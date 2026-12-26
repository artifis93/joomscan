// Usage : node ecran/textes-taille.js ../index.html
// Textes et affiches agrandis par la fiche, l'éditeur ou les poignées : ils ne dépassent jamais leur mur
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},dialogues:true,pause:300});await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000});
await p.evaluate(()=>{eng.stopRenderLoop();if(mode!=='edit')$('mode').click();
 window.__base=()=>loadProject({S:{title:'E'},works:[],texts:[{id:'t',kind:'text',text:'Bonjour',wall:0,a:2.5,y:1.6},{id:'p',kind:'poster',text:'Affiche',w:60,h:80,size:6,wall:0,a:-2,y:1.6}],blocks:[],chairs:[]});
 window.__etat=t=>({w:Math.round(t.w),h:Math.round(t.h),r:+(t.w/t.h).toFixed(2),size:+t.size.toFixed(1),dans:Math.abs(t.a)+t.w/200<=GE.E[t.wall].len/2+.001&&t.y-t.h/200>=-.001&&t.y+t.h/200<=h+.001});
 window.__W=ms=>new Promise(r=>setTimeout(r,ms));
 /* éditeur : taille tapée, puis Enregistrer ou Annuler */
 window.__ed=async(i,w,hh,b)=>{__base();const t=texts[i],m=$('rte');selText(t);rtOpenText(t);const q=c=>m.querySelector('[data-c='+c+']');q('pw').value=w;q('pw').oninput();if(hh){q('ph').value=hh;q('ph').oninput()}await __W(80);q(b).click();await __W(80);return {...__etat(t),champ:+$('et_w').value}}});
let r=await p.evaluate(()=>__ed(1,2000,1500,'save'));ok('éditeur : affiche de 20 × 15 m ramenée au mur, proportions gardées',r.dans&&r.h===300&&r.w===400&&r.champ===400,r);
r=await p.evaluate(()=>__ed(0,2000,0,'save'));ok('éditeur : texte de 20 m de large ramené au mur',r.dans&&r.w===1200,r);
r=await p.evaluate(()=>__ed(1,150,200,'save'));ok('éditeur : une taille normale passe telle quelle',r.dans&&r.w===150&&r.h===200,r);
r=await p.evaluate(()=>__ed(1,900,700,'cancel'));ok('éditeur, Annuler : la taille d’avant revient',r.w===60&&r.h===80,r);
/* poignées, avec la vraie souris : du coin vers le bout du mur */
await p.evaluate(()=>{__base();const t=texts[1];selText(t);const E=GE.E[0];cam.position=new BABYLON.Vector3(E.m[0]+E.n[0]*6,1.6,E.m[1]+E.n[1]*6);cam.setTarget(new BABYLON.Vector3(E.m[0],1.6,E.m[1]));scene.render()});
const ecran=(da,dy)=>p.evaluate(([da,dy])=>{const t=texts[1],P=pos(0,t.a+da,t.y+dy),c=$('c').getBoundingClientRect(),k=eng.getRenderWidth()/c.width,n=nO(0),q=BABYLON.Vector3.Project(new BABYLON.Vector3(P[0]+n[0]*.02,P[1],P[2]+n[1]*.02),BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(eng.getRenderWidth(),eng.getRenderHeight()));return [c.left+q.x/k,c.top+q.y/k]},[da,dy]);
const tirer=async(a,z)=>{await p.mouse.move(...a);await p.mouse.down();const pris=await p.evaluate(()=>!!TR);await p.mouse.move((a[0]+z[0])/2,(a[1]+z[1])/2);await p.mouse.move(...z);await p.mouse.up();await p.waitForTimeout(100);return pris};
const pris=await tirer(await ecran(.3,.4),await ecran(2.5,.4));r=await p.evaluate(()=>__etat(texts[1]));ok('poignée tirée très loin : l’affiche s’arrête au mur, ses lettres aussi',pris&&r.dans&&r.h===300&&r.r===.75&&r.size===22.5,{pris,...r});
/* fiche */
r=await p.evaluate(()=>{__base();const t=texts[1];selText(t);const e=$('et_hh');e.value='900';['input','change'].forEach(n=>e.dispatchEvent(new Event(n,{bubbles:true})));return {...__etat(t),champ:+e.value}});ok('fiche : hauteur de 9 m ramenée à celle du mur',r.dans&&r.h===300&&r.champ===300,r);
ok('aucune erreur JavaScript',!errs.length,errs.slice(0,4));await b.close()})();

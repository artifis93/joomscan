// Usage : node tests/scene-ombres.js index.html dossier-des-images [vue,vue…]
// Scène d'essai des ombres (audit/AUDIT_OMBRES.md) : toujours la même salle, les mêmes meubles et les mêmes points de vue, pour comparer deux versions
// de la galerie. Écrit une image par vue, puis affiche les temps de calcul. Ce n'est pas un test : rien n'est jugé ici.
const {ouvrir}=require('./outils');const path=require('path'),fs=require('fs');
/* vue : [position de la caméra, point regardé, champ de vision] */
const VUES={
  sculpture:[[-1.3,1.5,-.4],[-3,.5,1.5],.6],tableau:[[-.6,1.6,1.4],[.2,1.5,4],.6],'pres-du-mur':[[1.2,1.4,1.2],[2.6,.5,3.5],.6],
  rapproches:[[.2,1.6,-3],[1.9,.4,-.9],.6],'lumiere-laterale':[[-2.4,1.5,-3.1],[-4.1,.35,-.9],.6],'plusieurs-lumieres':[[4.9,1.6,.9],[4,.35,-2],.62],
  vitres:[[-3.3,1.6,1.6],[-6,1.3,-.6],.7],photo:[[-.9,.85,-1.9],[-1.4,.3,.35],.5]};
(async()=>{const [,,page,dossier,choix]=process.argv;fs.mkdirSync(dossier,{recursive:true});
const {b,p,errs}=await ouvrir(page,{viewport:{width:900,height:640},console:'avert',dialogues:true,init:()=>{let g=1;Math.random=()=>(g=g*16807%2147483647)/2147483647}});
await p.evaluate(()=>{eng.setHardwareScalingLevel(1);eng.setHardwareScalingLevel=()=>{}});
await p.evaluate(async()=>{const img=(a,z)=>{const c=document.createElement('canvas');c.width=400;c.height=300;const x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,400,300);x.fillStyle=z;x.beginPath();x.arc(170,140,80,0,7);x.fill();return c.toDataURL()};
  const fen=(e,a)=>({e,a,w:2.2,hh:1.8,y:.7,c:'#2a2c30',f:5,li:60,tr:90});
  loadProject({v:2,S:{title:'Ombres',plan:null,planW:12,rr:1,roof:{t:'flat',lt:'rail',lc:'#fff0d6'},win:[fen(3,0),fen(0,3.6)]},
    works:[[-2.6,'#1f3a5f','#e8c27a'],[-.2,'#2f5d50','#d9a441'],[2.4,'#8c2f39','#f0d3b0'],[4.6,'#444444','#dddddd']].map(([a,c,d],i)=>({id:'q'+i,title:'T'+i,img:img(c,d),w:100,h:75,wall:3,a,y:1.55,f:3,m:5})),
    chairs:[{k:'c',x:-1.4,z:.4,ry:2.5},{k:'c',x:2.6,z:3.45,ry:0},{k:'tb',x:1.9,z:-.9,ry:.1},{k:'c',x:1.5,z:-1.35,ry:3.2},{k:'c',x:2.4,z:-.4,ry:.2},{k:'f',x:-4.1,z:-.9,ry:2.2,uc:'#ffffff',wc:'#101010'},{k:'f',x:4,z:-2,ry:.6},{k:'vt',x:-5,z:1.2,ry:0}],
    blocks:[{x:-3,z:1.5,w:45,h:95,d:45,ry:15,c:'#e8e6e1'},{x:-3,z:2.6,w:35,h:150,d:35,ry:40,c:'#6b4a33'}],texts:[]});
  if(mode==='edit')$('mode').click();await new Promise(z=>setTimeout(z,3500))});
await p.addStyleTag({content:'body>*:not(canvas){visibility:hidden!important}canvas{visibility:hidden}#cv{visibility:visible!important}'});
for(const [n,[P,T,f]] of Object.entries(VUES)){if(choix&&!choix.split(',').includes(n))continue;
  await p.evaluate(async([P,T,f])=>{const pose=()=>{goal=null;goalYaw=null;cam.position.set(...P);cam.setTarget(V(...T));viewY=P[1];viewPitch=cam.rotation.x;cam.fov=FOVT=f};if(window._PP)_PP.grainEnabled=false;pose();await new Promise(z=>setTimeout(z,1600));pose();for(let i=0;i<3;i++)scene.render();await new Promise(z=>setTimeout(z,200))},[P,T,f]);
  await p.screenshot({path:path.join(dossier,n+'.png')})}
/* temps : médiane de 7 images, carte graphique attendue à chaque fois */
console.log(JSON.stringify(await p.evaluate(()=>{eng.stopRenderLoop();const px=new Uint8Array(4),G=eng._gl,t=()=>{const T=[];for(let i=0;i<7;i++){const a=performance.now();scene.render();G.readPixels(0,0,1,1,G.RGBA,G.UNSIGNED_BYTE,px);T.push(performance.now()-a)}return Math.round(T.sort((a,b)=>a-b)[3])};
  const C=scene.lights.map(l=>l.getShadowGenerator()).filter(Boolean),figer=v=>C.forEach(s=>s.getShadowMap().refreshRate=v);figer(0);const figees=t();figer(1);const vives=t();figer(0);
  const a=performance.now();if(OMBRES){OMBRES.forEach(o=>o&&o.mat.dispose(false,true));OMBRES.clear();sunList()}
  return {imageCartesFigees:figees,imageCartesRefaites:vives,ombresAuSolPremierLot:Math.round(performance.now()-a),cartes:C.map(s=>s.getShadowMap().getSize().width),meshes:scene.meshes.length}})),errs.length?errs:'');
await b.close()})().catch(e=>{console.error(e.message);process.exit(1)});

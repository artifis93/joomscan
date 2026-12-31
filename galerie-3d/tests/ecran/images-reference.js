// Usage : node ecran/images-reference.js ../index.html            compare aux images de tests/images-reference/
//         REFAIRE=1 node ecran/images-reference.js ../index.html  les remplace : seulement après avoir montré la différence et reçu l'accord
// Aspect de la galerie, vue par vue, comparé à la version de référence. Une réorganisation du code ne doit rien changer ici.
// En cas d'écart, l'image obtenue est écrite dans tests/resultats/images/.
const {ok,ouvrir,nonVerifie}=require('../outils');const fs=require('fs'),path=require('path');
const REF=path.join(__dirname,'../images-reference'),SORTIE=path.join(__dirname,'../resultats/images'),REFAIRE=!!process.env.REFAIRE;
const TOITS={plafond:{t:'flat',lt:'rail',lc:'#fff0d6'},verriere:{t:'glass'},halle:{t:'cathall',tir:true}};
/* [position, point regardé] */const VUES={salle:[[-4.6,1.6,-3],[1.5,.7,1.5]],meubles:[[-1.2,1.5,-3.1],[-.1,.35,.9]],haut:[[-4.4,1.5,-2.6],[2,3.4,1.5]]};
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:800,height:540},console:'avert',dialogues:true,
  /* le moteur tire au hasard le motif de l'occlusion ambiante : suite toujours la même, sinon les ombres douces changent un peu à chaque ouverture */init:()=>{let g=1;Math.random=()=>(g=g*16807%2147483647)/2147483647}});
fs.mkdirSync(REFAIRE?REF:SORTIE,{recursive:true});const infos=path.join(REF,'navigateur.txt'),nav=b.version();if(REFAIRE)fs.writeFileSync(infos,nav+'\n');
const memeNav=fs.existsSync(infos)&&fs.readFileSync(infos,'utf8').trim()===nav;
/* écart moyen (niveaux sur 255) et part des points nettement différents (plus de 24 niveaux) */
const compare=(a,z)=>p.evaluate(async U=>{const [A,Z]=await Promise.all(U.map(async u=>{const i=new Image;i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,c.width,c.height)}));
  if(A.width!==Z.width||A.height!==Z.height)return {moyen:255,part:1};let s=0,n=0;for(let i=0;i<A.data.length;i+=4){let e=0;for(let k=0;k<3;k++){const d=Math.abs(A.data[i+k]-Z.data[i+k]);s+=d;if(d>e)e=d}if(e>24)n++}const N=A.data.length/4;return {moyen:+(s/N/3).toFixed(3),part:+(n/N).toFixed(5)}},[a,z].map(t=>'data:image/jpeg;base64,'+t.toString('base64')));
const prendre=async nom=>{const im=await p.screenshot({type:'jpeg',quality:90}),f=path.join(REF,nom+'.jpg');if(REFAIRE){fs.writeFileSync(f,im);return ok(nom+' : image de référence écrite',im.length>5000,im.length)}
  if(!fs.existsSync(f))return ok(nom+' : image de référence absente',false);const e=await compare(fs.readFileSync(f),im),bon=e.moyen<.8&&e.part<.004;if(!bon)fs.writeFileSync(path.join(SORTIE,nom+'.jpg'),im);
  if(!bon&&!memeNav)return nonVerifie(nom+' : même aspect que la référence','références faites avec un autre navigateur que '+nav);ok(nom+' : même aspect que la référence',bon,e)};
/* résolution fixe : la galerie l'abaisse d'elle-même sur une machine lente, et tous les contours changeraient d'un passage à l'autre */
await p.evaluate(()=>{eng.setHardwareScalingLevel(1);if(eng.getHardwareScalingLevel()!==1)throw new Error('résolution non fixée');eng.setHardwareScalingLevel=()=>{}});
/* image fixe : ni grain, ni mouvement, plusieurs images calculées avant la photo */
const poser=v=>p.evaluate(async([P,T])=>{goal=null;goalYaw=null;cam.position.set(...P);cam.setTarget(V(...T));viewY=P[1];viewPitch=cam.rotation.x;if(window._PP)_PP.grainEnabled=false;await new Promise(z=>setTimeout(z,900));cam.position.set(...P);cam.setTarget(V(...T));cam.cameraDirection.set(0,0,0);cam.cameraRotation.set(0,0);for(let i=0;i<4;i++)scene.render();await new Promise(z=>setTimeout(z,300))},v);
for(const [t,toit] of Object.entries(TOITS)){await p.evaluate(async toit=>{
    const img=(i,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),C=[['#1f3a5f','#e8c27a'],['#2f5d50','#d9a441'],['#8c2f39','#f0d3b0']][i%3];x.fillStyle=C[0];x.fillRect(0,0,w,h);x.fillStyle=C[1];x.beginPath();x.arc(w*.4,h*.45,Math.min(w,h)*.28,0,7);x.fill();return c.toDataURL('image/png')};
    loadProject({v:2,S:{title:'Référence',plan:null,planW:12,rr:1,roof:toit},works:[[-1.4,120,90],[.4,80,110],[2,60,60],[3.4,90,120]].map(([a,w,h],i)=>({id:'q'+i,title:'T'+i,img:img(i,w*4,h*4),w,h,wall:0,a,y:1.55,f:3,m:6})),
      chairs:[{k:'tb',x:.3,z:1.2,ry:.3},{k:'c',x:-.9,z:.6,ry:2.2},{k:'ct',x:1.6,z:.7,ry:-2},{k:'sf',x:3.6,z:1,ry:3.5},{k:'bk',x:-2.6,z:1.4,ry:.5},{k:'tr',x:-1.9,z:-.3,ry:0,seed:5,v:'olivier'},{k:'t',x:4.4,z:-1.2,ry:0}],
      blocks:[{x:-3.4,z:.4,w:60,h:110,d:60,ry:20,c:'#aa3333'}],texts:[{id:'t1',kind:'poster',text:'AFFICHE\nEssai',font:'Georgia',size:6,color:'#222222',bg:'#f3efe4',w:60,h:80,wall:1,a:0,y:1.6}]});
    await new Promise(z=>setTimeout(z,2200))},toit);
  for(const [v,P] of Object.entries(VUES)){if(v==='meubles'&&t!=='plafond')continue;await poser(P);await prendre(t+'-'+v)}}
await p.click('#plb');await p.waitForFunction(()=>!document.getElementById('plx').hidden);await p.mouse.move(2,2);await p.waitForTimeout(1200);await prendre('plan-2d');
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

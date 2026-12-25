// Usage : node performances/miroir-sol.js ../index.html
// Correction 4 : le miroir du sol ne dessine que ce qui est dans son champ.
// L'image du miroir doit rester identique au pixel près à celle obtenue en
// dessinant tout, dans des salles garnies (13 modèles de meubles, volumes, œuvres,
// plusieurs toits), pour 2 places, 8 directions et 2 inclinaisons ; et le nombre
// d'objets dessinés doit baisser.
const {ok,ouvrir}=require('../outils');const fs=require('fs'),path=require('path');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:480,height:340},console:'avert',pause:2500});
const PJ=JSON.parse(fs.readFileSync(path.join(__dirname,'../exemple.json'),'utf8'));
const prep=await p.evaluate(async j=>{loadProject(j);await new Promise(z=>setTimeout(z,2500));eng.stopRenderLoop();S.q='high';rzFloor();
  const K=Object.keys(RZC);window.POSE=()=>{chairs=K.map((k,i)=>({id:'m'+i,k,x:(i%7-3)*1.1,z:(Math.floor(i/7)-2)*1.1,ry:i*37%360,v:RZC[k].v}));buildChairs();blocks=[{id:'v1',x:2,z:2,w:60,h:120,d:60,ry:20,c:'#aa3333'}];buildBlocks()};POSE();
  return {meubles:chairs.length,miroir:!!RZ.mir}},PJ);
ok('miroir du sol actif, 13 modèles de meubles posés',prep.miroir&&prep.meubles>10,prep);
for(const toit of ['none','gable','glass','flat']){
  const r=await p.evaluate(async toit=>{S.roof=Object.assign({},S.roof,{t:toit});rebuildAll();POSE();await new Promise(z=>setTimeout(z,1200));for(let i=0;i<4;i++)scene.render();
    const mr=RZ.mir,tri=mr.getCustomRenderList,o={vues:0,temoin:0,differentes:0,ecartMax:0,tout:0,tries:0,vide:0};let n=0;
    const lire=async f=>{mr.getCustomRenderList=f;scene.render();scene.render();return new Uint8Array((await mr.readPixels()).buffer.slice(0))};
    const compte=(l,L,k)=>{const r=tri?tri(l,L,k):null;n=r?r.length:k;o.tout+=k;return r};
    for(const [x,z] of [[0,0],[-1.5,1.2]])for(let a=0;a<8;a++)for(const rx of [0,.35]){/* viewPitch : inclinaison visée ; sans elle, la caméra glisse entre deux images */viewPitch=rx;viewY=1.7;cam.position.set(x,1.7,z);cam.rotation.set(rx,a*Math.PI/4,0);
      /* référence : image complète reprise jusqu’à ce qu’elle ne bouge plus (la caméra finit de se poser) */let A=await lire(null);for(let i=0;i<8;i++){const Z=await lire(null),q=Z.every((v,i)=>v===A[i]);A=Z;if(q)break}const T0=o.tout,B=await lire(compte);o.tout=T0+(o.tout-T0)/2;o.tries+=n;o.vues++;{const C=await lire(null);if(C.some((v,i)=>v!==A[i]))o.temoin++}let d=0,cl=0;for(let i=0;i<A.length;i++){const e=Math.abs(A[i]-B[i]);if(e>d)d=e;if(A[i]<250&&i%4<3)cl++}if(d)o.differentes++;if(d>o.ecartMax)o.ecartMax=d;if(!cl)o.vide++}
    mr.getCustomRenderList=tri;return o},toit);
  ok('toit « '+toit+' » : prise de vue stable (deux fois la même image sans tri)',r.temoin===0,r.temoin);
  ok('toit « '+toit+' » : miroir identique au pixel près, moins d’objets dessinés',r.vues===32&&r.differentes===0&&r.vide<r.vues/2&&r.tries<r.tout*.8,r)}
ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();

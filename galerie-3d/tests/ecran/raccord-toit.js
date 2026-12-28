// Raccord murs → toit : pas de vide entre le haut des murs et la toiture, vu du dedans, pour chaque toit.
// node ecran/raccord-toit.js ../index.html
const {ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html');let ko=0;const T=(n,c,d)=>{console.log((c?'OK ':'ÉCHEC')+' '+n+(d!==undefined?' → '+JSON.stringify(d):''));if(!c)ko=1};
const vu=(t,bd,P)=>p.evaluate(async([t,bd,P])=>{S.plan=P||null;if(P){S.planW=12;S.rects=null;S.rm=false;S.door={...S.door,e:1,w:1.6}}rebuildAll();const e=$('rft');[...e.options].forEach(o=>o.disabled=false);e.value=t;e.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(z=>setTimeout(z,150));S.roof={...S.roof,bd,cl:bd};buildRoof();await new Promise(z=>setTimeout(z,150));
  /* rayons partis de l'intérieur vers chaque mur, de 6 cm sous le haut du mur jusqu'au toit : tous doivent rencontrer quelque chose.
     Hors ouverture de la pièce ; tout ce qui est visible compte, sauf le décor lointain (plus de 1 m derrière le mur). */
  scene.meshes.forEach(m=>m.computeWorldMatrix(true));const Q=GE.pts,n=Q.length,vides=[];let tirs=0;const s=Math.sign(Q.reduce((s,a,i)=>{const b=Q[(i+1)%n];return s+a[0]*b[1]-b[0]*a[1]},0));
  for(let i=0;i<n;i++){const a=Q[i],b=Q[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-s*(b[1]-a[1])/L,nz=s*(b[0]-a[0])/L;for(const k of [.03,.2,.35,.5,.65,.8,.97])for(let y=h-.06;y<h+4;y+=.13){const x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k,o=V(x+nx*.6,h-.3,z+nz*.6),but=V(x-nx*.02,y,z-nz*.02),d=but.subtract(o),D=d.length();
    const r=new BABYLON.Ray(o,d.normalize(),D+1),hit=scene.multiPickWithRay(r,m=>m.isVisible&&m.isEnabled()&&!m.metadata?.chair)||[];tirs++;if(!hit.length)vides.push([i,k,+y.toFixed(2)])}}
  const noms={};room.forEach(m=>{if(/pignon|rive|corni|ombre-haut|meneaux/.test(m.name))noms[m.name]=(noms[m.name]||0)+1});return {tirs,vides:vides.length,ex:vides.slice(0,3),noms,t:S.roof.t}},[t,bd,P]);
for(const t of ['flat','light','coffer','cat','catoct','catpuits','catbeton','cattreillis','lantern','glass','gablegl','vault','truss','gable','shed','cathall'])for(const bd of [0,.6]){const r=await vu(t,bd);T('« '+t+' », bandeau '+bd+' m : aucun jour entre murs et toit',r.t===t&&r.vides===0,r)}
const L=[[-6,-4],[6,-4],[6,0],[0,0],[0,4],[-6,4]];for(const t of ['flat','glass','cat','gable']){const r=await vu(t,0,L);T('plan en L, « '+t+' » : aucun jour',r.t===t&&r.vides===0,r)}
const m=await p.evaluate(async()=>{const c=()=>[scene.meshes.length,scene.materials.length,scene.textures.length];buildRoof();const a=c();for(let i=0;i<5;i++)buildRoof();return [a,c()]});T('refaire le toit 5 fois ne laisse aucun objet derrière',JSON.stringify(m[0])===JSON.stringify(m[1]),m);
const n=await p.evaluate(async()=>{S.roof.t='none';buildRoof();await new Promise(z=>setTimeout(z,300));return room.filter(m=>/pignon|rive|corni|ombre-haut|meneaux|linteau/.test(m.name)).length});T('sans toit : aucun raccord',n===0,n);
T('aucune erreur JavaScript',!errs.length,errs);await b.close();process.exit(ko)})();

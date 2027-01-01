/* Toits et luminaires : rien ne flotte.
   Pour chaque toit et chaque éclairage : tout point d'accroche touche une vraie pièce (plafond, poutre, panne, meneau), jamais un vitrage ni le vide.
   Et aussi : hauteur du lanterneau par défaut, halle gris clair, poteaux au pied des vrais murs, couleurs réglables, pas de matière qui s'accumule. */
const {ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:700,height:460}});let ko=0;
const t=(n,ok,d)=>{if(!ok)ko++;console.log((ok?'OK  ':'ÉCHEC ')+n+(ok||d===undefined?'':' : '+JSON.stringify(d)))};
await p.evaluate(()=>{eng.stopRenderLoop();if(mode!=='edit')$('mode').click();
  /* salle à renfoncement, comme celle de l'utilisateur */
  S.plan=[[-6,-4],[6,-4],[6,4],[2,4],[2,4.8],[-1,4.8],[-1,4],[-6,4]];S.rects=null;S.holes=null;rebuildAll();
  window.__choisir=async(id,v)=>{const e=$(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(z=>setTimeout(z,60))};
  window.__etat=()=>{roofN.forEach(m=>m.computeWorldMatrix(true));const L=roofN.filter(m=>m.name==='luminaire'),A=(L.find(m=>m.accroches)||{}).accroches||[],vitre=m=>/^(sky|rgl|glass|rsk|rcl)$/.test(m.name)||!!(m.material&&m.material.alpha<.98),
      dur=roofN.filter(m=>m.name!=='luminaire'&&!vitre(m)&&m.getTotalVertices()),S0=[];L.filter(m=>m.material!==ctHaloM()&&m.material!==ctLueurM()).forEach(m=>{const V0=m.getVerticesData('position'),W=m.getWorldMatrix();for(let i=0;i<V0.length;i+=3)S0.push(BABYLON.Vector3.TransformCoordinates(new BABYLON.Vector3(V0[i],V0[i+1],V0[i+2]),W))});
    const libres=A.filter(([x,y,z])=>{const ray=new BABYLON.Ray(new BABYLON.Vector3(x+.0013,y-.06,z+.0017),new BABYLON.Vector3(0,1,0),.12);return !dur.some(m=>ray.intersectsMesh(m,false).hit)}),
      seuls=A.filter(([x,y,z])=>!S0.some(q=>Math.abs(q.y-y)<.03&&Math.hypot(q.x-x,q.z-z)<.08)),dehors=S0.filter(q=>q.y>.1&&!ptIn(q.x,q.z,GE.pts)).length;
    return {n:A.length,libres:libres.slice(0,3),nl:libres.length,seuls:seuls.length,dehors}}});
const TOITS=['flat','light','glass','lantern','gable','gablegl','truss','shed','vault','coffer','cat','catoct','catpuits','catbeton','cattreillis','cathall'];
for(const toit of TOITS){const r=await p.evaluate(async T=>{await __choisir('rft',T);const o={};for(const l of ['rail','spot','neon','galerie']){await __choisir('rlt',l);o[l]=__etat()}return o},toit);
  t(toit+' : rails, spots et néons tous accrochés',Object.values(r).every(e=>e.n>0&&!e.nl&&!e.seuls&&!e.dehors),r)}
/* lanterneau */
let r=await p.evaluate(async()=>{await __choisir('rft','flat');await __choisir('rft','lantern');const o={r:S.roof.r,champ:+$('rfr').value};for(const l of ['neon','rail']){await __choisir('rlt',l);const O=ouvertureLanterne(GE.pts);o[l]=(roofN.find(m=>m.accroches)||{accroches:[]}).accroches.filter(([x,y,z])=>ptIn(x,z,O)).length}return o});
t('lanterneau : hauteur 0,7 m par défaut',r.r===.7&&r.champ===.7,r);t('lanterneau : ni néon ni rail dans l’ouverture',r.neon===0&&r.rail===0,r);
/* halle : couleur et poteaux */
r=await p.evaluate(async()=>{await __choisir('rft','cathall');await __choisir('rlt','none');const c=$('hlcc')?$('hlcc').value:null,pied=[];roofN.forEach(m=>{m.computeWorldMatrix(true);const P=m.getVerticesData('position');if(!P)return;for(let i=0;i<P.length;i+=3){const q=BABYLON.Vector3.TransformCoordinates(new BABYLON.Vector3(P[i],P[i+1],P[i+2]),m.getWorldMatrix());if(q.y<.08&&q.y>-.05&&!pied.some(k=>Math.hypot(k[0]-q.x,k[1]-q.z)<.6))pied.push([q.x,q.z])}});
  const mur=q=>Math.min(...GE.pts.map((a,i)=>{const b=GE.pts[(i+1)%GE.pts.length],dx=b[0]-a[0],dz=b[1]-a[1],u=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(a[0]+dx*u-q[0],a[1]+dz*u-q[1])}));
  return {c,n:pied.length,loin:pied.filter(q=>mur(q)>.6).length,renf:pied.filter(q=>q[1]>4).length}});
t('halle : gris clair par défaut',/^#(c|d)[0-9a-f](c|d)[0-9a-f](c|d)[0-9a-f]$/.test(r.c),r);t('halle : un poteau au pied des murs à chaque portique, aussi dans le renfoncement',r.n>=4&&!r.loin&&r.renf>=1,r);
/* couleurs */
r=await p.evaluate(async()=>{const inp=(id,v)=>{const e=$(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},att=()=>new Promise(z=>setTimeout(z,120)),rouge=c=>c.r>.4&&c.g<.15,o={};
  await __choisir('rft','gablegl');await __choisir('rlt','neon');o.vus=[!$('rfm').closest('label').hidden,!$('rrc').closest('label').hidden];inp('rfm','#dd2020');await att();o.fc=S.roof.fc;o.fer=roofN.some(m=>m.name==='rdet'&&rouge(m.material.albedoColor));
  inp('rrc','#dd2020');await att();o.rc=S.roof.rc;o.lt=S.roof.lt;o.lum=roofN.some(m=>m.name==='luminaire'&&m.material.albedoColor&&rouge(m.material.albedoColor));
  const n0=scene.materials.length;for(let i=0;i<12;i++){inp('rrc','#dd20'+(16+i*9).toString(16));inp('rlc','#ff'+(160+i*4).toString(16)+'80');inp('rfm','#20dd'+(16+i*9).toString(16));await att()}o.plus=scene.materials.length-n0;return o});
t('deux réglages visibles : pièces métalliques et luminaires',r.vus.every(Boolean),r);t('pièces métalliques recolorées',r.fc==='#dd2020'&&r.fer,r);t('luminaires recolorés, l’éclairage choisi est gardé',r.rc==='#dd2020'&&r.lum&&r.lt==='neon',r);t('changer 12 fois de couleur n’accumule pas de matières',r.plus<=2,r.plus);
t('aucune erreur',!errs.length,errs);await b.close();process.exit(ko?1:0)})();

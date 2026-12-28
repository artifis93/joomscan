// Éclairage « gorge » et « lignes » du plafond : objets créés, libérés quand on change, aucune erreur.
// node ecran/lumieres-lignes.js ../index.html
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{console:'avert'});
const regler=(t,lt)=>p.evaluate(async([t,lt])=>{const att=()=>new Promise(z=>setTimeout(z,500));const e=$('rft');if((S.roof||{}).t!==t){e.value=t;e.dispatchEvent(new Event('change',{bubbles:true}));await att()}
  const l=$('rlt');l.value=lt;l.dispatchEvent(new Event('change',{bubbles:true}));await att();
  return {lt:S.roof.lt,n:scene.meshes.filter(m=>m._lum&&!m.isDisposed()).length,mat:scene.materials.length,tex:scene.textures.length,lignes:!l.querySelector('[value=lignes]').disabled}},[t,lt]);
for(const t of ['flat','cat','catpuits']){
  let r=await regler(t,'gorge');ok(t+' : gorge lumineuse posée',r.lt==='gorge'&&r.n>0,r);
  r=await regler(t,'lignes');ok(t+' : lignes de lumière posées',r.lt==='lignes'&&r.n>0,r);
  r=await regler(t,'none');ok(t+' : sans éclairage, tout est retiré',r.n===0,r);
  /* dix allers-retours : ni matière ni texture qui s'accumulent */
  await regler(t,'gorge');const a=await regler(t,'lignes');for(let i=0;i<5;i++){await regler(t,'gorge');await regler(t,'lignes')}const z=await regler(t,'lignes');
  ok(t+' : la mémoire ne grossit pas',z.mat<=a.mat+2&&z.tex<=a.tex+2,[a.mat,z.mat,a.tex,z.tex])}
let r=await regler('gable','none');ok('toit en pente : les lignes ne sont pas proposées',!r.lignes,r);
/* les plafonds détaillés, passés en revue quatre fois : ni matière ni texture qui s'accumulent */
const tour=()=>p.evaluate(async()=>{for(const t of ['catbeton','cattreillis','catpuits','cathall','flat']){const e=$('rft');e.value=t;e.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(z=>setTimeout(z,500))}return [scene.materials.length,scene.textures.length,scene.meshes.length]});
await tour();const u=await tour();await tour();await tour();const v=await tour();ok('plafonds détaillés : la mémoire ne grossit pas',v[0]<=u[0]+2&&v[1]<=u[1]+2&&v[2]<=u[2]+2,[u,v]);
ok('aucune erreur',!errs.length,errs);await b.close()})();

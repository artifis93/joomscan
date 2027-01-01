// Réglages des plafonds détaillés : champs montrés selon le toit, effet sur la 3D, couleur gardée.
// node e2e/reglages-plafonds.js ../index.html
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{console:'avert'});
const att=()=>p.waitForTimeout(600);
const toit=async t=>{await p.evaluate(t=>{const e=$('rft');e.value=t;e.dispatchEvent(new Event('change',{bubbles:true}))},t);await att()};
const regle=async(id,v)=>{await p.evaluate(([id,v])=>{const e=$(id);e.value=v;for(const t of ['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))/* comme un navigateur */},[id,v]);await att()};
const champs=()=>p.evaluate(()=>['pfl','pfp','pfn','pfh','pfe','pfc'].filter(i=>!$('pfop').hidden&&!$(i).closest('label').hidden));
const mesure=()=>p.evaluate(()=>{const boite=n=>{const m=roofN.filter(m=>n(m));if(!m.length)return null;const b=m.map(x=>x.getBoundingInfo().boundingBox);return {bas:+Math.min(...b.map(x=>x.minimumWorld.y)).toFixed(2),haut:+Math.max(...b.map(x=>x.maximumWorld.y)).toFixed(2),large:+(Math.max(...b.map(x=>x.maximumWorld.x))-Math.min(...b.map(x=>x.minimumWorld.x))).toFixed(2)}};
  const P=roofN.find(m=>m._poutres);return {puits:roofN.filter(m=>m.name==='sky').length,ciel:boite(m=>m.name==='sky'),poutres:boite(m=>m._poutres),sommets:P?P.getTotalVertices():0,couleur:P?P.material.albedoColor.toHexString().toLowerCase():'',h}});
await toit('flat');ok('plafond plat : pas de réglages de plafond détaillé',(await champs()).length===0);
await toit('catpuits');let c=await champs();ok('verrière encaissée : taille, profondeur, nombre',c.join()==='pfl,pfp,pfn',c);
let a=await mesure();await regle('pfl',40);let z=await mesure();ok('taille réduite : la verrière rétrécit',z.ciel.large<a.ciel.large-.5,[a.ciel.large,z.ciel.large]);
await regle('pfp',1.8);z=await mesure();ok('puits plus profond : la verrière monte',z.ciel.haut>a.ciel.haut+.4,[a.ciel.haut,z.ciel.haut]);
await regle('pfn',2);z=await mesure();ok('deux puits demandés : deux verrières',z.puits===2,z.puits);
await regle('pfl',200);ok('valeur hors limites ramenée à 75 %',await p.evaluate(()=>S.roof.pl===75));
/* la matière garde la couleur en espace linéaire */
const attendu=await p.evaluate(()=>col('#884422').toHexString().toLowerCase());
for(const t of ['catbeton','cattreillis']){await toit(t);c=await champs();ok(t+' : hauteur, écartement, couleur',c.join()==='pfh,pfe,pfc',c);
  a=await mesure();await regle('pfh',60);z=await mesure();ok(t+' : poutres plus hautes',z.poutres.bas<a.poutres.bas-.1,[a.poutres.bas,z.poutres.bas]);
  await regle('pfe',1.5);let y=await mesure();ok(t+' : écartement serré, plus de poutres',y.sommets>z.sommets,[z.sommets,y.sommets]);
  await regle('pfc','#884422');y=await mesure();ok(t+' : couleur appliquée',y.couleur===attendu,y.couleur);
  await regle('rlc','#ffffff');y=await mesure();ok(t+' : la couleur reste quand on change la lumière',y.couleur===attendu,y.couleur)}
ok('aucune erreur',!errs.length,errs);await b.close()})();

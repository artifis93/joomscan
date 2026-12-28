// Usage : node ecran/plinthes.js ../index.html
// Hauteur des plinthes réglable (panneau Murs > Plinthes > Hauteur, en cm) : de 5 à 30 cm, 10 cm par défaut.
// Le mur commence au-dessus de la plinthe ; la valeur est enregistrée dans l'exposition et revient à la réouverture.
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1400,height:950},console:'avert'});
// hauteurs mesurées sur les objets 3D : haut des plinthes, bas des murs
const mesure=()=>p.evaluate(()=>{const top=[],bas=[];scene.meshes.forEach(m=>{if(m.isDisposed()||!m.isEnabled())return;m.computeWorldMatrix(true);const bb=m.getBoundingInfo().boundingBox;
  if(m.material===skirt)top.push(bb.maximumWorld.y);if(m.name==='wp'&&m.metadata&&m.metadata.wall!=null&&m.material!==skirt)bas.push(bb.minimumWorld.y)});
  const r=v=>Math.round(v*1000)/1000;return {champ:$('pbh').value,pbh:S.pbh,plinthes:top.length,hautPlinthe:r(Math.max(...top)),basMurs:r(Math.min(...bas)),murs:bas.length}});
const regler=v=>p.evaluate(v=>{const e=$('pbh');e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},v);
let m=await mesure();
ok('par défaut : 10 cm (champ, plinthes, bas des murs)',m.champ==='10'&&m.hautPlinthe===.1&&m.basMurs===.1&&m.plinthes>0,m);
await regler('20');await p.waitForTimeout(1500);m=await mesure();
ok('réglée à 20 cm : plinthes de 20 cm, murs au-dessus',m.pbh===.2&&m.hautPlinthe===.2&&m.basMurs===.2,m);
for(const v of ['50','-3','abc']){await regler(v);await p.waitForTimeout(600);m=await mesure();
  ok('valeur hors limites « '+v+' » refusée, 20 cm gardés',m.pbh===.2&&m.champ==='20'&&m.hautPlinthe===.2,m)}
await regler('30');await p.waitForTimeout(1200);m=await mesure();ok('limite haute 30 cm acceptée',m.hautPlinthe===.3&&m.basMurs===.3,m);
await regler('5');await p.waitForTimeout(1200);m=await mesure();ok('limite basse 5 cm acceptée',m.hautPlinthe===.05&&m.basMurs===.05,m);
await regler('0');await p.waitForTimeout(1500);const z=await p.evaluate(()=>({pbh:S.pbh,champ:$('pbh').value,plinthes:room.flatMap(n=>[n,...(n.getDescendants?n.getDescendants(false):[])]).filter(m=>m.material===skirt&&!m.isDisposed()).length}));
ok('réglée à 0 : plus aucune plinthe',z.pbh===0&&z.champ==='0'&&z.plinthes===0,z);
// enregistrement et réouverture
await regler('15');await p.waitForTimeout(1200);
const j=await p.evaluate(()=>JSON.parse(projectText()));ok('enregistrée dans l’exposition',j.S&&j.S.pbh===.15,j.S&&j.S.pbh);
await p.evaluate(j=>{delete S.pbh;rebuildAll();loadProject(j)},j);await p.waitForTimeout(2000);m=await mesure();
ok('réouverture : 15 cm reviennent',m.pbh===.15&&m.champ==='15'&&m.hautPlinthe===.15&&m.basMurs===.15,m);
// ancien fichier sans réglage : 10 cm
await p.evaluate(j=>{delete j.S.pbh;loadProject(j)},j);await p.waitForTimeout(2000);m=await mesure();
ok('ancien fichier sans réglage : 10 cm',m.champ==='10'&&m.hautPlinthe===.1&&m.basMurs===.1,m);
// Réinitialiser les plinthes : revient à 10 cm
await regler('25');await p.waitForTimeout(1200);await p.evaluate(()=>$('pbr').click());await p.waitForTimeout(1500);m=await mesure();
ok('« Réinitialiser les plinthes » revient à 10 cm',m.champ==='10'&&m.pbh===undefined&&m.hautPlinthe===.1&&m.basMurs===.1,m);
// fenêtre basse : l'allège commence au-dessus d'une plinthe haute
const f=await p.evaluate(async()=>{S.pbh=.3;S.win=[{e:0,a:0,w:1.2,hh:1.4,y:.1}];rebuildAll();await new Promise(z=>setTimeout(z,800));const g=GE.WIN[0];return g?Math.round((g.y-g.hh)*1000)/1000:null});
ok('fenêtre posée bas : son bas reste au-dessus d’une plinthe de 30 cm',f!==null&&f>=.3,f);
ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();

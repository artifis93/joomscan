// Ombres de « Réalisme renforcé » : meubles ancrés au sol, ombre portée visible, ombre des cadres ; décochée, tout revient à l'identique.
// Usage : node ecran/ombres.js ../index.html
const {ouvrir,ok}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:900,height:600},pause:1500});
const cocher=v=>p.evaluate(v=>{$('rzrr').checked=v;$('rzrr').onchange({target:$('rzrr')});sunList()},v);
await p.evaluate(()=>loadProject({S:{title:'Ombres',rr:0,roof:{t:'flat',lt:'rail',lc:'#fff0d6'}},works:[{id:'q',title:'T',img:'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=',w:90,h:120,wall:0,a:0,y:1.5,f:3,m:5}],
  chairs:[{k:'tb',x:0,z:1,ry:.3},{k:'c',x:-1.8,z:.6,ry:2},{k:'c',x:-1.8,z:-.8,ry:1}],blocks:[],texts:[]}));await p.waitForTimeout(1200);
const etat=()=>p.evaluate(()=>({cs:chairs.map(c=>{const m=c._n.getChildMeshes(true).find(x=>x.name==='cs');return [m.material.uniqueId,...m.scaling.asArray(),...m.position.asArray()]}),
  ds:works.map(k=>{const m=k._r.getChildMeshes(true).find(x=>x.name==='ds');return [m.material.uniqueId,...m.scaling.asArray(),...m.position.asArray()]}),
  soleil:[sun.intensity,sunSG.darkness,sunSG.bias,sun.shadowFrustumSize,sun.shadowMaxZ??null,...sun.position.asArray()],ambiante:[hemi.intensity,hemi.diffuse.r],taches:roofN.filter(m=>m.material&&m.material._tache).map(m=>m.material._tache)}));
const a=await etat();ok('décochée : cadre de l’ombre portée non modifié',a.soleil[3]===0&&a.soleil[2]===.0006,a.soleil);
await cocher(true);const c=await etat();
ok('cochée : la profondeur de l’ombre portée est celle de la salle',c.soleil[4]>3&&c.soleil[4]<60,c.soleil);
ok('cochée : deux chaises identiques partagent la même ombre',c.cs[1][0]===c.cs[2][0]&&c.cs[0][0]!==c.cs[1][0]);
ok('cochée : le cadre a sa propre ombre',c.ds[0][0]!==a.ds[0][0]);ok('cochée : taches des projecteurs adoucies',c.taches.length>0&&c.taches.every(t=>t===2),c.taches);
/* assombrissement (0 à 255) lu dans l'image de l'ombre, au point (x, z) du repère du meuble */
const sombre=await p.evaluate(async()=>{const m=chairs[0]._n.getChildMeshes(true).find(x=>x.name==='cs'),t=m.material.diffuseTexture,{width:w,height:hh}=t.getSize(),d=await t.readPixels(),o=[...OMBRES.values()].find(q=>q&&q.mat===m.material),
  lire=(x,z)=>d[(Math.min(hh-1,Math.max(0,Math.round(((z-o.cz)/o.p+.5)*hh)))*w+Math.min(w-1,Math.max(0,Math.round(((x-o.cx)/o.l+.5)*w))))*4+3];
  /* un pied : le point le plus bas et le plus à droite de la table */const inv=BABYLON.Matrix.Invert(chairs[0]._n.computeWorldMatrix(true));let pied=[-9,0];
  chairs[0]._n.getChildMeshes().filter(x=>x!==m&&x.isVisible).forEach(q=>{const P=q.getVerticesData('position'),M=q.computeWorldMatrix(true).multiply(inv);for(let i=0;P&&i<P.length;i+=3){const v=BABYLON.Vector3.TransformCoordinates(new BABYLON.Vector3(P[i],P[i+1],P[i+2]),M);if(v.y<.02&&v.x>pied[0])pied=[v.x,v.z]}});
  return {pied:lire(...pied),milieu:lire(o.cx,o.cz),bord:lire(o.cx-o.l/2,o.cz-o.p/2)}});
ok('cochée : sombre au pied, plus doux sous le plateau, rien au bord',sombre.pied>120&&sombre.milieu>30&&sombre.milieu<sombre.pied&&sombre.bord===0,sombre);
await p.evaluate(()=>{S.roof={t:'glass',lt:'rail'};buildRoof();sunList()});await p.waitForTimeout(300);
const v=await p.evaluate(()=>[sun.intensity,sunSG.getShadowMap().renderList.some(m=>roofN.includes(m))]);ok('sous une verrière : soleil plus fort, la structure fait de l’ombre',v[0]>c.soleil[0]&&v[1],v);
await p.evaluate(()=>{S.roof={t:'flat',lt:'rail',lc:'#fff0d6'};buildRoof();sunList()});
/* rien ne s'accumule : ajouter puis retirer un meuble libère son ombre */
const n0=await p.evaluate(()=>OMBRES.size);await p.evaluate(()=>{chairs.push({k:'bk',x:3,z:0,ry:0});buildChairs();sunList()});const n1=await p.evaluate(()=>OMBRES.size);
await p.evaluate(()=>{chairs.pop();buildChairs();sunList()});const n2=await p.evaluate(()=>OMBRES.size);ok('meuble ajouté puis retiré : son ombre est créée puis libérée',n1===n0+1&&n2===n0,[n0,n1,n2]);
await cocher(false);const e=await etat();const nu=x=>JSON.stringify({...x,cs:x.cs.map(q=>q.map(z=>+z.toFixed(5)))});ok('décochée : retour exact',nu(e)===nu(a),[e,a]);
ok('décochée : images d’ombre libérées',await p.evaluate(()=>OMBRES===null&&!scene.materials.some(m=>m.name==='ombre-contact')));
ok('aucune erreur',!errs.length,errs.slice(0,3));await b.close()})();

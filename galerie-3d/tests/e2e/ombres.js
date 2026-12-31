// Ombres de « Réalisme renforcé » : meubles ancrés au sol, ombre portée visible, ombre des cadres ; décochée, tout revient à l'identique.
// Usage : node e2e/ombres.js ../index.html
const {ouvrir,ok}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:900,height:600},pause:1500});
const cocher=v=>p.evaluate(v=>{$('rzrr').checked=v;$('rzrr').onchange({target:$('rzrr')});sunList()},v);
await p.evaluate(()=>loadProject({S:{title:'Ombres',rr:0,roof:{t:'flat',lt:'rail',lc:'#fff0d6'}},works:[{id:'q',title:'T',img:'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=',w:90,h:120,wall:0,a:0,y:1.5,f:3,m:5}],
  chairs:[{k:'tb',x:0,z:1,ry:.3},{k:'c',x:-1.8,z:.6,ry:2},{k:'c',x:-1.8,z:-.8,ry:1}],blocks:[],texts:[]}));await p.waitForTimeout(1200);
const etat=()=>p.evaluate(()=>({cs:chairs.map(c=>{const m=c._n.getChildMeshes(true).find(x=>x.name==='cs');return [m.material.uniqueId,...m.scaling.asArray(),...m.position.asArray()]}),
  ds:works.map(k=>{const m=k._r.getChildMeshes(true).find(x=>x.name==='ds');return [m.material.uniqueId,...m.scaling.asArray(),...m.position.asArray()]}),
  soleil:[sun.intensity,sunSG.darkness,sunSG.bias,sun.shadowFrustumSize,sun.shadowMaxZ??null,...sun.position.asArray()],ambiante:[hemi.intensity,hemi.diffuse.r],taches:roofN.filter(m=>m.material&&m.material._tache).map(m=>m.material._tache)}));
const a=await etat();ok('décochée : cadre de l’ombre portée non modifié',a.soleil[3]===0&&a.soleil[2]===.0006,a.soleil);
const entre=()=>p.evaluate(()=>{const M=chN.flatMap(n=>n.getChildMeshes()).filter(m=>!m.isAnInstance&&m.getTotalVertices()&&!['cs','ds'].includes(m.name));return {recoivent:M.filter(m=>m.receiveShadows).length,tous:M.length,copie:sunSol.isEnabled(),
  sol:[sun.canAffectMesh(floor),sunSol.canAffectMesh(floor),sun.canAffectMesh(M[0]),sunSol.canAffectMesh(M[0])],memeForce:sun.intensity===sunSol.intensity,cartes:gens.map(g=>g.getLight().shadowEnabled)}});
const en0=await entre();
await cocher(true);const c=await etat();
ok('cochée : la profondeur de l’ombre portée est celle de la salle',c.soleil[4]>3&&c.soleil[4]<60,c.soleil);
ok('cochée : chaque meuble a l’ombre de sa place et de sa forme',new Set(c.cs.map(q=>q[0])).size===3);
ok('cochée : le cadre a sa propre ombre',c.ds[0][0]!==a.ds[0][0]);ok('cochée : taches des projecteurs adoucies',c.taches.length>0&&c.taches.every(t=>t===2),c.taches);
/* assombrissement (0 à 255) lu dans l'image de l'ombre, au point (x, z) du repère du meuble */
const sombre=await p.evaluate(async()=>{const m=chairs[0]._n.getChildMeshes(true).find(x=>x.name==='cs'),t=m.material.diffuseTexture,{width:w,height:hh}=t.getSize(),d=await t.readPixels(),o=[...OMBRES.values()].find(q=>q&&q.mat===m.material),
  lire=(x,z)=>d[(Math.min(hh-1,Math.max(0,Math.round(((z-o.cz)/o.p+.5)*hh)))*w+Math.min(w-1,Math.max(0,Math.round(((x-o.cx)/o.l+.5)*w))))*4+3];
  /* un pied : le point le plus bas et le plus à droite de la table */const inv=BABYLON.Matrix.Invert(chairs[0]._n.computeWorldMatrix(true));let pied=[-9,0];
  chairs[0]._n.getChildMeshes().filter(x=>x!==m&&x.isVisible).forEach(q=>{const P=q.getVerticesData('position'),M=q.computeWorldMatrix(true).multiply(inv);for(let i=0;P&&i<P.length;i+=3){const v=BABYLON.Vector3.TransformCoordinates(new BABYLON.Vector3(P[i],P[i+1],P[i+2]),M);if(v.y<.02&&v.x>pied[0])pied=[v.x,v.z]}});
  return {pied:lire(...pied),milieu:lire(o.cx,o.cz),bord:lire(o.cx-o.l/2,o.cz-o.p/2)}});
ok('cochée : sombre au pied, plus doux sous le plateau, rien au bord',sombre.pied>70&&sombre.milieu>20&&sombre.milieu<sombre.pied&&sombre.bord===0,sombre);
/* direction : un piquet seul, une seule lumière ; l'ombre part du pied à l'opposé, et rien de l'autre côté ni sur les bords (pas de rond) */
const dir=await p.evaluate(async()=>{const m=BABYLON.MeshBuilder.CreateBox('piquet',{width:.04,depth:.04,height:.6},scene);m.position.y=.3;const R=[];
  for(const [x,z] of [[2,0],[-2,0],[0,2],[1.5,-1.5]]){const o=ombreContact([m],BABYLON.Matrix.Identity(),[{x,y:1.8,z,r:.3,f:.6}],false,null),t=o.mat.diffuseTexture,{width:w,height:hh}=t.getSize(),d=await t.readPixels(),n=Math.hypot(x,z),
      lire=(u,v)=>d[(Math.min(hh-1,Math.max(0,Math.round(((v-o.cz)/o.p+.5)*hh)))*w+Math.min(w-1,Math.max(0,Math.round(((u-o.cx)/o.l+.5)*w))))*4+3],s=.12;
    R.push({oppose:lire(-x/n*s,-z/n*s),vers:lire(x/n*s,z/n*s),cotes:Math.max(lire(z/n*s,-x/n*s),lire(-z/n*s,x/n*s))});o.mat.dispose(false,true)}m.dispose();return R});
ok('l’ombre d’un pied part à l’opposé de la lumière, sans rond autour',dir.every(r=>r.oppose>70&&r.vers<=3&&r.cotes<=3),dir);
const lampes=await p.evaluate(()=>{const e=GE.gap.e,at=n=>[e.m[0]+e.d[0]*GE.gap.a+e.n[0]*n,e.m[1]+e.d[1]*GE.gap.a+e.n[1]*n],L=lumieresSol(...at(2));return {n:L.length,porte:L.some(q=>Math.hypot(q.x-at(0)[0],q.z-at(0)[1])<.01),max:Math.max(...L.map(q=>q.f))}});
ok('l’ouverture de la salle compte parmi les lumières, une seule est gardée',lampes.porte&&lampes.n===1&&lampes.max<=.7,lampes);
/* plafond fermé : les meubles se font de l'ombre entre eux, le sol n'en reçoit pas une seconde ; la carte du projecteur, sans effet visible, est coupée */
const en=await entre();ok('cochée : chaque meuble reçoit l’ombre des autres',en.tous>5&&en.recoivent===en.tous,en);
ok('cochée, plafond fermé : le sol a la même lumière, sans seconde ombre',en.copie&&en.memeForce&&JSON.stringify(en.sol)==='[false,true,true,false]',en.sol);
ok('cochée : la carte d’ombre du projecteur, remplacée par l’ombre peinte, est coupée',en.cartes.length===1&&!en.cartes[0],en.cartes);
const vt=await p.evaluate(()=>{chairs.push({k:'vt',x:3,z:0,ry:0});buildChairs();sunList();const M=chN[chN.length-1].getChildMeshes(),l=sunSG.getShadowMap().renderList,r={verre:M.filter(m=>m.material&&m.material.alpha<.5&&!['cs','ds'].includes(m.name)).map(m=>l.includes(m)),
  plein:M.some(m=>l.includes(m))};chairs.pop();buildChairs();sunList();return r});
ok('vitrine : son verre ne fait pas d’ombre, son socle oui',vt.verre.length>0&&!vt.verre.includes(true)&&vt.plein,vt);
await p.evaluate(()=>{S.roof={t:'glass',lt:'rail'};buildRoof();sunList()});await p.waitForTimeout(300);
const v=await p.evaluate(()=>[sun.intensity,sunSG.getShadowMap().renderList.some(m=>roofN.includes(m))]);ok('sous une verrière : soleil plus fort, la structure fait de l’ombre',v[0]>c.soleil[0]&&v[1],v);
{const w=await entre();ok('sous une verrière : le soleil fait de l’ombre au sol',!w.copie&&w.sol[0],w.sol)}
await p.evaluate(()=>{S.roof={t:'flat',lt:'rail',lc:'#fff0d6'};buildRoof();sunList()});
ok('cochée : un tableau accroché ne jette pas sa silhouette au sol',await p.evaluate(()=>!sunSG.getShadowMap().renderList.some(m=>works.some(k=>k._r&&(m===k._r||m.isDescendantOf(k._r))))));
/* le sol extérieur, 1 cm plus bas, ne doit pas passer devant les ombres du pied des murs : même image avec et sans lui, là où le sol de la salle le couvre */
const sol=await p.evaluate(async()=>{const g=eng._gl,W=eng.getRenderWidth(),H=eng.getRenderHeight(),lire=async()=>{for(let i=0;i<4;i++){scene.render();await new Promise(r=>setTimeout(r,60))}scene.render();
    /* 40 points du sol, à 25 cm des deux murs de l'angle */return [...Array(40).keys()].map(i=>{const t=.4+(i>>1)*.13,q=BABYLON.Vector3.Project(i&1?V(-6+t,0,3.75):V(-5.75,0,4-t),BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(W,H));if(q.x<0||q.x>=W||q.y<0||q.y>=H)return -1;const d=new Uint8Array(4);g.readPixels(Math.round(q.x),H-Math.round(q.y),1,1,g.RGBA,g.UNSIGNED_BYTE,d);return d[0]})};
  eng.stopRenderLoop();_PP.grainEnabled=false;goal=null;goalYaw=null;const garde=chairs;chairs=[];buildChairs();cam.position.set(-2.5,1.7,1);cam.setTarget(V(-5.6,0,3.6));viewY=1.7;viewPitch=cam.rotation.x;
  const avec=await lire();gnd.setEnabled(false);const sans=await lire();gnd.setEnabled(true);const M=[piedMurs.m,...scene.meshes.filter(m=>m.name==='fsh')];M.forEach(m=>m.setEnabled(false));const nu=await lire();M.forEach(m=>m.setEnabled(true));chairs=garde;buildChairs();eng.runRenderLoop(window._g3dBoucle);
  const vus=avec.map((v,i)=>i).filter(i=>avec[i]>=0);return {points:vus.length,avec:Math.max(...vus.map(i=>Math.abs(avec[i]-sans[i]))),nu:Math.min(...vus.map(i=>nu[i]-avec[i]))}});
ok('cochée : ombre douce au pied des murs, non cachée par le sol extérieur',sol.points>=15&&sol.avec<=5&&sol.nu>=3,sol);
/* cause du défaut, contrôlée directement (à l'image il n'apparaissait que par moments) : un triangle immense sous la salle a une profondeur trop imprécise */
const tri=await p.evaluate(()=>{const P=gnd.getVerticesData('position'),I=gnd.getIndices(),d=(a,b)=>Math.hypot(P[3*a]-P[3*b],P[3*a+2]-P[3*b+2]);let salle=0,tout=0;for(let i=0;i<I.length;i+=3){const t=[I[i],I[i+1],I[i+2]],c=Math.max(d(t[0],t[1]),d(t[1],t[2]),d(t[2],t[0]));tout=Math.max(tout,c);if(t.some(k=>Math.hypot(P[3*k],P[3*k+2])<20))salle=Math.max(salle,c)}return {salle,tout,sommetsPres:P.filter((_,i)=>i%3===0&&Math.hypot(P[i],P[i+2])<20).length}});
ok('sol extérieur : triangles courts sous la salle, et toujours jusqu’à l’horizon',tri.sommetsPres>=4&&tri.salle<100&&tri.tout>2900,tri);
/* rien ne s'accumule : ajouter puis retirer un meuble libère son ombre */
const n0=await p.evaluate(()=>OMBRES.size);await p.evaluate(()=>{chairs.push({k:'bk',x:3,z:0,ry:0});buildChairs();sunList()});const n1=await p.evaluate(()=>OMBRES.size);
await p.evaluate(()=>{chairs.pop();buildChairs();sunList()});const n2=await p.evaluate(()=>OMBRES.size);ok('meuble ajouté puis retiré : son ombre est créée puis libérée',n1===n0+1&&n2===n0,[n0,n1,n2]);
await cocher(false);const e=await etat();const nu=x=>JSON.stringify({...x,cs:x.cs.map(q=>q.map(z=>+z.toFixed(5)))});ok('décochée : retour exact',nu(e)===nu(a),[e,a]);
{const w=await entre();ok('décochée : meubles, sol et projecteur comme avant',w.recoivent===en0.recoivent&&!w.copie&&w.sol[0]&&w.cartes[0],w)}
ok('décochée : images d’ombre libérées',await p.evaluate(()=>OMBRES===null&&piedMurs===null&&!scene.meshes.some(m=>m.name==='ds-pied')&&!scene.materials.some(m=>m.name==='ombre-contact')));
ok('aucune erreur',!errs.length,errs.slice(0,3));await b.close()})();

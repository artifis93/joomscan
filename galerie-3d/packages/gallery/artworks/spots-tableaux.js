/* ===== Projecteurs des rails : deux par tableau, tournés vers lui (calcul des places : spots.ts) =====
   Refaits quand le toit ou l'accrochage change. Aucun tableau dans la salle : les rails gardent quelques projecteurs, tournés vers le mur.
   Un tableau qu'aucun rail n'éclaire (cloison, petit mur) reçoit son propre petit rail, si le plafond peut le porter. */
/* ce qui est accroché ; des tableaux superposés comptent pour un seul */
function ciblesTableaux(){const L=[];if(S.solid)return L;
  EXPO.tableaux.forEach(k=>{if(k.wall<0)return;const c=k.cont?0:(k.f+k.m)/100,s=k.sc||1,l=(k.w/200+c)*s,h=(k.h/200+c)*s,w=k.wall%SALLE.geo.E.length,[x,,z]=pos(w,k.a,0),q=L.find(q=>q.w===w&&Math.abs(q.a-k.a)<Math.max(q.l,l)*.6&&Math.abs(q.y-k.y)<Math.max(q.h,h)*.6);
    if(q){q.l=Math.max(q.l,l);q.h=Math.max(q.h,h)}else L.push({w,a:k.a,x,z,y:k.y,n:nO(w),l,h})});return L}
/* pans de mur que la lueur d'une cible peut toucher */
function pansLueur(c,portee){const E=SALLE.geo.E,e=E[c.w],J=new Map([[c.w,0]]);suiteMur(c.w).pans.forEach(p=>J.set(p.j,p.o));mursEclaires(c.w,c.a,portee).forEach(j=>{if(!J.has(j))J.set(j,surMur(e,E[j].m[0],E[j].m[1]))});
  return [...J].map(([j,o])=>{const t=wmat(j).albedoColor.toGammaSpace();return {e:E[j],o,trous:(SALLE.geo.WIN||[]).filter(f=>f.wall===j),teinte:[t.r,t.g,t.b]}})}
function spotsTableaux(){const R=RAMPE;if(!R||!roofN.includes(R.temoin))return;
  const oeuvres=ciblesTableaux(),cibles=oeuvres.length?oeuvres:R.rails.flatMap(r=>{const n=r.lg>2?3:2;return [...Array(n).keys()].map(j=>{const u=((j+.5)/n-.5)*r.lg*.82,x=r.m[0]+r.d[0]*u-r.n[0]*r.w,z=r.m[1]+r.d[1]*u-r.n[1]*r.w,w=S.solid?-1:SALLE.geo.E.findIndex(e=>e.n[0]*r.n[0]+e.n[1]*r.n[1]>.98&&Math.abs((x-e.m[0])*e.n[0]+(z-e.m[1])*e.n[1])<.05&&Math.abs(surMur(e,x,z))<e.len/2);
      return {w,a:w<0?0:surMur(SALLE.geo.E[w],x,z),x,z,y:SALLE.hauteur*.55,n:r.n,l:.3,h:.5,seul:true}})}),
    lueurs=cibles.filter(c=>c.w>=0).map(c=>{const rx=c.l+.95,ry=c.h+1;return {c,rx,ry,pans:pansLueur(c,rx)}}),cle=JSON.stringify([cibles,CTL,lueurs.map(q=>q.pans.map(p=>p.teinte))]);
  if(R.cle===cle)return;R.cle=cle;
  (R.pieces||[]).forEach(m=>{const i=roofN.indexOf(m);if(i>=0)roofN.splice(i,1);m.dispose()});R.pieces=[];
  const noir=[],verre=[],rails=[...R.rails],pose=(L,mat)=>{const m=L.length&&BABYLON.Mesh.MergeMeshes(L,true,true);if(!m)return;m.name='luminaire';m.material=mat;R.poser(m);R.pieces.push(m)};
  MODULES.placerProjecteurs(rails,cibles).sans.forEach(i=>{if(!MODULES.placerProjecteurs(rails,[cibles[i]]).sans.length)return;const r=R.barreau(cibles[i],rails,noir);if(r)rails.push(r)});
  /* un objet par rail : ceux qu'on ne regarde pas ne sont pas dessinés */
  const {spots}=MODULES.placerProjecteurs(rails,cibles),y=R.y-.034;rails.forEach((r,i)=>{spots.filter(s=>s.rail===i).forEach(s=>{const c=cibles[s.cible],p=[r.m[0]+r.d[0]*s.u,r.m[1]+r.d[1]*s.u];ctSpot(noir,verre,p,r.n,y,V(c.x-p[0],c.y-(y-.11),c.z-p[1]))});
    pose(noir,ctCorps('noir','#040405'));pose(verre,ctLens());noir.length=verre.length=0});
  const L={positions:[],uvs:[],couleurs:[],indices:[]};lueurs.forEach(({c,rx,ry,pans},i)=>{if(spots.some(s=>s.cible===cibles.indexOf(c)))MODULES.etalerLueur(L,pans,c.a,c.y-.06,rx,ry,SALLE.hauteur)});
  if(L.indices.length){const m=new BABYLON.Mesh('luminaire',scene),d=new BABYLON.VertexData();d.positions=L.positions;d.uvs=L.uvs;d.colors=L.couleurs;d.indices=L.indices;d.applyToMesh(m);m.material=ctLueurM();
    /* dessinée avant tout ce qui est transparent : un texte noir posé sur le mur reste noir */m.alphaIndex=0;R.poser(m);m.receiveShadows=false;R.pieces.push(m)}}
TOIT.projecteurs=spotsTableaux;APRES.oeuvres.push(spotsTableaux);APRES.surface.push(spotsTableaux);

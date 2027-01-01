/* objets 3D de la salle (murs, sol, plinthes…), remplacés à chaque construction */
const room=[],viderSalle=()=>{room.forEach(n=>n.dispose());room.length=0},oterDeLaSalle=L=>{L.forEach(m=>{const i=room.indexOf(m);if(i>=0)room.splice(i,1);if(!m.isDisposed())m.dispose()})};
const HL=()=>{if(!(S.plan&&S.holes&&S.holes.length))return [];const xs=S.plan.map(p=>p[0]),k=(S.planW||12)/((Math.max(...xs)-Math.min(...xs))||1);return S.holes.map(q=>q.map(p=>[p[0]*k,p[1]*k]))};
const PL=()=>{if(S.plan&&S.plan.length>2){const xs=S.plan.map(p=>p[0]),k=(S.planW||12)/((Math.max(...xs)-Math.min(...xs))||1);return S.plan.map(p=>[p[0]*k,p[1]*k])}return [[-6,-4],[6,-4],[6,4],[-6,4]]};
const nO=w=>SALLE.geo.E[w%SALLE.geo.E.length].n,pos=(w,a,y)=>{const e=SALLE.geo.E[w%SALLE.geo.E.length];return [e.m[0]+e.d[0]*a,y,e.m[1]+e.d[1]*a]};
/* ===== Murs courbes =====
   Une salle ronde ou un angle arrondi est une suite de pans droits presque alignés (moins de 21° d'un pan au suivant). Pour accrocher, ces pans
   forment un seul mur : un tableau peut déborder sur le pan voisin, et ce qui est accroché sur les pans voisins compte comme obstacle.
   suiteMur(i) déroule le mur autour du pan i : [{j, o, t}] = pan j, position o de son milieu mesurée le long du mur depuis le milieu du pan i, angle t */
const SUITES=new WeakMap();
function suiteMur(i,E=SALLE.geo.E){let C=SUITES.get(E);if(!C)SUITES.set(E,C=[]);if(C[i])return C[i];const e=E[i],R=[{j:i,o:0,t:0}];R.vif=[true,true];if(!e)return C[i]=R;
  [1,-1].forEach((s,k)=>{let c=i,o=0,t=0;for(;;){const q=E[c],x=q.m[0]+s*q.d[0]*q.len/2,z=q.m[1]+s*q.d[1]*q.len/2,
      n=E.findIndex((f,j)=>j!==c&&f.d[0]*q.d[0]+f.d[1]*q.d[1]>.9335&&Math.abs(f.m[0]-s*f.d[0]*f.len/2-x)<.001&&Math.abs(f.m[1]-s*f.d[1]*f.len/2-z)<.001);
    if(n<0)break;const f=E[n];t+=Math.acos(Math.min(1,f.d[0]*q.d[0]+f.d[1]*q.d[1]));if(t>2.6||R.some(p=>p.j===n)){R.vif[k]=false;break}o+=s*(q.len+f.len)/2;R.push({j:n,o,t});c=n}});return C[i]=R}
/* position, le long du mur i, d'un objet accroché en a sur le mur j (null : ce n'est pas le même mur) ; et l'inverse : le pan et la position pour x mesuré depuis le pan i */
const surSuite=(i,j,a)=>{if(i===j)return a;const p=suiteMur(i).find(p=>p.j===j);return p?p.o+a:null},
 calerSuite=(i,x)=>{const L=suiteMur(i),p=Math.abs(x)<=SALLE.geo.E[i].len/2+1e-6?L[0]:L.find(p=>Math.abs(x-p.o)<=SALLE.geo.E[p.j].len/2+1e-6);return p&&{wall:p.j,a:x-p.o}};
/* jusqu'où le centre d'un objet de demi-largeur w peut aller sur le mur i, à « marge » mètres d'un vrai coin (négatif : trop large pour ce mur) */
function bordMur(i,w,marge=.2,E=SALLE.geo.E){const e=E[i];if(!e)return -1;const L=suiteMur(i,E);
  const bout=s=>{let x=e.len/2,vif=L.vif[s>0?0:1];for(const p of L)if(p.o*s>0){if(p.t>.79){vif=false;break}x=Math.max(x,p.o*s+E[p.j].len/2)}return x-(vif?marge:0)};
  return Math.min(L.length>1?e.len/2:1e9,bout(1)-w,bout(-1)-w)}
/* le mur i touche-t-il un autre mur par un vrai angle rentrant (coin de pièce) ? */
function angleRentrant(i){const e=SALLE.geo.E[i];if(!e)return false/* mur supprimé du plan */;const bouts=[-1,1].map(s=>[e.m[0]+s*e.d[0]*e.len/2,e.m[1]+s*e.d[1]*e.len/2]);
  return SALLE.geo.E.some(f=>[1,-1].some((s,k)=>{const x=f.m[0]+s*f.d[0]*f.len/2-bouts[k][0],z=f.m[1]+s*f.d[1]*f.len/2-bouts[k][1];return f!==e&&Math.abs(x)<.001&&Math.abs(z)<.001&&s*(f.d[0]*e.d[1]-f.d[1]*e.d[0])>.36}))}
/* tableau de demi-largeur w plus large que le mur i, qui a un angle rentrant : il traverserait le mur voisin */
const tropEtroit=(i,w)=>bordMur(i,w,0)<0&&angleRentrant(i);
/* décollement du mur : dans un creux, un tableau plat est posé sur ses deux bords au lieu de s'enfoncer dans le mur */
function creuxMur(i,a,w){i%=SALLE.geo.E.length;const L=suiteMur(i);if(L.length<2)return 0;const e=SALLE.geo.E[i];let v=0;
  L.forEach(p=>{if(p.t>.79||!p.o)return;const f=SALLE.geo.E[p.j],h=[-1,1].map(s=>{const x=f.m[0]+s*f.d[0]*f.len/2-e.m[0],z=f.m[1]+s*f.d[1]*f.len/2-e.m[1];return [x*e.d[0]+z*e.d[1]-a,x*e.n[0]+z*e.n[1]]});
    const [p0,p1]=h,y=x=>p0[1]+(p1[1]-p0[1])*(x-p0[0])/((p1[0]-p0[0])||1),b0=Math.max(-w,p0[0]),b1=Math.min(w,p1[0]);if(b0<b1)v=Math.max(v,y(b0),y(b1))});return v}
function inTri(p,a,b,c){const t=(p1,p2,p3)=>(p1[0]-p3[0])*(p2[1]-p3[1])-(p2[0]-p3[0])*(p1[1]-p3[1]),d1=t(p,a,b),d2=t(p,b,c),d3=t(p,c,a);return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))}
function tri(p){const idx=[],V2=p.map((_,i)=>i),cr=(a,b,c)=>(p[b][0]-p[a][0])*(p[c][1]-p[a][1])-(p[b][1]-p[a][1])*(p[c][0]-p[a][0]);let g=0;
  while(V2.length>3&&g++<2000){let ok=false;for(let i=0;i<V2.length;i++){const a=V2[(i+V2.length-1)%V2.length],b=V2[i],c=V2[(i+1)%V2.length];if(cr(a,b,c)<=0)continue;
    if(V2.some(v=>v!==a&&v!==b&&v!==c&&inTri(p[v],p[a],p[b],p[c])))continue;idx.push(a,b,c);V2.splice(i,1);ok=true;break}if(!ok)break}
  if(V2.length>=3)idx.push(V2[0],V2[1],V2[2]);return idx}
function poly(pts,y,mat,name){const T=tri(pts),ps=[],uv=[],nm=[];pts.forEach(p=>{ps.push(p[0],y,p[1]);uv.push(p[0],p[1])});let idx=T;
  BABYLON.VertexData.ComputeNormals(ps,idx,nm);if(nm[1]<0){idx=[];for(let i=0;i<T.length;i+=3)idx.push(T[i],T[i+2],T[i+1]);BABYLON.VertexData.ComputeNormals(ps,idx,nm)}
  const vd=new BABYLON.VertexData(),m=new BABYLON.Mesh(name,scene);vd.positions=ps;vd.indices=idx;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);m.material=mat;return m}
/* Étapes ajoutées après une fonction centrale : une section complète une fonction avec APRES.<nom>.push(…) au lieu de la remplacer.
   Elles s'exécutent dans l'ordre d'ajout ; une étape en erreur n'arrête pas les autres. (var : les premiers appels, pendant le chargement, précèdent cette ligne) */
var APRES={etat:[],surface:[],salle:[],meubles:[],cubes:[],oeuvres:[],titre:[],panneau:[],visite:[],espace:[],enregistre:[]};
function etapes(n,...a){if(APRES)APRES[n].forEach(f=>{try{f(...a)}catch(e){signale('étape « '+n+' »',e)}});if(n!=='etat')etatModifie()}
/* Signal « état modifié » : un panneau qui doit suivre l'état s'abonne avec APRES.etat.push(…) au lieu de le relire toutes les secondes.
   Émis après toute étape ci-dessus et tout remplissage du plan 2D ; un changement qui n'y passe pas appelle etatModifie(). Plusieurs changements
   d'une même action ne donnent qu'un signal, une fois l'action finie. Un abonné ne fait qu'afficher : s'il modifiait l'état, il se rappellerait lui-même */
var ETAT_T=0;
function etatModifie(){if(!ETAT_T)ETAT_T=setTimeout(()=>{ETAT_T=0;etapes('etat')},0)}
/* champ quitté : les panneaux n'écrivent jamais dans le champ en cours de saisie, ils y remettent alors la valeur gardée */
addEventListener('focusout',etatModifie);
function applySurf(key){habiller(key);etapes('surface',key)}
function habiller(key){const s=sf(key),isF=key==='f',isD=key==='d',m=isF?fm:isD?doorM:wmat(key),e=(isF||isD)?null:SALLE.geo.E[key];if(!isF&&!isD&&!e)return;
  const L=(isF||isD)?0:(e.wl||e.len+.2),sc=isD?(s.z?[.97/s.z,2.1/s.z]:[1,1]):isF?(s.z?[1/s.z,1/s.z]:[1/SALLE.geo.bw,1/SALLE.geo.bh]):(s.z?[L/s.z,SALLE.hauteur/s.z]:[1,1]);
  const T=c=>{const t=typeof c==='string'?new BABYLON.Texture(c,scene):TT(c);t.uScale=sc[0];t.vScale=sc[1];return t};
  /* porte : sa matière change avec le style ; on retire le réglage « Réalisme renforcé » de l'ancienne, il sera recalculé au prochain rendu */
  if(isD&&m._profil){m.environmentIntensity=m._profil.e0;delete m._profil;revoirProfils()}
  m.albedoColor=(isF||isD)?col(s.c):col(s.c).scale(1.27);[m.albedoTexture,m.bumpTexture].forEach(t=>t&&t.dispose());m.albedoTexture=null;m.bumpTexture=null;if(isD){m.metallic=s.t==='metal'?.5:s.t==='none'?.15:0;m.roughness=s.t==='wood'?.55:.4}
  if(s.img)m.albedoTexture=T(s.img);
  else if(s.t==='murblanc'){m.albedoTexture=T(MURB);m.bumpTexture=T(MURB);m.bumpTexture.level=.5;if(!isF&&!isD)m.albedoColor=col(s.c).scale(1.43)}
  else if(PRE[s.t]){const q=PC[s.t]||(PC[s.t]=PRE[s.t]());if(q[0])m.albedoTexture=T(q[0]);m.bumpTexture=T(PC[s.t+'_n']||(PC[s.t+'_n']=nrm(cp(q[1]),1.6)));m.bumpTexture.level=.2}}
const applyAll=()=>{applySurf('f');applySurf('d');SALLE.geo.E.forEach((_,i)=>applySurf(i));applyPlinth()};
function fillSurf(){const el=$('sfs'),v=el.value||'f';el.innerHTML='<option value="f">Sol</option>'+SALLE.geo.E.map((_,i)=>`<option value="${i}">${esc(wallName(i))}</option>`).join('');
  el.value=[...el.options].some(o=>o.value===v)?v:'f';loadSurf()}
function loadSurf(){const k=$('sfs').value,s=sf(k==='f'||k==='d'?k:+k);$('wnm').disabled=(k==='f'||k==='d');$('wnm').value=(k==='f'||k==='d')?'':wallName(+k);$('sfc').value=s.c;$('sft').value=s.img?'':s.t;$('sfz').value=s.z;if($('wec'))$('wec').value=((k==='f'||k==='d')?S.we:edgeCol(+k))||'#e2e2e2'}
function spawn(){if(S.start){cam.position.set(S.start.x,1.7,S.start.z);cam.rotation.set(0,S.start.ry,0);return}const L=[...SALLE.geo.E].sort((a,b)=>b.len-a.len);let e=L[0];/* pas dans une cloison ni une colonne */if(S.solid||S.holes)e=L.find(q=>inRoom(q.m[0]+q.n[0]*1.6,q.m[1]+q.n[1]*1.6))||e;cam.position.set(e.m[0]+e.n[0]*1.6,1.7,e.m[1]+e.n[1]*1.6);cam.rotation.set(0,Math.atan2(e.n[0],e.n[1]),0)}
const ish=(w,h)=>{const t=h*.14,x=w/2,y=h/2,b=w*.05;return [[-x,y],[x,y],[x,y-t],[b,y-t],[b,-y+t],[x,-y+t],[x,-y],[-x,-y],[-x,-y+t],[-b,-y+t],[-b,y-t],[-x,y-t]].map(q=>V(q[0],q[1],0))};
const aoMat=(()=>{const m=new BABYLON.StandardMaterial('aom',scene);m.diffuseColor=m.specularColor=m.emissiveColor=BABYLON.Color3.Black();m.disableLighting=true;m.backFaceCulling=false;m.zOffset=-2;return m})();
const glowMat=(()=>{const m=new BABYLON.StandardMaterial('glm',scene);m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveColor=new BABYLON.Color3(1,1,1);m.disableLighting=true;m.backFaceCulling=false;return m})();
function vaMesh(R,P,C,I,mat){const m=new BABYLON.Mesh('va',scene),vd=new BABYLON.VertexData(),n=[];BABYLON.VertexData.ComputeNormals(P,I,n);vd.positions=P;vd.indices=I;vd.normals=n;vd.colors=C;vd.applyToMesh(m);m.hasVertexAlpha=true;m.material=mat;m.parent=R;m.isPickable=false;return m}
/* Angle intérieur : bande verticale de 70 cm, très légèrement assombrie, qui s'estompe en s'éloignant du coin */
function aoStrip(R,x,dir){const x2=x+dir*.7,z=-.006,a=.09;vaMesh(R,[x,.1,z,x,SALLE.hauteur,z,x2,SALLE.hauteur,z,x2,.1,z],[0,0,0,a,0,0,0,a,0,0,0,0,0,0,0,0],[0,1,2,0,2,3],aoMat)}
/* Ouverture, côté d’un mur à l’abscisse x (sens : vers le vide) : ombre nulle à l’angle avec la salle, qui fonce vers l’arrière du tableau.
   Aucun voile sur la face du mur : superposé à celui du tableau, il dessinait un trait à l’angle. */
/* marque : { chantOuv } pour la part du haut, masquée quand un linteau est posé (voir gallery/ceilings/raccord.js) */
function ombreOuverture(R,x,sens,y0,y1,marque){const X=x+sens*.002,m=vaMesh(R,[X,y0,0,X,y1,0,X,y1,.2,X,y0,.2],[0,0,0,0,0,0,0,0,0,0,0,.36,0,0,0,.36],[0,1,2,0,2,3],aoMat);
  if(m){m.isPickable=false;if(marque)m.metadata=marque}}
/* (pas de zOffset sur glowMat : il faisait passer ce voile devant le bas des meubles, dont les pieds devenaient blancs près d'une ouverture)
   Lumière extérieure : voile blanc au sol, plus fort au seuil de l'ouverture, qui s'estompe vers l'intérieur et vers l'extérieur */
function doorGlow(R,op){const oc=-op.a,Z=60,m0=1.5,hw=op.w/2+m0+Z*.8,nx=30,nz=20,P=[],C=[],I=[];
  for(let j=0;j<=nz;j++){const z=Z-(Z+3.5)*j/nz,az=z>=0?.8*(1-(z/Z)**3):.8*(1+z/3.5)**2,mz=m0+Math.max(0,z)*.8;
    for(let i=0;i<=nx;i++){const x=oc-hw+2*hw*i/nx,ax=Math.min(1,Math.max(0,1-(Math.abs(x-oc)-op.w/2)/mz));P.push(x,.003,z);C.push(1,1,1,az*ax)}}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
  vaMesh(R,P,C,I,glowMat)}

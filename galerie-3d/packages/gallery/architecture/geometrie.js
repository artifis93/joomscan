function poly(pts,y,mat,name){const T=tri(pts),ps=[],uv=[],nm=[];pts.forEach(p=>{ps.push(p[0],y,p[1]);uv.push(p[0],p[1])});let idx=T;
  BABYLON.VertexData.ComputeNormals(ps,idx,nm);if(nm[1]<0){idx=[];for(let i=0;i<T.length;i+=3)idx.push(T[i],T[i+2],T[i+1]);BABYLON.VertexData.ComputeNormals(ps,idx,nm)}
  const vd=new BABYLON.VertexData(),m=new BABYLON.Mesh(name,scene);vd.positions=ps;vd.indices=idx;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);m.material=mat;return m}
function applySurf(key){habiller(key);etapes('surface',key)}
function habiller(key){const s=sf(key),isF=key==='f',isD=key==='d',m=isF?fm:isD?doorM:wmat(key),e=(isF||isD)?null:SALLE.geo.E[key];if(!isF&&!isD&&!e)return;
  const L=(isF||isD)?0:(e.wl||e.len+.2),sc=isD?(s.z?[.97/s.z,2.1/s.z]:[1,1]):isF?(s.z?[1/s.z,1/s.z]:[1/SALLE.geo.bw,1/SALLE.geo.bh]):(s.z?[L/s.z,SALLE.hauteur/s.z]:[1,1]);
  const T=c=>{const t=typeof c==='string'?new BABYLON.Texture(c,scene):TT(c);t.uScale=sc[0];t.vScale=sc[1];return t};
  /* porte : sa matière change avec le style ; on retire le réglage « Réalisme renforcé » de l'ancienne, il sera recalculé au prochain rendu */
  if(isD)PROFILS.oublier(m);
  m.albedoColor=(isF||isD)?col(s.c):col(s.c).scale(1.27);[m.albedoTexture,m.bumpTexture].forEach(t=>t&&t.dispose());m.albedoTexture=null;m.bumpTexture=null;if(isD){m.metallic=s.t==='metal'?.5:s.t==='none'?.15:0;m.roughness=s.t==='wood'?.55:.4}
  if(s.img)m.albedoTexture=T(s.img);
  else if(s.t==='murblanc'){m.albedoTexture=T(MURB);m.bumpTexture=T(MURB);m.bumpTexture.level=.5;if(!isF&&!isD)m.albedoColor=col(s.c).scale(1.43)}
  else if(PRE[s.t]){const q=PC[s.t]||(PC[s.t]=PRE[s.t]());if(q[0])m.albedoTexture=T(q[0]);m.bumpTexture=T(PC[s.t+'_n']||(PC[s.t+'_n']=nrm(cp(q[1]),1.6)));m.bumpTexture.level=.2}}
/* Plinthes : indépendantes des murs (gris #d2d2d2 par défaut) ; sinon couleur / texture choisies (la texture est teintée par la couleur, motif de 1 m) */
const PIM={};
function applyPlinth(){const p=S.pb,m=skirt;if(m.emissiveTexture){m.emissiveTexture.dispose();m.emissiveTexture=null}
  if(!p){m.emissiveColor=BABYLON.Color3.FromHexString('#d2d2d2');return}
  let src=null;
  if(p.img){const im=PIM[p.img]||(PIM[p.img]=(()=>{const i=new Image;i.onload=()=>applyPlinth();i.src=p.img;return i})());if(im.naturalWidth){src=cnv(256,256);src.getContext('2d').drawImage(im,0,0,256,256)}}
  else if(p.t&&p.t!=='none'&&PRE[p.t]){const q=PC[p.t]||(PC[p.t]=PRE[p.t]());if(q[0])src=cp(q[0])}
  if(src){const x=src.getContext('2d');x.globalCompositeOperation='multiply';x.fillStyle=p.c||'#ffffff';x.fillRect(0,0,src.width,src.height);m.emissiveColor=BABYLON.Color3.Black();m.emissiveTexture=TT(src)}
  else m.emissiveColor=BABYLON.Color3.FromHexString(p.c||'#d2d2d2')}
const applyAll=()=>{applySurf('f');applySurf('d');SALLE.geo.E.forEach((_,i)=>applySurf(i));applyPlinth()};
function fillSurf(){const el=$('sfs'),v=el.value||'f';el.innerHTML='<option value="f">Sol</option>'+SALLE.geo.E.map((_,i)=>`<option value="${i}">${esc(wallName(i))}</option>`).join('');
  el.value=[...el.options].some(o=>o.value===v)?v:'f';loadSurf()}
function loadSurf(){const k=$('sfs').value,s=sf(k==='f'||k==='d'?k:+k);$('wnm').disabled=(k==='f'||k==='d');$('wnm').value=(k==='f'||k==='d')?'':wallName(+k);$('sfc').value=s.c;$('sft').value=s.img?'':s.t;$('sfz').value=s.z;if($('wec'))$('wec').value=((k==='f'||k==='d')?S.we:edgeCol(+k))||'#e2e2e2'}
function spawn(){MODULES.arreterVisiteur(cam);if(S.start){cam.position.set(S.start.x,1.7,S.start.z);cam.rotation.set(0,S.start.ry,0);return}const L=[...SALLE.geo.E].sort((a,b)=>b.len-a.len);let e=L[0];/* pas dans une cloison ni une colonne */if(S.solid||S.holes)e=L.find(q=>inRoom(q.m[0]+q.n[0]*1.6,q.m[1]+q.n[1]*1.6))||e;cam.position.set(e.m[0]+e.n[0]*1.6,1.7,e.m[1]+e.n[1]*1.6);cam.rotation.set(0,Math.atan2(e.n[0],e.n[1]),0)}
const ish=(w,h)=>{const t=h*.14,x=w/2,y=h/2,b=w*.05;return [[-x,y],[x,y],[x,y-t],[b,y-t],[b,-y+t],[x,-y+t],[x,-y],[-x,-y],[-x,-y+t],[-b,-y+t],[-b,y-t],[-x,y-t]].map(q=>V(q[0],q[1],0))};
const glowMat=(()=>{const m=new BABYLON.StandardMaterial('glm',scene);m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveColor=new BABYLON.Color3(1,1,1);m.disableLighting=true;m.backFaceCulling=false;return m})();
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

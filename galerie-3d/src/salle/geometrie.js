let GE,room=[],floor;
const HL=()=>{if(!(S.plan&&S.holes&&S.holes.length))return [];const xs=S.plan.map(p=>p[0]),k=(S.planW||12)/((Math.max(...xs)-Math.min(...xs))||1);return S.holes.map(q=>q.map(p=>[p[0]*k,p[1]*k]))};
const PL=()=>{if(S.plan&&S.plan.length>2){const xs=S.plan.map(p=>p[0]),k=(S.planW||12)/((Math.max(...xs)-Math.min(...xs))||1);return S.plan.map(p=>[p[0]*k,p[1]*k])}return [[-6,-4],[6,-4],[6,4],[-6,4]]};
const nO=w=>GE.E[w%GE.E.length].n,pos=(w,a,y)=>{const e=GE.E[w%GE.E.length];return [e.m[0]+e.d[0]*a,y,e.m[1]+e.d[1]*a]};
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
var APRES={surface:[],salle:[],meubles:[],oeuvres:[],titre:[],panneau:[],visite:[],espace:[],enregistre:[]};
function etapes(n,...a){if(APRES)APRES[n].forEach(f=>{try{f(...a)}catch(e){console.warn('[Galerie3D] étape « '+n+' »',e)}})}
function applySurf(key){habiller(key);etapes('surface',key)}
function habiller(key){const s=sf(key),isF=key==='f',isD=key==='d',m=isF?fm:isD?doorM:wmat(key),e=(isF||isD)?null:GE.E[key];if(!isF&&!isD&&!e)return;
  const L=(isF||isD)?0:(e.wl||e.len+.2),sc=isD?(s.z?[.97/s.z,2.1/s.z]:[1,1]):isF?(s.z?[1/s.z,1/s.z]:[1/GE.bw,1/GE.bh]):(s.z?[L/s.z,h/s.z]:[1,1]);
  const T=c=>{const t=typeof c==='string'?new BABYLON.Texture(c,scene):TT(c);t.uScale=sc[0];t.vScale=sc[1];return t};
  m.albedoColor=(isF||isD)?col(s.c):col(s.c).scale(1.27);[m.albedoTexture,m.bumpTexture].forEach(t=>t&&t.dispose());m.albedoTexture=null;m.bumpTexture=null;if(isD){m.metallic=s.t==='metal'?.5:s.t==='none'?.15:0;m.roughness=s.t==='wood'?.55:.4}
  if(s.img)m.albedoTexture=T(s.img);
  else if(s.t==='murblanc'){m.albedoTexture=T(MURB);m.bumpTexture=T(MURB);m.bumpTexture.level=.5;if(!isF&&!isD)m.albedoColor=col(s.c).scale(1.43)}
  else if(PRE[s.t]){const q=PC[s.t]||(PC[s.t]=PRE[s.t]());if(q[0])m.albedoTexture=T(q[0]);m.bumpTexture=T(PC[s.t+'_n']||(PC[s.t+'_n']=nrm(cp(q[1]),1.6)));m.bumpTexture.level=.2}}
const applyAll=()=>{applySurf('f');applySurf('d');GE.E.forEach((_,i)=>applySurf(i));applyPlinth()};
function fillSurf(){const el=$('sfs'),v=el.value||'f';el.innerHTML='<option value="f">Sol</option>'+GE.E.map((_,i)=>`<option value="${i}">${esc(wallName(i))}</option>`).join('');
  el.value=[...el.options].some(o=>o.value===v)?v:'f';loadSurf()}
function loadSurf(){const k=$('sfs').value,s=sf(k==='f'||k==='d'?k:+k);$('wnm').disabled=(k==='f'||k==='d');$('wnm').value=(k==='f'||k==='d')?'':wallName(+k);$('sfc').value=s.c;$('sft').value=s.img?'':s.t;$('sfz').value=s.z;if($('wec'))$('wec').value=((k==='f'||k==='d')?S.we:edgeCol(+k))||'#e2e2e2'}
function spawn(){if(S.start){cam.position.set(S.start.x,1.7,S.start.z);cam.rotation.set(0,S.start.ry,0);return}const L=[...GE.E].sort((a,b)=>b.len-a.len);let e=L[0];if(S.solid)e=L.find(q=>inRoom(q.m[0]+q.n[0]*1.6,q.m[1]+q.n[1]*1.6))||e;cam.position.set(e.m[0]+e.n[0]*1.6,1.7,e.m[1]+e.n[1]*1.6);cam.rotation.set(0,Math.atan2(e.n[0],e.n[1]),0)}
const ish=(w,h)=>{const t=h*.14,x=w/2,y=h/2,b=w*.05;return [[-x,y],[x,y],[x,y-t],[b,y-t],[b,-y+t],[x,-y+t],[x,-y],[-x,-y],[-x,-y+t],[-b,-y+t],[-b,y-t],[-x,y-t]].map(q=>V(q[0],q[1],0))};
const aoMat=(()=>{const m=new BABYLON.StandardMaterial('aom',scene);m.diffuseColor=m.specularColor=m.emissiveColor=BABYLON.Color3.Black();m.disableLighting=true;m.backFaceCulling=false;m.zOffset=-2;return m})();
const glowMat=(()=>{const m=new BABYLON.StandardMaterial('glm',scene);m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveColor=new BABYLON.Color3(1,1,1);m.disableLighting=true;m.backFaceCulling=false;m.zOffset=-4;return m})();
function vaMesh(R,P,C,I,mat){const m=new BABYLON.Mesh('va',scene),vd=new BABYLON.VertexData(),n=[];BABYLON.VertexData.ComputeNormals(P,I,n);vd.positions=P;vd.indices=I;vd.normals=n;vd.colors=C;vd.applyToMesh(m);m.hasVertexAlpha=true;m.material=mat;m.parent=R;m.isPickable=false;return m}
/* Angle intérieur : bande verticale de 70 cm, très légèrement assombrie, qui s'estompe en s'éloignant du coin */
function aoStrip(R,x,dir){const x2=x+dir*.7,z=-.006,a=.09;vaMesh(R,[x,.1,z,x,h,z,x2,h,z,x2,.1,z],[0,0,0,a,0,0,0,a,0,0,0,0,0,0,0,0],[0,1,2,0,2,3],aoMat)}
/* Lumière extérieure : voile blanc au sol, plus fort au seuil de l'ouverture, qui s'estompe vers l'intérieur et vers l'extérieur */
function doorGlow(R,op){const oc=-op.a,Z=60,m0=1.5,hw=op.w/2+m0+Z*.8,nx=30,nz=20,P=[],C=[],I=[];
  for(let j=0;j<=nz;j++){const z=Z-(Z+3.5)*j/nz,az=z>=0?.8*(1-(z/Z)**3):.8*(1+z/3.5)**2,mz=m0+Math.max(0,z)*.8;
    for(let i=0;i<=nx;i++){const x=oc-hw+2*hw*i/nx,ax=Math.min(1,Math.max(0,1-(Math.abs(x-oc)-op.w/2)/mz));P.push(x,.006,z);C.push(1,1,1,az*ax)}}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
  vaMesh(R,P,C,I,glowMat)}

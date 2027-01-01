/* Formes et matières partagées par la salle, les toits, le mobilier et le rendu */
const aoMat=(()=>{const m=new BABYLON.StandardMaterial('aom',scene);m.diffuseColor=m.specularColor=m.emissiveColor=BABYLON.Color3.Black();m.disableLighting=true;m.backFaceCulling=false;m.zOffset=-2;return m})();
function vaMesh(R,P,C,I,mat){const m=new BABYLON.Mesh('va',scene),vd=new BABYLON.VertexData(),n=[];BABYLON.VertexData.ComputeNormals(P,I,n);vd.positions=P;vd.indices=I;vd.normals=n;vd.colors=C;vd.applyToMesh(m);m.hasVertexAlpha=true;m.material=mat;m.parent=R;m.isPickable=false;return m}
/* triangulation de polygones à trous (earcut) et normales orientées */
let CTconv=0;function ctConv(){if(CTconv)return CTconv;const n=[];BABYLON.VertexData.ComputeNormals([0,0,0,1,0,0,0,0,1],[0,1,2],n);CTconv=n[1]<0?1:-1;return CTconv}
/* sens d'un triangle par rapport à la normale N voulue : positif si ses points tournent autour d'elle */
function sensTriangle(A,B,C,N){const e1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],e2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];return cr[0]*N[0]+cr[1]*N[1]+cr[2]*N[2]}
function ctMesh(name,faces,mat,uvs){/* faces : [{P:[[x,y,z]...],T:[i,j,k,...],N:[nx,ny,nz]}] — enroulement corrigé selon la normale voulue */
  const pos=[],ind=[],nor=[],uv=[],cv=ctConv();faces.forEach(f=>{const o=pos.length/3;f.P.forEach(p=>{pos.push(p[0],p[1],p[2]);nor.push(f.N[0],f.N[1],f.N[2]);
    const a=Math.abs(f.N[1])>.5?[p[0],p[2]]:Math.abs(f.N[0])>Math.abs(f.N[2])?[p[2],p[1]]:[p[0],p[1]];uv.push(a[0]*(uvs||1),a[1]*(uvs||1))});
    for(let k=0;k<f.T.length;k+=3){const A=f.P[f.T[k]],B=f.P[f.T[k+1]],C=f.P[f.T[k+2]],d=cv*sensTriangle(A,B,C,f.N);
      ind.push(...(d>=0?[o+f.T[k],o+f.T[k+1],o+f.T[k+2]]:[o+f.T[k],o+f.T[k+2],o+f.T[k+1]]))}});
  const m=new BABYLON.Mesh(name,scene),vd=new BABYLON.VertexData();vd.positions=pos;vd.indices=ind;vd.normals=nor;vd.uvs=uv;vd.applyToMesh(m);m.material=mat;return m}
const CTM={};const ctMat=(k,f)=>CTM[k]&&CTM[k].getScene&&CTM[k].getScene()?CTM[k]:(CTM[k]=f());
/* matières recolorées sur place : une seule par usage, même si l'on essaie cent couleurs */
const teinteToit=(c,def)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:def;
function ctTeinte(k,c,f){const m=ctMat(k,f);if(m._teinte!==c){m._teinte=c;m.albedoColor=col(c)}return m}
const rzP=(h,r,m,o)=>{const x=new BABYLON.PBRMaterial('rz',scene);x.albedoColor=col(h);x.roughness=r;x.metallic=m||0;x.environmentIntensity=.9;Object.assign(x,o||{});return x};
/* matières du mobilier, une seule par nom */
const RZM={};const rzMat=(k,f)=>{if(!RZM[k]){RZM[k]=f();RZM[k]._piece=k/* sert à savoir de quelle pièce il s'agit (fiche.js) */}return RZM[k]};

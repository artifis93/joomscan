/* Toits détaillés 1/5 : parquet, matières et formes de base */
/* ===== v146 : toits détaillés des espaces du catalogue (plafond à puits de lumière, lanterneau, halle métallique), fidèles aux images proposées ===== */
/* parquet de chêne à lames décalées (comme les images du catalogue) */
PRE.oak=()=>{const S=1024,RH=64,PL=512,G=rzN(512,4,2,18,1),N=rzN(512,3,6),R=rzRand(21),tn=[...Array(64).keys()].map(()=>[.86+R()*.24,R()*512|0,R()*512|0]);
  const at=i=>{const x=i%S,y=(i/S)|0,row=(y/RH)|0,xo=(x+(row%2)*PL/2+row*97)%S,pi=(xo/PL)|0,id=(row*2+pi)%64,yl=y%RH,xl=xo%PL,seam=yl<1.2||xl<1.5,t=tn[id];return {t,u:(xl+t[1])%512,v:((yl*3+t[2])|0)%512,seam}};
  return [toC(S,i=>{const q=at(i);if(q.seam)return [92,72,52];const g=G[q.v*512+q.u],n=N[q.v*512+q.u],f=q.t[0]*(.86+.22*g+.08*n);return [rzClamp(214*f),rzClamp(186*f),rzClamp(150*f)]}),
          toC(S,i=>{const q=at(i),v=q.seam?14:130+G[q.v*512+q.u]*90;return [v,v,v]})]};
RZZ.oak=3.2;RZG.oak=.22;
{const sel=$('sft');if(sel&&![...sel.options].some(o=>o.value==='oak')){const o=document.createElement('option');o.value='oak';o.textContent='Parquet chêne (lames)';sel.insertBefore(o,sel.querySelector('option[value="chevron"]'))}}
/* triangulation de polygones à trous (earcut) et normales orientées */
let CTconv=0;function ctConv(){if(CTconv)return CTconv;const n=[];BABYLON.VertexData.ComputeNormals([0,0,0,1,0,0,0,0,1],[0,1,2],n);CTconv=n[1]<0?1:-1;return CTconv}
function ctMesh(name,faces,mat,uvs){/* faces : [{P:[[x,y,z]...],T:[i,j,k,...],N:[nx,ny,nz]}] — enroulement corrigé selon la normale voulue */
  const pos=[],ind=[],nor=[],uv=[],cv=ctConv();faces.forEach(f=>{const o=pos.length/3;f.P.forEach(p=>{pos.push(p[0],p[1],p[2]);nor.push(f.N[0],f.N[1],f.N[2]);
    const a=Math.abs(f.N[1])>.5?[p[0],p[2]]:Math.abs(f.N[0])>Math.abs(f.N[2])?[p[2],p[1]]:[p[0],p[1]];uv.push(a[0]*(uvs||1),a[1]*(uvs||1))});
    for(let k=0;k<f.T.length;k+=3){const A=f.P[f.T[k]],B=f.P[f.T[k+1]],C=f.P[f.T[k+2]],e1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],e2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],d=cv*(cr[0]*f.N[0]+cr[1]*f.N[1]+cr[2]*f.N[2]);
      ind.push(...(d>=0?[o+f.T[k],o+f.T[k+1],o+f.T[k+2]]:[o+f.T[k],o+f.T[k+2],o+f.T[k+1]]))}});
  const m=new BABYLON.Mesh(name,scene),vd=new BABYLON.VertexData();vd.positions=pos;vd.indices=ind;vd.normals=nor;vd.uvs=uv;vd.applyToMesh(m);m.material=mat;return m}
function ctOff(p,d){const s=aireP(p)>0?1:-1;return p.map((a,i)=>{const pa=p[(i+p.length-1)%p.length],pb=p[(i+1)%p.length],n=(u,v)=>{const dx=v[0]-u[0],dz=v[1]-u[1],L=Math.hypot(dx,dz)||1;return [s*dz/L,-s*dx/L]},n1=n(pa,a),n2=n(a,pb),den=1+n1[0]*n2[0]+n1[1]*n2[1],k=den>.2?1/den:5;return [a[0]+(n1[0]+n2[0])*k*d,a[1]+(n1[1]+n2[1])*k*d]})}

/* dalle horizontale percée (dessous, dessus, chants extérieurs et parois des trémies) */
function ctSlab(outer,holes,y0,y1,mat,wmat){const flat=[],hi=[];outer.forEach(p=>flat.push(p[0],p[1]));holes.forEach(h=>{hi.push(flat.length/2);h.forEach(p=>flat.push(p[0],p[1]))});
  const T=earcut(flat,hi,2),pts=[];for(let i=0;i<flat.length;i+=2)pts.push([flat[i],flat[i+1]]);const F=[];
  F.push({P:pts.map(p=>[p[0],y0,p[1]]),T,N:[0,-1,0]});F.push({P:pts.map(p=>[p[0],y1,p[1]]),T,N:[0,1,0]});
  const side=(P,inward)=>{const s=aireP(P)>0?1:-1;P.forEach((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;let n=[s*dz/L,0,-s*dx/L];if(inward)n=[-n[0],0,-n[2]];F.push({P:[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],T:[0,1,2,0,2,3],N:n})})};
  side(outer,false);const n0=F.length;holes.forEach(h=>side(h,true));if(!wmat)return ctMesh('roof',F,mat,.5);const W=F.splice(n0);return [ctMesh('roof',F,mat,.5),ctMesh('well',W,wmat,.5)]}
function ctBeam(a,b,w,hh,mat,I){const d=b.subtract(a),L=d.length();if(L<.02)return null;let m;if(I){m=BABYLON.MeshBuilder.ExtrudeShape('ib',{shape:ish(w,hh),path:[a,b],closeShape:true,cap:BABYLON.Mesh.CAP_ALL},scene)}else{m=Box({width:w,height:hh,depth:L},'rfb');m.position=a.add(b).scale(.5);m.lookAt(b)}m.material=mat;return m}
const CTM={};const ctMat=(k,f)=>CTM[k]&&CTM[k].getScene&&CTM[k].getScene()?CTM[k]:(CTM[k]=f());
function ctPlaster(){return ctMat('pl',()=>{const m=pbr('#efeeeb',.92);m.environmentIntensity=.35;m.emissiveColor=new BABYLON.Color3(.36,.36,.355);m.maxSimultaneousLights=12;const q=PC.whitewall||(PC.whitewall=PRE.whitewall());m.albedoTexture=TT(q[0],.4,.4);m.albedoColor=new BABYLON.Color3(1.05,1.05,1.04);m.backFaceCulling=false;m.twoSidedLighting=true;return m})}
/* matières recolorées sur place : une seule par usage, même si l'on essaie cent couleurs */
const teinteToit=(c,def)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:def;
function ctTeinte(k,c,f){const m=ctMat(k,f);if(m._teinte!==c){m._teinte=c;m.albedoColor=col(c)}return m}
/* ferrures : platines, tirants, boulons, menuiseries (S.roof.fc) */
const FERRURE='#1d1f22',ctBlack=()=>ctTeinte('bk',teinteToit((S.roof||{}).fc,FERRURE),()=>{const m=pbr('#1b1c1f',.45,.6);m.maxSimultaneousLights=12;return m});
function ctGlowM(){return ctMat('gw',()=>{const m=new BABYLON.StandardMaterial('ctg',scene);m.disableLighting=true;m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveColor=new BABYLON.Color3(1,1,1);m.backFaceCulling=false;m.alphaMode=BABYLON.Engine.ALPHA_ADD;m.zOffset=-2;return m})}
/* verrière plate au sommet du puits : ciel bleu pâle et fine grille de métal clair */
function ctVerrierePlate(q,top,add){const gm=(()=>{const c=cnv(256,256),x=c.getContext('2d'),g=x.createLinearGradient(0,0,256,256);g.addColorStop(0,'#c4dcf5');g.addColorStop(.55,'#e9f3fd');g.addColorStop(1,'#cfe2f6');x.fillStyle=g;x.fillRect(0,0,256,256);
      const m=new BABYLON.StandardMaterial('ciel',scene);m.disableLighting=true;m.emissiveTexture=new BABYLON.Texture(c.toDataURL(),scene);m.emissiveColor=new BABYLON.Color3(.04,.05,.07);m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.backFaceCulling=false;m.fogEnabled=false;return m})(),
    metal=pbr('#b9bdc2',.4,.5);metal.maxSimultaneousLights=12;
  const [a,b,c,d]=q.P,ciel=ctMesh('sky',[{P:q.P.map(p=>[p[0],top,p[1]]),T:[0,1,2,0,2,3],N:[0,-1,0]}],gm,1/Math.max(q.w,q.d));ciel._propre=1;add(ciel);
  const barres=[],pose=(p1,p2,w,hh,y)=>{const m=ctBeam(V(p1[0],y,p1[1]),V(p2[0],y,p2[1]),w,hh,metal);m&&barres.push(m)},mix=mixP,
    nx=Math.max(2,Math.round(q.w/1.1)),nz=Math.max(2,Math.round(q.d/1.1));
  for(let i=1;i<nx;i++)pose(mix(a,b,i/nx),mix(d,c,i/nx),.035,.05,top-.03);
  for(let j=1;j<nz;j++)pose(mix(a,d,j/nz),mix(b,c,j/nz),.035,.046,top-.028);
  q.P.forEach((p,i)=>pose(p,q.P[(i+1)%4],.09,.07,top-.04));
  const f=BABYLON.Mesh.MergeMeshes(barres,true,true);if(f){f.material=metal;f._propre=1;add(f)}}
/* plan des puits de lumière (même règle que les images raytracées du catalogue) */
function ctSkies(P,holes,mode){const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),Lx=x1-x0,Lz=z1-z0,o=[];
  if(mode==='puits'){/* un grand puits au milieu, deux dans une salle très longue ; s'il sort des murs, on revient aux petits puits */
    const lx=Lx>=Lz,L=lx?Lx:Lz,Rt=S.roof||{},n=+Rt.pn?Math.min(3,+Rt.pn):L>16?2:1,f=Math.max(.3,Math.min(.75,(+Rt.pl||56)/100)),w=(lx?L/n:Lx)*f,d=(lx?Lz:L/n)*f;
    for(let i=0;i<n;i++){const cx=lx?x0+Lx*(i+.5)/n:(x0+x1)/2,cz=lx?(z0+z1)/2:z0+Lz*(i+.5)/n,R=[[cx-w/2,cz-d/2],[cx+w/2,cz-d/2],[cx+w/2,cz+d/2],[cx-w/2,cz+d/2]];
      const libre=R.every((a,k)=>{const b=R[(k+1)%4];return [0,.25,.5,.75].every(t=>{const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;return ptIn(x,z,P)&&!holes.some(h=>ptIn(x,z,h))})})&&!holes.some(h=>h.some(q=>ptIn(q[0],q[1],R)));
      if(libre)o.push({k:'rect',P:R,cx,cz,w,d})}
    if(o.length)return o}
  if(mode==='oct'){const r=Math.min(Lx,Lz)*.2,cx=(x0+x1)/2,cz=(z0+z1)/2;const OP=[...Array(8).keys()].map(k=>[cx+r*Math.cos(Math.PI/8+k*Math.PI/4),cz+r*Math.sin(Math.PI/8+k*Math.PI/4)]);if(!holes.some(hq=>OP.some(c=>ptIn(c[0],c[1],hq))||hq.some(q=>ptIn(q[0],q[1],OP)))){o.push({k:'oct',P:OP,cx,cz,r});return o}}
  const nx=Math.max(1,Math.round(Lx/7)),nz=Math.max(1,Math.round(Lz/9));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const sx=x0+Lx*(i+.5)/nx,sz=z0+Lz*(j+.5)/nz,w=Math.min(Lx/nx*.5,3.2),d=Math.min(Lz/nz*.55,4.5),m=.4;
    const cs=[[sx-w/2-m,sz-d/2-m],[sx+w/2+m,sz-d/2-m],[sx+w/2+m,sz+d/2+m],[sx-w/2-m,sz+d/2+m]];if(!cs.every(c=>ptIn(c[0],c[1],P)))continue;
    if(holes.some(hq=>cs.some(c=>ptIn(c[0],c[1],hq))||hq.some(q=>q[0]>sx-w/2-m&&q[0]<sx+w/2+m&&q[1]>sz-d/2-m&&q[1]<sz+d/2+m)))continue;
    o.push({k:'rect',P:[[sx-w/2,sz-d/2],[sx+w/2,sz-d/2],[sx+w/2,sz+d/2],[sx-w/2,sz+d/2]],cx:sx,cz:sz,w,d})}return o}

/* Éclairage de galerie par lignes : « gorge » (lumière cachée en haut des murs) et « lignes » (rubans encastrés dans le plafond,
   avec un rail blanc central à petits projecteurs). Limites : la lumière est dessinée (surfaces lumineuses et halos),
   elle n'éclaire pas vraiment la salle ; les lignes supposent un plafond plat à la hauteur y. */
function lumiereLineaire(lt,P,y,poser,lc){const add=m=>{m._propre=1;m._lum=1;poser(m)};/* _propre : ses matières sont à libérer avec lui */const C=BABYLON.Color3.FromHexString(/^#[0-9a-f]{6}$/i.test(lc||'')?lc:'#fff0d6'),n=P.length,inP=(x,z)=>ptIn(x,z,P);
  const trait=new BABYLON.StandardMaterial('lig',scene);trait.disableLighting=true;trait.diffuseColor=trait.specularColor=BABYLON.Color3.Black();trait.emissiveColor=BABYLON.Color3.Lerp(C,BABYLON.Color3.White(),.6).scale(1.6);trait.fogEnabled=false;
  /* halo : dégradé ajouté par-dessus la surface, fort en haut de la texture, nul en bas */
  const c=cnv(4,128),g=c.getContext('2d');for(let j=0;j<128;j++){g.fillStyle='rgba(255,255,255,'+Math.pow(1-j/127,2.2).toFixed(3)+')';g.fillRect(0,j,4,1)}
  const tx=new BABYLON.Texture(c.toDataURL(),scene,false,true);tx.hasAlpha=true;tx.wrapU=tx.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;
  const halo=new BABYLON.StandardMaterial('lih',scene);halo.disableLighting=true;halo.diffuseTexture=tx;halo.useAlphaFromDiffuseTexture=true;halo.diffuseColor=halo.specularColor=BABYLON.Color3.Black();halo.emissiveColor=new BABYLON.Color3(C.r,C.g*.9,C.b*.72);halo.alpha=.95;halo.backFaceCulling=false;halo.disableDepthWrite=true;halo.zOffset=-3;halo.fogEnabled=false;
  /* A,B : bord lumineux ; C2,D2 : bord éteint. v = 1 côté lumineux (haut de la toile) */
  const nappe=(A,B,C2,D2)=>{const m=new BABYLON.Mesh('lin',scene),vd=new BABYLON.VertexData();vd.positions=[...A,...B,...C2,...D2];vd.indices=[0,1,2,0,2,3];vd.uvs=[0,1,1,1,1,0,0,0];vd.normals=[0,-1,0,0,-1,0,0,-1,0,0,-1,0];vd.applyToMesh(m);m.material=halo;add(m)};
  const ombre=lt==='lignes'&&pbr('#4a4946',.9,0);
  const barre=(a,b,w,hh,yy,mat)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.05)return;const m=Box({width:w,height:hh,depth:L},'lin');m.position.set((a[0]+b[0])/2,yy,(a[1]+b[1])/2);m.rotation.y=Math.atan2(dx,dz);m.material=mat;add(m)};
  const dedans=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;if(!inP((a[0]+b[0])/2+nx*.05,(a[1]+b[1])/2+nz*.05)){nx=-nx;nz=-nz}return [nx,nz]};
  if(lt==='gorge'){/* faux plafond détaché des murs : la lumière sort de la fente, lèche le haut des murs et le dessus de la fente */
    const R=.34,bas=y-.16,Q=ctOff(P,-R),T=earcut(Q.flat(),null,2),platre=(()=>{const q=pbr('#e4e3e0',.9,0);q.maxSimultaneousLights=12;q.emissiveColor=new BABYLON.Color3(.42,.42,.41);q.backFaceCulling=false;q.twoSidedLighting=true;return q})(),
      F=[{P:Q.map(p=>[p[0],bas,p[1]]),T,N:[0,-1,0]}];
    Q.forEach((a,i)=>{const b=Q[(i+1)%n],[nx,nz]=dedans(a,b);F.push({P:[[a[0],bas,a[1]],[b[0],bas,b[1]],[b[0],bas+.05,b[1]],[a[0],bas+.05,a[1]]],T:[0,1,2,0,2,3],N:[-nx,0,-nz]})});
    add(ctMesh('gfp',F,platre,.5));
    P.forEach((a,i)=>{const b=P[(i+1)%n],qa=Q[i],qb=Q[(i+1)%n];if(Math.hypot(b[0]-a[0],b[1]-a[1])<.05)return;const [nx,nz]=dedans(a,b),mur=(p,yy)=>[p[0]+nx*.014,yy,p[1]+nz*.014],haut=(p,yy)=>[p[0],yy,p[1]];
      nappe(mur(a,y-.004),mur(b,y-.004),mur(b,y-.9),mur(a,y-.9));/* sur le mur */
      nappe(haut(a,y-.006),haut(b,y-.006),haut(qb,y-.006),haut(qa,y-.006));/* au fond de la fente */
      barre(qa,qb,.018,.022,bas+.062,trait)});return}
  /* lignes : rectangle en retrait des murs ; sur un plan qui n'est pas proche d'un rectangle, contour du plan en retrait */
  const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),d=Math.max(.5,Math.min(1.1,Math.min(x1-x0,z1-z0)*.17));
  let Q=[[x0+d,z0+d],[x1-d,z0+d],[x1-d,z1-d],[x0+d,z1-d]];
  if(!Q.every((p,i)=>{const q=Q[(i+1)%4];return [0,.25,.5,.75].every(t=>inP(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t))}))Q=ctOff(P,-d);
  Q.forEach((a,i)=>{const b=Q[(i+1)%Q.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.1)return;const [nx,nz]=[-(b[1]-a[1])/L,(b[0]-a[0])/L];
    barre(a,b,.1,.006,y-.004,ombre);barre(a,b,.055,.006,y-.012,trait);
    [-1,1].forEach(s=>nappe([a[0],y-.008,a[1]],[b[0],y-.008,b[1]],[b[0]+nx*s*.3,y-.008,b[1]+nz*s*.3],[a[0]+nx*s*.3,y-.008,a[1]+nz*s*.22]))});
  /* rail central blanc, dans le grand sens ; les projecteurs visent tour à tour les deux grands murs */
  const lx=(x1-x0)>=(z1-z0),m=lx?(z0+z1)/2:(x0+x1)/2,a0=(lx?x0:z0)+d+.5,a1=(lx?x1:z1)-d-.5,pt=t=>lx?[t,m]:[m,t];if(a1-a0<1||!inP(...pt((a0+a1)/2)))return;
  const blanc=pbr('#8f8e8a',.5,.2);blanc.maxSimultaneousLights=12;const corps=[],verres=[];
  barre(pt(a0),pt(a1),.035,.03,y-.016,blanc);const k=Math.max(2,Math.round((a1-a0)/1.3));
  for(let j=0;j<k;j++){const t=a0+(a1-a0)*(j+.5)/k,s=j%2?1:-1;ctSpot(corps,verres,pt(t),lx?[0,-s]:[-s,0],y-.032,BABYLON.Vector3.Normalize(V(lx?0:s,-.8,lx?s:0)))}
  for(const [liste,mat] of [[corps,blanc],[verres,trait]]){const f=liste.length&&BABYLON.Mesh.MergeMeshes(liste,true,true);if(f){f.material=mat;add(f)}}}

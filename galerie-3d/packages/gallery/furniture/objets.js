/* -- 7. Mobilier et scénographie réalistes : banc capitonné, banc monolithe, socle + sculpture, olivier en pot, potelets à cordon, banque d'accueil, vitrine -- */
function rzLeatherN(){return rzMat('lthN',()=>{const S=256,B=rzN(S,3,48),c=gry(S,B,0,255);return TT(nrm(c,1.2))})}
const RZC={bn:{v:'noir',vs:{noir:['#18181a','Cuir noir'],cognac:['#7a3f1d','Cuir cognac'],gris:['#6d6a66','Cuir gris'],creme:['#d9ccb6','Cuir crème']},fr:{chrome:'Chrome',laiton:'Laiton',noir:'Acier noir'},L:1.6},
  bm:{v:'blanc',vs:{blanc:['#ecebe8','Blanc mat'],beton:['#b9b8b3','Béton'],chene:['#b48a5a','Chêne'],noir:['#1d1d1f','Noir']},L:1.8},
  pl:{v:'torsade',vs:{torsade:['#c8ccd0','Torsade inox'],sphere:['#a6783e','Sphère bronze'],vase:['#f2f0ec','Vase céramique'],galets:['#8e8a84','Galets empilés'],envol:['#b07d3e','Envol bronze']},L:1},
  tr:{v:'olivier',vs:{olivier:['#7e8f6a','Olivier'],ficus:['#3f6b35','Ficus']},L:1},
  po:{v:'rouge',vs:{rouge:['#7d1420','Cordon velours rouge'],noir:['#16161a','Cordon noir'],bleu:['#1d2c55','Cordon bleu nuit']},fr:{chrome:'Chrome',laiton:'Laiton',noir:'Acier noir'},L:1.6},
  dk:{v:'blanc',vs:{blanc:['#f0efec','Blanc + chêne'],noir:['#202022','Noir + laiton']},L:2.2},
  vt:{v:'blanc',vs:{blanc:['#f0efec','Socle blanc'],noir:['#1f1f21','Socle noir']},L:.6}};
var RZK=null;
/* Encombrement [largeur, profondeur, hauteur] : une règle par type de meuble (RZT.x = c => […]), à côté de la construction de ce meuble */
const rzL=c=>c.L||(RZC[c.k]||{}).L||1,RZT={bn:c=>[rzL(c),.56,.45],bm:c=>[rzL(c),.5,.44],po:c=>[rzL(c)+.3,.36,1],dk:c=>[rzL(c),.75,1.08],vt:()=>[.6,.6,1.6],
  pl:c=>{const d=c.pf==='cylf'?.34:c.pf==='cyll'?.66:.5;return [d,d,1.5]}};
function RZD(c){const f=RZT[c.k];return f?f(c):[.5,.5,.9]}
const rzFrame=f=>rzMat('fr'+f,()=>f==='laiton'?rzP('#c9a45c',.28,1):f==='noir'?rzP('#202124',.4,.8):rzP('#e4e6e9',.12,1));
/* piètement d'un canapé : chêne ou métal ; terreau des pots */
const matPietement=f=>f==='chene'?rzMat('sfoak',()=>{const q=rzP('#b08a5a',.55,0);const t=PC.wood||(PC.wood=PRE.wood());q.albedoTexture=TT(t[0],.3,1);return q}):rzFrame(f==='laiton'?'laiton':f==='noir'?'noir':'chrome');
const matTerreau=()=>rzMat('soil',()=>{const q=rzP('#3a2d22',1,0);q.albedoTexture=TT(grain('#3b2e24',3000,.5,1),3,3);return q});
function rzTube(r,c,a,b,s,m){const d=b.subtract(a),L=d.length(),bx=Box({width:s,height:L,depth:s},'rzt');bx.parent=r;bx.position=a.add(b).scale(.5);const u=d.normalize(),ax=BABYLON.Vector3.Cross(V(0,1,0),u);
  bx.rotationQuaternion=ax.length()<1e-6?BABYLON.Quaternion.Identity():BABYLON.Quaternion.RotationAxis(ax.normalize(),Math.acos(Math.max(-1,Math.min(1,u.y))));bx.material=m;bx.metadata={chair:c};return bx}
function rzMesh(r,c,P,I,mat,uv){const m=new BABYLON.Mesh('rzm',scene),vd=new BABYLON.VertexData(),n=[];BABYLON.VertexData.ComputeNormals(P,I,n);vd.positions=P;vd.indices=I;vd.normals=n;if(uv)vd.uvs=uv;vd.applyToMesh(m);m.parent=r;m.material=mat;m.metadata={chair:c};return m}
/* coussin capitonné : surface bombée, boutons et coutures en creux, bords arrondis */
function rzCushion(r,c,L,D,T,y0,mat,sp){const nx=Math.round(L/.025),nz=Math.round(D/.025),P=[],I=[],UV=[],rr=.05,R=Math.min(rr,T*.8);
  const g=(x,z)=>{const dx=Math.min(x+L/2,L/2-x),dz=Math.min(z+D/2,D/2-z),d=Math.max(0,Math.min(dx,dz)),e=d>=R?1:Math.sqrt(Math.max(0,1-Math.pow(1-d/R,2)));
    const gx=((x+L/2)%sp+sp)%sp,gz=((z+D/2+sp/2)%sp+sp)%sp,lx=Math.min(gx,sp-gx),lz=Math.min(gz,sp-gz),inner=dx>sp*.35&&dz>sp*.35,bt=inner?Math.exp(-(lx*lx+lz*lz)/.00045):0,sm=inner?(Math.exp(-lx*lx/.00006)+Math.exp(-lz*lz/.00006))*.35:0,puff=inner?Math.sin(Math.PI*gx/sp)*Math.sin(Math.PI*gz/sp)*.012:0;
    return y0+T*.72+(T*.28+puff)*e-(bt*.028+sm*.006)*e-(1-e)*T*.72*(1-e)};
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=-L/2+L*i/nx,z=-D/2+D*j/nz;P.push(x,g(x,z),z);UV.push(x*2,z*2)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
  /* jupe latérale */const per=[];for(let i=0;i<=nx;i++)per.push(i);for(let j=1;j<=nz;j++)per.push(j*(nx+1)+nx);for(let i=nx-1;i>=0;i--)per.push(nz*(nx+1)+i);for(let j=nz-1;j>0;j--)per.push(j*(nx+1));
  const b0=P.length/3;per.forEach(k=>{P.push(P[k*3],y0,P[k*3+2]);UV.push(P[k*3]*2,0)});for(let k=0;k<per.length;k++){const a=per[k],b=per[(k+1)%per.length],a2=b0+k,b2=b0+(k+1)%per.length;I.push(a,b,a2,b,b2,a2)}
  const m=rzMesh(r,c,P,I,mat,UV);{const nn=m.getVerticesData(BABYLON.VertexBuffer.NormalKind);if(nn[1+3*Math.round((nz/2)*(nx+1)+nx/2)]<0){const J=[];for(let k=0;k<I.length;k+=3)J.push(I[k],I[k+2],I[k+1]);const n2=[];BABYLON.VertexData.ComputeNormals(P,J,n2);m.setIndices(J);m.setVerticesData(BABYLON.VertexBuffer.NormalKind,n2)}}return m}
function rzLeather(hex){return rzMat('lth'+hex,()=>{const m=rzP(hex,.5,0);m.bumpTexture=rzLeatherN();m.bumpTexture.uScale=m.bumpTexture.vScale=3;m.bumpTexture.level=.35;m.clearCoat.isEnabled=true;m.clearCoat.intensity=.35;m.clearCoat.roughness=.32;m.sheen&&(m.sheen.isEnabled=false);return m})}
function rzBench(r,c){const L=c.L||1.6,D=.56,v=RZC.bn.vs[c.v]||RZC.bn.vs.noir,fr=rzFrame(c.f||'chrome'),y=.36,t=.02;
  rzCushion(r,c,L,D,.11,y+.012,rzLeather(v[0]),.2);
  const pl=Box({width:L-.02,height:.012,depth:D-.02},'rzb');pl.parent=r;pl.position.y=y+.006;pl.material=rzMat('dkw',()=>rzP('#141416',.6,0));pl.metadata={chair:c};
  const xs=[-L/2+.06,L/2-.06],zs=[-D/2+.05,D/2-.05];
  xs.forEach(x=>zs.forEach(z=>rzTube(r,c,V(x,0,z),V(x,y,z),t,fr)));
  zs.forEach(z=>{rzTube(r,c,V(xs[0],y-.01,z),V(xs[1],y-.01,z),t,fr);rzTube(r,c,V(xs[0],.012,z),V(xs[1],.012,z),t,fr)});xs.forEach(x=>{rzTube(r,c,V(x,y-.01,zs[0]),V(x,y-.01,zs[1]),t,fr);rzTube(r,c,V(x,.012,zs[0]),V(x,.012,zs[1]),t,fr)})}
function rzMono(r,c){const L=c.L||1.8,v=c.v||'blanc',hx=(RZC.bm.vs[v]||RZC.bm.vs.blanc)[0],m=rzMat('mono'+v,()=>{const q=rzP(hx,v==='noir'?.45:.82,0);const tk=v==='beton'?'concrete':v==='chene'?'wood':null;if(tk){const t=PC[tk]||(PC[tk]=PRE[tk]());q.albedoTexture=TT(t[0],1.2,1.2);q.albedoColor=new BABYLON.Color3(1,1,1);if(v==='chene')q.albedoColor=col('#f4e2c8')}return q});
  const top=Box({width:L,height:.08,depth:.5},'rzb');top.parent=r;top.position.y=.4;top.material=m;top.metadata={chair:c,role:'p'};
  [-1,1].forEach(s=>{const k=Box({width:.08,height:.36,depth:.5},'rzb');k.parent=r;k.position.set(s*(L/2-.04),.18,0);k.material=m;k.metadata={chair:c,role:'s'}});
  if(v==='blanc'||v==='beton'){const k=Box({width:L-.16,height:.3,depth:.06},'rzb');k.parent=r;k.position.set(0,.2,0);k.material=m;k.metadata={chair:c,role:'s'}}}
function rzPlinth(r,c){const ph=c.ph||1,w=.5,pm=rzMat('plw',()=>rzP('#efeeeb',.85,0));const b=Box({width:w,height:ph-.02,depth:w},'rzb');b.parent=r;b.position.y=.02+(ph-.02)/2;b.material=pm;b.metadata={chair:c};
  const sg=Box({width:w-.03,height:.02,depth:w-.03},'rzb');sg.parent=r;sg.position.y=.01;sg.material=rzMat('gap',()=>rzP('#2a2a2c',.8,0));sg.metadata={chair:c};
  const v=c.v||'torsade',add=(m,mat)=>{m.parent=r;m.material=mat;m.metadata={chair:c};return m};
  if(v==='torsade'){const k=add(BABYLON.MeshBuilder.CreateTorusKnot('rzs',{radius:.11,tube:.032,radialSegments:180,tubularSegments:24,p:2,q:3},scene),rzMat('inox',()=>rzP('#d7dade',.1,1)));k.scaling.set(1,1.5,1);k.position.y=ph+.2;k.rotation.x=.3}
  else if(v==='sphere'){const s=add(BABYLON.MeshBuilder.CreateSphere('rzs',{diameter:.3,segments:48},scene),rzMat('bronze',()=>rzP('#b07d3e',.22,1)));s.position.y=ph+.15;const t=add(BABYLON.MeshBuilder.CreateTorus('rzs',{diameter:.36,thickness:.018,tessellation:64},scene),rzMat('bronze',()=>rzP('#b07d3e',.22,1)));t.position.y=ph+.15;t.rotation.set(.9,0,.4)}
  else if(v==='vase'){const pr=[[0,0],[.07,0],[.09,.03],[.13,.12],[.14,.2],[.11,.3],[.06,.36],[.05,.42],[.07,.46],[.065,.47]].map(p=>V(p[0],p[1],0));const s=add(BABYLON.MeshBuilder.CreateLathe('rzs',{shape:pr,tessellation:64,closed:false,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene),rzMat('cer',()=>{const q=rzP('#f1efe9',.18,0);q.clearCoat.isEnabled=true;q.clearCoat.intensity=.6;return q}));s.position.y=ph}
  else if(v==='galets'){const st=rzMat('stone',()=>{const q=rzP('#9a958d',.7,0);const t=PC.concrete||(PC.concrete=PRE.concrete());q.albedoTexture=TT(t[0]);q.albedoColor=col('#a8a29a');return q});let y=ph;[[.3,.11],[.24,.1],[.19,.09],[.14,.08],[.1,.07]].forEach(([d,hh],i)=>{const s=add(BABYLON.MeshBuilder.CreateSphere('rzs',{diameter:1,segments:24},scene),st);s.scaling.set(d,hh,d*.85);s.rotation.y=i*.7;s.position.set((i%2?.012:-.01),y+hh/2-.005,0);y+=hh-.012})}
  else{/* envol : fuseau de bronze élancé */const pr=[[0,0],[.05,0],[.05,.04],[.018,.06],[.012,.12],[.03,.3],[.045,.55],[.04,.75],[.022,.9],[0,.98]].map(p=>V(p[0],p[1],0));const s=add(BABYLON.MeshBuilder.CreateLathe('rzs',{shape:pr,tessellation:64},scene),rzMat('bronze',()=>rzP('#b07d3e',.22,1)));s.position.y=ph;s.rotation.z=.08}}
function rzLeafTex(kind){return rzMat('leaf'+kind,()=>{const N=128,c=cnv(N,N),x=c.getContext('2d');x.clearRect(0,0,N,N);const g=x.createLinearGradient(0,0,0,N);
    if(kind==='olivier'){g.addColorStop(0,'#9fae86');g.addColorStop(1,'#5d6d4b')}else{g.addColorStop(0,'#4f8a3f');g.addColorStop(1,'#2d5326')}x.fillStyle=g;x.beginPath();x.ellipse(N/2,N/2,kind==='olivier'?N*.13:N*.3,N*.48,0,0,7);x.fill();x.strokeStyle='rgba(230,235,210,.35)';x.lineWidth=1.2;x.beginPath();x.moveTo(N/2,4);x.lineTo(N/2,N-4);x.stroke();
    const t=new BABYLON.Texture(c.toDataURL(),scene);t.hasAlpha=true;const m=new BABYLON.PBRMaterial('leaf',scene);m.albedoTexture=t;m.useAlphaFromAlbedoTexture=true;m.transparencyMode=BABYLON.PBRMaterial.PBRMATERIAL_ALPHATEST;m.alphaCutOff=.4;m.backFaceCulling=false;m.twoSidedLighting=true;m.roughness=.6;m.metallic=0;m.environmentIntensity=.6;
    m.subSurface.isTranslucencyEnabled=true;m.subSurface.translucencyIntensity=.4;return m})}
function rzTree(r,c){const R=rzRand(c.seed||(c.seed=(Math.random()*1e9)|0)),kind=c.v||'olivier',pot=rzMat('pot',()=>{const q=rzP('#9d9a94',.85,0);const t=PC.concrete||(PC.concrete=PRE.concrete());q.albedoTexture=TT(t[0],.5,.5);q.albedoColor=col('#b4b0a9');return q});
  const p=BABYLON.MeshBuilder.CreateCylinder('rzb',{diameterTop:.62,diameterBottom:.48,height:.62,tessellation:48},scene);p.parent=r;p.position.y=.31;p.material=pot;p.metadata={chair:c};
  const so=BABYLON.MeshBuilder.CreateCylinder('rzb',{diameter:.56,height:.01,tessellation:40},scene);so.parent=r;so.position.y=.58;so.material=matTerreau();so.metadata={chair:c};
  const bark=rzMat('bark',()=>{const q=rzP('#8a8174',.9,0);const B=rzN(256,4,3,1,14);q.albedoTexture=TT(gry(256,B,120,210),1,2);q.albedoColor=col('#b3a998');q.bumpTexture=TT(nrm(gry(256,B,0,255),2),1,2);return q});
  const ends=[];const branch=(a,dir,len,rad,dep)=>{const pts=[a];let p0=a.clone(),d=dir.clone();const n=8;for(let i=1;i<=n;i++){d=d.add(V((R()-.5)*.35,(R()-.25)*.1,(R()-.5)*.35)).normalize();p0=p0.add(d.scale(len/n));pts.push(p0.clone())}
    const t=BABYLON.MeshBuilder.CreateTube('rzb',{path:pts,radiusFunction:(i)=>rad*(1-.55*i/n),tessellation:10,cap:BABYLON.Mesh.CAP_END},scene);t.parent=r;t.material=bark;t.metadata={chair:c};
    if(dep<2){const k=2+((R()*2)|0);for(let j=0;j<k;j++)branch(pts[Math.round(n*(.5+R()*.45))],d.add(V((R()-.5)*1.6,.5+R()*.4,(R()-.5)*1.6)).normalize(),len*.62,rad*.5,dep+1)}else ends.push(p0)};
  if(kind==='olivier'){branch(V(0,.55,0),V(.15,1,.05).normalize(),.95,.055,0);branch(V(.03,.55,.02),V(-.3,1,-.1).normalize(),.85,.045,0)}else branch(V(0,.55,0),V(0,1,0),1.2,.035,0);
  const leaf=BABYLON.MeshBuilder.CreatePlane('rzl',{width:kind==='olivier'?.035:.09,height:kind==='olivier'?.085:.12},scene);leaf.parent=r;leaf.material=rzLeafTex(kind);leaf.metadata={chair:c};
  const M=[],q=new BABYLON.Quaternion(),cnt=kind==='olivier'?260:180;ends.forEach(e=>{const cr=kind==='olivier'?.32:.38;for(let k=0;k<cnt;k++){const u=R(),th=R()*6.283,ph=Math.acos(2*R()-1),rr=cr*Math.cbrt(u),p=e.add(V(rr*Math.sin(ph)*Math.cos(th),rr*Math.cos(ph)*.7,rr*Math.sin(ph)*Math.sin(th)));
    BABYLON.Quaternion.FromEulerAnglesToRef(R()*6.3,R()*6.3,R()*6.3,q);const s=.75+R()*.5;const mt=BABYLON.Matrix.Compose(V(s,s,s),q,p);M.push(...mt.m)}});
  leaf.thinInstanceSetBuffer('matrix',new Float32Array(M),16)}
function rzPosts(r,c){const L=c.L||1.6,fr=rzFrame(c.f||'laiton'),rope=rzMat('rope'+(c.v||'rouge'),()=>{const q=rzP((RZC.po.vs[c.v||'rouge']||RZC.po.vs.rouge)[0],.75,0);q.sheen.isEnabled=true;q.sheen.intensity=.6;q.sheen.color=new BABYLON.Color3(1,.85,.85);return q});
  [-L/2,L/2].forEach(x=>{const b=BABYLON.MeshBuilder.CreateCylinder('rzb',{diameterTop:.2,diameterBottom:.3,height:.04,tessellation:40},scene);b.parent=r;b.position.set(x,.02,0);b.material=fr;b.metadata={chair:c};
    const s=BABYLON.MeshBuilder.CreateCylinder('rzb',{diameter:.05,height:.92,tessellation:24},scene);s.parent=r;s.position.set(x,.5,0);s.material=fr;s.metadata={chair:c};
    const t=BABYLON.MeshBuilder.CreateSphere('rzb',{diameter:.075,segments:20},scene);t.parent=r;t.position.set(x,.97,0);t.material=fr;t.metadata={chair:c}});
  const pts=[];for(let i=0;i<=24;i++){const u=i/24,x=-L/2+.03+(L-.06)*u;pts.push(V(x,.9-Math.sin(Math.PI*u)*.2,0))}const tb=BABYLON.MeshBuilder.CreateTube('rzb',{path:pts,radius:.018,tessellation:12},scene);tb.parent=r;tb.material=rope;tb.metadata={chair:c}}
function rzDesk(r,c){const L=c.L||2.2,v=c.v||'blanc',bd=rzMat('desk'+v,()=>rzP(v==='noir'?'#1f1f21':'#efeeeb',v==='noir'?.4:.75,0)),tp=rzMat('dtop'+v,()=>{if(v==='noir')return rzP('#c9a45c',.3,1);const q=rzP('#ffffff',.45,0);const t=PC.wood||(PC.wood=PRE.wood());q.albedoTexture=TT(t[0],2,.3);q.albedoColor=col('#fff4e6');return q});
  const b=Box({width:L,height:1.02,depth:.7},'rzb');b.parent=r;b.position.y=.06+.51;b.material=bd;b.metadata={chair:c};
  const pl=Box({width:L-.1,height:.06,depth:.6},'rzb');pl.parent=r;pl.position.y=.03;pl.material=rzMat('gap',()=>rzP('#2a2a2c',.8,0));pl.metadata={chair:c};
  const t=Box({width:L+.04,height:.04,depth:.76},'rzb');t.parent=r;t.position.y=1.1;t.material=tp;t.metadata={chair:c};
  const led=Box({width:L-.12,height:.006,depth:.01},'rzb');led.parent=r;led.position.set(0,.058,-.3);led.material=rzMat('ledw',()=>{const m=new BABYLON.StandardMaterial('l',scene);m.disableLighting=true;m.emissiveColor=new BABYLON.Color3(1,.86,.65);return m});
  const sc=Box({width:.5,height:.32,depth:.02},'rzb');sc.parent=r;sc.position.set(L*.18,1.3,.12);sc.rotation.x=.18;sc.material=rzMat('scr',()=>rzP('#0d0e10',.25,.4));sc.metadata={chair:c}}
/* vitrine : construite dans formes-importees.js (vtConstruire), qui sait y poser une forme importée */
RZK={bn:rzBench,bm:rzMono,pl:rzPlinth,tr:rzTree,po:rzPosts,dk:rzDesk};
/* centre de la salle, face au plus long mur ; place libre autour de (x, z) */
function rzCenter(){const {x0,x1,z0,z1}=bboxOf(SALLE.geo.pts);let cx=(x0+x1)/2,cz=(z0+z1)/2;const e=SALLE.geo.E.reduce((a,b)=>b.len>=a.len?b:a);return {cx,cz,ry:Math.atan2(-e.n[0],-e.n[1]),e}}
function rzFree(x,z,r){try{if(!inRoom(x,z))return false}catch(e){signale('place libre',e)}return !EXPO.meubles.some(c=>Math.hypot(c.x-x,c.z-z)<r)&&!EXPO.tableaux.some(k=>{try{const p=pos(k.wall,k.a,0);return k.wall>=0&&Math.hypot(p[0]-x,p[2]-z)<r*.8}catch(_){return false}})}
/* Réglages du meuble sélectionné : champs communs, puis ceux de chaque type (RZF.push(c => …)) */
const RZF=[];
function rzSel(){RZF.forEach(f=>{try{f(CHOIX.meuble)}catch(e){signale('réglages du meuble',e)}})}

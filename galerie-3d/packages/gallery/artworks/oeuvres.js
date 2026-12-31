/* Œuvres */
let works=[]; /* aucun tableau au départ */

let mode='visit',sel=null,drag=null,dragC=null,moved=0,pend=null;
/* Plinthes : indépendantes des murs (gris #d2d2d2 par défaut) ; sinon couleur / texture choisies (la texture est teintée par la couleur, motif de 1 m) */
const PIM={};
/* Hauteur des plinthes réglable : S.pbh en mètres, de 0 (sans plinthe) à 30 cm (10 cm par défaut, valeur d'origine) */
function SKH(){const v=S.pbh==null||S.pbh===''?NaN:+S.pbh;return v>=0&&v<=.3?v:.1}
function applyPlinth(){const p=S.pb,m=skirt;if(m.emissiveTexture){m.emissiveTexture.dispose();m.emissiveTexture=null}
  if(!p){m.emissiveColor=BABYLON.Color3.FromHexString('#d2d2d2');return}
  let src=null;
  if(p.img){const im=PIM[p.img]||(PIM[p.img]=(()=>{const i=new Image;i.onload=()=>applyPlinth();i.src=p.img;return i})());if(im.naturalWidth){src=cnv(256,256);src.getContext('2d').drawImage(im,0,0,256,256)}}
  else if(p.t&&p.t!=='none'&&PRE[p.t]){const q=PC[p.t]||(PC[p.t]=PRE[p.t]());if(q[0])src=cp(q[0])}
  if(src){const x=src.getContext('2d');x.globalCompositeOperation='multiply';x.fillStyle=p.c||'#ffffff';x.fillRect(0,0,src.width,src.height);m.emissiveColor=BABYLON.Color3.Black();m.emissiveTexture=TT(src)}
  else m.emissiveColor=BABYLON.Color3.FromHexString(p.c||'#d2d2d2')}
function rich(t){return esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}
function updTitle(){titre();etapes('titre')}
function titre(){const t=$('ttl'),nom=document.documentElement.lang==='en'&&S.titleEn||S.title;t.innerHTML='<b>'+esc(nom||'Sans titre')+'</b><span>'+esc([S.artist,S.year].filter(Boolean).join(' · '))+'</span>';document.title=nom||'Galerie 3D'}
const TX={},mkTex=u=>{const t=new BABYLON.Texture(u,scene,false,true,BABYLON.Texture.TRILINEAR_SAMPLINGMODE);t.anisotropicFilteringLevel=16;return t};
function side(k,aw,ah,t,name){const c=k.cont,n=c.length,pos=[],idx=[],nm=[];
  c.forEach(([x,y])=>pos.push(x*aw,y*ah,0,x*aw,y*ah,-t));
  for(let i=0;i<n;i++){const a=i*2,b=((i+1)%n)*2;idx.push(a,a+1,b,b,a+1,b+1)}
  const m=new BABYLON.Mesh(name,scene),vd=new BABYLON.VertexData();BABYLON.VertexData.ComputeNormals(pos,idx,nm);vd.positions=pos;vd.indices=idx;vd.normals=nm;vd.applyToMesh(m);return m}

/* murs que la lumière d'un tableau atteint (tableau en a sur le mur i, portée de chaque côté) : le sien, les pans voisins d'un mur courbe, et tout mur dans le même
   plan, même au-delà d'une ouverture. Un pan oublié restait sombre à côté de son voisin éclairé, avec une limite nette */
function mursEclaires(i,a,portee){const e=GE.E[i],J=new Set([i]);suiteMur(i).forEach(p=>{if(Math.abs(p.o-a)<GE.E[p.j].len/2+portee)J.add(p.j)});
  GE.E.forEach((f,j)=>{if(memeLigne(e,f)&&Math.abs(surMur(e,f.m[0],f.m[1])-a)<f.len/2+portee)J.add(j)});return [...J]}
function buildWorks(){accrocher();etapes('oeuvres')}
function accrocher(){tenirPiles();if(S.ordAuto!==false)autoOrder();
  [...nodes,...lights,...gens].forEach(n=>{if(n.getChildMeshes)n.getChildMeshes().forEach(m=>{if(m.material&&!m.material.metadata)m.material.dispose()});n.dispose()});nodes=[];lights=[];gens=[];
  /* R1 : une vidéo dont l'œuvre n'est plus accrochée (supprimée, décrochée, autre exposition) est libérée, ce qui la met en pause. try : VT n'existe pas encore au premier appel */
  try{libererVideos();Object.keys(VT).forEach(id=>{if(!works.some(k=>k.id===id&&k.video&&k.vsrc&&k.wall>=0)){try{VT[id].dispose()}catch(e){signale('vidéo',e)}delete VT[id];delete VTS[id]}})}catch(e){if(!(e instanceof ReferenceError))signale('libérer les vidéos',e)}
  /* de même, l'image d'une œuvre supprimée est libérée (une œuvre seulement décrochée garde la sienne) */
  Object.keys(TX).forEach(id=>{if(!works.some(k=>k.id===id)){TX[id].dispose();delete TX[id]}});
  works.forEach((k,i)=>{if(k.wall<0)return;
    const [px,py,pz]=pos(k.wall,k.a,k.y),n=nO(k.wall);
    const aw=k.w/100,ah=k.h/100,f=k.f/100,m=k.m/100,d=(k.t||((k.f>0||k.m>0)?2.5:2))/100;
    const root=k._r=new BABYLON.TransformNode('w'+i,scene);place(k);
    const sh=!!k.cont,tk=(k.t||1.5)/100,rd=sh&&k.cont.every(p=>Math.hypot(p[0],p[1])>.44),fr=rd?BABYLON.MeshBuilder.CreateCylinder('f'+i,{diameter:1,height:1,tessellation:72},scene):sh?side(k,aw,ah,tk,'f'+i):Box({width:aw+2*(m+f),height:ah+2*(m+f),depth:d},'f'+i);fr.parent=root;if(rd){fr.rotation.x=Math.PI/2;fr.scaling.set(aw,tk,ah);fr.position.z=-tk/2}else if(!sh)fr.position.z=-d/2;
    fr.material=pbr(k.fc||S.fc,.45,.2);if(rd){const st=(TX[k.id]||(TX[k.id]=mkTex(k.img))).clone();st.uScale=3;st.vScale=.03;st.vOffset=.5;fr.onDisposeObservable.add(()=>st.dispose());fr.material.albedoTexture=st;fr.material.albedoColor=new BABYLON.Color3(1,1,1)}if(sh){fr.material.backFaceCulling=false;fr.material.twoSidedLighting=true}
    if(mode==='edit'){fr.material.alpha=.6;fr.material.transparencyMode=BABYLON.PBRMaterial.PBRMATERIAL_ALPHABLEND}
    if(m>0&&!sh){const mt=BABYLON.MeshBuilder.CreatePlane('mt',{width:aw+2*m,height:ah+2*m},scene);mt.parent=root;mt.position.z=-d-.002;mt.material=pbr(k.mc||'#f5f0e1',.95);mt.material.zOffset=-1;mt.metadata={work:k}/* le toucher ouvre la fiche, comme l'image et le cadre */;mt.isPickable=!k.np||mode==='edit'}
    const cv=BABYLON.MeshBuilder.CreatePlane('c'+i,{width:aw,height:ah},scene),cm=pbr('#ffffff',.6);
    if(k.video&&k.vsrc)vidApply(cm,k);else{cm.albedoTexture=TX[k.id]||(TX[k.id]=mkTex(k.img));cm.emissiveTexture=cm.albedoTexture;cm.emissiveColor=new BABYLON.Color3(.3,.3,.3)}cv.parent=root;cv.position.z=-(sh?tk:d)-.004;
    if(sh){cm.albedoTexture.hasAlpha=true;cm.useAlphaFromAlbedoTexture=true;cm.transparencyMode=BABYLON.PBRMaterial.PBRMATERIAL_ALPHATEST;cm.alphaCutOff=.5}cm.zOffset=-3;cv.material=cm;if(mode==='edit'&&!sh){cm.alpha=.6;cm.transparencyMode=BABYLON.PBRMaterial.PBRMATERIAL_ALPHABLEND}
    cv.metadata=fr.metadata={work:k};nodes.push(root);
    if(k.sc&&k.sc!==1)root.scaling.setAll(k.sc);
    if(k.tr>0){const al=1-k.tr/100;[fr.material,cm].forEach(q=>{q.alpha=al;q.transparencyMode=BABYLON.PBRMaterial.PBRMATERIAL_ALPHABLEND})}
    if(k.np&&mode!=='edit'){cv.isPickable=false;fr.isPickable=false}
    {const fw=sh?aw:aw+2*(m+f),fh=sh?ah:ah+2*(m+f),ds=BABYLON.MeshBuilder.CreatePlane('ds',{width:fw*2,height:fh*2},scene);ds.parent=root;ds.position.set(.02,-.04,.006);ds.isPickable=false;ds.material=pdSh;pastilleSon(k,root,fw,fh)}
    if(k.id===sel){fr.renderOutline=true;fr.outlineColor=new BABYLON.Color3(.16,.24,.61);fr.outlineWidth=.02}
    {const d0=Math.max(.6,Math.min(1.5,h-.1-py)),lat=Math.max(.35,(sh?aw:aw+2*(m+f))/2+.25),dv=[n[1],-n[0]],
        /* jusqu'où va, de côté, la lumière d'un projecteur (cône de 57°, penché vers le tableau) */loin=d0*1.42,portee=loin*Math.tan(Math.min(1.2,Math.atan(lat/loin)+.5))-lat,
        pans=mursEclaires(k.wall%GE.E.length,k.a,portee).flatMap(j=>WALLP[j]||[WALLM[j]]);
      [-1,1].forEach((sg2,j)=>{const lp=V(px+n[0]*d0+dv[0]*sg2*lat,py+d0,pz+n[1]*d0+dv[1]*sg2*lat),sp=new BABYLON.SpotLight('s'+i+'_'+j,lp,V(px,py,pz).subtract(lp).normalize(),1,3,scene);
        sp.intensity=2.2;sp.range=8;sp.diffuse=new BABYLON.Color3(1,.98,.95);sp.includedOnlyMeshes=[cv,fr,...pans];lights.push(sp);sp._wi=i;sp._wp=V(px,py,pz);
        if(i<3&&j===0){const sg=new BABYLON.ShadowGenerator(1024,sp);sg.useContactHardeningShadow=true;sg.contactHardeningLightSizeUVRatio=.1;sg.bias=.0004;sg.normalBias=.01;sg.setDarkness(.6);sg.filteringQuality=BABYLON.ShadowGenerator.QUALITY_HIGH;sg.addShadowCaster(fr);gens.push(sg)}})}
  });buildCrosses();buildWallLabels();buildGuides();buildSelGuides();buildStartMarker();sunList();fillCat();updNav();LKey='';updLights(1)}
buildWorks();
/* v70 : seuls les projecteurs des œuvres proches et dans le champ de vision restent allumés (moins de calcul, et plus de dépassement de la limite de lumières par mur) */
var LSt=0,LKey='';
function updLights(force){const t=performance.now();if(!force&&t-LSt<300)return;LSt=t;if(!lights.length)return;let dv='desktop';try{dv=DEV}catch(_){/* normal : DEV pas encore créé au premier appel */}
  const N=dv==='desktop'?5:3,f=cam.getDirection(V(0,0,1)),sc=new Map();
  lights.forEach(sp=>{if(sp._wi===undefined||sc.has(sp._wi))return;const d=sp._wp.subtract(cam.position),L=d.length()||1;sc.set(sp._wi,L*(BABYLON.Vector3.Dot(d.scale(1/L),f)>.2?1:3))});
  const keep=new Set([...sc.entries()].sort((a,b)=>a[1]-b[1]).slice(0,N).map(e=>e[0])),key=[...keep].sort((a,b)=>a-b).join(',');if(key===LKey)return;LKey=key;
  lights.forEach(sp=>{if(sp._wi!==undefined)sp.setEnabled(keep.has(sp._wi))})}
scene.onBeforeRenderObservable.add(()=>updLights());


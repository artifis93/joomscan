/* Chaises (modèle compas : plateaux en contreplaqué, pieds métal fuselés) */
const chW=pbr('#ffffff',.5),chM=pbr(S.chM,.35,.85);chW.backFaceCulling=false;chW.twoSidedLighting=true;
{const c=cnv(256,256),x=c.getContext('2d');x.fillStyle='#d8b48c';x.fillRect(0,0,256,256);
  for(let i=0;i<150;i++){x.strokeStyle=`rgba(${90+Math.random()*40|0},${50+Math.random()*30|0},20,${.1+Math.random()*.25})`;x.lineWidth=1+Math.random()*2;x.beginPath();
    const y=Math.random()*256;x.moveTo(0,y);x.bezierCurveTo(80,y+Math.random()*10-5,170,y+Math.random()*10-5,256,y);x.stroke()}
  chW.albedoTexture=TT(c,1,1);chW.albedoColor=col(S.chW)}
/* objets 3D construits : tableaux, projecteurs, visiteurs, cubes et leurs ombres. Ici parce qu'ils sont lus dès la première construction de la salle ;
   chaque liste est vidée et remplie seulement par la fonction qui construit ces objets (accrocher, cubes) */
const nodes=[],lights=[],gens=[],bN=[],bS=[],vider=(...L)=>{L.forEach(l=>{l.length=0})};
let WALLM=[],WALLP=[],T={rulers:0,snap:1,hide:0,lock:0};
const softCv=(w,h,ins,bl)=>{const c=cnv(w,h),x=c.getContext('2d');x.shadowColor='#000';x.shadowBlur=bl;x.shadowOffsetX=4000;x.fillStyle='#000';x.fillRect(ins-4000,ins,w-2*ins,h-2*ins);return c};
const shMat=c=>{const m=new BABYLON.StandardMaterial('sh',scene),t=new BABYLON.Texture(c.toDataURL(),scene);t.hasAlpha=true;m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;
  m.diffuseColor=BABYLON.Color3.Black();m.emissiveColor=BABYLON.Color3.Black();m.specularColor=BABYLON.Color3.Black();m.disableLighting=true;m.alpha=.6;m.backFaceCulling=false;m.zOffset=-2;return m};
const chSh2=(()=>{const m=shMat(softCv(256,256,76,44));m.zOffset=0;return m})(),pdSh=shMat(softCv(256,256,64,36));pdSh.alpha=.4;pdSh.metadata={keep:1};
const sunList=()=>{const l=sunSG.getShadowMap().renderList;l.length=0;roofN.forEach(m=>{if(m.material&&m.material._cs&&m.isEnabled())l.push(m)});/* « Réalisme renforcé » : une œuvre accrochée n'a que son ombre sur le mur (ombres.js) ; ici, elle jetait sa silhouette au sol comme si le soleil traversait le mur */const auMur=OMBRES_PRET&&rzRenforce()?new Set(EXPO.tableaux.filter(k=>k.wall>=0&&!k.cont).map(k=>k._r)):null;[...(auMur?nodes.filter(n=>!auMur.has(n)):nodes),...chN,...bN].forEach(n=>{if(n.getTotalVertices)l.push(n);n.getChildMeshes().forEach(m=>{if(m.isVisible&&m.name!=='cs'&&m.name!=='ds')l.push(m)})});ombresJour()};

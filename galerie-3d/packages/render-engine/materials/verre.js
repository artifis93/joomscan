/* ===== Verres : tous les matériaux vitrés de la galerie, au même endroit =====
   Fenêtres (voilée, claire, à miroir, éclat), vitrine du mobilier, verrières et lucarnes des toits. Les réglages de chaque verre sont ceux
   d'origine : ce fichier ne change pas l'image. Le verre du fond d'entrée (render-engine/scene/scene.js, « glass ») n'est utilisé nulle part : laissé en place. */

/* -- Fenêtres -- */
const WGMs={},winGlassMat=k=>{const q=Math.round(k*20)/20;return WGMs[q]||(WGMs[q]=(()=>{const m=new BABYLON.StandardMaterial('wgl',scene);m.diffuseColor=new BABYLON.Color3(.75,.85,.92);m.specularColor=new BABYLON.Color3(1,1,1);m.specularPower=96;m.emissiveColor=new BABYLON.Color3(.22+.78*q,.27+.72*q,.33+.66*q);m.alpha=.25+.6*q;m.backFaceCulling=false;return m})())};
/* vitre transparente (réglage « Transparence ») : presque invisible de face, elle garde un reflet de la salle (image de rzEnv), plus fort quand on la
   regarde en biais (effet de Fresnel du matériau physique, indice d'un double vitrage). k = luminosité, t = transparence, de 0 à 1 */
const WVM={},vitreClaire=(k,t)=>{const q=Math.round(k*20)/20,u=Math.round(t*20)/20,cle=q+'/'+u;return WVM[cle]||(WVM[cle]=(()=>{const m=new BABYLON.PBRMaterial('wglt',scene);
  m.albedoColor=new BABYLON.Color3(.02,.025,.03);m.metallic=0;m.roughness=.02;m.indexOfRefraction=1.9;m.environmentIntensity=.9;
  m.emissiveColor=new BABYLON.Color3(.22+.78*q,.27+.72*q,.33+.66*q).scale((1-u)*(1-u));m.alpha=(.25+.6*q)*(1-.93*u);m.backFaceCulling=false;return m})())};
/* vrais reflets : un miroir en direct par mur vitré, dans le plan des vitres (tableaux, meubles et sol s'y voient). Chaque miroir redessine la salle :
   trois au plus, les vitres des autres murs gardent le reflet fixe ; aucun sur téléphone ni sans les effets d'image */
const VMR=[],vitresLiberer=()=>{while(VMR.length){const m=VMR.pop();try{if(m.reflectionTexture)m.reflectionTexture.dispose();m.dispose()}catch(e){signale('libération de mémoire',e)}}},
  vitreMiroir=(k,t,point,dehors)=>{const base=vitreClaire(k,t);let oui=false;try{oui=RZ.on&&DEVQ()!=='low'}catch(_){/* normal : réglages d'image pas encore prêts au tout premier dessin */}
    if(!oui)return base;
    /* même mur, même verre : une seule image réfléchie pour toutes les vitres (elles sont dans le même plan) */const cle=[k,t,...[dehors.x,dehors.z,BABYLON.Vector3.Dot(point,dehors)].map(v=>v.toFixed(3))].join('/'),deja=VMR.find(m=>m._plan===cle);if(deja)return deja;
    if(VMR.length>=3)return base;
    try{/* pas le matériau physique ici : la transparence y effaçait aussi le reflet. L'image du miroir est mêlée à ce qu'on voit derrière : 38 % de reflet de face, 90 % en rasant.
         Plus faible, le reflet ne se voit plus devant un extérieur clair. Le voile blanc baisse avec le carré de la transparence : à 90 %, il n'en reste rien de visible */
      const q=Math.round(k*20)/20,u=Math.round(t*20)/20,voile=(.25+.6*q)*(1-u)*(1-u),face=voile+.38*(1-voile),m=new BABYLON.StandardMaterial('wglm',scene),part=DEVQ()==='high'?1:.75,taille=()=>({width:Math.max(64,Math.round(eng.getRenderWidth()*part)),height:Math.max(64,Math.round(eng.getRenderHeight()*part))}),mr=new BABYLON.MirrorTexture('wmir',taille(),scene,true);
      /* reflet net : résolution de l'écran et contours lissés (avant : moitié de la résolution, sans lissage, les pixels se voyaient). Taille donnée en
         points : une proportion est arrondie par le moteur à 256, 512, 1024… Elle suit l'écran, sauf pour un petit écart */const lisser=()=>{if(eng.webGLVersion>=2)mr.samples=4};lisser();
      const suivre=eng.onResizeObservable.add(()=>{const t=taille();if(Math.abs(t.width/mr.getSize().width-1)>.1||Math.abs(t.height/mr.getSize().height-1)>.1){mr.resize(t);/* perdu au changement de taille */lisser()}});mr.onDisposeObservable.addOnce(()=>eng.onResizeObservable.remove(suivre));
      m.disableLighting=true;m.diffuseColor=new BABYLON.Color3(0,0,0);m.emissiveColor=new BABYLON.Color3(.22+.78*q,.27+.72*q,.33+.66*q).scale(voile*(1-.38)/face);m.backFaceCulling=false;/* le moteur AJOUTE l'opacité de Fresnel (plus bas) à celle-ci : à 1, la vitre était un miroir presque opaque et on ne voyait à peu près rien dehors */m.alpha=.001;mr.level=.38/face;
      const f=new BABYLON.FresnelParameters();f.leftColor=new BABYLON.Color3(.9,.9,.9);f.rightColor=new BABYLON.Color3(face,face,face);f.power=1;f.bias=0;m.opacityFresnelParameters=f;
      mr.mirrorPlane=BABYLON.Plane.FromPositionAndNormal(point,dehors);mr.clearColor=new BABYLON.Color4(1,1,1,1);
      mr.renderListPredicate=x=>x.isEnabled()&&x.isVisible&&x.name!=='gnd'&&x.name!=='dome'&&!(x.material&&(x.material.alpha<.05||/^wgl/.test(x.material.name)))&&!/^(cs|ds|sel|gd|gl[0-9]|wpool|whalo)/.test(x.name);
      const vus=[];mr.getCustomRenderList=(_,L,n)=>{const F=scene.frustumPlanes;vus.length=0;for(let i=0;i<n;i++){const x=L[i];if(x.alwaysSelectAsActiveMesh||x.isInFrustum(F))vus.push(x)}return vus};
      m.reflectionTexture=mr;m._plan=cle;VMR.push(m);return m}catch(e){signale('reflets',e);return base}};
/* bords du verre sur une vitre claire : fin liseré clair et ombre douce le long du cadre, rien au milieu (un triangle de lumière y blanchissait la vue).
   Dessiné aux proportions du vantail (par quarts), gardé ensuite */
const ECL={},EM={},eclatVerre=(t,ratio)=>{const u=Math.round(t*20)/20,r=Math.max(.25,Math.min(6,Math.round(ratio*4)/4)),cle=u+'/'+r;if(EM[cle])return EM[cle];
  if(!ECL[r]){const W=r>=1?512:Math.round(512*r),H=r>=1?Math.round(512/r):512,c=cnv(W,H),g=c.getContext('2d'),l=Math.max(2,Math.round(Math.min(W,H)/150)),bord=Math.min(W,H)*.09;
    for(const [x0,y0,x1,y1,x,y,w,hh,a] of [[0,0,0,bord,0,0,W,bord,.3],[0,H,0,H-bord,0,H-bord,W,bord,.16],[0,0,bord,0,0,0,bord,H,.14],[W,0,W-bord,0,W-bord,0,bord,H,.14]]){const d=g.createLinearGradient(x0,y0,x1,y1);d.addColorStop(0,'rgba(25,35,38,'+a+')');d.addColorStop(1,'rgba(25,35,38,0)');g.fillStyle=d;g.fillRect(x,y,w,hh)}
    g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=l;g.strokeRect(l/2,l/2,W-l,H-l);
    const x=new BABYLON.Texture(c.toDataURL(),scene);x.hasAlpha=true;x.wrapU=x.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;ECL[r]=x}
  const m=new BABYLON.StandardMaterial('wgle',scene);m.disableLighting=true;m.diffuseColor=new BABYLON.Color3(0,0,0);m.emissiveTexture=ECL[r];m.opacityTexture=ECL[r];m.alpha=.3+.7*u;m.disableDepthWrite=true;return EM[cle]=m};

/* -- Vitrine du mobilier -- */
const verreVitrine=()=>{const q=rzP('#d8ecf2',.02,0);q.alpha=.17;q.transparencyMode=2;q.environmentIntensity=1.2;q.backFaceCulling=false;q.useAlphaFresnel=true;return q};

/* -- Toits : la lumière du jour ajoutée ensuite par « frost » (gallery/ceilings/toit.js) -- */
function verreVerriere(){const g=new BABYLON.StandardMaterial('roofg',scene);g.diffuseColor=new BABYLON.Color3(.8,.9,1);g.specularColor=new BABYLON.Color3(1,1,1);g.alpha=.16;g.backFaceCulling=false;g.emissiveColor=new BABYLON.Color3(.7,.75,.8);return g}
function verreLucarne(){const gm=new BABYLON.StandardMaterial('rrg',scene);gm.diffuseColor=new BABYLON.Color3(.85,.93,1);gm.specularColor=new BABYLON.Color3(1,1,1);gm.alpha=.5;gm.backFaceCulling=false;gm.emissiveColor=new BABYLON.Color3(.8,.86,.95);return gm}
function verrePanneau(){const mG=new BABYLON.StandardMaterial('rpg',scene);mG.diffuseColor=new BABYLON.Color3(.85,.93,1);mG.specularColor=new BABYLON.Color3(1,1,1);mG.alpha=.22;mG.backFaceCulling=false;mG.emissiveColor=new BABYLON.Color3(.72,.78,.84);return mG}
function verreDepoli(givrer){const m=givrer(new BABYLON.StandardMaterial('rsk',scene));/* réglé après le givrage, qui écrit les mêmes champs */m.emissiveColor=new BABYLON.Color3(.3,.32,.35);m.backFaceCulling=false;return m}

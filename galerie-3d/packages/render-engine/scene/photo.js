/* ===== v143 : rendu photoréaliste — matières haute définition, reflets du sol, occlusion ambiante, gorges lumineuses, ambiances ===== */
/* -- 1. Matières procédurales haute définition (sol et murs) -- */
const RZ={on:true,refl:null,mir:null,ao:null,probe:null};
function rzRand(seed){let s=seed>>>0||1;return ()=>(s=(s*1664525+1013904223)>>>0)/4294967296}
function rzN(S,oct,base,ax,ay){return fbm(S,oct,base,ax,ay)}
const rzClamp=v=>v<0?0:v>255?255:v;
Object.assign(PRE,{
 /* béton ciré poli : nuages de teinte, traces de lissage, pores et microfissures */
 polished:()=>{const S=1024,A=rzN(S,6,2),B=rzN(S,5,6),T=rzN(S,3,3,1,8),R=rzRand(7),c=toC(S,i=>{const v=196+(A[i]-.5)*58+(B[i]-.5)*16+(T[i]-.5)*8;return [rzClamp(v),rzClamp(v+.5),rzClamp(v+2)]}),x=c.getContext('2d');
   for(let k=0;k<5200;k++){const px=R()*S,py=R()*S,r=.4+R()*1.3;x.fillStyle=`rgba(90,90,92,${.08+R()*.14})`;x.beginPath();x.arc(px,py,r,0,7);x.fill()}
   x.lineCap='round';for(let k=0;k<26;k++){let px=R()*S,py=R()*S,a=R()*7;x.strokeStyle=`rgba(90,90,92,${.05+R()*.08})`;x.lineWidth=.6+R()*.6;x.beginPath();x.moveTo(px,py);for(let s=0;s<40+R()*90;s++){a+=(R()-.5)*.7;px+=Math.cos(a)*3;py+=Math.sin(a)*3;x.lineTo(px,py)}x.stroke()}
   for(let k=0;k<70;k++){const px=R()*S,py=R()*S,rr=60+R()*160,a0=R()*7;x.strokeStyle=`rgba(255,255,255,${.025+R()*.03})`;x.lineWidth=8+R()*18;x.beginPath();x.arc(px,py,rr,a0,a0+.6+R()*.9);x.stroke()}
   return [c,gry(S,B,90,170)]},
 /* terrazzo : liant clair et éclats de marbre */
 terrazzo:()=>{const S=1024,A=rzN(S,4,4),R=rzRand(11),c=toC(S,i=>{const v=232+(A[i]-.5)*10;return [v,v-2,v-6]}),x=c.getContext('2d'),h=cnv(S,S),hx=h.getContext('2d');hx.fillStyle='#808080';hx.fillRect(0,0,S,S);
   const pal=[[70,70,72],[40,40,42],[150,150,148],[200,196,188],[176,160,140],[120,108,98],[245,243,238],[188,120,96]],wt=[2,1,4,5,3,1,6,1],tot=wt.reduce((a,b)=>a+b);
   for(let k=0;k<5200;k++){let q=R()*tot,j=0;while(q>wt[j]){q-=wt[j];j++}const p=pal[j],sz=1.2+Math.pow(R(),2.6)*11,px=R()*S,py=R()*S,nv=5+((R()*4)|0),a0=R()*7,f=.9+R()*.2;
     const pts=[...Array(nv).keys()].map(t=>{const a=a0+t/nv*6.283,rr=sz*(.55+R()*.6);return [Math.cos(a)*rr,Math.sin(a)*rr]});
     [-S,0,S].forEach(ox=>[-S,0,S].forEach(oy=>{if(px+ox<-20||px+ox>S+20||py+oy<-20||py+oy>S+20)return;[[x,`rgb(${p[0]*f|0},${p[1]*f|0},${p[2]*f|0})`],[hx,'#9a9a9a']].forEach(([g,cl])=>{g.fillStyle=cl;g.beginPath();pts.forEach((q,t)=>g[t?'lineTo':'moveTo'](px+ox+q[0],py+oy+q[1]));g.closePath();g.fill()})}))}
   return [c,h]},
 /* parquet point de Hongrie en chêne */
 chevron:()=>{const S=1024,CW=128,TB=64,G=rzN(512,4,2,20,1),N=rzN(512,3,5),R=rzRand(5),tn=[...Array(256).keys()].map(()=>[.82+R()*.3,R()*512|0,R()*512|0]);
   const at=i=>{const x=i%S,y=(i/S)|0,col=(x/CW)|0,xl=x%CW,s=col%2?1:-1,vp=((y+s*xl)%S+S)%S,bi=(vp/TB)|0,vl=vp%TB,id=(col*16+bi)%256,t=tn[id],u=((xl*1.414+t[1])|0)%512,v=((vl*2+t[2])|0)%512,seam=xl<1.2||xl>CW-1.2||vl<1.2;return {t,u,v,seam}};
   return [toC(S,i=>{const q=at(i);if(q.seam)return [58,40,26];const g=G[q.v*512+q.u],n=N[q.v*512+q.u],f=q.t[0]*(.8+.36*g+.1*n);return [rzClamp(200*f),rzClamp(164*f),rzClamp(124*f)]}),
           toC(S,i=>{const q=at(i);const v=q.seam?10:120+G[q.v*512+q.u]*100;return [v,v,v]})]},
 /* grand carrelage grès cérame gris 60 × 60 */
 tiles:()=>{const S=1024,A=rzN(S,5,6),B=rzN(S,4,40),R=rzRand(3),tt=[...Array(4).keys()].map(()=>(R()-.5)*14);
   return [toC(S,i=>{const x=i%S,y=(i/S)|0,j=(x%512)<2.5||(y%512)<2.5,t=tt[((x/512)|0)+2*((y/512)|0)],v=j?120:172+t+(A[i]-.5)*20+(B[i]-.5)*10;return [v,v,v+2]}),
           toC(S,i=>{const x=i%S,y=(i/S)|0,v=((x%512)<2.5||(y%512)<2.5)?20:128+(B[i]-.5)*30;return [v,v,v]})]},
 /* marbre de Carrare poli, dalles jointives */
 marblep:()=>{const S=1024,F=rzN(S,4,2),F2=rzN(S,4,3),T=rzN(S,5,3),C=rzN(S,3,2);return [toC(S,i=>{const x=i%S,y=(i/S)|0,r1=1-Math.abs(Math.sin(6.283*(.9*x/S+1.6*y/S)+5.5*F[i])),r2=1-Math.abs(Math.sin(6.283*(2*x/S-1*y/S)+7*F2[i])),
   halo=Math.pow(r1,7)*.45+Math.pow(r2,9)*.25,core=Math.pow(r1,48)*.55+Math.pow(r2,70)*.3,v=246-(T[i]-.5)*9-(C[i]-.5)*8,j=(x%512)<1.5||(y%512)<1.5;
   if(j)return [200,198,194];const d=halo*48+core*80;return [rzClamp(v-d),rzClamp(v-d*.98),rzClamp(v-d*.9-4*halo)]}),gry(S,T,118,138)]},
 /* travertin clair à bandes et alvéoles */
 travertin:()=>{const S=1024,A=rzN(S,5,2,1,6),B=rzN(S,4,8),R=rzRand(9),c=toC(S,i=>{const v=(A[i]-.5)*30+(B[i]-.5)*10;return [rzClamp(222+v),rzClamp(206+v),rzClamp(180+v)]}),x=c.getContext('2d'),h=gry(S,B,100,160),hx=h.getContext('2d');
   for(let k=0;k<900;k++){const px=R()*S,py=R()*S,w=2+R()*14,hh=1+R()*2.5;x.fillStyle=`rgba(150,128,98,${.25+R()*.35})`;x.beginPath();x.ellipse(px,py,w,hh,0,0,7);x.fill();hx.fillStyle='rgba(0,0,0,.6)';hx.beginPath();hx.ellipse(px,py,w,hh,0,0,7);hx.fill()}
   x.fillStyle='rgba(120,100,80,.5)';for(let k=0;k<2;k++)x.fillRect(0,k*512,S,1.5);x.fillRect(0,0,1.5,S);x.fillRect(512,0,1.5,S);return [c,h]},
 /* enduit à la chaux : nuances douces de taloche */
 chaux:()=>{const S=1024,A=rzN(S,6,2),B=rzN(S,5,10);return [toC(S,i=>{const v=236+(A[i]-.5)*20+(B[i]-.5)*6;return [rzClamp(v+1),rzClamp(v),rzClamp(v-4)]}),gry(S,B,60,200)]},
 /* béton banché : planches de coffrage et trous de banche */
 banche:()=>{const S=1024,A=rzN(S,5,3),B=rzN(S,5,12),W=rzN(512,3,2,16,1),R=rzRand(13),ro=[...Array(8).keys()].map(()=>(R()-.5)*14),c=toC(S,i=>{const x=i%S,y=(i/S)|0,b=(y/128)|0,v=188+(A[i]-.5)*40+(B[i]-.5)*12+ro[b]+(W[(y%512)*512+(x%512)]-.5)*10-((y%128)<2?24:0);return [rzClamp(v),rzClamp(v),rzClamp(v+2)]}),x=c.getContext('2d'),h=gry(S,B,70,190),hx=h.getContext('2d');
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){const px=256+i*512,py=192+j*512;x.fillStyle='rgba(70,70,72,.75)';x.beginPath();x.arc(px,py,9,0,7);x.fill();x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.arc(px,py,16,0,7);x.fill();hx.fillStyle='#000';hx.beginPath();hx.arc(px,py,9,0,7);hx.fill()}
   hx.fillStyle='rgba(0,0,0,.5)';for(let k=0;k<8;k++)hx.fillRect(0,k*128,S,2);return [c,h]}
});
/* dimension conseillée d'un motif (m) et brillance du sol pour chaque matière */
const RZZ={polished:5,terrazzo:1.6,chevron:1.8,tiles:1.2,marblep:2.4,travertin:2.4,chaux:3,banche:2.4,marble:2,wood:2,concrete:3},
  RZG={polished:.55,terrazzo:.45,marblep:.6,marble:.5,tiles:.4,travertin:.22,chevron:.25,wood:.22,concrete:.2,none:.12,whitewall:.1,plaster:.1,murblanc:.1,metal:.3,brick:.05,chaux:.1,banche:.12};
{const sel=$('sft');if(sel){const add=(v,t,before)=>{if([...sel.options].some(o=>o.value===v))return;const o=document.createElement('option');o.value=v;o.textContent=t;sel.insertBefore(o,before||sel.querySelector('option[value=""]'))};
  add('polished','Béton ciré poli');add('terrazzo','Terrazzo');add('marblep','Marbre poli (dalles)');add('chevron','Parquet point de Hongrie');add('tiles','Grand carrelage gris');add('travertin','Travertin');add('chaux','Enduit à la chaux');add('banche','Béton banché');
  const o0=sel.onchange;sel.onchange=e=>{o0&&o0(e);const t=e.target.value;if(RZZ[t]){ks().forEach(k=>{const q=sf(k);q.z=RZZ[t];if(['polished','terrazzo','marblep','chevron','tiles','travertin','banche','chaux'].includes(t))q.c='#ffffff';applySurf(k)});$('sfz').value=RZZ[t]}rzFloor()}}}

/* -- 2. Reflets du sol (miroir flouté selon la brillance de la matière) -- */
function rzFloorGloss(){const s=sf('f');return s.img?.15:(RZG[s.t]??.15)}
function rzFloor(){try{if(!SALLE.geo?.sol)return;const g=rzFloorGloss()*(S.rf??1)*(rzRenforce()?1.7:1),on=RZ.on&&g>.04&&DEVQ()!=='low';
  if(!on){if(RZ.mir){fm.reflectionTexture=null;RZ.mir.dispose();RZ.mir=null}fm.environmentIntensity=0;fm.roughness=.4;return}
  if(!RZ.mir){const mr=new BABYLON.MirrorTexture('rzm',{ratio:DEVQ()==='high'?.6:.4},scene,true);mr.mirrorPlane=new BABYLON.Plane(0,-1,0,0);
    mr.renderListPredicate=m=>m.isEnabled()&&m.isVisible&&m!==SALLE.geo?.sol&&m.name!=='gnd'&&m.name!=='dome'&&m.name!=='floor'&&!(m.material&&m.material.alpha<.05)&&!/^(cs|ds|sel|gd|gl[0-9])/.test(m.name);
    /* seulement ce qui est dans le champ du miroir (le reste serait dessiné hors de l'image) : à ce moment, scene.frustumPlanes est celui de la vue réfléchie */
    const vus=[];mr.getCustomRenderList=(_,L,n)=>{const F=scene.frustumPlanes;vus.length=0;for(let i=0;i<n;i++){const m=L[i];if(m.alwaysSelectAsActiveMesh||m.isInFrustum(F))vus.push(m)}return vus};
    mr.clearColor=new BABYLON.Color4(1,1,1,1);RZ.mir=mr;fm.reflectionTexture=mr}
  RZ.mir.adaptiveBlurKernel=Math.round(6+(1-Math.min(1,g))*30);RZ.mir.level=1;fm.environmentIntensity=1;fm.roughness=.18;
  const k=(.7+g*2.4)*(rzRenforce()?.7:1)/* un reflet trop clair voile les ombres du sol */;fm.reflectionColor=new BABYLON.Color3(k,k,k);fm.useRadianceOverAlpha=false}catch(e){signale('reflets',e)}}
function DEVQ(){let d='desktop';try{d=DEV}catch(_){/* normal : DEV pas encore créé au premier appel */}return S.q||MODULES.niveauAuto(d,CARTE3D)}/* économique, élevé ou ultra : render-engine/lighting/shadow-quality.ts */
const CARTE3D=(()=>{try{return String(eng.getGlInfo().renderer||'')}catch(e){signale('carte graphique',e);return ''}})();

/* -- 3. Chaîne d'images « photo » : occlusion ambiante, tonalité filmique, halo des sources, grain et vignettage d'objectif -- */
/* « Réalisme renforcé » (S.rr, coché dans une exposition neuve ; un projet qui ne le précise pas reste sans) : lumière plus dirigée, ombres de contact, contraste et reflets du sol plus marqués.
   Sans effet si « Rendu photo » est décoché. Occlusion : selon la qualité, voir render-engine/lighting/shadow-config.ts */
const rzRenforce=()=>!!(RZ.on&&S.rr);
/* Profils de matières, avec « Réalisme renforcé » seulement : métaux et surfaces lisses renvoient davantage la salle. Bois, textiles, murs et
   verres ne changent pas. Les valeurs d'origine sont gardées sur la matière et rendues quand la case est décochée. */
function rzProfils(){const on=rzRenforce();for(const m of scene.materials){try{
  if(!(m instanceof BABYLON.PBRMaterial)||m===fm||m.alpha<1||/^wgl/.test(m.name))continue;
  const o=m._profil;
  if(o&&!on){if(m.roughness===o.r1)m.roughness=o.r0;if(m.environmentIntensity===o.e1)m.environmentIntensity=o.e0;delete m._profil}
  else if(!o&&on&&typeof m.roughness==='number'){const metal=(m.metallic||0)>=.5;if(!metal&&m.roughness>.4)continue;
    const r0=m.roughness,e0=m.environmentIntensity,r1=r0*(metal?.85:.9),e1=e0*(metal?1.35:1.2);m.roughness=r1;m.environmentIntensity=e1;m._profil={r0,r1,e0,e1}}
 }catch(e){signale('matières',e)}}}
/* une matière créée après coup (meuble ajouté, toit changé) reçoit son profil à l'image suivante, une fois ses réglages écrits */
/* var et function : la salle est construite une première fois avant la lecture de cette ligne */
var PROFILS_VU=0;function revoirProfils(){PROFILS_VU=0}scene.onBeforeRenderObservable.add(()=>{if(!rzRenforce())return;const M=scene.materials,d=M.length?M[M.length-1].uniqueId:0;if(d!==PROFILS_VU){PROFILS_VU=d;rzProfils()}});
function rzPipe(){try{const q=DEVQ(),cams=scene.cameras.filter(c=>c===cam||c.name==='pxpvCam');/* aussi la caméra de l'aperçu 3D du plan : sans ces effets, elle n'affichait rien en qualité haute */
  try{if(window._PP){window._PP.dispose();window._PP=null}}catch(e){signale('effets d’image',e)}try{if(RZ.ao){RZ.ao.dispose();RZ.ao=null}}catch(e){signale('effets d’image',e)}
  const oc=RZ.on&&MODULES.occlusion(q,rzRenforce(),DEV);if(oc){try{const ao=new BABYLON.SSAO2RenderingPipeline('rzao',scene,{ssaoRatio:.5,blurRatio:.5},cams);ao.radius=oc.rayon;ao.totalStrength=oc.force;ao.base=oc.base;ao.samples=oc.echantillons;ao.maxZ=60;ao.minZAspect=.4;ao.expensiveBlur=oc.flouFin;RZ.ao=ao}catch(e){signale('occlusion',e)}}
  const p=new BABYLON.DefaultRenderingPipeline('p',true,scene,cams);window._PP=p;/* lignes fines nettes : MSAA ×4 (WebGL 2) + FXAA ; pas de filtre de netteté, il accentuait les marches d'escalier */p.samples=eng.webGLVersion>=2?4:1;p.fxaaEnabled=true;p.sharpenEnabled=false;
  const ip=p.imageProcessing;
  if(RZ.on){ip.toneMappingEnabled=true;ip.toneMappingType=BABYLON.ImageProcessingConfiguration.TONEMAPPING_ACES;ip.exposure=S.ex??1.35;ip.contrast=1.18;
    p.bloomEnabled=q!=='low';p.bloomThreshold=1.6;p.bloomWeight=.35;p.bloomKernel=72;p.bloomScale=.5;
    ip.vignetteEnabled=true;ip.vignetteWeight=1.6;ip.vignetteStretch=.6;ip.vignetteColor=new BABYLON.Color4(0,0,0,0);ip.vignetteBlendMode=BABYLON.ImageProcessingConfiguration.VIGNETTEMODE_MULTIPLY;
    p.grainEnabled=q!=='low';p.grain.intensity=5;p.grain.animated=true;
    if(rzRenforce()){ip.contrast=1.34;ip.vignetteWeight=2.2;/* halo réservé aux sources de lumière : plus large, il voilait de blanc les tableaux sur un mur éclairé (cadre noir devenu gris), qui semblaient flous de loin */p.bloomThreshold=2.6;p.bloomWeight=.14;p.bloomKernel=40}}
  else{ip.toneMappingEnabled=false;ip.exposure=1;ip.contrast=1.05;p.bloomEnabled=false}
 }catch(e){signale('effets',e)}}

/* -- 4. Environnement de reflets : la salle elle-même, captée une fois (chromes, verres, cuirs) -- */
function rzEnv(){try{if(scene.environmentTexture&&!RZ.probe)return;if(!RZ.probe){const pr=new BABYLON.ReflectionProbe('rzp',128,scene,true,true,true/* lumière linéaire, comme la scène : lue autrement, la salle se reflétait bien plus sombre qu'elle n'est */);pr.refreshRate=BABYLON.RenderTargetTexture.REFRESHRATE_RENDER_ONCE;pr.position=V(0,1.6,0);RZ.probe=pr;
    pr.renderList=null;pr.cubeTexture.renderListPredicate=m=>m.isEnabled()&&m.isVisible&&(room.includes(m)||m.name==='floor'||roofN.includes(m)||(m.parent&&room.includes(m.parent)));scene.environmentTexture=pr.cubeTexture;scene.environmentIntensity=.6;
    /* pendant la prise de vue, les matières lisent une image vide : une texture ne peut pas être lue et dessinée à la fois, les murs manquaient dans les reflets */
    const vide=new BABYLON.ReflectionProbe('rzv',128,scene,true,true,true).cubeTexture;vide.refreshRate=0;vide.renderList=[];let av=null;
    pr.cubeTexture.onBeforeBindObservable.add(()=>{av=scene.environmentTexture;if(av===pr.cubeTexture)scene.environmentTexture=vide});pr.cubeTexture.onAfterUnbindObservable.add(()=>{scene.environmentTexture=av})}
  const {x0,x1,z0,z1}=bboxOf(SALLE.geo.pts);RZ.probe.position.set((x0+x1)/2,Math.min(1.7,SALLE.hauteur*.55),(z0+z1)/2);RZ.probe.cubeTexture.resetRefreshCounter()}catch(e){signale('environnement',e)}}

/* -- 5. Gorges lumineuses : bandeau LED caché au plafond qui lave le haut des murs -- */
function rzCove(){(RZ.cv||[]).forEach(n=>{try{n.dispose(false,true)}catch(e){signale('libération de mémoire',e)}});const n0=room.length;rzGorge();RZ.cv=room.slice(n0)}/* libère l'ancienne gorge lumineuse avant de la refaire */
function rzGorge(){try{const C=S.cove;if(!C||!C.on||!SALLE.geo)return;const c=BABYLON.Color3.FromHexString(C.c||'#ffd6a0'),I=Math.max(.1,Math.min(1.5,C.i??.9)),dh=Math.min(1.6,SALLE.hauteur*.45);
  /* R2 : un seul matériau des gorges, réutilisé (avant : un de plus perdu à chaque reconstruction) */const mat=RZ.cvM&&scene.materials.includes(RZ.cvM)?RZ.cvM:(RZ.cvM=new BABYLON.StandardMaterial('rzcv',scene));mat.diffuseColor=mat.specularColor=BABYLON.Color3.Black();mat.emissiveColor=c;mat.disableLighting=true;mat.backFaceCulling=false;mat.zOffset=-3;mat.alphaMode=BABYLON.Engine.ALPHA_ADD;
  const led=new BABYLON.StandardMaterial('rzled',scene);led.disableLighting=true;led.emissiveColor=new BABYLON.Color3(c.r*3+1.5,c.g*3+1.5,c.b*3+1.5);
  const slot=pbr('#e9e7e3',.9);slot.environmentIntensity=0;
  SALLE.geo.E.forEach((e,i)=>{if(!e.ol||e.len<.3)return;const R=new BABYLON.TransformNode('rzc'+i,scene);R.position.set(e.m[0],0,e.m[1]);R.rotation.y=Math.atan2(-e.n[0],-e.n[1]);room.push(R);
    const L=e.len,nx=Math.max(2,Math.round(L/.5)),ny=10,P=[],Cc=[],Id=[];
    for(let j=0;j<=ny;j++){const t=j/ny,y=SALLE.hauteur-.12-dh*t,a=I*Math.pow(1-t,2.2)*(.55+.45*Math.exp(-t*7));for(let k=0;k<=nx;k++){const x=-L/2+L*k/nx,edge=Math.min(1,Math.min(x+L/2,L/2-x)/.35);P.push(x,y,-.009);Cc.push(1,1,1,a*(.35+.65*edge))}}
    for(let j=0;j<ny;j++)for(let k=0;k<nx;k++){const a=j*(nx+1)+k;Id.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
    const m=vaMesh(R,P,Cc,Id,mat);m.name='rzcove';
    /* retombée de faux plafond (caisson) et ruban LED visible en bas */
    const b=Box({width:L+.02,height:.1,depth:.22},'rzsl');b.parent=R;b.position.set(0,SALLE.hauteur-.05,-.11-.01);b.material=slot;b.isPickable=false;room.push(b);
    const l=Box({width:L,height:.012,depth:.02},'rzled');l.parent=R;l.position.set(0,SALLE.hauteur-.105,-.205);l.material=led;l.isPickable=false;room.push(l)})}catch(e){signale('gorges',e)}}

/* -- 6. Toile des tableaux : trame de lin visible de près -- */
let RZW=null;function rzWeave(){if(RZW)return RZW;const N=128,c=cnv(N,N),x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,N,N);
  for(let i=0;i<N;i+=4){for(let j=0;j<N;j+=4){const o=((i+j)/4)%2;x.fillStyle=o?'#a8a8a8':'#5c5c5c';x.fillRect(i,j,4,2);x.fillStyle=o?'#5c5c5c':'#a8a8a8';x.fillRect(i,j+2,4,2)}}
  RZW=TT(nrm(c,2.2));return RZW}
/* trame de toile sur les tableaux ; retirée sur téléphone, tablette et en qualité « low », où elle scintillait */
const rzLeger=()=>{try{return DEVQ()==='low'||DEV!=='desktop'}catch(_){return false}};
function rzCanvases(){if(rzLeger()){try{EXPO.tableaux.forEach(k=>{const r=k._r;if(r)r.getChildMeshes(true).forEach(m=>{if(/^c\d/.test(m.name)&&m.material&&m.material.bumpTexture){m.material.bumpTexture.dispose();m.material.bumpTexture=null}})})}catch(e){signale('libération de mémoire',e)}return}
 try{if(!RZ.on)return;EXPO.tableaux.forEach(k=>{const r=k._r;if(!r||k.video||k.cont)return;r.getChildMeshes(true).forEach(m=>{if(!/^c\d/.test(m.name)||!m.material||m.material.bumpTexture)return;const t=rzWeave().clone(),aw=k.w/100,ah=k.h/100;t.uScale=aw/.03;t.vScale=ah/.03;m.material.bumpTexture=t;t.level=.22;m.material.onDisposeObservable.addOnce(()=>{try{t.dispose()}catch(e){signale('libération de mémoire',e)}})})})}catch(e){signale('toile',e)}}


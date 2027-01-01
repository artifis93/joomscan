/* v99 : fenêtres paramétrables (S.win : mur, position, largeur, hauteur, allège) */
const WFMs={},winFrameMat=c=>WFMs[c]||(WFMs[c]=pbr(c,.55,.2));
/* v102 : effets de lumière du jour des fenêtres : tache lumineuse sur le sol brillant devant la fenêtre (reflet), halo sur le mur autour, vitrage lumineux */
let WFX=null;const WAM={},winFX=()=>{if(WFX)return WFX;const mk=(w,hh,draw)=>{const c=cnv(w,hh),g=c.getContext('2d');draw(g,w,hh);const t=new BABYLON.Texture(c.toDataURL(),scene);t.hasAlpha=true;t.wrapU=t.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;return t};
  const pool=mk(64,128,(g,w,hh)=>{const v=g.createLinearGradient(0,hh,0,0);v.addColorStop(0,'rgba(255,255,255,.95)');v.addColorStop(.35,'rgba(255,255,255,.42)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,w,hh);g.globalCompositeOperation='destination-in';const hz=g.createLinearGradient(0,0,w,0);hz.addColorStop(0,'rgba(0,0,0,0)');hz.addColorStop(.2,'rgba(0,0,0,1)');hz.addColorStop(.8,'rgba(0,0,0,1)');hz.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=hz;g.fillRect(0,0,w,hh)});
  const halo=mk(128,128,(g,w,hh)=>{const r=g.createRadialGradient(64,64,12,64,64,64);r.addColorStop(0,'rgba(255,255,255,.75)');r.addColorStop(.5,'rgba(255,255,255,.22)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,hh)});return WFX={pool,halo}},
  winAdd=(t,s,key)=>{const kk=key+Math.round(s*40);return WAM[kk]||(WAM[kk]=(()=>{const m=new BABYLON.StandardMaterial('wfx',scene);m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.diffuseColor=new BABYLON.Color3(0,0,0);m.emissiveColor=new BABYLON.Color3(1,.99,.96).scale(Math.round(s*40)/40);m.disableLighting=true;m.alphaMode=BABYLON.Engine.ALPHA_ADD;m.backFaceCulling=false;m.disableDepthWrite=true;return m})())};
const tenirFenetre=(w,longueur)=>Object.assign(w,MODULES.tenirFenetre(w,longueur,SALLE.hauteur)),
  /* numéro enregistré pour une fenêtre posée sur ce pan de mur ; -1 : pas de fenêtre ici */
  murDeFenetre=pan=>S.solid?-1:MODULES.murDeFenetre(SALLE.geo,pan),
  panDeFenetre=mur=>MODULES.panDeFenetre(SALLE.geo.gapI,mur),
  viseUnMur=m=>m.metadata&&m.metadata.wall!==undefined&&m.metadata.win===undefined;
/* fenêtre choisie (EDITION.fenetre) : commandes du panneau « Structure » */
const FENETRES={
  choisir(i){EDITION.changer({fenetre:i});etapes('surfaces')},
  /* la nouvelle fenêtre apparaît sur le mur que la caméra regarde, à l'endroit visé au centre de l'écran */
  ajouter(){if(!Array.isArray(S.win))S.win=[];let mur=0,a=0;try{const cv=$('c'),p=scene.pick(cv.clientWidth/2,cv.clientHeight/2,viseUnMur),E=SALLE.geo.E;let pan=-1;
      if(p.hit&&murDeFenetre(p.pickedMesh.metadata.wall)>=0){pan=p.pickedMesh.metadata.wall;const e=E[pan];a=Math.round(((p.pickedPoint.x-e.m[0])*e.d[0]+(p.pickedPoint.z-e.m[1])*e.d[1])*10)/10}
      else{const v=viewTarget().wi;pan=murDeFenetre(v)>=0?v:E.findIndex((_,j)=>murDeFenetre(j)>=0)}
      if(pan>=0){mur=murDeFenetre(pan);const lim=Math.max(0,E[pan].len/2-.7);a=Math.max(-lim,Math.min(lim,a))}}catch(e){signale('mur visé',e)}
    /* transparente au départ : à 0 %, la vitre est blanche */S.win.push({e:mur,a,w:1.2,hh:1.4,y:.9,c:'#2a2c30',f:5,li:60,tr:90});EDITION.changer({fenetre:S.win.length-1});buildRoom();
    notify('Fenêtre ajoutée sur le mur n° '+(mur+1)+' : changez « Mur n° » ou glissez-la pour la déplacer.')},
  retirer(){const i=EDITION.fenetre;if(!S.win?.[i])return;S.win.splice(i,1);EDITION.changer({fenetre:Math.max(0,i-1)});buildRoom()},
  /* sans valeur : les champs reprennent celles de la fenêtre */
  regler(valeurs){const w=S.win?.[EDITION.fenetre];if(!w||!Object.keys(valeurs).length){etapes('surfaces');return}
    const avant=w.e;Object.assign(w,valeurs);
    if(!S.solid){/* mur qui n'existe pas, ou celui de l'ouverture : la fenêtre reste où elle est */
      if(!SALLE.geo.E.some((_,i)=>murDeFenetre(i)===w.e)){notify('Pas de fenêtre possible sur le mur n° '+(w.e+1)+' : elle reste sur le mur n° '+((avant|0)+1)+'.');w.e=avant}
      const e=SALLE.geo.E[panDeFenetre(w.e|0)];if(e)tenirFenetre(w,e.len)}
    buildRoom()}};
/* v100 : déplacer une fenêtre à la souris, comme un tableau (sur son mur ou sur un autre mur) */
{let tenue=null,dernier=0;const PT=BABYLON.PointerEventTypes;
  scene.onPointerObservable.add(pi=>{
    if(pi.type===PT.POINTERDOWN&&EDITION.mode==='edit'){const p=scene.pick(scene.pointerX,scene.pointerY),md=p.hit&&p.pickedMesh.metadata;if(md&&md.win!==undefined&&S.win[md.win]){tenue={i:md.win,n:0};FENETRES.choisir(md.win);cam.detachControl($('c'))}}
    else if(pi.type===PT.POINTERMOVE&&tenue){const w=S.win[tenue.i];if(!w)return;let pan=-1,pt=null;const p=scene.pick(scene.pointerX,scene.pointerY,viseUnMur);
      if(p.hit&&murDeFenetre(p.pickedMesh.metadata.wall)>=0){pan=p.pickedMesh.metadata.wall;pt=p.pickedPoint}
      else{pan=panDeFenetre(w.e|0);const e=SALLE.geo.E[pan];if(!e)return;const r=scene.createPickingRay(scene.pointerX,scene.pointerY,BABYLON.Matrix.Identity(),cam),nn=V(e.n[0],0,e.n[1]),dn=BABYLON.Vector3.Dot(r.direction,nn);if(Math.abs(dn)<1e-4)return;const t=BABYLON.Vector3.Dot(V(e.m[0],0,e.m[1]).subtract(r.origin),nn)/dn;if(t<=0)return;pt=r.origin.add(r.direction.scale(t))}
      const e=SALLE.geo.E[pan];if(!e||murDeFenetre(pan)<0)return;const hh=+w.hh||1.4,ww=+w.w||1.2,lim=Math.max(0,e.len/2-ww/2);let a=Math.round(((pt.x-e.m[0])*e.d[0]+(pt.z-e.m[1])*e.d[1])*20)/20;if(Math.abs(a)>lim-.15)a=Math.sign(a)*lim;
      w.e=murDeFenetre(pan);w.a=Math.max(-lim,Math.min(lim,a));w.y=Math.round(Math.max(.1,Math.min(SALLE.hauteur-.05-hh,pt.y-hh/2))*20)/20;tenue.n++;const t=performance.now();if(t-dernier>140){dernier=t;buildRoom()}}
    else if(pi.type===PT.POINTERUP&&tenue){const bouge=tenue.n;tenue=null;cam.attachControl($('c'),true);if(bouge)buildRoom()}})}
/* v100 : un tableau qui chevauche une fenêtre ou un autre tableau est déplacé automatiquement vers la place libre la plus proche */
function winRelocate(){if(!SALLE.geo||!SALLE.geo.E)return;let mv=0;blocs().forEach(k=>{if(k.wall<0)return;const y=k.y||1.5;if(!hits(k,k.wall,k.a,y))return;/* son repère le suit */if(S.crosses)dxBind(k);const lim=bordMur(k.wall,hx(k).w),fa=lim>=0?freeA(k,k.wall,k.a,y,lim):null;if(fa!==null&&fa!==undefined)k.a=fa;else placeFree(k);if(S.crosses){if(k.wall>=0)dxDrop();else DX.w=DX.c=null}mv++});if(!mv)return;
  /* plan ouvert : le tableau décalé y garde un emplacement numéroté (le repère n'était refait qu'à la modification suivante) */
  const plan=!$('plx').hidden;if(plan)slotAdopt();buildWorks();if(plan)etapes('plan')}
/* salle refaite : les tableaux qu'une fenêtre gêne s'écartent */
APRES.salle.push(()=>{setTimeout(()=>{try{winRelocate()}catch(e){signale('salle',e)}},0)});

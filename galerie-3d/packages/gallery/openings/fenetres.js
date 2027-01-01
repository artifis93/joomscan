/* v99 : fenêtres paramétrables (S.win : mur, position, largeur, hauteur, allège) */
const WFMs={},winFrameMat=c=>WFMs[c]||(WFMs[c]=pbr(c,.55,.2));
/* v102 : effets de lumière du jour des fenêtres : tache lumineuse sur le sol brillant devant la fenêtre (reflet), halo sur le mur autour, vitrage lumineux */
let WFX=null;const WAM={},winFX=()=>{if(WFX)return WFX;const mk=(w,hh,draw)=>{const c=cnv(w,hh),g=c.getContext('2d');draw(g,w,hh);const t=new BABYLON.Texture(c.toDataURL(),scene);t.hasAlpha=true;t.wrapU=t.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;return t};
  const pool=mk(64,128,(g,w,hh)=>{const v=g.createLinearGradient(0,hh,0,0);v.addColorStop(0,'rgba(255,255,255,.95)');v.addColorStop(.35,'rgba(255,255,255,.42)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,w,hh);g.globalCompositeOperation='destination-in';const hz=g.createLinearGradient(0,0,w,0);hz.addColorStop(0,'rgba(0,0,0,0)');hz.addColorStop(.2,'rgba(0,0,0,1)');hz.addColorStop(.8,'rgba(0,0,0,1)');hz.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=hz;g.fillRect(0,0,w,hh)});
  const halo=mk(128,128,(g,w,hh)=>{const r=g.createRadialGradient(64,64,12,64,64,64);r.addColorStop(0,'rgba(255,255,255,.75)');r.addColorStop(.5,'rgba(255,255,255,.22)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,hh)});return WFX={pool,halo}},
  winAdd=(t,s,key)=>{const kk=key+Math.round(s*40);return WAM[kk]||(WAM[kk]=(()=>{const m=new BABYLON.StandardMaterial('wfx',scene);m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.diffuseColor=new BABYLON.Color3(0,0,0);m.emissiveColor=new BABYLON.Color3(1,.99,.96).scale(Math.round(s*40)/40);m.disableLighting=true;m.alphaMode=BABYLON.Engine.ALPHA_ADD;m.backFaceCulling=false;m.disableDepthWrite=true;return m})())};
/* une fenêtre reste visible : pas plus large que son mur ni hors de ses bouts, et au moins 30 cm sous le haut du mur (avant : « position 999 » ou « hauteur 999 » la faisait disparaître) */
function tenirFenetre(w,len){w.w=Math.min(+w.w||1.2,len);const lim=Math.floor(Math.max(0,len-w.w)*50)/100;w.a=Math.max(-lim,Math.min(lim,+w.a||0));w.hh=Math.min(+w.hh||1.4,SALLE.hauteur);w.y=Math.min(+w.y||.9,Math.round((SALLE.hauteur-.3)*100)/100)}
function winUI(){const sel=$('fwi');if(!sel)return;if(!Array.isArray(S.win))S.win=[];let cur=0;
  const fill=()=>{if(!Array.isArray(S.win))S.win=[];const n=S.win.length;sel.innerHTML=n?S.win.map((w,k)=>'<option value="'+k+'">'+(w.o?'Ouverture ':'Fenêtre ')+(k+1)+' (mur '+((w.e|0)+1)+')</option>').join(''):'<option value="-1">Aucune</option>';cur=Math.max(0,Math.min(cur,n-1));if(n)sel.value=String(cur);const w=n?S.win[cur]:null;['fwe','fwa','fww','fwh','fwy','fwc','fwf','fwl','fwt','fwdel'].forEach(id=>{if($(id))$(id).disabled=!w||!!w.o&&id!=='fwdel'/* une ouverture se règle dans le plan 2D */});if(w&&document.activeElement!==$('fwe'))$('fwe').value=(w.e|0)+1;if(w){[['fwa','a'],['fww','w'],['fwh','hh'],['fwy','y']].forEach(([id,k])=>{if(document.activeElement!==$(id))$(id).value=w[k]});$('fwc').value=w.c||'#2a2c30';if(document.activeElement!==$('fwf'))$('fwf').value=w.f||5;if(document.activeElement!==$('fwl'))if(document.activeElement!==$('fwt'))$('fwt').value=w.tr??0;$('fwl').value=w.li??60}};
  $('fwc').addEventListener('change',()=>{const w=S.win[cur];if(!w)return;w.c=$('fwc').value;buildRoom()});
  /* v100 : déplacer une fenêtre à la souris, comme un tableau (sur son mur ou sur un autre mur) */
  let WD=null,WDt=0;const PT=BABYLON.PointerEventTypes,ewall=wi=>{const e=SALLE.geo.E[wi];if(!e||!e.ol||e.circ||S.solid)return -1;if(SALLE.geo.gapI>=0){if(wi===SALLE.geo.gapI-1||wi===SALLE.geo.gapI)return -1;if(wi>SALLE.geo.gapI)return wi-1}return wi},eidx=k=>SALLE.geo.gapI>=0&&k>=SALLE.geo.gapI-1?k+1:k;
  scene.onPointerObservable.add(pi=>{
    if(pi.type===PT.POINTERDOWN&&EDITION.mode==='edit'){const p=scene.pick(scene.pointerX,scene.pointerY),md=p.hit&&p.pickedMesh.metadata;if(md&&md.win!==undefined&&S.win[md.win]){WD={ix:md.win,n:0};cur=md.win;fill();cam.detachControl($('c'))}}
    else if(pi.type===PT.POINTERMOVE&&WD){const w=S.win[WD.ix];if(!w)return;let wi=-1,pt=null;const p=scene.pick(scene.pointerX,scene.pointerY,m=>m.metadata&&m.metadata.wall!==undefined&&m.metadata.win===undefined);
      if(p.hit&&ewall(p.pickedMesh.metadata.wall)>=0){wi=p.pickedMesh.metadata.wall;pt=p.pickedPoint}
      else{wi=eidx(w.e|0);const e=SALLE.geo.E[wi];if(!e)return;const r=scene.createPickingRay(scene.pointerX,scene.pointerY,BABYLON.Matrix.Identity(),cam),nn=V(e.n[0],0,e.n[1]),dn=BABYLON.Vector3.Dot(r.direction,nn);if(Math.abs(dn)<1e-4)return;const t=BABYLON.Vector3.Dot(V(e.m[0],0,e.m[1]).subtract(r.origin),nn)/dn;if(t<=0)return;pt=r.origin.add(r.direction.scale(t))}
      const e=SALLE.geo.E[wi];if(!e||ewall(wi)<0)return;const hh=+w.hh||1.4,ww=+w.w||1.2,lim=Math.max(0,e.len/2-ww/2);let a=Math.round(((pt.x-e.m[0])*e.d[0]+(pt.z-e.m[1])*e.d[1])*20)/20;if(Math.abs(a)>lim-.15)a=Math.sign(a)*lim;
      w.e=ewall(wi);w.a=Math.max(-lim,Math.min(lim,a));w.y=Math.round(Math.max(.1,Math.min(SALLE.hauteur-.05-hh,pt.y-hh/2))*20)/20;WD.n++;const t=performance.now();if(t-WDt>140){WDt=t;buildRoom()}fill()}
    else if(pi.type===PT.POINTERUP&&WD){const n=WD.n;WD=null;cam.attachControl($('c'),true);if(n)buildRoom();fill()}});
  sel.onchange=()=>{cur=+sel.value;fill()};
  /* v101 : une nouvelle fenêtre apparaît sur le mur que la caméra regarde, à l'endroit visé au centre de l'écran (puis « Mur n° » permet d'en changer) */
  $('fwadd').onclick=()=>{let k=0,a=0;try{const cv=$('c'),p=scene.pick(cv.clientWidth/2,cv.clientHeight/2,m=>m.metadata&&m.metadata.wall!==undefined&&m.metadata.win===undefined);let wi=-1;
      if(p.hit&&ewall(p.pickedMesh.metadata.wall)>=0){wi=p.pickedMesh.metadata.wall;const e=SALLE.geo.E[wi];a=Math.round(((p.pickedPoint.x-e.m[0])*e.d[0]+(p.pickedPoint.z-e.m[1])*e.d[1])*10)/10}
      else{let v=-1;try{v=viewTarget().wi}catch(e){signale('mur visé',e)}wi=ewall(v)>=0?v:SALLE.geo.E.findIndex((_,j)=>ewall(j)>=0)}
      if(wi>=0){k=ewall(wi);const e=SALLE.geo.E[wi],lim=Math.max(0,e.len/2-.7);a=Math.max(-lim,Math.min(lim,a))}}catch(e){signale('salle',e)}
    /* transparente au départ : à 0 %, la vitre est blanche */S.win.push({e:k,a,w:1.2,hh:1.4,y:.9,c:'#2a2c30',f:5,li:60,tr:90});cur=S.win.length-1;fill();buildRoom();if(typeof notify==='function')notify('Fenêtre ajoutée sur le mur n° '+(k+1)+' : changez « Mur n° » ou glissez-la pour la déplacer.')};
  $('fwdel').onclick=()=>{if(!S.win.length)return;S.win.splice(cur,1);cur=Math.max(0,cur-1);fill();buildRoom()};
  [['fwe',v=>({e:Math.max(0,Math.round(v)-1)})],['fwa',v=>({a:v})],['fww',v=>({w:Math.max(.3,v)})],['fwh',v=>({hh:Math.max(.3,v)})],['fwy',v=>({y:Math.max(.1,v)})],['fwf',v=>({f:Math.max(1,Math.min(30,v))})],['fwl',v=>({li:Math.max(0,Math.min(100,v))})],['fwt',v=>({tr:Math.max(0,Math.min(100,v))})]].forEach(([id,f])=>$(id).addEventListener('change',()=>{const w=S.win[cur],v=num($(id).value);if(!w)return;const dit=()=>{const [k]=Object.keys(f(0));$(id).value=k==='e'?(w.e|0)+1:w[k]??(k==='li'?60:k==='tr'?0:5)};
    if($(id).value.trim()===''||isNaN(v)){dit();return}const e0=w.e;Object.assign(w,f(v));
    /* mur qui n'existe pas, ou celui de l'ouverture : la fenêtre reste où elle est */
    if(!S.solid){if(!SALLE.geo.E.some((_,i)=>ewall(i)===w.e)){w.e=e0;notify('Pas de fenêtre possible sur le mur n° '+Math.round(v)+' : elle reste sur le mur n° '+((e0|0)+1)+'.')}const E=SALLE.geo.E[eidx(w.e|0)];if(E)tenirFenetre(w,E.len)}
    buildRoom();dit();fill()}));
  winUI.fill=fill;fill()}
setTimeout(()=>{try{winUI()}catch(e){signale('salle',e)}},0);
/* v100 : un tableau qui chevauche une fenêtre ou un autre tableau est déplacé automatiquement vers la place libre la plus proche */
function winRelocate(){if(!SALLE.geo||!SALLE.geo.E)return;let mv=0;blocs().forEach(k=>{if(k.wall<0)return;const y=k.y||1.5;if(!hits(k,k.wall,k.a,y))return;/* son repère le suit */if(S.crosses)dxBind(k);const lim=bordMur(k.wall,hx(k).w),fa=lim>=0?freeA(k,k.wall,k.a,y,lim):null;if(fa!==null&&fa!==undefined)k.a=fa;else placeFree(k);if(S.crosses){if(k.wall>=0)dxDrop();else DX.w=DX.c=null}mv++});if(!mv)return;
  /* plan ouvert : le tableau décalé y garde un emplacement numéroté (le repère n'était refait qu'à la modification suivante) */
  const plan=!$('plx').hidden;if(plan)slotAdopt();buildWorks();if(plan)etapes('plan')}
/* salle refaite : la liste des fenêtres, puis les tableaux qu'une fenêtre gêne */
APRES.salle.push(()=>{if(winUI.fill)winUI.fill();setTimeout(()=>{try{winRelocate()}catch(e){signale('salle',e)}},0)});

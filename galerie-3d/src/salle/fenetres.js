/* v99 : fenêtres paramétrables (S.win : mur, position, largeur, hauteur, allège) */
const WFMs={},winFrameMat=c=>WFMs[c]||(WFMs[c]=pbr(c,.55,.2)),WGMs={},winGlassMat=k=>{const q=Math.round(k*20)/20;return WGMs[q]||(WGMs[q]=(()=>{const m=new BABYLON.StandardMaterial('wgl',scene);m.diffuseColor=new BABYLON.Color3(.75,.85,.92);m.specularColor=new BABYLON.Color3(1,1,1);m.specularPower=96;m.emissiveColor=new BABYLON.Color3(.22+.78*q,.27+.72*q,.33+.66*q);m.alpha=.25+.6*q;m.backFaceCulling=false;return m})())};
/* vitre transparente (réglage « Transparence ») : presque invisible de face, elle garde un reflet de la salle (image de rzEnv), plus fort quand on la
   regarde en biais (effet de Fresnel du matériau physique, indice d'un double vitrage). k = luminosité, t = transparence, de 0 à 1 */
const WVM={},vitreClaire=(k,t)=>{const q=Math.round(k*20)/20,u=Math.round(t*20)/20,cle=q+'/'+u;return WVM[cle]||(WVM[cle]=(()=>{const m=new BABYLON.PBRMaterial('wglt',scene);
  m.albedoColor=new BABYLON.Color3(.02,.025,.03);m.metallic=0;m.roughness=.02;m.indexOfRefraction=1.9;m.environmentIntensity=1.7;
  m.emissiveColor=new BABYLON.Color3(.22+.78*q,.27+.72*q,.33+.66*q).scale((1-u)*(1-u));m.alpha=(.25+.6*q)*(1-.93*u);m.backFaceCulling=false;return m})())};
/* vrais reflets : un miroir en direct par vitre claire, dans son plan (tableaux, meubles et sol s'y voient). Chaque miroir redessine la salle :
   trois au plus, les vitres suivantes gardent le reflet fixe ; aucun sur téléphone ni sans les effets d'image */
const VMR=[],vitresLiberer=()=>{while(VMR.length){const m=VMR.pop();try{if(m.reflectionTexture)m.reflectionTexture.dispose();m.dispose()}catch(e){signale('libération de mémoire',e)}}},
  vitreMiroir=(k,t,point,dehors)=>{const base=vitreClaire(k,t);let oui=false;try{oui=RZ.on&&DEVQ()!=='low'}catch(_){/* normal : réglages d'image pas encore prêts au tout premier dessin */}
    if(!oui||VMR.length>=3)return base;
    try{/* pas le matériau physique ici : la transparence y effaçait aussi le reflet. L'image du miroir est mêlée à ce qu'on voit derrière, comme sur du verre d'indice 1,6 :
         environ 10 % de face (les deux faces), peu de changement jusqu'à 45°, puis de plus en plus fort jusqu'au rasant. Pleine définition en qualité haute */
      const q=Math.round(k*20)/20,u=Math.round(t*20)/20,voile=(.25+.6*q)*(1-.93*u),face=voile+.1*(1-voile),m=new BABYLON.StandardMaterial('wglm',scene),mr=new BABYLON.MirrorTexture('wmir',{ratio:DEVQ()==='high'?1:.5},scene,true);if(eng.webGLVersion>=2)mr.samples=4;
      m.disableLighting=true;m.diffuseColor=new BABYLON.Color3(0,0,0);/* teinte du verre : blanc laiteux à peine transparent, gris vert léger quand il est clair */m.emissiveColor=BABYLON.Color3.Lerp(new BABYLON.Color3(.22+.78*q,.27+.72*q,.33+.66*q),new BABYLON.Color3(.3,.42,.4),u).scale(voile*(1-.1)/face);m.alpha=.001;/* le moteur AJOUTE l'opacité selon l'angle à celle du matériau : à 1, la vitre était opaque */mr.level=.1/face;
      const f=new BABYLON.FresnelParameters();f.leftColor=new BABYLON.Color3(.95,.95,.95);f.rightColor=new BABYLON.Color3(face,face,face);f.power=.25;/* petit exposant : la courbe reste basse aux angles courants, comme la loi de Fresnel */f.bias=0;m.opacityFresnelParameters=f;
      mr.mirrorPlane=BABYLON.Plane.FromPositionAndNormal(point,dehors);mr.clearColor=new BABYLON.Color4(1,1,1,1);
      mr.renderListPredicate=x=>x.isEnabled()&&x.isVisible&&x.name!=='gnd'&&x.name!=='dome'&&!(x.material&&(x.material.alpha<.05||/^wgl/.test(x.material.name)))&&!(x.material&&x.material.name==='wext'&&BABYLON.Vector3.Dot(x.getAbsolutePosition().subtract(point),dehors)>0/* le décor de cette fenêtre, derrière le miroir : le programme de calcul ne sait pas le couper, il masquait la salle */)&&!/^(cs|ds|sel|gd|gl[0-9]|wpool|whalo)/.test(x.name);
      const vus=[];mr.getCustomRenderList=(_,L,n)=>{const F=scene.frustumPlanes;vus.length=0;for(let i=0;i<n;i++){const x=L[i];if(x.alwaysSelectAsActiveMesh||x.isInFrustum(F))vus.push(x)}return vus};
      m.reflectionTexture=mr;VMR.push(m);return m}catch(e){signale('reflets',e);return base}};
/* dehors, vu par une vitre claire : ciel, horizon, lointain boisé et sol, calculés d'après la direction du regard (donc infiniment loin, sans décor à
   placer ni à charger). « part » : de blanc (vitre peu transparente) au paysage entier */
const EXT={},paysage=t=>{const u=Math.round(t*20)/20;return EXT[u]||(EXT[u]=(()=>{const m=new BABYLON.ShaderMaterial('wext',scene,{
  vertexSource:'precision highp float;attribute vec3 position;uniform mat4 world;uniform mat4 viewProjection;varying vec3 p;void main(){vec4 q=world*vec4(position,1.);p=q.xyz;gl_Position=viewProjection*q;}',
  fragmentSource:['precision highp float;varying vec3 p;uniform vec3 cameraPosition;uniform float part;void main(){vec3 d=normalize(p-cameraPosition);float y=d.y,a=atan(d.x,d.z);',
    'vec3 brume=vec3(.74,.78,.80),ciel=mix(brume,vec3(.33,.47,.68),smoothstep(0.,.45,y));',
    'ciel=mix(ciel,vec3(.86,.88,.90),smoothstep(.2,.9,sin(a*5.+y*9.)*sin(a*11.-y*23.+2.))*smoothstep(.02,.2,y)*.55);',/* nuages légers */
    'float cime=.045+.018*sin(a*7.)+.011*sin(a*23.+1.7)+.006*sin(a*61.)+.003*sin(a*149.);',
    'vec3 bois=mix(vec3(.24,.31,.25),brume,.3+.08*sin(a*97.+y*260.)),sol=mix(brume,mix(vec3(.40,.41,.33),vec3(.34,.35,.29),.5+.5*sin(a*13.+y*40.)),smoothstep(.0,.16,-y));',
    'vec3 c=y>cime?ciel:(y>-.004?bois:sol);gl_FragColor=vec4(mix(vec3(.93),c,part),1.);}'].join('')},
  {attributes:['position'],uniforms:['world','viewProjection','cameraPosition','part']});m.setFloat('part',u);return m})())};
/* v102 : effets de lumière du jour des fenêtres : tache lumineuse sur le sol brillant devant la fenêtre (reflet), halo sur le mur autour, vitrage lumineux */
let WFX=null;const WAM={},winFX=()=>{if(WFX)return WFX;const mk=(w,hh,draw)=>{const c=cnv(w,hh),g=c.getContext('2d');draw(g,w,hh);const t=new BABYLON.Texture(c.toDataURL(),scene);t.hasAlpha=true;t.wrapU=t.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;return t};
  const pool=mk(64,128,(g,w,hh)=>{const v=g.createLinearGradient(0,hh,0,0);v.addColorStop(0,'rgba(255,255,255,.95)');v.addColorStop(.35,'rgba(255,255,255,.42)');v.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=v;g.fillRect(0,0,w,hh);g.globalCompositeOperation='destination-in';const hz=g.createLinearGradient(0,0,w,0);hz.addColorStop(0,'rgba(0,0,0,0)');hz.addColorStop(.2,'rgba(0,0,0,1)');hz.addColorStop(.8,'rgba(0,0,0,1)');hz.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=hz;g.fillRect(0,0,w,hh)});
  const halo=mk(128,128,(g,w,hh)=>{const r=g.createRadialGradient(64,64,12,64,64,64);r.addColorStop(0,'rgba(255,255,255,.75)');r.addColorStop(.5,'rgba(255,255,255,.22)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,hh)});return WFX={pool,halo}},
  winAdd=(t,s,key)=>{const kk=key+Math.round(s*40);return WAM[kk]||(WAM[kk]=(()=>{const m=new BABYLON.StandardMaterial('wfx',scene);m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.diffuseColor=new BABYLON.Color3(0,0,0);m.emissiveColor=new BABYLON.Color3(1,.99,.96).scale(Math.round(s*40)/40);m.disableLighting=true;m.alphaMode=BABYLON.Engine.ALPHA_ADD;m.backFaceCulling=false;m.disableDepthWrite=true;return m})())};
/* une fenêtre reste visible : pas plus large que son mur ni hors de ses bouts, et au moins 30 cm sous le haut du mur (avant : « position 999 » ou « hauteur 999 » la faisait disparaître) */
function tenirFenetre(w,len){w.w=Math.min(+w.w||1.2,len);const lim=Math.floor(Math.max(0,len-w.w)*50)/100;w.a=Math.max(-lim,Math.min(lim,+w.a||0));w.hh=Math.min(+w.hh||1.4,h);w.y=Math.min(+w.y||.9,Math.round((h-.3)*100)/100)}
function winUI(){const sel=$('fwi');if(!sel)return;if(!Array.isArray(S.win))S.win=[];let cur=0;
  const fill=()=>{if(!Array.isArray(S.win))S.win=[];const n=S.win.length;sel.innerHTML=n?S.win.map((w,k)=>'<option value="'+k+'">'+(w.o?'Ouverture ':'Fenêtre ')+(k+1)+' (mur '+((w.e|0)+1)+')</option>').join(''):'<option value="-1">Aucune</option>';cur=Math.max(0,Math.min(cur,n-1));if(n)sel.value=String(cur);const w=n?S.win[cur]:null;['fwe','fwa','fww','fwh','fwy','fwc','fwf','fwl','fwt','fwdel'].forEach(id=>{if($(id))$(id).disabled=!w||!!w.o&&id!=='fwdel'/* une ouverture se règle dans le plan 2D */});if(w&&document.activeElement!==$('fwe'))$('fwe').value=(w.e|0)+1;if(w){[['fwa','a'],['fww','w'],['fwh','hh'],['fwy','y']].forEach(([id,k])=>{if(document.activeElement!==$(id))$(id).value=w[k]});$('fwc').value=w.c||'#2a2c30';if(document.activeElement!==$('fwf'))$('fwf').value=w.f||5;if(document.activeElement!==$('fwl'))if(document.activeElement!==$('fwt'))$('fwt').value=w.tr??0;$('fwl').value=w.li??60}};
  $('fwc').addEventListener('change',()=>{const w=S.win[cur];if(!w)return;w.c=$('fwc').value;buildRoom()});
  /* v100 : déplacer une fenêtre à la souris, comme un tableau (sur son mur ou sur un autre mur) */
  let WD=null,WDt=0;const PT=BABYLON.PointerEventTypes,ewall=wi=>{const e=GE.E[wi];if(!e||!e.ol||e.circ||S.solid)return -1;if(GE.gapI>=0){if(wi===GE.gapI-1||wi===GE.gapI)return -1;if(wi>GE.gapI)return wi-1}return wi},eidx=k=>GE.gapI>=0&&k>=GE.gapI-1?k+1:k;
  scene.onPointerObservable.add(pi=>{
    if(pi.type===PT.POINTERDOWN&&mode==='edit'){const p=scene.pick(scene.pointerX,scene.pointerY),md=p.hit&&p.pickedMesh.metadata;if(md&&md.win!==undefined&&S.win[md.win]){WD={ix:md.win,n:0};cur=md.win;fill();cam.detachControl($('c'))}}
    else if(pi.type===PT.POINTERMOVE&&WD){const w=S.win[WD.ix];if(!w)return;let wi=-1,pt=null;const p=scene.pick(scene.pointerX,scene.pointerY,m=>m.metadata&&m.metadata.wall!==undefined&&m.metadata.win===undefined);
      if(p.hit&&ewall(p.pickedMesh.metadata.wall)>=0){wi=p.pickedMesh.metadata.wall;pt=p.pickedPoint}
      else{wi=eidx(w.e|0);const e=GE.E[wi];if(!e)return;const r=scene.createPickingRay(scene.pointerX,scene.pointerY,BABYLON.Matrix.Identity(),cam),nn=V(e.n[0],0,e.n[1]),dn=BABYLON.Vector3.Dot(r.direction,nn);if(Math.abs(dn)<1e-4)return;const t=BABYLON.Vector3.Dot(V(e.m[0],0,e.m[1]).subtract(r.origin),nn)/dn;if(t<=0)return;pt=r.origin.add(r.direction.scale(t))}
      const e=GE.E[wi];if(!e||ewall(wi)<0)return;const hh=+w.hh||1.4,ww=+w.w||1.2,lim=Math.max(0,e.len/2-ww/2);let a=Math.round(((pt.x-e.m[0])*e.d[0]+(pt.z-e.m[1])*e.d[1])*20)/20;if(Math.abs(a)>lim-.15)a=Math.sign(a)*lim;
      w.e=ewall(wi);w.a=Math.max(-lim,Math.min(lim,a));w.y=Math.round(Math.max(.1,Math.min(h-.05-hh,pt.y-hh/2))*20)/20;WD.n++;const t=performance.now();if(t-WDt>140){WDt=t;buildRoom()}fill()}
    else if(pi.type===PT.POINTERUP&&WD){const n=WD.n;WD=null;cam.attachControl($('c'),true);if(n)buildRoom();fill()}});
  sel.onchange=()=>{cur=+sel.value;fill()};
  /* v101 : une nouvelle fenêtre apparaît sur le mur que la caméra regarde, à l'endroit visé au centre de l'écran (puis « Mur n° » permet d'en changer) */
  $('fwadd').onclick=()=>{let k=0,a=0;try{const cv=$('c'),p=scene.pick(cv.clientWidth/2,cv.clientHeight/2,m=>m.metadata&&m.metadata.wall!==undefined&&m.metadata.win===undefined);let wi=-1;
      if(p.hit&&ewall(p.pickedMesh.metadata.wall)>=0){wi=p.pickedMesh.metadata.wall;const e=GE.E[wi];a=Math.round(((p.pickedPoint.x-e.m[0])*e.d[0]+(p.pickedPoint.z-e.m[1])*e.d[1])*10)/10}
      else{let v=-1;try{v=viewTarget().wi}catch(e){signale('mur visé',e)}wi=ewall(v)>=0?v:GE.E.findIndex((_,j)=>ewall(j)>=0)}
      if(wi>=0){k=ewall(wi);const e=GE.E[wi],lim=Math.max(0,e.len/2-.7);a=Math.max(-lim,Math.min(lim,a))}}catch(e){signale('salle',e)}
    S.win.push({e:k,a,w:1.2,hh:1.4,y:.9,c:'#2a2c30',f:5,li:60,tr:0});cur=S.win.length-1;fill();buildRoom();if(typeof notify==='function')notify('Fenêtre ajoutée sur le mur n° '+(k+1)+' : changez « Mur n° » ou glissez-la pour la déplacer.')};
  $('fwdel').onclick=()=>{if(!S.win.length)return;S.win.splice(cur,1);cur=Math.max(0,cur-1);fill();buildRoom()};
  [['fwe',v=>({e:Math.max(0,Math.round(v)-1)})],['fwa',v=>({a:v})],['fww',v=>({w:Math.max(.3,v)})],['fwh',v=>({hh:Math.max(.3,v)})],['fwy',v=>({y:Math.max(.1,v)})],['fwf',v=>({f:Math.max(1,Math.min(30,v))})],['fwl',v=>({li:Math.max(0,Math.min(100,v))})],['fwt',v=>({tr:Math.max(0,Math.min(100,v))})]].forEach(([id,f])=>$(id).addEventListener('change',()=>{const w=S.win[cur],v=num($(id).value);if(!w)return;const dit=()=>{const [k]=Object.keys(f(0));$(id).value=k==='e'?(w.e|0)+1:w[k]??(k==='li'?60:k==='tr'?0:5)};
    if($(id).value.trim()===''||isNaN(v)){dit();return}const e0=w.e;Object.assign(w,f(v));
    /* mur qui n'existe pas, ou celui de l'ouverture : la fenêtre reste où elle est */
    if(!S.solid){if(!GE.E.some((_,i)=>ewall(i)===w.e)){w.e=e0;notify('Pas de fenêtre possible sur le mur n° '+Math.round(v)+' : elle reste sur le mur n° '+((e0|0)+1)+'.')}const E=GE.E[eidx(w.e|0)];if(E)tenirFenetre(w,E.len)}
    buildRoom();dit();fill()}));
  winUI.fill=fill;fill()}
setTimeout(()=>{try{winUI()}catch(e){signale('salle',e)}},0);
/* v100 : un tableau qui chevauche une fenêtre ou un autre tableau est déplacé automatiquement vers la place libre la plus proche */
function winRelocate(){if(typeof works==='undefined'||!GE||!GE.E)return;let mv=0;blocs().forEach(k=>{if(k.wall<0)return;const y=k.y||1.5;if(!hits(k,k.wall,k.a,y))return;/* son repère le suit */if(S.crosses)dxBind(k);const lim=bordMur(k.wall,hx(k).w),fa=lim>=0?freeA(k,k.wall,k.a,y,lim):null;if(fa!==null&&fa!==undefined)k.a=fa;else placeFree(k);if(S.crosses){if(k.wall>=0)dxDrop();else DX.w=DX.c=null}mv++});if(!mv)return;
  /* plan ouvert : le tableau décalé y garde un emplacement numéroté (le repère n'était refait qu'à la modification suivante) */
  const plan=!$('plx').hidden;if(plan)slotAdopt();buildWorks();if(plan){pxFill();pxDraw()}}

/* Effets : anti-crénelage, bloom, tonalité cinéma, occlusion ambiante */
try{const p=new BABYLON.DefaultRenderingPipeline('p',true,scene,[cam]);window._PP=p;p.samples=4;p.fxaaEnabled=false;p.sharpenEnabled=true;p.sharpen.edgeAmount=.2;p.sharpen.colorAmount=1;p.bloomEnabled=false;p.bloomThreshold=.85;p.bloomWeight=.25;
  const ip=p.imageProcessing;ip.toneMappingEnabled=false;ip.exposure=1;ip.contrast=1.05;
  }catch(e){signale('effets d’image indisponibles',e)}

/* Interaction : survol, clic sur tableau, clic au sol */
var dragOff={x:0,z:0},TR=null,prise={x:0,y:0};
/* étiquette du tableau survolé (titre, dimensions) : elle s'en va dès que la souris quitte la vue ou que la vue change sous la souris (flèches, visite guidée, molette, clavier) */
let etiq=null;
function cacherEtiquette(){if(etiq){etiq=null;$('tip').style.display='none'}}
$('c').addEventListener('pointerleave',e=>{cacherEtiquette();if(e.pointerType!=='touch')VB.hov=null});
scene.onBeforeRenderObservable.add(()=>{if(etiq&&(Math.hypot(cam.position.x-etiq.x,cam.position.z-etiq.z)>.15||Math.abs(cam.rotation.y-etiq.ry)>.08))cacherEtiquette()});
scene.onPointerObservable.add(pi=>{
  if(pi.type===BABYLON.PointerEventTypes.POINTERDOWN&&EDITION.mode==='edit'){prise={x:pi.event.clientX,y:pi.event.clientY};
    const p=scene.pick(scene.pointerX,scene.pointerY),w=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.work;
    {const sm=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.slot;if(sm&&!T.lock){xmat();const c=S.crosses.find(z=>z.wall===sm.wall&&Math.abs(z.a-sm.a)<1e-6&&Math.abs(z.y-sm.y)<1e-6);if(c){EDITION.changer({auMur:{slotc:c,w:50},mouvements:0});cam.detachControl($('c'))}}}
    {const th=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.thandle;if(th){TR={t:th,w0:th.w,h0:th.h,s0:th.size,ls:(th.lines||[]).map(l=>l.size||0)};cam.detachControl($('c'));return}}
    if(w){if(!T.lock){EDITION.changer({auMur:w,mouvements:0});cam.detachControl($('c'))}select(w)}
    const tt=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.text;if(tt){if(!T.lock){EDITION.changer({auMur:tt,mouvements:0});cam.detachControl($('c'))}selText(tt)}
    const pc=scene.pick(scene.pointerX,scene.pointerY,m=>!!(m.metadata&&(m.metadata.chair||m.metadata.block))&&m.isVisible),c=pc.hit&&(!p.hit||pc.distance<=p.distance+.05)&&(pc.pickedMesh.metadata.chair||pc.pickedMesh.metadata.block);
    if(c){const g=groundPt();dragOff=g?{x:c.x-g.x,z:c.z-g.z}:{x:0,z:0};EDITION.changer({auSol:c,mouvements:0});cam.detachControl($('c'));if(EXPO.cubes.includes(c))selBlock(c);else selChair(c)}}
  if(pi.type===BABYLON.PointerEventTypes.POINTERUP&&TR){ajusterTexte(TR.t,true);TR=null;cam.attachControl($('c'),true);buildTexts();fillText();return}
  if(pi.type===BABYLON.PointerEventTypes.POINTERUP&&EDITION.auSol){EDITION.changer({auSol:null});cam.attachControl($('c'),true)}
  if(pi.type===BABYLON.PointerEventTypes.POINTERUP&&EDITION.auMur){if(DX.w)dxDrop();EDITION.changer({auMur:null});cam.attachControl($('c'),true);if(EDITION.mouvements){buildWorks();syncPanel();if(CHOIX.texte)fillText()}}
  if(pi.type===BABYLON.PointerEventTypes.POINTERMOVE&&EDITION.auSol){moveChair();return}
  if(pi.type===BABYLON.PointerEventTypes.POINTERMOVE&&TR){trMove();return}
  if(pi.type===BABYLON.PointerEventTypes.POINTERMOVE&&EDITION.auMur){/* un clic où la souris ou le doigt tremble ne déplace pas le tableau : il faut un vrai glissement */if(EDITION.mouvements||Math.hypot(pi.event.clientX-prise.x,pi.event.clientY-prise.y)>(pi.event.pointerType==='touch'?10:5))dragMove();return}
  if(pi.type===BABYLON.PointerEventTypes.POINTERMOVE){const p=scene.pick(scene.pointerX,scene.pointerY),w=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.work,t=$('tip');VB.hov=w&&w.video?w:null;VB.hovT=performance.now();
    $('c').style.cursor=w||p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.son?'pointer':'default';if(w){etiq={x:cam.position.x,z:cam.position.z,ry:cam.rotation.y};t.innerHTML='<b>'+esc(w.title||'Sans titre')+'</b><br>'+esc(w.h)+' × '+esc(w.w)+' cm'+(w.year?'<br>'+esc(w.year):'')+(EDITION.mode==='edit'?'<br><i>glisser pour déplacer</i>':'');t.style.display='block';t.style.left=pi.event.clientX+14+'px';t.style.top=pi.event.clientY+14+'px'}else{etiq=null;t.style.display='none'}}
  if(pi.type===BABYLON.PointerEventTypes.POINTERTAP){if(PIN.on||performance.now()-PIN.t<350)return;const p=scene.pick(scene.pointerX,scene.pointerY);if(!p.hit)return;
    {const md=p.pickedMesh.metadata||{};if(EDITION.mode==='edit'&&md.addx){crossAct(md.addx);return}if(EDITION.mode==='edit'&&(md.wall!==undefined||md.wallsel!==undefined)){selWall(md.wall!==undefined?md.wall:md.wallsel);return}}
    /* pastille casque : en visite elle joue le son, en édition elle choisit le tableau */
    {const so=p.pickedMesh.metadata&&p.pickedMesh.metadata.son;if(so){if(EDITION.mode==='edit')select(so);else ecouter(so);return}}
    const w=p.pickedMesh.metadata&&p.pickedMesh.metadata.work;
    const sl=p.pickedMesh.metadata&&p.pickedMesh.metadata.slot;if(sl&&EDITION.mode==='edit'){EDITION.changer({emplacement:sl});$('f').click();return}
    const tx=p.pickedMesh.metadata&&p.pickedMesh.metadata.text;if(tx&&EDITION.mode==='edit'){selText(tx);return}
    if(w&&EDITION.mode==='edit')select(w);else if(w){
    if(VISITE.tableau===w&&!VISITE.but&&VISITE.cadre&&Math.hypot(cam.position.x-VISITE.cadre.x,cam.position.z-VISITE.cadre.z)<.7){if(w.video&&VT[w.id]){const v=VT[w.id].video;v.paused?v.play().catch(refusLecture):v.pause()}else if(pi.event.pointerType==='touch'){clearTimeout(LT.ct);LT.ct=setTimeout(()=>showCard(w),450)}else showCard(w)}else{tour(0);toWork(w)}}
    else if(p.pickedMesh===SALLE.geo?.sol){if(inRoom(p.pickedPoint.x,p.pickedPoint.z)){VISITE.changer({but:{x:p.pickedPoint.x,z:p.pickedPoint.z}});yeuxMarche()}}}});
scene.onKeyboardObservable.add(k=>{VISITE.changer({but:null});if([cam.keysUp,cam.keysDown,cam.keysLeft,cam.keysRight].some(t=>t.includes(k.event.keyCode)))yeuxMarche()});/* Entrée et Échap (fiche) ne bougent pas la vue */
scene.onBeforeRenderObservable.add(()=>{if(!VISITE.but)return;const dx=VISITE.but.x-cam.position.x,dz=VISITE.but.z-cam.position.z,d=Math.hypot(dx,dz);
  if(d<.06){VISITE.changer({but:null});return}const dt=Math.min(.05,eng.getDeltaTime()/1000),s=Math.min(d,Math.max(.8,d*2.5)*dt)/d;cam.position.x+=dx*s;cam.position.z+=dz*s});

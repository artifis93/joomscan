
/* Interaction : survol, clic sur tableau, clic au sol */
let TR=null,/* où le clic a commencé ; objet : il a commencé sur un objet */prise={x:0,y:0,objet:false};
/* étiquette du tableau survolé (titre, dimensions) : elle s'en va dès que la souris quitte la vue ou que la vue change sous la souris (flèches, visite guidée, molette, clavier) */
let etiq=null;
function cacherEtiquette(){if(etiq){etiq=null;$('tip').style.display='none'}}
APRES.regard.push(cacherEtiquette);
$('c').addEventListener('pointerleave',e=>{cacherEtiquette();if(e.pointerType!=='touch')VB.hov=null});
scene.onBeforeRenderObservable.add(()=>{if(etiq&&(Math.hypot(cam.position.x-etiq.x,cam.position.z-etiq.z)>.15||Math.abs(cam.rotation.y-etiq.ry)>.08))cacherEtiquette()});
scene.onPointerObservable.add(pi=>{
  if(pi.type===BABYLON.PointerEventTypes.POINTERDOWN&&EDITION.mode==='edit'){prise={x:pi.event.clientX,y:pi.event.clientY,objet:false};
    const p=scene.pick(scene.pointerX,scene.pointerY),w=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.work;
    {const sm=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.slot;if(sm&&!T.lock){xmat();const c=S.crosses.find(z=>z.wall===sm.wall&&Math.abs(z.a-sm.a)<1e-6&&Math.abs(z.y-sm.y)<1e-6);if(c){EDITION.changer({auMur:{slotc:c,w:50},mouvements:0});cam.detachControl($('c'))}}}
    {const th=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.thandle;if(th){prise.objet=true;TR={t:th,w0:th.w,h0:th.h,s0:th.size,ls:(th.lines||[]).map(l=>l.size||0)};cam.detachControl($('c'));return}}
    prise.objet=!!(w||p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.text);
    if(w){if(!T.lock){EDITION.changer({auMur:w,mouvements:0});cam.detachControl($('c'))}select(w)}
    const tt=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.text;if(tt){if(!T.lock){EDITION.changer({auMur:tt,mouvements:0});cam.detachControl($('c'))}selText(tt)}
    const pc=scene.pick(scene.pointerX,scene.pointerY,m=>!!(m.metadata&&(m.metadata.chair||m.metadata.block))&&m.isVisible),c=pc.hit&&(!p.hit||pc.distance<=p.distance+.05)&&(pc.pickedMesh.metadata.chair||pc.pickedMesh.metadata.block);
    if(c){prise.objet=true;saisirAuSol(c);cam.detachControl($('c'));if(EXPO.cubes.includes(c))selBlock(c);else selChair(c)}}
  if(pi.type===BABYLON.PointerEventTypes.POINTERUP&&TR){ajusterTexte(TR.t,true);TR=null;cam.attachControl($('c'),true);buildTexts();fillText();return}
  if(pi.type===BABYLON.PointerEventTypes.POINTERUP&&EDITION.auSol){EDITION.changer({auSol:null});cam.attachControl($('c'),true)}
  if(pi.type===BABYLON.PointerEventTypes.POINTERUP&&EDITION.auMur){if(DX.w)dxDrop();EDITION.changer({auMur:null});cam.attachControl($('c'),true);if(EDITION.mouvements){buildWorks();syncPanel();if(CHOIX.texte)fillText()}}
  if(pi.type===BABYLON.PointerEventTypes.POINTERMOVE&&EDITION.auSol){moveChair();return}
  if(pi.type===BABYLON.PointerEventTypes.POINTERMOVE&&TR){trMove(TR);return}
  if(pi.type===BABYLON.PointerEventTypes.POINTERMOVE&&EDITION.auMur){/* un clic où la souris ou le doigt tremble ne déplace pas le tableau : il faut un vrai glissement */if(EDITION.mouvements||Math.hypot(pi.event.clientX-prise.x,pi.event.clientY-prise.y)>(pi.event.pointerType==='touch'?10:5))dragMove();return}
  if(pi.type===BABYLON.PointerEventTypes.POINTERMOVE){const p=scene.pick(scene.pointerX,scene.pointerY),w=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.work,t=$('tip');VB.hov=w&&w.video?w:null;VB.hovT=performance.now();
    $('c').style.cursor=w||p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.son?'pointer':'default';if(w){etiq={x:cam.position.x,z:cam.position.z,ry:cam.rotation.y};t.innerHTML='<b>'+esc(w.title||'Sans titre')+'</b><br>'+esc(w.h)+' × '+esc(w.w)+' cm'+(w.year?'<br>'+esc(w.year):'')+(EDITION.mode==='edit'?'<br><i>glisser pour déplacer</i>':'');t.style.display='block';t.style.left=pi.event.clientX+14+'px';t.style.top=pi.event.clientY+14+'px'}else{etiq=null;t.style.display='none'}}
  if(pi.type===BABYLON.PointerEventTypes.POINTERTAP){if(DOIGTS.pince||performance.now()-DOIGTS.dernierPincement<350)return;const p=scene.pick(scene.pointerX,scene.pointerY);if(!p.hit)return;
    {const md=p.pickedMesh.metadata||{};if(EDITION.mode==='edit'&&md.addx){crossAct(md.addx);return}if(EDITION.mode==='edit'&&(md.wall!==undefined||md.wallsel!==undefined)){etapes('mur',md.wall!==undefined?md.wall:md.wallsel);return}}
    /* pastille casque : en visite elle joue le son, en édition elle choisit le tableau */
    {const so=p.pickedMesh.metadata&&p.pickedMesh.metadata.son;if(so){if(EDITION.mode==='edit')select(so);else ecouter(so);return}}
    const w=p.pickedMesh.metadata&&p.pickedMesh.metadata.work;
    const sl=p.pickedMesh.metadata&&p.pickedMesh.metadata.slot;if(sl&&EDITION.mode==='edit'){EDITION.changer({emplacement:sl});$('f').click();return}
    const tx=p.pickedMesh.metadata&&p.pickedMesh.metadata.text;if(tx&&EDITION.mode==='edit'){selText(tx);return}
    if(w&&EDITION.mode==='edit')select(w);else if(w){
    if(VISITE.tableau===w&&!VISITE.but&&VISITE.cadre&&Math.hypot(cam.position.x-VISITE.cadre.x,cam.position.z-VISITE.cadre.z)<.7){if(w.video&&VT[w.id]){const v=VT[w.id].video;v.paused?v.play().catch(refusLecture):v.pause()}else if(pi.event.pointerType==='touch'){DOIGTS.plusTard(()=>etapes('fiche',w),450)}else etapes('fiche',w)}else{tour(0);toWork(w)}}
    /* un objet choisi est redessiné : un clic très bref pouvait finir sur le sol, derrière lui, et faire marcher le visiteur */
    else if(p.pickedMesh===SALLE.geo?.sol&&!(EDITION.mode==='edit'&&prise.objet)){if(inRoom(p.pickedPoint.x,p.pickedPoint.z)){VISITE.changer({but:{x:p.pickedPoint.x,z:p.pickedPoint.z}});VISITE.regarderDroit()}}}});
scene.onKeyboardObservable.add(k=>{VISITE.changer({but:null});if([cam.keysUp,cam.keysDown,cam.keysLeft,cam.keysRight].some(t=>t.includes(k.event.keyCode)))VISITE.regarderDroit()});/* Entrée et Échap (fiche) ne bougent pas la vue */
scene.onBeforeRenderObservable.add(()=>{if(!VISITE.but)return;const dx=VISITE.but.x-cam.position.x,dz=VISITE.but.z-cam.position.z,d=Math.hypot(dx,dz);
  if(d<.06){VISITE.changer({but:null});return}const dt=Math.min(.05,eng.getDeltaTime()/1000),s=Math.min(d,Math.max(.8,d*2.5)*dt)/d;cam.position.x+=dx*s;cam.position.z+=dz*s});

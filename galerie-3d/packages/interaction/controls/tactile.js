/* ===== 28. v172 : téléphone / tablette — se déplacer en glissant le doigt n'importe où (haut/bas = avancer/reculer, gauche/droite = tourner),
     et fin du scintillement des cadres (anticrénelage réel, pas de renforcement de netteté, résolution stable, toile sans micro-relief) ===== */
{const cv=document.getElementById('c');if(cv&&typeof scene!=='undefined'&&!window._tw){window._tw=1;
  let one=null;const ids=new Set();
  cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')ids.add(e.pointerId)},true);
  ['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,e=>{ids.delete(e.pointerId)},true));
  /* observateur ajouté en dernier : s'il n'y a ni objet saisi ni geste à deux doigts, le doigt pilote la marche */
  scene.onPointerObservable.add(pi=>{const ev=pi.event;if(!ev||ev.pointerType!=='touch')return;
    if(pi.type===BABYLON.PointerEventTypes.POINTERDOWN){if(ids.size!==1||DOIGTS.pince||EDITION.auMur||EDITION.auSol||VISITE.glisse)return;
      /* en édition, un doigt posé sur un objet ou une poignée ne fait pas marcher */if(EDITION.mode==='edit'){const p=pi.pickInfo&&pi.pickInfo.hit?pi.pickInfo:scene.pick(scene.pointerX,scene.pointerY),m=p&&p.hit&&p.pickedMesh&&p.pickedMesh.metadata;if(m&&(m.work||m.text||m.thandle||m.chair||m.block||m.win!==undefined))return}
      one={x:ev.clientX,y:ev.clientY,t:performance.now()};VISITE.changer({glisse:{x:ev.clientX,y:ev.clientY,m:'floor'}});try{cam.detachControl(cv)}catch(e){signale('caméra',e)}}
    else if(pi.type===BABYLON.PointerEventTypes.POINTERMOVE&&VISITE.glisse&&one){if(Math.hypot(ev.clientX-one.x,ev.clientY-one.y)>=10){one=null;VISITE.arreter();VISITE.changer({recentrage:0})}}
    else if(pi.type===BABYLON.PointerEventTypes.POINTERUP){one=null}});
  /* la caméra intégrée ne tourne plus « dans le vide » au doigt : la marche ci-dessus la remplace */
  try{const ti=cam.inputs.attached.touch;if(ti){ti.touchAngularSensibility=1e9;ti.touchMoveSensibility=1e9}}catch(e){signale('réglage tactile',e)}
  /* --- scintillement --- */
  /* textures des tableaux : filtrage anisotrope (bords nets sans fourmillement quand on les voit de biais) */
  const aniso=()=>{try{scene.meshes.forEach(m=>{if(/^c\d/.test(m.name)&&m.material){const t=m.material.albedoTexture;if(t&&t.anisotropicFilteringLevel<8)t.anisotropicFilteringLevel=8}})}catch(e){signale('finesse des œuvres',e)}};
  APRES.oeuvres.push(aniso);aniso();
 }}

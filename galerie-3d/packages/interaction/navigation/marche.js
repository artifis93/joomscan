/* Marcher : boutons à l’écran, touches Q et E pour tourner ; le visiteur reste dans la salle */
const KR={q:0,e:0};
const PD={f:0,b:0,l:0,r:0};
document.querySelectorAll('#pad [data-p]').forEach(b=>{const k=b.dataset.p;b.onpointerdown=e=>{PD[k]=1;VISITE.changer({but:null});e.preventDefault()};['pointerup','pointerleave','pointercancel'].forEach(t=>b['on'+t]=()=>PD[k]=0)});
/* durée de la dernière image, en images de 1/60 s */
const duree=()=>MODULES.images(eng.getDeltaTime());
scene.onBeforeRenderObservable.add(()=>{const n=duree();cam.rotation.y+=.008*n*(PD.r-PD.l);
  if(PD.f||PD.b){const d=cam.getDirection(V(0,0,1));d.y=0;d.normalize();cam.cameraDirection.addInPlace(d.scale((PD.f?.0022:-.0022)*n))}});
scene.onBeforeRenderObservable.add(()=>{const x=cam.position.x,z=cam.position.z;
  if(inRoom(x,z))VISITE.changer({place:{x,z}});else if(VISITE.place){cam.position.x=VISITE.place.x;cam.position.z=VISITE.place.z;MODULES.arreterVisiteur(cam);VISITE.changer({but:null})}else spawn();
  const n=duree();cam.rotation.y+=.025*n*(KR.e-KR.q);
  if(VISITE.cap!==null){const d=MODULES.angleVers(cam.rotation.y,VISITE.cap);cam.rotation.y+=d*MODULES.approche(.08,n);if(Math.abs(d)<.01)VISITE.changer({cap:null})}});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if((k==='q'||k==='e')&&!inField(e)&&!e.ctrlKey&&!e.metaKey&&!e.altKey)KR[k]=1});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='q'||k==='e')KR[k]=0});
/* fenêtre quittée touche enfoncée : le relâchement n'arrive jamais, la vue tournait sans fin */
addEventListener('blur',()=>{KR.q=KR.e=0});

/* Lecteur : placé en bas de la vidéo la plus centrée à l'écran (à moins de 9 m) ; le son baisse avec la distance */
function vpTick(){const bar=$('vp');if(EDITION.mode!=='visit'||!SALLE.geo){bar.hidden=true;return}
  const best=videoEnVue(k=>VB.hov===k||((bar.matches(':hover')||performance.now()-(VB.hovT||0)<500)&&VB.k===k));
  if(!best){bar.hidden=true;VB.k=null;return}
  VB.k=VB.last=best.k;bar.hidden=false;bar.style.width=Math.max(300,Math.min(480,best.w))+'px';bar.style.left=best.cx+'px';bar.style.top=(Math.min(best.Y,innerHeight-10)-bar.offsetHeight-8)+'px';
  const v=VT[best.k.id].video;$('vpp').textContent=v.paused?'▶':'❚❚';$('vpm').textContent=(v.muted||!VB.vol)?'🔇':'🔊';if(!VB.drag)$('vps').value=v.duration?v.currentTime/v.duration*1000:0;$('vpt').textContent=fmt(v.currentTime)}
avantImage(vpTick);
['pointerdown','pointerup','mousedown','mouseup','click','dblclick','touchstart','wheel'].forEach(ev=>$('vp').addEventListener(ev,e=>e.stopPropagation()));
const vidK=()=>VB.k||VB.last;const vidV=()=>{const k=vidK();return k&&VT[k.id]&&VT[k.id].video};
function vidFrame(k){if(!k||k.wall<0)return;const ici=CAMERA.lieu();if(VISITE.tableau!==k||!VISITE.cadre||Math.hypot(ici.x-VISITE.cadre.x,ici.z-VISITE.cadre.z)>.7)toWork(k)}
$('vpp').onclick=()=>{const v=vidV();if(!v)return;vidFrame(vidK());if(v.paused||v.ended)v.play().catch(refusLecture);else v.pause()};
$('vpst').onclick=()=>{const v=vidV();if(!v)return;v.pause();try{v.currentTime=0}catch(_){signale('œuvres',_)}};
$('vpm').onclick=()=>{const v=vidV();if(v)v.muted=!v.muted};
$('vpv').oninput=e=>{VB.vol=e.target.value/100;const v=vidOf();if(v)v.muted=false};
$('vps').oninput=e=>{VB.drag=1;const v=vidOf();if(v&&v.duration)v.currentTime=e.target.value/1000*v.duration};$('vps').onchange=()=>VB.drag=0;
$('vpi').onclick=()=>{if(VB.k)showCard(VB.k)};

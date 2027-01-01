/* Lecteur : placé en bas de la vidéo la plus centrée à l'écran (à moins de 9 m) ; le son baisse avec la distance */
function vpTick(){const bar=$('vp');if(EDITION.mode!=='visit'||!SALLE.geo){bar.hidden=true;return}
  const rc=$('c').getBoundingClientRect(),rw=eng.getRenderWidth(),rh=eng.getRenderHeight(),sx=rc.width/rw,sy=rc.height/rh,tm=scene.getTransformMatrix(),vp=cam.viewport.toGlobal(rw,rh),fw=cam.getForwardRay(1).direction;let best=null,bd=1e9;
  EXPO.tableaux.forEach(k=>{if(!k.video||k.wall<0||!VT[k.id])return;const q=pos(k.wall,k.a,k.y),E=SALLE.geo.E[k.wall%SALLE.geo.E.length],dist=Math.hypot(q[0]-cam.position.x,q[2]-cam.position.z),v=VT[k.id].video;
    v.volume=Math.max(0,Math.min(1,VB.vol*(1-(dist-1.5)/9)));if(dist>9)return;if(!(VB.hov===k||((bar.matches(':hover')||performance.now()-(VB.hovT||0)<500)&&VB.k===k)))return;
    if(BABYLON.Vector3.Dot(V(q[0]-cam.position.x,0,q[2]-cam.position.z),fw)<=.2)return;
    const hw=k.w/200,yb=k.y-k.h/200,P=g=>BABYLON.Vector3.Project(V(q[0]+E.d[0]*hw*g+E.n[0]*.03,yb,q[2]+E.d[1]*hw*g+E.n[1]*.03),BABYLON.Matrix.Identity(),tm,vp),L=P(-1),R=P(1),
      X0=rc.left+L.x*sx,X1=rc.left+R.x*sx,Y=rc.top+L.y*sy,w=Math.abs(X1-X0),cx=(X0+X1)/2;
    if(w<100||cx<rc.left||cx>rc.right||Y<rc.top||Y>rc.bottom+40)return;const off=Math.abs(cx-(rc.left+rc.width/2));if(off<bd){bd=off;best={k,cx,Y,w}}});
  if(!best){bar.hidden=true;VB.k=null;return}
  VB.k=VB.last=best.k;bar.hidden=false;bar.style.width=Math.max(300,Math.min(480,best.w))+'px';bar.style.left=best.cx+'px';bar.style.top=(Math.min(best.Y,innerHeight-10)-bar.offsetHeight-8)+'px';
  const v=VT[best.k.id].video;$('vpp').textContent=v.paused?'▶':'❚❚';$('vpm').textContent=(v.muted||!VB.vol)?'🔇':'🔊';if(!VB.drag)$('vps').value=v.duration?v.currentTime/v.duration*1000:0;$('vpt').textContent=fmt(v.currentTime)}
scene.onBeforeRenderObservable.add(vpTick);
['pointerdown','pointerup','mousedown','mouseup','click','dblclick','touchstart','wheel'].forEach(ev=>$('vp').addEventListener(ev,e=>e.stopPropagation()));
const vidK=()=>VB.k||VB.last;const vidV=()=>{const k=vidK();return k&&VT[k.id]&&VT[k.id].video};
function vidFrame(k){if(!k||k.wall<0)return;if(VISITE.tableau!==k||!VISITE.cadre||Math.hypot(cam.position.x-VISITE.cadre.x,cam.position.z-VISITE.cadre.z)>.7)toWork(k)}
$('vpp').onclick=()=>{const v=vidV();if(!v)return;vidFrame(vidK());if(v.paused||v.ended)v.play().catch(refusLecture);else v.pause()};
$('vpst').onclick=()=>{const v=vidV();if(!v)return;v.pause();try{v.currentTime=0}catch(_){signale('œuvres',_)}};
$('vpm').onclick=()=>{const v=vidV();if(v)v.muted=!v.muted};
$('vpv').oninput=e=>{VB.vol=e.target.value/100;const v=vidOf();if(v)v.muted=false};
$('vps').oninput=e=>{VB.drag=1;const v=vidOf();if(v&&v.duration)v.currentTime=e.target.value/1000*v.duration};$('vps').onchange=()=>VB.drag=0;
$('vpi').onclick=()=>{if(VB.k)showCard(VB.k)};

/* ===== v48 : appareil (ordinateur / tablette / smartphone) et gestes tactiles ===== */
const PIN={on:false,t:0},LT={t:-1e9,x:0,y:0},FOV0=1;let DEVF=(new URLSearchParams(location.search).get('appareil')||'').toLowerCase(),DEV='desktop';
const devAuto=()=>{let c=false;try{c=matchMedia('(pointer:coarse)').matches}catch(_){signale('visite',_)}if(!c)return'desktop';return Math.min(screen.width||innerWidth,screen.height||innerHeight)<600?'phone':'tablet'};
const DEVM={tel:'phone',telephone:'phone',smartphone:'phone',phone:'phone',tablette:'tablet',tablet:'tablet',ordi:'desktop',ordinateur:'desktop',desktop:'desktop'};
const setDev=d=>{DEVF=d||'';DEV=DEVM[DEVF]||devAuto();['desktop','tablet','phone'].forEach(k=>document.body.classList.toggle('dev-'+k,k===DEV));return DEV};
setDev(DEVF);addEventListener('orientationchange',()=>setTimeout(()=>setDev(DEVF),300));
{const cv=$('c'),P=new Map(),clampF=f=>Math.max(.3,Math.min(1.25,f));let d0=1,f0=FOV0,det=false;
 const dist=()=>{const a=[...P.values()];return Math.max(10,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y))};
 cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(P.size===2){PIN.on=true;PIN.t=performance.now();d0=dist();f0=cam.fov;VISITE.changer({glisse:null,but:null,cap:null});if(!det){det=true;try{cam.detachControl(cv)}catch(_){signale('visite',_)}}}},true);
 cv.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(PIN.on&&P.size>=2){VISITE.changer({champVoulu:cam.fov=clampF(f0*d0/dist())});PIN.t=performance.now()}},true);
 const up=e=>{if(!P.delete(e.pointerId))return;if(PIN.on||det)PIN.t=performance.now();if(P.size<2)PIN.on=false;if(P.size===0&&det){det=false;try{cam.attachControl(cv,true)}catch(_){signale('visite',_)}}};
 ['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,up,true));
  $('rcb').onclick=()=>$('ctr').onclick();
 $('pnavP').onclick=()=>stepW(-1);$('pnavN').onclick=()=>stepW(1);
 if(/[?&]debug/.test(location.search)){const d=document.createElement('pre');d.style.cssText='position:fixed;left:6px;top:6px;z-index:calc(var(--z-modal) + 5);background:#000c;color:#0f0;font:11px/1.3 monospace;padding:6px;max-width:94vw;white-space:pre-wrap;pointer-events:none';document.body.appendChild(d);const er=[];addEventListener('error',e=>er.push(String(e.message).slice(0,80)));
  setInterval(()=>{const g=id=>{const e=$(id);if(!e)return'absent';const b=e.getBoundingClientRect();return getComputedStyle(e).display+' '+Math.round(b.left)+','+Math.round(b.top)+' '+Math.round(b.width)+'x'+Math.round(b.height)};d.textContent=['DEV '+DEV+' mode '+EDITION.mode,'works '+EXPO.tableaux.length+' win '+innerWidth+'x'+innerHeight,'pnav '+g('pnav'),'rcb '+g('rcb'),'wnav '+g('wnav'),'ecart horizontal '+(()=>{try{const m=exNow();return m?Math.round(m.ex)+' px':'-'}catch(e){return 'err'}})()+' | recentrage '+VISITE.recentrage+' | goal '+!!VISITE.but+' | yaw '+(VISITE.cap!==null)+' | ey '+(()=>{try{const m=exNow();return m?Math.round(m.ey):'-'}catch(e){return 'err'}})()+' | pinch '+PIN.on+' | fd '+!!VISITE.glisse,'signalés '+(Object.entries(signale.nb).map(([k,n])=>k+' '+n).join(' | ')||'aucun'),'err '+er.join(' | ')].join('\n')},700)}
setTimeout(()=>{try{updNav()}catch(e){signale('visite',e)}},600);addEventListener('resize',()=>{try{updNav()}catch(e){signale('visite',e)}});
 let dn=null;
 const dblTap=e=>{const r=cv.getBoundingClientRect(),p=scene.pick(e.clientX-r.left,e.clientY-r.top),w=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.work;if(!w||w.video||w.wall<0)return;
   const framed=VISITE.tableau===w&&!VISITE.but&&VISITE.cadre&&Math.hypot(cam.position.x-VISITE.cadre.x,cam.position.z-VISITE.cadre.z)<.7;
   if(framed)VISITE.changer({champVoulu:VISITE.champVoulu>.8?.55:VISITE.champ});else{tour(0);toWork(w,true)}};
 cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;const n=performance.now();dn={t:n,x:e.clientX,y:e.clientY,id:e.pointerId};if(n-LT.t<450)clearTimeout(LT.ct)},true);
 cv.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'||!dn||dn.id!==e.pointerId)return;const n=performance.now(),tap=n-dn.t<350&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<18&&!PIN.on&&n-PIN.t>400;dn=null;if(!tap||EDITION.mode!=='visit')return;
   if(n-LT.t<450&&Math.hypot(e.clientX-LT.x,e.clientY-LT.y)<50){LT.t=-1e9;clearTimeout(LT.ct);dblTap(e)}else{LT.t=n;LT.x=e.clientX;LT.y=e.clientY}},true);
 /* recentrage horizontal mesuré à l'écran (smartphone / tablette) : après l'arrivée devant un tableau, on compare la position réelle du tableau au centre de la zone visible */
 const exNow=()=>{const w=VISITE.tableau;if(!w||w.wall<0||w.video)return null;const q=pos(w.wall,w.a,w.y),rc=cv.getBoundingClientRect(),rw=eng.getRenderWidth(),rh=eng.getRenderHeight(),vp=cam.viewport.toGlobal(rw,rh),
   Pj=BABYLON.Vector3.Project(V(q[0],q[1],q[2]),BABYLON.Matrix.Identity(),scene.getTransformMatrix(),vp);
  if(!(Pj.z>0&&Pj.z<1))return null;const vv=window.visualViewport,L=Math.max(rc.left,vv?vv.offsetLeft:0),R=Math.min(rc.right,vv?vv.offsetLeft+vv.width:innerWidth);
  const T=rc.top,B=Math.min(rc.bottom,vv&&vv.height?vv.offsetTop+vv.height:innerHeight),ey=rc.top+Pj.y*rc.height/rh-(T+B)/2;
  return {d:Math.hypot(cam.position.x-q[0],cam.position.z-q[2])||1,ex:rc.left+Pj.x*rc.width/rw-(L+R)/2,ey:isFinite(ey)?ey:0,fy:(rc.height/2)/Math.tan(cam.fov/2)}};
 let pS=0,pT=-1,t0=0,stk=0,lx=0,lz=0;
 scene.onBeforeRenderObservable.add(()=>{if(!VISITE.recentrage||DEV==='desktop'){pS=0;return}const w=VISITE.tableau;if(!w||w.wall<0||w.video){VISITE.changer({recentrage:0});return}
  const now=performance.now();/* v141 : chronomètre anti-blocage remis à zéro à chaque nouveau tableau visé */if(!pS||pT!==TWs){pS=1;pT=TWs;t0=now;stk=0;lx=cam.position.x;lz=cam.position.z}
  /* anti-blocage : si un déplacement, un geste ou une rotation ne se termine jamais, on les lève pour pouvoir recentrer */
  if(!P.size){if(PIN.on&&now-PIN.t>800)PIN.on=false;VISITE.changer({glisse:null})}
  if(VISITE.but){const mv=Math.hypot(cam.position.x-lx,cam.position.z-lz);lx=cam.position.x;lz=cam.position.z;stk=mv<.0005?stk+1:0;if(stk>40||now-t0>7000){VISITE.changer({but:null});stk=0}}
  if(VISITE.cap!==null&&now-t0>5000)VISITE.changer({cap:null});
  if(VISITE.but||VISITE.cap!==null||PIN.on||VISITE.glisse)return;
  const m=exNow();if(!m){VISITE.changer({recentrage:0});return}
  /* vertical : on attend que l'inclinaison et la hauteur de la caméra aient fini de glisser, puis on corrige l'écart mesuré */
  if(Math.abs(VISITE.inclinaison-cam.rotation.x)>.008||Math.abs(VISITE.hauteur-cam.position.y)>.01){if(VISITE.compterRecentrage()>400)VISITE.changer({recentrage:0});return}
  if((Math.abs(m.ex)<1.5&&Math.abs(m.ey)<1.5)||VISITE.compterRecentrage()>260){VISITE.changer({recentrage:0});return}
  if(Math.abs(m.ex)>=1.5){const sh=(m.ex/m.fy)*m.d*.35,y=cam.rotation.y,nx=cam.position.x+Math.cos(y)*sh,nz=cam.position.z-Math.sin(y)*sh;if(inRoom(nx,nz)){cam.position.x=nx;cam.position.z=nz}else cam.rotation.y+=Math.atan(m.ex/m.fy)*.3}
  /* on corrige la hauteur des yeux (et non l'inclinaison) : le tableau reste droit, sans déformation */
  if(Math.abs(m.ey)>=1.5)VISITE.changer({hauteur:Math.max(.5,Math.min(3,VISITE.hauteur-(m.ey/m.fy)*m.d*.6))})});
 cv.addEventListener('pointerdown',()=>{VISITE.changer({recentrage:0})},true);
 /* trackpad : pincement (Chrome/Firefox = molette + Ctrl ; Safari = événements gesture) ; bloque aussi le zoom de la page sur iPhone/iPad */
 let gs=FOV0;
 ['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>{e.preventDefault();if(e.target!==cv)return;if(t==='gesturestart')gs=cam.fov;else if(t==='gesturechange'&&e.scale)VISITE.changer({champVoulu:cam.fov=clampF(gs/e.scale)})},{passive:false}));
 scene.onBeforeRenderObservable.add(()=>{if(!PIN.on&&VISITE.but)VISITE.changer({champVoulu:VISITE.champ});const d=VISITE.champVoulu-cam.fov;if(Math.abs(d)>.002)cam.fov+=d*.18;else if(d)cam.fov=VISITE.champVoulu});
}

/* devant un tableau, les yeux sont à la hauteur de son centre ; ils reviennent à 1,70 m quand le visiteur se remet à marcher ou à tourner, jamais sur un simple clic (le tableau descendait à l'écran quand on ouvrait sa fiche) */
const yeuxMarche=VISITE.regarderDroit;let appui=null;
scene.onPointerObservable.add(pi=>{const ev=pi.event;if(PIN.on){appui=null;return}
  if(pi.type===BABYLON.PointerEventTypes.POINTERMOVE&&appui&&Math.hypot(ev.clientX-appui.x,ev.clientY-appui.y)>5){appui=null;yeuxMarche()}else if(pi.type===BABYLON.PointerEventTypes.POINTERUP)appui=null;
  if(pi.type===BABYLON.PointerEventTypes.POINTERDOWN){if(EDITION.auMur||EDITION.auSol)return;const p=scene.pick(scene.pointerX,scene.pointerY);if(!(ev.pointerType==='touch'&&p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.work))appui={x:ev.clientX,y:ev.clientY};
    if(ev.button===2||ev.shiftKey)VISITE.changer({glisse:{x:ev.clientX,y:ev.clientY,m:'pan'}});else if(p.hit&&p.pickedMesh===SALLE.geo?.sol)VISITE.changer({glisse:{x:ev.clientX,y:ev.clientY,m:'floor'}});
    if(VISITE.glisse){cam.detachControl($('c'));VISITE.arreter()}}
  else if(pi.type===BABYLON.PointerEventTypes.POINTERMOVE&&VISITE.glisse){const dx=ev.clientX-VISITE.glisse.x,dy=ev.clientY-VISITE.glisse.y,f=cam.getDirection(V(0,0,1));VISITE.glisse.x=ev.clientX;VISITE.glisse.y=ev.clientY;f.y=0;f.normalize();
    if(VISITE.glisse.m==='floor'){cam.rotation.y+=dx*.004;cam.cameraDirection.addInPlace(f.scale(-dy*.0035))}
    else{const r=cam.getDirection(V(1,0,0));r.y=0;r.normalize();cam.cameraDirection.addInPlace(r.scale(-dx*.0035)).addInPlace(f.scale(-dy*.0035))}}
  else if(pi.type===BABYLON.PointerEventTypes.POINTERUP&&VISITE.glisse){VISITE.changer({glisse:null});cam.attachControl($('c'),true)}});
$('c').addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey){VISITE.changer({champVoulu:cam.fov=Math.max(.3,Math.min(1.25,cam.fov*Math.exp(e.deltaY*.01)))});return}const f=cam.getDirection(V(0,0,1));f.y=0;f.normalize();cam.cameraDirection.addInPlace(f.scale(-e.deltaY*.0012));VISITE.changer({but:null,cap:null,hauteur:1.7})},{passive:false});
$('c').addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('resize',()=>{eng.resize();if(DEV!=='desktop'&&VISITE.tableau&&!VISITE.but)VISITE.changer({recentrage:1})});
eng.setHardwareScalingLevel(BASE);let hs=1;const netteteNormale=()=>{hs=1};setInterval(()=>{const f=eng.getFps();if(window._g3dRepos&&window._g3dRepos())return;if(f<28&&hs<1.6){hs+=.2;eng.setHardwareScalingLevel(BASE*hs)}else if(f>56&&hs>1){hs=Math.max(1,hs-.1);eng.setHardwareScalingLevel(BASE*hs)}},1000);

/* ===== Plan de situation du visiteur ===== */
const mmc=$('mm').getContext('2d');let mmT=0;const refaireMiniPlan=()=>{mmT=0};
function mmMap(){const {x0,x1,z0,z1}=bboxOf(SALLE.geo.pts),bw=x1-x0||1,bh=z1-z0||1,sc=Math.min(184/bw,134/bh),ox=8+(184-bw*sc)/2,oy=8+(134-bh*sc)/2;
  return {X:x=>ox+(x-x0)*sc,Z:z=>150-oy-(z-z0)*sc,sc,x0,z0,ox,oy}}
apresImage(()=>{const t=performance.now();if(t-mmT<100)return;mmT=t;const M=mmMap(),c=mmc;c.clearRect(0,0,200,150);c.fillStyle='rgba(255,255,255,.92)';c.fillRect(0,0,200,150);
  /* v132 : plan de navigation = toutes les structures 3D en plan simplifié (murs épais, ouverture, fenêtres, colonnes et volumes, socles, mobilier) */
  const poly=(p,close=true)=>{c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](M.X(q[0]),M.Z(q[1])));if(close)c.closePath()},WC='#3a3d42',WT=Math.max(2,.2*M.sc);
  const rr=(x,z,w,d,ry)=>{const C=Math.cos(ry||0),Sn=Math.sin(ry||0);return [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[x+a*C+b*Sn,z-a*Sn+b*C])};
  c.save();c.lineJoin='miter';c.miterLimit=6;
  if(S.solid&&S.plan){poly(SALLE.geo.pts);c.fillStyle='#eef0f2';c.fill()}
  else{poly(SALLE.geo.pts);c.strokeStyle=WC;c.lineWidth=WT*2;c.stroke();
    if(SALLE.geo.gap){const g=SALLE.geo.gap,e=g.e,P=t=>[e.m[0]+e.d[0]*t,e.m[1]+e.d[1]*t];c.lineCap='butt';c.strokeStyle='#fff';c.lineWidth=WT*2+3;poly([P(g.a-g.W/2),P(g.a+g.W/2)],false);c.stroke()}
    poly(SALLE.geo.pts);c.fillStyle='#eef0f2';c.fill()}
  /* v133 : toutes les formes construites (colonnes, cloisons, volumes ajoutés dans la salle ou formes pleines) d'après les murs réellement bâtis en 3D */
  {const LO={};SALLE.geo.E.forEach(e=>{if(e.ol)return;(LO[e.o]=LO[e.o]||[]).push([e.m[0]-e.d[0]*e.len/2,e.m[1]-e.d[1]*e.len/2])});Object.values(LO).forEach(p=>{if(p.length<2)return;poly(p);c.fillStyle=WC;c.fill();c.strokeStyle=WC;c.lineWidth=1;c.stroke()})}
  (SALLE.geo.WIN||[]).forEach(w=>{const e=SALLE.geo.E[w.wall];if(!e||w.t)return;if(w.o){/* ouverture ajoutée : le mur est blanc à cet endroit */const Q=t=>[e.m[0]+e.d[0]*t,e.m[1]+e.d[1]*t];c.lineCap='butt';c.strokeStyle='#fff';c.lineWidth=WT*2+3;poly([Q(w.a-w.hw),Q(w.a+w.hw)],false);c.stroke();return}const P=t=>[e.m[0]+e.d[0]*t-e.n[0]*.1,e.m[1]+e.d[1]*t-e.n[1]*.1];c.lineCap='butt';c.strokeStyle='#8fcbef';c.lineWidth=Math.max(2,WT*.7);poly([P(w.a-w.hw),P(w.a+w.hw)],false);c.stroke()});
  EXPO.cubes.forEach(b=>{poly(rr(b.x,b.z,b.w/100,b.d/100,b.ry));c.fillStyle='#a9adb3';c.fill();c.strokeStyle='#6b6f75';c.lineWidth=1;c.stroke()});
  EXPO.meubles.forEach(k=>{/* v186 : couleur de la famille du meuble (comme dans le plan 2D) */const _F=window.pxFurnCol?pxFurnCol(k):'#b98a6e',_S=MOBILIER2D.teintes;c.fillStyle=_F;c.strokeStyle=_S?(_S.lum(_F)>.78?'#5c636a':_S.mix(_F,'#000',.45)):'#6e4a38';c.lineWidth=1.2;
    if((k.k==='t'&&k.sh==='round')||k.k==='tr'){const _r=k.k==='tr'?((RZK&&RZK.tr?RZD(k)[0]:.8)/2):(k.tw||.8)/2;c.beginPath();c.arc(M.X(k.x),M.Z(k.z),Math.max(2,_r*M.sc),0,7);c.fill();c.stroke();return}
    const _rz=RZK&&RZK[k.k]?RZD(k):null,w=_rz?_rz[0]:k.k==='t'?(k.tw||1.2):k.k==='f'?.72:.5,d=_rz?_rz[1]:k.k==='t'?(k.td||.8):k.k==='f'?.8:.5;poly(rr(k.x,k.z,w,d,k.ry));c.fill();c.stroke()});
  c.restore();
  EXPO.tableaux.forEach(k=>{if(k.wall<0)return;const [px,,pz]=pos(k.wall,k.a,k.y),n=nO(k.wall);c.fillStyle=k.id===CHOIX.tableau?'#2a3d9c':'#c0392b';c.fillRect(M.X(px+n[0]*.1)-3,M.Z(pz+n[1]*.1)-3,6,6)});
  const ici=CAMERA.lieu();c.save();c.translate(M.X(ici.x),M.Z(ici.z));c.rotate(ici.cap);c.fillStyle='#1a5fd6';c.beginPath();c.moveTo(0,-9);c.lineTo(6,6);c.lineTo(-6,6);c.closePath();c.fill();c.restore()});
/* v86 : plan de situation : glisser = déplacer la caméra, molette = tourner le regard, clic = s'y rendre */
const MMD={p:null,drag:0};
{const mm=$('mm'),TC="url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke-linecap='round'><circle cx='12' cy='12' r='7' stroke='%23fff' stroke-width='4'/><path d='M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4' stroke='%23fff' stroke-width='4'/><circle cx='12' cy='12' r='7' stroke='%231a5fd6' stroke-width='2'/><circle cx='12' cy='12' r='2.2' fill='%231a5fd6'/><path d='M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4' stroke='%231a5fd6' stroke-width='2'/></svg>\") 9 9, crosshair";mm.style.cursor=TC;mm.style.touchAction='none';
 const toW=e=>{const r=mm.getBoundingClientRect(),M=mmMap();return {x:((e.clientX-r.left)*200/r.width-M.ox)/M.sc+M.x0,z:(150-M.oy-(e.clientY-r.top)*150/r.height)/M.sc+M.z0}};
 mm.addEventListener('pointerdown',e=>{MMD.p={id:e.pointerId,x:e.clientX,y:e.clientY,mv:0};MMD.drag=0;try{mm.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}e.preventDefault();e.stopPropagation()});
 mm.addEventListener('pointermove',e=>{const P=MMD.p;if(!P||P.id!==e.pointerId)return;if(!P.mv&&Math.hypot(e.clientX-P.x,e.clientY-P.y)<3)return;P.mv=1;MMD.drag=1;
   /* v134 : la caméra suit le doigt / la souris, et se colle au point libre le plus proche quand on passe sur un mur ou une forme */
   const q=toW(e),p=inRoom(q.x,q.z)?q:MODULES.libreAutour(q.x,q.z,inRoom,{de:.1,a:1.6,pas:.1,rayons:24});
   if(p){try{tour(0)}catch(e){signale('arrêt de la visite',e)}VISITE.arreter();CAMERA.poser(p.x,p.z);VISITE.changer({place:{x:p.x,z:p.z}})}mmT=0});
 ['pointerup','pointercancel'].forEach(t=>mm.addEventListener(t,e=>{if(MMD.p&&MMD.p.id===e.pointerId)MMD.p=null}));
 mm.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();VISITE.changer({cap:null});CAMERA.orienter(CAMERA.lieu().cap+(e.deltaY||e.deltaX)*.004);mmT=0},{passive:false})}
$('mm').onclick=e=>{if(MMD.drag){MMD.drag=0;return}const r=$('mm').getBoundingClientRect(),M=mmMap(),x=((e.clientX-r.left)*200/r.width-M.ox)/M.sc+M.x0,z=(150-M.oy-(e.clientY-r.top)*150/r.height)/M.sc+M.z0;if(inRoom(x,z))jumpTo(x,z)};
/* caméra posée ailleurs : le plan se redessine sans attendre */
APRES.place.push(refaireMiniPlan);

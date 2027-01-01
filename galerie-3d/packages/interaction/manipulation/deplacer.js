/* tableau tenu par la souris : il suit le pointeur sur les murs */
function dragMove(){const p=scene.pick(scene.pointerX,scene.pointerY,m=>m.metadata&&m.metadata.wall!==undefined);if(!p.hit)return;
  const wi=p.pickedMesh.metadata.wall,pt=p.pickedPoint;const E=SALLE.geo.E[wi];let a=(pt.x-E.m[0])*E.d[0]+(pt.z-E.m[1])*E.d[1],y=pt.y;EDITION.compterMouvement();
  if(T.snap){a=Math.round(a*10)/10;y=Math.round(y*10)/10;if(Math.abs(y-1.5)<.15)y=1.5}
  /* un tableau d'une pile emmène la pile entière */const w=EXPO.tableaux.includes(EDITION.auMur)?bloc(EDITION.auMur):null;if(w){a+=w.a-EDITION.auMur.a;y+=w.y-EDITION.auMur.y}
  const A=EDITION.auMur.slotc?{w:EDITION.auMur.w/200,h:0}:w?hx(w):{w:EDITION.auMur.w/200,h:(EDITION.auMur.h||0)/200},lim=Math.max(0,bordMur(wi,A.w));a=Math.max(-lim,Math.min(lim,a));y=bornerY(Math.max(.6,Math.min(SALLE.hauteur-.4,y)),A.h);
  if(EDITION.auMur.slotc){const c=EDITION.auMur.slotc;c.wall=wi;c.a=a;c.y=y;buildCrosses();return}const o=w||EDITION.auMur;if(w){const fa=freeA(w,wi,a,y,lim);if(fa===null)return;a=fa}if(w&&DX.w!==w)dxBind(w);if(DX.c&&DX.w===w){DX.c.wall=wi;DX.c.a=a;DX.c.y=y}o.wall=wi;o.a=a;o.y=y;(o.m instanceof Array?o.m:[o]).forEach(k=>{place(k);placeLbl(k)});if(EDITION.auMur.id===CHOIX.tableau)buildSelGuides();if(T.rulers){$('rul').hidden=false;$('rul').textContent=`Mur ${wi+1} · position ${a.toFixed(2)} m · hauteur du centre ${Math.round(y*100)} cm`}if(EDITION.auMur.id===CHOIX.tableau)$('e_y').value=Math.round(EDITION.auMur.y*100)}
/* Plan 2D : déplace ensemble les objets L = [[objet, x, z]…]. Comme en 3D, un objet ne traverse pas les murs : visé trop loin, le groupe glisse le long du mur ou s'arrête. Déjà dehors, il reste libre, pour pouvoir rentrer. Rend faux si le déplacement est bloqué */
function deplacerAuSol(L){const T=HL(),bon=(fx,fz)=>L.every(([o,x,z])=>{const nx=fx?x:o.x,nz=fz?z:o.z;return !auSol(o.x,o.z,T)||auSol(nx,nz,T)}),q=[[1,1],[1,0],[0,1]].find(([a,b])=>bon(a,b));if(!q)return false;
  L.forEach(([o,x,z])=>{if(q[0])o.x=x;if(q[1])o.z=z});return !!(q[0]&&q[1])}
/* Point du sol (y = 0) sous le pointeur : intersection du rayon de la caméra avec le plan du sol */
function groundPt(){const r=scene.createPickingRay(scene.pointerX,scene.pointerY,BABYLON.Matrix.Identity(),cam);if(r.direction.y>=-1e-4)return null;const t=-r.origin.y/r.direction.y;if(t>40)return null;return {x:r.origin.x+r.direction.x*t,z:r.origin.z+r.direction.z*t}}
/* Déplacer l'objet saisi : les meubles à fiche (RZK) glissent par pas de 5 cm sans sortir de la salle ; chaises, tables simples et cubes suivent la règle d'origine */
function moveChair(){const g=groundPt();if(!g||!EDITION.auSol)return;EDITION.compterMouvement();if(RZK&&RZK[EDITION.auSol.k]&&!EXPO.cubes.includes(EDITION.auSol))return glisserMeuble(EDITION.auSol,g);/* v145 : un objet est un cube seulement s'il est dans la liste des cubes (le banc cuir a aussi un champ w = liseré chêne, il était pris pour un cube et disparaissait) */const isB=EXPO.cubes.includes(EDITION.auSol);
  let x=Math.round((g.x+dragOff.x)*10)/10,z=Math.round((g.z+dragOff.z)*10)/10,best=null;
  SALLE.geo.E.forEach(e=>{const dn=(x-e.m[0])*e.n[0]+(z-e.m[1])*e.n[1],da=(x-e.m[0])*e.d[0]+(z-e.m[1])*e.d[1];if(dn>=-.1&&dn<.7&&Math.abs(da)<e.len/2&&(!best||dn<best.dn))best={e,dn,da}});
  let ry=EDITION.auSol.ry;if(best&&!isB){const e=best.e;x=e.m[0]+e.d[0]*best.da+e.n[0]*.4;z=e.m[1]+e.d[1]*best.da+e.n[1]*.4;ry=Math.atan2(-e.n[0],-e.n[1])}
  /* un objet ne traverse pas les murs : visé trop loin, il glisse le long du mur ou s'arrête (avant : il partait à 15 m derrière, invisible). Déjà dehors, il reste libre, pour pouvoir rentrer */
  const dans=(x,z)=>ptIn(x,z,SALLE.geo.pts);if(!dans(x,z)&&dans(EDITION.auSol.x,EDITION.auSol.z)){if(dans(x,EDITION.auSol.z))z=EDITION.auSol.z;else if(dans(EDITION.auSol.x,z))x=EDITION.auSol.x;else return}
  if(isB){EDITION.auSol.x=x;EDITION.auSol.z=z;EDITION.auSol._n.position.set(x,EDITION.auSol.h/200,z);if(EDITION.auSol._s)EDITION.auSol._s.position.set(x,.004,z);$('eb_x').value=x;$('eb_z').value=z;return}
  EDITION.auSol.ry=ry;EDITION.auSol.x=x;EDITION.auSol.z=z;placeChair(EDITION.auSol)}
function glisserMeuble(c,g){const x=Math.round((g.x+dragOff.x)*20)/20,z=Math.round((g.z+dragOff.z)*20)/20;if(!isFinite(x)||!isFinite(z)||Math.hypot(x-c.x,z-c.z)>3)return;
  const D=RZD(c),hw=D[0]/2,hd=D[1]/2,cs=Math.cos(c.ry),sn=Math.sin(c.ry),ok=[[0,0],[hw,hd],[-hw,hd],[hw,-hd],[-hw,-hd]].every(([u,v])=>{try{return inRoom(x+u*cs+v*sn,z-u*sn+v*cs)}catch(_){return true}});
  if(!ok)return;c.x=x;c.z=z;placeChair(c)}
const rot=d=>{if(CHOIX.meuble){CHOIX.meuble.ry+=d;placeChair(CHOIX.meuble)}else if(CHOIX.cube){CHOIX.cube.ry=(+CHOIX.cube.ry||0)+d;buildBlocks();fillBlock()}};
$('rl').onclick=$('eb_rl').onclick=()=>rot(-Math.PI/12);$('rr').onclick=$('eb_rr').onclick=()=>rot(Math.PI/12);
$('cd').onclick=()=>{EXPO.retirer(CHOIX.meuble);CHOIX.oublier('meuble');buildChairs();syncPanel()};
$('ac').onclick=()=>{const VT=viewTarget(),e=VT.e,a=VT.a;
  poserMeuble({id:'c'+Date.now(),x:e.m[0]+e.d[0]*a+e.n[0]*.4,z:e.m[1]+e.d[1]*a+e.n[1]*.4,ry:Math.atan2(-e.n[0],-e.n[1])})};
$('af').onclick=()=>{const VT=viewTarget(),e=VT.e,a=VT.a;poserMeuble({id:'c'+Date.now(),k:'f',x:e.m[0]+e.d[0]*a+e.n[0]*.5,z:e.m[1]+e.d[1]*a+e.n[1]*.5,ry:Math.atan2(-e.n[0],-e.n[1])})};
/* Suppr efface aussi un meuble ou un cube, comme un tableau ou un texte (le plan 2D a sa propre touche Suppr) */
addEventListener('keydown',e=>{if((e.key==='Delete'||e.key==='Backspace')&&EDITION.mode==='edit'&&(CHOIX.meuble||CHOIX.cube)&&$('plx').hidden&&!inField(e)){e.preventDefault();$(CHOIX.meuble?'cd':'eb_del').click()}});
addEventListener('keydown',e=>{if(EDITION.mode==='edit'&&(CHOIX.meuble||CHOIX.cube)&&!inField(e)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){if(e.key==='r'||e.key==='R')rot(Math.PI/12)}});
APRES.panneau.push(fillBlock);
function fillBlock(){const b=CHOIX.cube;if(!b)return;$('eb_w').value=b.w;$('eb_h').value=b.h;$('eb_d').value=b.d;$('eb_x').value=b.x;$('eb_z').value=b.z;$('eb_r').value=Math.round((b.ry||0)*180/Math.PI);$('eb_c').value=b.c;$('eb_t').value=b.t||'';$('eb_s').value=b.s||1;$('eb_sl').hidden=!b.t||b.t==='none'}
[['eb_w','w',1],['eb_h','h',1],['eb_d','d',1],['eb_x','x',1],['eb_z','z',1],['eb_r','ry',0],['eb_c','c',2]].forEach(([id,k,t])=>$(id).oninput=e=>{const b=CHOIX.cube;if(!b)return;
  b[k]=t===2?e.target.value:k==='ry'?(+e.target.value||0)*Math.PI/180:(+e.target.value||0);if(k==='w'||k==='h'||k==='d')b[k]=Math.max(5,b[k]);buildBlocks()});
/* position tapée hors de la salle : le cube revient où il était (avant : « 500 » l'envoyait à 500 m, introuvable). Déjà dehors, il reste libre */
{let av=null;const noter=()=>{av=CHOIX.cube&&{b:CHOIX.cube,x:CHOIX.cube.x,z:CHOIX.cube.z}};['eb_x','eb_z'].forEach(id=>{$(id).addEventListener('focus',noter);$(id).addEventListener('change',()=>{const b=CHOIX.cube,dans=q=>ptIn(q.x,q.z,SALLE.geo.pts);
  if(av&&av.b===b&&dans(av)&&!dans(b)){b.x=av.x;b.z=av.z;buildBlocks();fillBlock();notify('Cette position est hors de la salle : le cube reste où il était.')}noter()})})}
$('eb_t').onchange=e=>{const b=CHOIX.cube;if(!b)return;b.t=e.target.value||undefined;buildBlocks();fillBlock();if(b.t==='img'&&!b.im)$('eb_if').click()};
$('eb_s').onchange=e=>{const b=CHOIX.cube;if(!b)return;b.s=Math.max(.2,Math.min(40,+e.target.value||1));buildBlocks();fillBlock()};
$('eb_i').onclick=()=>$('eb_if').click();
$('eb_if').onchange=e=>{const f=e.target.files[0],b=CHOIX.cube;e.target.value='';if(b)fileImg(f,768,.88,src=>{b.im=src;b.t='img';b.c='#ffffff';buildBlocks();fillBlock()})};
$('eb_dup').onclick=()=>{if(CHOIX.cube)dupliquerCube(CHOIX.cube,.6)};
$('eb_del').onclick=()=>{EXPO.retirer(CHOIX.cube);CHOIX.oublier('cube');buildBlocks();syncPanel()};
$('ab').onclick=()=>{const f=cam.getForwardRay(1).direction,b={...MODULES.CUBE_NEUF,id:'b'+Date.now(),x:Math.round((cam.position.x+f.x*2.5)*10)/10,z:Math.round((cam.position.z+f.z*2.5)*10)/10};poserCube(b)};

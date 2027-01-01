/* tableau tenu par la souris : il suit le pointeur sur les murs */
function dragMove(){const p=scene.pick(scene.pointerX,scene.pointerY,m=>m.metadata&&m.metadata.wall!==undefined);if(!p.hit)return;
  const wi=p.pickedMesh.metadata.wall,pt=p.pickedPoint;const E=SALLE.geo.E[wi];let a=(pt.x-E.m[0])*E.d[0]+(pt.z-E.m[1])*E.d[1],y=pt.y;EDITION.compterMouvement();
  if(T.snap)({a,y}=MODULES.aimanter(a,y));
  /* un tableau d'une pile emmène la pile entière */const w=EXPO.tableaux.includes(EDITION.auMur)?bloc(EDITION.auMur):null;if(w){a+=w.a-EDITION.auMur.a;y+=w.y-EDITION.auMur.y}
  const A=EDITION.auMur.slotc?{w:EDITION.auMur.w/200,h:0}:w?hx(w):{w:EDITION.auMur.w/200,h:(EDITION.auMur.h||0)/200},lim=Math.max(0,bordMur(wi,A.w));a=Math.max(-lim,Math.min(lim,a));y=bornerY(Math.max(.6,Math.min(SALLE.hauteur-.4,y)),A.h);
  if(EDITION.auMur.slotc){const c=EDITION.auMur.slotc;c.wall=wi;c.a=a;c.y=y;buildCrosses();return}const o=w||EDITION.auMur;if(w){const fa=freeA(w,wi,a,y,lim);if(fa===null)return;a=fa}if(w&&DX.w!==w)dxBind(w);if(DX.c&&DX.w===w){DX.c.wall=wi;DX.c.a=a;DX.c.y=y}o.wall=wi;o.a=a;o.y=y;(o.m instanceof Array?o.m:[o]).forEach(k=>{place(k);placeLbl(k)});if(EDITION.auMur.id===CHOIX.tableau)buildSelGuides();if(T.rulers){$('rul').hidden=false;$('rul').textContent=`Mur ${wi+1} · position ${a.toFixed(2)} m · hauteur du centre ${Math.round(y*100)} cm`}if(EDITION.auMur.id===CHOIX.tableau)$('e_y').value=Math.round(EDITION.auMur.y*100)}
/* Plan 2D : déplace ensemble les objets L = [[objet, x, z]…]. Comme en 3D, un objet ne traverse pas les murs : visé trop loin, le groupe glisse le long du mur ou s'arrête. Déjà dehors, il reste libre, pour pouvoir rentrer. Rend faux si le déplacement est bloqué */
function deplacerAuSol(L){const T=HL(),q=MODULES.glisser(L.map(([o,x,z])=>({de:{x:+o.x,z:+o.z},vers:{x,z}})),(x,z)=>auSol(x,z,T));if(!q)return false;
  L.forEach(([o,x,z])=>{if(q[0])o.x=x;if(q[1])o.z=z});return q[0]&&q[1]}
/* Point du sol (y = 0) sous le pointeur : intersection du rayon de la caméra avec le plan du sol */
function groundPt(){const r=scene.createPickingRay(scene.pointerX,scene.pointerY,BABYLON.Matrix.Identity(),cam);if(r.direction.y>=-1e-4)return null;const t=-r.origin.y/r.direction.y;if(t>40)return null;return {x:r.origin.x+r.direction.x*t,z:r.origin.z+r.direction.z*t}}
/* meuble ou cube saisi : il garde son écart avec le pointeur */
let dragOff={x:0,z:0};
function saisirAuSol(c){const g=groundPt();dragOff=g?{x:c.x-g.x,z:c.z-g.z}:{x:0,z:0};EDITION.changer({auSol:c,mouvements:0})}
/* Objet tenu par la souris : il glisse au sol sans traverser les murs (déjà dehors, il reste libre, pour pouvoir rentrer). Les meubles à fiche (RZK) avancent par pas
   de 5 cm et restent entiers dans la salle ; chaises et tables simples, par pas de 10 cm, se rangent dos au mur ; cubes, par pas de 10 cm */
function moveChair(){const g=groundPt(),o=EDITION.auSol;if(!g||!o)return;EDITION.compterMouvement();const cube=EXPO.cubes.includes(o),fiche=!cube&&RZK&&RZK[o.k],pas=v=>MODULES.auPas(v,fiche?20:10),x=pas(g.x+dragOff.x),z=pas(g.z+dragOff.z);
  if(fiche){const [l,p]=RZD(o);if(!isFinite(x)||!isFinite(z)||Math.hypot(x-o.x,z-o.z)>3||!MODULES.tientEntier({x,z,ry:o.ry},l,p,inRoom))return;o.x=x;o.z=z}
  else{const mur=cube?null:MODULES.contreMur(SALLE.geo.E,x,z),vers=mur||{x,z},q=MODULES.glisser([{de:o,vers}],(x,z)=>ptIn(x,z,SALLE.geo.pts));if(!q)return;if(mur)o.ry=mur.ry;if(q[0])o.x=vers.x;if(q[1])o.z=vers.z}
  if(cube){o._n.position.set(o.x,o.h/200,o.z);if(o._s)o._s.position.set(o.x,.004,o.z);$('eb_x').value=o.x;$('eb_z').value=o.z}else placeChair(o)}
const rot=d=>{if(CHOIX.meuble){CHOIX.meuble.ry+=d;placeChair(CHOIX.meuble)}else if(CHOIX.cube){CHOIX.cube.ry=(+CHOIX.cube.ry||0)+d;buildBlocks();syncPanel()}};
/* Suppr efface aussi un meuble ou un cube, comme un tableau ou un texte (le plan 2D a sa propre touche Suppr) */
addEventListener('keydown',e=>{if((e.key==='Delete'||e.key==='Backspace')&&EDITION.mode==='edit'&&(CHOIX.meuble||CHOIX.cube)&&$('plx').hidden&&!inField(e)){e.preventDefault();$(CHOIX.meuble?'cd':'eb_del').click()}});
addEventListener('keydown',e=>{if(EDITION.mode==='edit'&&(CHOIX.meuble||CHOIX.cube)&&!inField(e)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){if(e.key==='r'||e.key==='R')rot(Math.PI/12)}});

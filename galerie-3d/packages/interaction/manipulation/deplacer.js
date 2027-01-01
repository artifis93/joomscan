/* un seul objet choisi à la fois (œuvre, texte, cube ou meuble) : sinon deux fiches s'ouvraient l'une sur l'autre, et celle du cube cachait celle du tableau.
   garde : 'tableau', 'texte', 'cube' ou 'meuble', le choix à ne pas toucher */
function unSeulChoisi(garde){if(garde!=='tableau'&&CHOIX.tableau!=null){CHOIX.oublier('tableau');buildWorks()}if(garde!=='texte'&&CHOIX.texte){CHOIX.oublier('texte');buildTexts()}if(garde!=='cube'&&CHOIX.cube){CHOIX.oublier('cube');buildBlocks()}
  if(garde!=='meuble'&&CHOIX.meuble){CHOIX.oublier('meuble');EXPO.meubles.forEach(c=>c._n&&c._n.getChildMeshes().forEach(m=>m.renderOutline=false))}}
function selChair(c){unSeulChoisi('meuble');CHOIX.choisir('meuble',c);tbLoad();efLoad();bN.forEach(m=>m.renderOutline=false);syncPanel()}
/* dans la salle et pas dans un pilier (sans la marge de passage devant les murs) */
const auSol=(x,z,trous=HL())=>ptIn(x,z,SALLE.geo.pts)&&!trous.some(q=>ptIn(x,z,q));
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
/* motif à l'échelle : un mètre de cube = une fois le motif (× répétition), sans étirement, lu à l'endroit sur chaque face */
function uvMetres(m,b){const P=m.getVerticesData('position'),N=m.getVerticesData('normal'),U=[],k=b.s||1,W=b.w/200,H=b.h/200,D=b.d/200;
  for(let i=0;i<P.length;i+=3){const [x,y,z]=[P[i],P[i+1],P[i+2]],[nx,ny,nz]=[N[i],N[i+1],N[i+2]];U.push(k*(Math.abs(nx)>.5?D+z*nx:W+(Math.abs(ny)>.5?x:-x*nz)),k*(Math.abs(ny)>.5?D+z:H+y))}m.setVerticesData('uv',U)}
function buildBlocks(){cubes();etapes('cubes')}
function cubes(){bN.forEach(m=>m.dispose(false,m._propre));vider(bN);/* rend d'abord au cube son ombre d'origine : celle de « Réalisme renforcé » est partagée entre cubes identiques, et l'autre restait en mémoire */bS.forEach(m=>{MODULES.poserOmbre(m);m.dispose(false,true)});vider(bS);
  EXPO.cubes.forEach(b=>{const m=Box({width:b.w/100,height:b.h/100,depth:b.d/100},'blk');m.position.set(b.x,b.h/200,b.z);m.rotation.y=b.ry||0;if(b.t){uvMetres(m,b);m.material=fmMat(b.c,b.t,false,b.im,1)}else m.material=pbr(b.c,.8);
    m._propre=!b.t;/* matière à lui seul : libérée avec lui ; les matières partagées le sont par la fiche des meubles */
    m.checkCollisions=true;m.receiveShadows=true;m.metadata={block:b};b._n=m;bN.push(m);
    const W=b.w/100+1,D2=b.d/100+1,g=BABYLON.MeshBuilder.CreateGround('bs',{width:W,height:D2},scene);g.position.set(b.x,.004,b.z);g.rotation.y=b.ry||0;g.isPickable=false;
    g.material=shMat(softCv(Math.round(W*48),Math.round(D2*48),24,28));b._s=g;bS.push(g);
    if(b===CHOIX.cube){m.renderOutline=true;m.outlineColor=new BABYLON.Color3(.16,.24,.61);m.outlineWidth=.01}});sunList()}
function fillBlock(){const b=CHOIX.cube;if(!b)return;$('eb_w').value=b.w;$('eb_h').value=b.h;$('eb_d').value=b.d;$('eb_x').value=b.x;$('eb_z').value=b.z;$('eb_r').value=Math.round((b.ry||0)*180/Math.PI);$('eb_c').value=b.c;$('eb_t').value=b.t||'';$('eb_s').value=b.s||1;$('eb_sl').hidden=!b.t||b.t==='none'}
function selBlock(b){unSeulChoisi('cube');CHOIX.choisir('cube',b);buildBlocks();syncPanel();fillBlock()}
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

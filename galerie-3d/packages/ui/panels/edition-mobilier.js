/* ===== Boutons du mobilier (ajouter, tourner, supprimer) et fiche du cube ===== */
$('rl').onclick=$('eb_rl').onclick=()=>rot(-Math.PI/12);$('rr').onclick=$('eb_rr').onclick=()=>rot(Math.PI/12);
$('cd').onclick=()=>{EXPO.retirer(CHOIX.meuble);CHOIX.oublier('meuble');buildChairs();syncPanel()};
$('ac').onclick=()=>{const VT=viewTarget(),e=VT.e,a=VT.a;
  poserMeuble({id:'c'+Date.now(),x:e.m[0]+e.d[0]*a+e.n[0]*.4,z:e.m[1]+e.d[1]*a+e.n[1]*.4,ry:Math.atan2(-e.n[0],-e.n[1])})};
$('af').onclick=()=>{const VT=viewTarget(),e=VT.e,a=VT.a;poserMeuble({id:'c'+Date.now(),k:'f',x:e.m[0]+e.d[0]*a+e.n[0]*.5,z:e.m[1]+e.d[1]*a+e.n[1]*.5,ry:Math.atan2(-e.n[0],-e.n[1])})};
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

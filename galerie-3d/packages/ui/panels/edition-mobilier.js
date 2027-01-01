/* ===== Boutons du mobilier (ajouter, tourner, supprimer) ===== */
$('rl').onclick=()=>rot(-Math.PI/12);$('rr').onclick=()=>rot(Math.PI/12);
function retirerMeuble(){EXPO.retirer(CHOIX.meuble);CHOIX.oublier('meuble');buildChairs();syncPanel()}
$('cd').onclick=retirerMeuble;
$('ac').onclick=()=>{const VT=viewTarget(),e=VT.e,a=VT.a;
  poserMeuble({id:'c'+Date.now(),x:e.m[0]+e.d[0]*a+e.n[0]*.4,z:e.m[1]+e.d[1]*a+e.n[1]*.4,ry:Math.atan2(-e.n[0],-e.n[1])})};
$('af').onclick=()=>{const VT=viewTarget(),e=VT.e,a=VT.a;poserMeuble({id:'c'+Date.now(),k:'f',x:e.m[0]+e.d[0]*a+e.n[0]*.5,z:e.m[1]+e.d[1]*a+e.n[1]*.5,ry:Math.atan2(-e.n[0],-e.n[1])})};
$('ab').onclick=()=>{const p=CAMERA.devant(2.5),b={...MODULES.CUBE_NEUF,id:'b'+Date.now(),x:Math.round(p.x*10)/10,z:Math.round(p.z*10)/10};poserCube(b)};

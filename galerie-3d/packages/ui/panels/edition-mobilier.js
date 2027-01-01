/* ===== Boutons du mobilier (ajouter, tourner, supprimer) ===== */
$('rl').onclick=()=>rot(-Math.PI/12);$('rr').onclick=()=>rot(Math.PI/12);
function retirerMeuble(){EXPO.retirer(CHOIX.meuble);CHOIX.oublier('meuble');buildChairs();syncPanel()}
$('cd').onclick=retirerMeuble;
$('ac').onclick=()=>poserMeuble({id:'c'+Date.now(),...placeDevantMur(.4)});
$('af').onclick=()=>poserMeuble({id:'c'+Date.now(),k:'f',...placeDevantMur(.5)});
$('ab').onclick=()=>{const p=CAMERA.devant(2.5),b={...MODULES.CUBE_NEUF,id:'b'+Date.now(),x:Math.round(p.x*10)/10,z:Math.round(p.z*10)/10};poserCube(b)};

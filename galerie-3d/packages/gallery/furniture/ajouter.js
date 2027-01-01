/* Pose dans la salle un article du catalogue (catalogue.ts), devant le mur regardé ; le meuble posé est rendu */
function ajouterMeuble(cle){const A=MODULES.CATALOGUE.find(a=>a.cle===cle);if(!A)return null;
  if(A.sorte==='texte'||A.sorte==='affiche'){newText(A.sorte==='texte'?'text':'poster');return null}
  if(A.sorte==='cube'){const p=CAMERA.devant(2.5),b={...MODULES.CUBE_NEUF,id:'b'+Date.now(),x:Math.round(p.x*10)/10,z:Math.round(p.z*10)/10};poserCube(b);return b}
  const lieu=placeDevantMur(A.recul);if(A.tourne)lieu.ry=Math.random()*6.28;
  /* place prise : une autre au hasard vers le milieu de la salle */
  if(A.libre&&!rzFree(lieu.x,lieu.z,A.libre)){const C=rzCenter(),au=()=>(Math.random()-.5)*6;for(let i=0;i<40;i++){const x=C.cx+au(),z=C.cz+au();if(rzFree(x,z,.8)){Object.assign(lieu,{x,z});break}}}
  const c={id:'c'+Date.now(),...A.modele,...lieu};poserMeuble(c);if(A.message)notify(A.message);return c}

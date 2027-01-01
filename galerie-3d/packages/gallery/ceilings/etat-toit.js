/* État du toit : S.roof est la seule référence, et applyRoofState le seul chemin des réglages du panneau.
   applyRoofState(o)       ajoute les valeurs de o à l'état, puis refait le toit une fois ;
   applyRoofState(o,true)  pendant une saisie ou un glissement : l'état change tout de suite, le toit au plus une fois par image. */
let toitPrevu=0;
function applyRoofState(o,enDirect){S.roof=Object.assign({},S.roof||{t:'none'},o);
  if(enDirect){toitPrevu=toitPrevu||requestAnimationFrame(()=>{toitPrevu=0;buildRoof()});return}
  cancelAnimationFrame(toitPrevu);toitPrevu=0;buildRoof()}
/* salle refaite : son toit, juste après */
APRES.salle.push(()=>setTimeout(()=>{try{buildRoof()}catch(e){signale('toit',e)}},0));

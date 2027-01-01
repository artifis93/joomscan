/* Objets 3D construits et gardés en main : chaque liste est remplie et vidée par la fonction qui construit ces objets ; le rendu (ombres, reflets, repos)
   les lit. Ici, parce qu'elles sont lues dès la première construction de la salle */
/* objets 3D de la salle (murs, sol, plinthes…), remplacés à chaque construction */
const room=[],viderSalle=()=>{room.forEach(n=>n.dispose());room.length=0},oterDeLaSalle=L=>{L.forEach(m=>{const i=room.indexOf(m);if(i>=0)room.splice(i,1);if(!m.isDisposed())m.dispose()})};
/* objets 3D du toit, remplacés à chaque construction. garder : matières partagées, à ne pas libérer avec l'objet */
const roofN=[],viderToit=garder=>{roofN.forEach(m=>{try{m.dispose(false,!garder(m))}catch(e){signale('libération de mémoire',e)}});roofN.length=0};
/* tableaux, projecteurs et leurs cartes d'ombre, cubes et leurs ombres, meubles */
const nodes=[],lights=[],gens=[],bN=[],bS=[],chN=[],vider=(...L)=>{L.forEach(l=>{l.length=0})};
/* images des tableaux et vidéos en place, par numéro d'œuvre */
const TX={},mkTex=u=>{const t=new BABYLON.Texture(u,scene,false,true,BABYLON.Texture.TRILINEAR_SAMPLINGMODE);t.anisotropicFilteringLevel=16;return t};
const VT={};
const sunList=()=>{const l=sunSG.getShadowMap().renderList;l.length=0;roofN.forEach(m=>{if(m.material&&m.material._cs&&m.isEnabled())l.push(m)});/* « Réalisme renforcé » : une œuvre accrochée n'a que son ombre sur le mur (ombres.js) ; ici, elle jetait sa silhouette au sol comme si le soleil traversait le mur */const auMur=OMBRES_PRET&&rzRenforce()?new Set(EXPO.tableaux.filter(k=>k.wall>=0&&!k.cont).map(k=>k._r)):null;[...(auMur?nodes.filter(n=>!auMur.has(n)):nodes),...chN,...bN].forEach(n=>{if(n.getTotalVertices)l.push(n);n.getChildMeshes().forEach(m=>{if(m.isVisible&&m.name!=='cs'&&m.name!=='ds')l.push(m)})});ombresJour()};

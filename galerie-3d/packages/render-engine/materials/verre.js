/* Verres : fenêtres et toits (render-engine/materials/verres.ts), vitrine du mobilier */
const VERRES=MODULES.creerVerres(scene,signale);
const verreVitrine=()=>{const q=rzP('#d8ecf2',.02,0);q.alpha=.17;q.transparencyMode=2;q.environmentIntensity=1.2;q.backFaceCulling=false;q.useAlphaFresnel=true;return q};
/* verre dépoli des lucarnes plates : réglé après le givrage, qui écrit les mêmes champs */
function verreDepoli(givrer){const m=givrer(new BABYLON.StandardMaterial('rsk',scene));m.emissiveColor=new BABYLON.Color3(.3,.32,.35);m.backFaceCulling=false;return m}

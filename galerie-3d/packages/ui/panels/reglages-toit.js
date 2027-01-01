/* Onglet « Toit » : S.roof est la seule référence ; le panneau est rempli à chaque toit refait (TOIT.reglages) */
{const vue=MODULES.monter(document.querySelector('#sf [data-t=toit]'),MODULES.VoletReglages),cur=()=>S.roof||{t:'none'},
  /* une autre forme prend ses valeurs d'origine ; éclairage, images, couleurs choisies et épaisseur restent */
  forme=t=>{const o=cur(),garde=Object.fromEntries(['lt','lc','lj','ti','si','rc','fc','ep','tir'].filter(k=>o[k]!==undefined).map(k=>[k,o[k]]));
   S.roof={...garde,tx:'plaster',sx:'none',by:2.6,bw:11,pm:'solid',rg:0,t,...ROOFPRE[t]};applyRoofState()},
  image=async(ou,f)=>{const l=await lireImg(f);if(!l)return;const d=fitCv(l.im,1024).toDataURL('image/jpeg',.88),o=cur();
   applyRoofState({t:o.t&&o.t!=='none'?o.t:'flat',...(ou==='plafond'?{ti:d,tx:'img'}:{si:d,sx:'img',sc:o.sc||'#ffffff'})})};
 TOIT.reglages=()=>{const toit=cur();vue.afficher(MODULES.voletToit({toit,jour:MODULES.laisseJour(toit),raccord:raccordDefaut(toit),pieces:FERRURE,luminaires:'#1c1d20',halle:HALC,refus:toitRefuse,
   onForme:forme,onReglage:applyRoofState,onImage:image,
   /* la lumière change tout de suite, sans refaire le toit ; les reflets de la salle suivent quand on lâche le curseur */
   onLumiere:lj=>{S.roof={...cur(),lj};lumiereJour()},onLumiereFin:rzEnvRefresh}))};
 TOIT.jour=lumiereJour}
/* en édition, la visite guidée ne déplace plus la vue */
$('mode').onclick=()=>{EDITION.changer({mode:EDITION.mode==='edit'?'visit':'edit'});if(tourT&&EDITION.mode==='edit')tour(0);$('mode').textContent=EDITION.mode==='edit'?'Mode visite':'Mode édition';if(EDITION.mode==='visit'){CHOIX.oublier('tableau','meuble','cube');buildBlocks()}document.body.classList.toggle('edit',EDITION.mode==='edit');if(EDITION.mode!=='edit'&&CHOIX.texte){CHOIX.oublier('texte');buildTexts()}
  $('hint').textContent=EDITION.mode==='edit'?'Cliquez un tableau pour le sélectionner · glissez-le pour le déplacer · Suppr pour l’effacer':HINT0;buildWorks();syncPanel()};

/* l'exposition telle qu'elle est enregistrée (projet : objet, projectText : texte du fichier) */
const projet=()=>MODULES.ecrireFormat({S,SF,chairs:EXPO.meubles,blocks:EXPO.cubes,texts:EXPO.textes,works:EXPO.tableaux}),projectText=()=>JSON.stringify(projet());
/* texte à enregistrer ; trop lourd pour le navigateur : on dit quelles images alléger, et rien n'est perdu */
function texteAEnregistrer(faire=projectText){try{return faire()}catch(e){signale('enregistrement',e);
  /* le navigateur annonce un texte trop long par RangeError ; toute autre erreur a une autre cause, ne pas accuser les images */
  if(!(e instanceof RangeError)){notify('L’exposition n’a pas pu être enregistrée ('+(e&&e.message||e)+'). Annulez la dernière action, puis réessayez. Rien n’est perdu : l’exposition reste ouverte.');return null}
  const L=EXPO.tableaux.map(k=>[(k.title||'Sans titre'),((k.img||'').length*.75/1048576)]).sort((a,b)=>b[1]-a[1]).slice(0,3).filter(x=>x[1]>=.1).map(([t,m])=>'« '+t+' » ('+m.toFixed(m<10?1:0)+' Mo)');
  notify('Exposition trop lourde pour être enregistrée dans un seul fichier. '+(L.length?'Remplacez les images les plus lourdes par des versions réduites : '+L.join(', ')+'.':'Réduisez le nombre d’images.')+' Rien n’est perdu : l’exposition reste ouverte.');return null}}
const enregistrerProjet=()=>{const t=texteAEnregistrer();return t?saveAs(t,S.title||'galerie','Galerie 3D'):Promise.resolve()};
$('sv').onclick=enregistrerProjet;
$('op').onclick=()=>$('jf').click();
/* ouvre un fichier de projet ; rend vrai si l'exposition est ouverte, sinon dit pourquoi */
async function ouvrirFichier(f){  const dire=(m,e)=>{signale('ouverture du projet',e);notify(m+' L’exposition ouverte n’a pas changé.')};let t,j;
  try{t=await patienter('Ouverture du projet…',()=>f.text())}catch(e){return dire('« '+f.name+' » n’a pas pu être lu ('+(f.size/1048576).toFixed(0)+' Mo) : fichier déplacé, ou trop lourd pour cet appareil.',e)}
  try{j=JSON.parse(t)}catch(e){return dire(t.trim()?'« '+f.name+' » est abîmé ou incomplet : reprenez une autre copie de ce projet.':'« '+f.name+' » est vide.',e)}
  /* le travail non enregistré disparaissait sans un mot, sauvegarde automatique comprise */
  if(window._autoSave&&_autoSave.state().ready&&_autoSave.state().dirty&&!await demander('Ouvrir « '+f.name+' » ?','L’exposition ouverte a des modifications qui ne sont pas enregistrées dans un fichier : elles seront perdues.','Ouvrir sans enregistrer'))return;
  try{loadProject(j)}catch(e){dire('« '+f.name+' » n’est pas un projet de la galerie, ou il est abîmé.',e);return}
  /* « Enregistrer » propose le nom du fichier ouvert (avant : celui du projet précédent, qu'on risquait d'écraser) */
  nommerProjet(f.name.replace(/\.json$/i,''));if(window._autoSave)_autoSave.noterDernier(t);return true}
$('jf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)return ouvrirFichier(f)};
/* Ouvrir un projet : une seule fonction, tout ou rien. Le format est dans format.ts. OUVRIR.depart : réglages d'une exposition neuve (ouvrir.js) ;
   OUVRIR.apres : ce qui suit une ouverture réussie. OUVRIR.poser(lu), OUVRIR.refaire() : mettre en place dans la salle l'exposition lue, ou celle qui
   est déjà là (branchés dans core/lifecycle/branchements.js). */
var OUVRIR={apres:[]};
function loadProject(j){if(j&&typeof j==='object'&&MODULES.versionDe(j)>MODULES.FORMAT&&!PUB)notify('Ce projet vient d’une version plus récente de la galerie : certains réglages peuvent manquer. Gardez le fichier d’origine avant d’enregistrer.');j=MODULES.migrer(j);MODULES.verifierFormat(j);const avant={S:JSON.stringify(S),SF:JSON.stringify(SF),works:EXPO.tableaux,chairs:EXPO.meubles,blocks:EXPO.cubes,texts:EXPO.textes};
  try{chargerProjet(j)}catch(e){remettre(avant);throw e}
  OUVRIR.apres.forEach(f=>{try{f()}catch(e){signale('après ouverture',e)}})}
const remplacer=(o,n)=>{Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,n)};
/* chargement échoué en cours de route : l'exposition qui était ouverte revient comme avant */
function remettre(a){try{remplacer(S,JSON.parse(a.S));remplacer(SF,JSON.parse(a.SF));EXPO.remplacer({tableaux:a.works,meubles:a.chairs,cubes:a.blocks,textes:a.texts});CHOIX.oublier('tableau');OUVRIR.refaire()}catch(e){signale('retour à l’exposition précédente',e)}}
function chargerProjet(j){const lu=MODULES.lireFormat(j,Array.isArray(j)?{S,SF,chairs:EXPO.meubles}:JSON.parse(OUVRIR.depart));remplacer(S,lu.S);remplacer(SF,lu.SF);OUVRIR.poser(lu)}

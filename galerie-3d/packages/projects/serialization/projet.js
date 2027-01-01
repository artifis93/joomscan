/* l'exposition telle qu'elle est enregistrée (projet : objet, projectText : texte du fichier) */
const projet=()=>MODULES.ecrireFormat({S,SF,chairs:EXPO.meubles,blocks:EXPO.cubes,texts:EXPO.textes,works:EXPO.tableaux}),projectText=()=>JSON.stringify(projet());
/* texte à enregistrer ; trop lourd pour le navigateur : on dit quelles images alléger, et rien n'est perdu */
function texteAEnregistrer(faire=projectText){try{return faire()}catch(e){signale('enregistrement',e);const L=EXPO.tableaux.map(k=>[(k.title||'Sans titre'),((k.img||'').length*.75/1048576)]).sort((a,b)=>b[1]-a[1]).slice(0,3).filter(x=>x[1]>=.1).map(([t,m])=>'« '+t+' » ('+m.toFixed(m<10?1:0)+' Mo)');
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
   OUVRIR.apres : ce qui suit une ouverture réussie. */
var OUVRIR={apres:[]};
function loadProject(j){if(j&&typeof j==='object'&&MODULES.versionDe(j)>MODULES.FORMAT&&!PUB)notify('Ce projet vient d’une version plus récente de la galerie : certains réglages peuvent manquer. Gardez le fichier d’origine avant d’enregistrer.');j=MODULES.migrer(j);MODULES.verifierFormat(j);const avant={S:JSON.stringify(S),SF:JSON.stringify(SF),works:EXPO.tableaux,chairs:EXPO.meubles,blocks:EXPO.cubes,texts:EXPO.textes};
  try{chargerProjet(j)}catch(e){remettre(avant);throw e}
  OUVRIR.apres.forEach(f=>{try{f()}catch(e){signale('après ouverture',e)}})}
const remplacer=(o,n)=>{Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,n)};
/* chargement échoué en cours de route : l'exposition qui était ouverte revient comme avant */
function remettre(a){try{remplacer(S,JSON.parse(a.S));remplacer(SF,JSON.parse(a.SF));EXPO.remplacer({tableaux:a.works,meubles:a.chairs,cubes:a.blocks,textes:a.texts});CHOIX.oublier('tableau');rebuildAll();syncPanel()}catch(e){signale('retour à l’exposition précédente',e)}}
function chargerProjet(j){const lu=MODULES.lireFormat(j,Array.isArray(j)?{S,SF,chairs:EXPO.meubles}:JSON.parse(OUVRIR.depart));remplacer(S,lu.S);remplacer(SF,lu.SF);try{if(typeof PX!=='undefined'){PX.ms=[];PX.sel=null;PX.ss=[];PX.sw=-1}}catch(e){signale('projet',e)}
  oublierPoses();EXPO.remplacer({tableaux:lu.works,meubles:lu.chairs,cubes:lu.blocks,textes:lu.texts});verifierPiles();try{redresserPlan()}catch(e){signale('sens du plan',e)}Object.keys(TX).forEach(k=>{try{TX[k].dispose()}catch(e){signale('libération de mémoire',e)}delete TX[k]});
  /* R3 (audit Babylon F3) : les œuvres ne sont construites qu'une fois (avant : rebuildAll() les construisait, puis TX était revidé et buildWorks() refait tout : images décodées et lumières créées deux fois) */CHOIX.oublier('tableau','texte');oublierTableau();rebuildAll();syncPanel()}
$('cx').onclick=()=>$('card').hidden=true;
$('fs').onclick=fsT;
$('add').onclick=()=>{EDITION.changer({emplacement:null});$('f').click()};
/* taille d'un tableau ajouté : 60 cm de large, sauf image si haute qu'elle dépasserait du mur (elle tient alors en hauteur, proportions gardées) ; jamais moins de 1 cm */
const tailleDepart=(w,H)=>{const max=200*Math.min(1.5,SALLE.hauteur-1.5)-20,k=Math.min(60,max*w/H);return {w:Math.max(1,k===60?60:Math.round(k*10)/10),h:Math.max(1,k===60?Math.round(60*H/w):max)}};
/* image lue → champs de l'œuvre : JPEG, ou PNG avec son contour si elle est détourée */
const imageOeuvre=im=>{const c=fitCv(im,3200),ct=contour(c);return ct?{cont:ct,t:1.5,img:c.toDataURL('image/png')}:{img:c.toDataURL('image/jpeg',.93)}};
$('f').onchange=async e=>{let files=[...e.target.files];const rates=[],liste=listeNumerotee(files),depart=EDITION.emplacement,suite=[],neufs=[],ecarts=[];e.target.value='';if(liste){files=liste.map(o=>o.f);EDITION.changer({emplacement:null})}
  for(const [i,f] of files.entries()){const l=await lireImg(f,files.length>1?'Lecture de l’image '+(i+1)+' sur '+files.length+'…':undefined);if(patienter.annule)break;if(!l){rates.push(f.name);continue}const im=l.im;
    
    const n=EXPO.tableaux.length,pl=liste?null:EDITION.emplacement||SL().find(z=>!EXPO.tableaux.some(w=>slotMatch(z,w)));EDITION.changer({emplacement:null});const info=liste?liste.find(o=>o.f===f):nomNumerote(f.name);EXPO.tableaux.push({id:'u'+Date.now()+n,title:info.titre,year:'',medium:'',...tailleDepart(im.width,im.height),
      wall:pl?pl.wall:-1,a:pl?pl.a:0,y:pl?pl.y:1.5,f:2.5,m:0,fc:'#141414',...imageOeuvre(im)});{const k=EXPO.tableaux.at(-1);if(!appliquerNom(k,info))ecarts.push(k.title||f.name);neufs.push([k,info.n]);if(liste){suite.push(k);continue}if(pl&&hits(k,k.wall,k.a,k.y)){const fa=freeA(k,k.wall,k.a,k.y,bordMur(k.wall,hx(k).w));if(fa!==null)k.a=fa}if(!pl||hits(k,k.wall,k.a,k.y))placeFree(k)}}
  /* liste numérotée : accrochée d'un coup, une fois toutes les tailles connues */
  const L=suite.filter(k=>EXPO.tableaux.includes(k)),reste=L.length?accrocherSuite(L,depart):0;
  const ecart=ecarts.length?' La taille écrite ne va pas avec l’image ou la hauteur de la salle, à vérifier : '+ecarts.join(', ')+'.':'';if(ecart&&!L.length&&!rates.length)notify(ecart.trim());
  if(L.length&&!rates.length&&!L.some(k=>k.wall<0))notify(L.length+' tableaux accrochés dans l’ordre de leurs numéros.'+(reste?' Place insuffisante sur une seule rangée : les '+reste+' derniers sont posés où il en restait.':'')+ecart);
  if(!$('plx').hidden){try{slotAdopt()}catch(_){signale('projet',_)}}buildWorks();if(remplirLignes(neufs.filter(([k])=>EXPO.tableaux.includes(k)))){buildWorks();syncPanel()}if(!$('plx').hidden){try{pxFill();pxDraw()}catch(_){signale('projet',_)}}
  /* un message remplace le précédent : s'il y a plusieurs fichiers en cause, un seul message les nomme tous */
  if(rates.length>1)notify(rates.length+' fichiers sur '+files.length+' n’ont pas pu être ajoutés : '+rates.join(', ')+(ecart&&'.'+ecart))};

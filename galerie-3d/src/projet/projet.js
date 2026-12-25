/* l'exposition telle qu'elle est enregistrée (projet : objet, projectText : texte du fichier) */
/* FORMAT : numéro du format de fichier. Le changer seulement si un ancien fichier doit être transformé, avec l'étape correspondante dans MIGRATIONS ; un réglage nouveau n'en a pas besoin (il prend sa valeur par défaut) */
const FORMAT=2,MIGRATIONS={/* 1 → 2 : les tirants de la halle portaient le même nom que l'image du plafond (ti) */1:j=>{const R=objet(j.S)&&j.S.roof;if(!R||typeof R.ti!=='boolean')return j;const {ti,...o}=R;return {...j,S:{...j.S,roof:{...o,tir:ti}}}}};
/* fichier d'une version précédente (sans numéro : 1) amené au format actuel, étape par étape ; le fichier reçu n'est pas modifié */
function migrer(j){if(!objet(j))return j;let v=Number.isInteger(j.v)&&j.v>0?j.v:1;if(v>FORMAT&&!PUB)notify('Ce projet vient d’une version plus récente de la galerie : certains réglages peuvent manquer. Gardez le fichier d’origine avant d’enregistrer.');
  for(;v<FORMAT;v++)j=MIGRATIONS[v]?MIGRATIONS[v](j):j;return j}
const projet=()=>({v:FORMAT,S,SF,chairs:chairs.map(({_n,...c})=>c),blocks:blocks.map(({_n,_s,...b})=>b),texts:texts.map(({_r,...t})=>t),works:works.map(({_r,...k})=>k.video?{...k,vsrc:''}:k)}),projectText=()=>JSON.stringify(projet());
/* texte à enregistrer ; trop lourd pour le navigateur : on dit quelles images alléger, et rien n'est perdu */
function texteAEnregistrer(faire=projectText){try{return faire()}catch(e){signale('enregistrement',e);const L=works.map(k=>[(k.title||'Sans titre'),((k.img||'').length*.75/1048576)]).sort((a,b)=>b[1]-a[1]).slice(0,3).filter(x=>x[1]>=.1).map(([t,m])=>'« '+t+' » ('+m.toFixed(m<10?1:0)+' Mo)');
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
  lastSaveName=f.name.replace(/\.json$/i,'');return true}
$('jf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)return ouvrirFichier(f)};
/* Ouvrir un projet : une seule fonction, étapes dans l'ordre (OUVRIR.x fournies par les sections suivantes).
   verifier : refuse un fichier qui n'est pas une exposition, avant de toucher à celle qui est ouverte ; renvoie de quoi la remettre en cas d'échec.
   completer : réglages par défaut pour ce que le fichier ne précise pas. apres : ce qui suit une ouverture réussie. */
var OUVRIR={apres:[]};
/* meuble ou cube d'un fichier abîmé : une valeur illisible (texte à la place d'un nombre, couleur manquante) reprend sa valeur par défaut, au lieu d'empêcher l'ouverture de tout le projet
   ou de rendre l'objet introuvable ; une valeur correcte n'est jamais modifiée. Limites : plus larges que celles des fiches. */
const LIMITES_OBJET={x:[-1e3,1e3],z:[-1e3,1e3],ry:[-1e4,1e4],tw:[.05,20],td:[.05,20],th:[.05,10],sz:[.1,10],L:[.1,20],ph:[.05,5],mh:[.05,10],s:[.05,100],us:[.05,100],ws:[.05,100],trs:[.05,100],brs:[.05,100]},TEINTES=['c','tc','bc','uc','wc'],
  /* cm : w, h, f (cadre), m (passe-partout), t (épaisseur), size ; m : a, y */LIMITES_MUR={a:[-1e3,1e3],y:[-100,100],w:[1,5e3],h:[1,5e3],f:[0,500],m:[0,500],t:[0,500],sc:[.01,100],tr:[0,100],size:[.1,1e3]},
  OEUVRE_NEUVE={w:60,h:60,a:0,y:1.5,f:0,m:0},TEXTE_NEUF={font:'Georgia',size:8,color:'#222222',bg:'#f3efe4',w:120,h:80,a:0,y:1.6},
  CUBE_NEUF={x:0,z:0,w:80,h:80,d:80,ry:0,c:'#d9d9d6'},TABLE_NEUVE={sh:'round',tw:1.2,td:1.2,th:.75,bs:'ped',tc:'#ffffff',tt:'none',bc:'#ffffff',bt:'none'};
function sain(o,def,bornes){const r={...o};for(const k in r){const b=bornes[k];if(b){const n=typeof r[k]==='string'&&r[k].trim()!==''?+r[k]:r[k];if(typeof n==='number'&&isFinite(n))r[k]=Math.max(b[0],Math.min(b[1],n));else delete r[k]}
    else if(TEINTES.includes(k)&&!teinte(r[k]))delete r[k]}
  if(r.mo)r.mo=typeof r.mo==='object'?Object.fromEntries(Object.entries(r.mo).filter(([,m])=>m&&typeof m==='object').map(([k,m])=>[k,sain(m,{},bornes)])):undefined;for(const k in def)if(!(k in r))r[k]=def[k]/* à la fin : l'ordre des champs ne change pas, un projet intact reste identique au caractère près */;return r}
/* même règle pour la salle, les surfaces, les tableaux et les textes : l'élément illisible est écarté, le reste s'ouvre */
const teinte=c=>typeof c==='string'&&/^#[0-9a-f]{3,8}$/i.test(c),objet=o=>!!o&&typeof o==='object'&&!Array.isArray(o),sans=(o,mauvais)=>Object.fromEntries(Object.entries(o).filter(([k,v])=>!mauvais(k,v)));
const salleSaine=S=>sans(S,(k,v)=>['fc','chW','chM'].includes(k)?!teinte(v):k==='door'&&!(objet(v)&&isFinite(v.e)&&isFinite(v.a)&&v.w>0)),surfacesSaines=SF=>Object.fromEntries(Object.entries(SF).filter(([,v])=>objet(v)).map(([k,v])=>[k,teinte(v.c)?v:{...v,c:'#ffffff'}]));
function loadProject(j){j=migrer(j);const remettre=OUVRIR.verifier&&OUVRIR.verifier(j);
  try{if(OUVRIR.completer)j=OUVRIR.completer(j);chargerProjet(j)}catch(e){if(remettre)remettre();throw e}
  OUVRIR.apres.forEach(f=>{try{f()}catch(e){signale('après ouverture',e)}})}
function chargerProjet(j){const nw=Array.isArray(j)?j:j.works;if(!Array.isArray(nw))throw 0;works=nw;['rects','guides','crosses','crossN','off','slotGap','layer','orig','rm','solid','holes','plan','ordAuto','we','weW'].forEach(k=>delete S[k]);S.plan=null;S.planW=12;S.door={e:1,a:0,c:'#d2d5da',w:3.5};try{if(typeof PX!=='undefined'){PX.ms=[];PX.sel=null;PX.ss=[];PX.sw=-1}}catch(e){signale('projet',e)}
  if(objet(j.S))Object.assign(S,salleSaine(j.S));
  if(objet(j.SF)){Object.keys(SF).forEach(k=>delete SF[k]);Object.assign(SF,surfacesSaines(j.SF))}if(j.chairs)chairs=j.chairs;POSES=null;blocks=j.blocks||[];texts=j.texts||[];
  /* fichier incomplet (ancien, modifié à la main) : œuvre ou texte sans mur valide = non accroché ; cube sans taille ni couleur = valeurs par défaut */
  works=works.map(k=>sain(sans(k,(n,v)=>n==='img'?typeof v!=='string':['fc','mc'].includes(n)&&!!v&&!teinte(v)),OEUVRE_NEUVE,LIMITES_MUR));/* sans f ni m, les projecteurs du tableau n'avaient pas de position : tableau invisible et mur sans matière */texts=texts.map(t=>sain(sans(t,(n,v)=>n==='lines'?!Array.isArray(v):['color','bg'].includes(n)&&!teinte(v)),TEXTE_NEUF,LIMITES_MUR));
  [...works,...texts].forEach(k=>{const w=k.wall;k.wall=w!=null&&w!==''&&Number.isInteger(+w)?+w:-1});verifierPiles();blocks=blocks.map(b=>({id:'b'+Math.random().toString(36).slice(2),...sain(b,CUBE_NEUF,{...LIMITES_OBJET,w:[1,5e3],h:[1,5e3],d:[1,5e3]})}));chairs=chairs.map(c=>sain(c,{x:0,z:0,ry:0,...(c.k==='t'?TABLE_NEUVE:{})},LIMITES_OBJET));Object.keys(TX).forEach(k=>{try{TX[k].dispose()}catch(e){signale('libération de mémoire',e)}delete TX[k]});
  /* R3 (audit Babylon F3) : les œuvres ne sont construites qu'une fois (avant : rebuildAll() les construisait, puis TX était revidé et buildWorks() refait tout : images décodées et lumières créées deux fois) */sel=null;selT=null;rebuildAll();syncPanel()}
$('cx').onclick=()=>$('card').hidden=true;
$('fs').onclick=fsT;
$('add').onclick=()=>{pend=null;$('f').click()};
/* taille d'un tableau ajouté : 60 cm de large, sauf image si haute qu'elle dépasserait du mur (elle tient alors en hauteur, proportions gardées) ; jamais moins de 1 cm */
const tailleDepart=(w,H)=>{const max=200*Math.min(1.5,h-1.5)-20,k=Math.min(60,max*w/H);return {w:Math.max(1,k===60?60:Math.round(k*10)/10),h:Math.max(1,k===60?Math.round(60*H/w):max)}};
$('f').onchange=async e=>{const files=[...e.target.files],rates=[];e.target.value='';
  for(const [i,f] of files.entries()){const l=await lireImg(f,files.length>1?'Lecture de l’image '+(i+1)+' sur '+files.length+'…':undefined);if(patienter.annule)break;if(!l){rates.push(f.name);continue}const im=l.im,c=fitCv(im,3200);
    
    const n=works.length,ct=contour(c),pl=pend||SL().find(z=>!works.some(w=>slotMatch(z,w)));pend=null;works.push({id:'u'+Date.now()+n,title:f.name.replace(/\.[^.]+$/,''),year:'',medium:'',...tailleDepart(im.width,im.height),
      wall:pl?pl.wall:-1,a:pl?pl.a:0,y:pl?pl.y:1.5,f:2.5,m:0,fc:'#141414',...(ct?{cont:ct,t:1.5,img:c.toDataURL('image/png')}:{img:c.toDataURL('image/jpeg',.93)})});{const k=works.at(-1);if(pl&&hits(k,k.wall,k.a,k.y)){const fa=freeA(k,k.wall,k.a,k.y,bordMur(k.wall,hx(k).w));if(fa!==null)k.a=fa}if(!pl||hits(k,k.wall,k.a,k.y))placeFree(k)}}
  if(!$('plx').hidden){try{slotAdopt()}catch(_){signale('projet',_)}}buildWorks();if(!$('plx').hidden){try{pxFill();pxDraw()}catch(_){signale('projet',_)}}
  /* un message remplace le précédent : s'il y a plusieurs fichiers en cause, un seul message les nomme tous */
  if(rates.length>1)notify(rates.length+' fichiers sur '+files.length+' n’ont pas pu être ajoutés : '+rates.join(', '))};

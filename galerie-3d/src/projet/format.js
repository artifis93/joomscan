/* ===== Format des projets : tout ce qu'il faut savoir pour lire et écrire un fichier de projet, à un seul endroit =====
   Rien ici ne touche à la page ni à la 3D : des données entrent, des données sortent (donc testable seul : tests/calculs/format-seul.js).
   Lire un fichier : migrer (ancienne version → actuelle), verifierFormat (refuser ce qui n'est pas un projet), lireFormat (réparer).
   Ajouter un réglage : rien à faire ici s'il a une valeur par défaut. Changer le sens d'un champ existant : FORMAT + une étape dans MIGRATIONS. */
/* FORMAT : numéro du format de fichier. Le changer seulement si un ancien fichier doit être transformé, avec l'étape correspondante dans MIGRATIONS ; un réglage nouveau n'en a pas besoin (il prend sa valeur par défaut) */
const FORMAT=2,MIGRATIONS={/* 1 → 2 : les tirants de la halle portaient le même nom que l'image du plafond (ti) */1:j=>{const R=objet(j.S)&&j.S.roof;if(!R||typeof R.ti!=='boolean')return j;const {ti,...o}=R;return {...j,S:{...j.S,roof:{...o,tir:ti}}}}};
const versionDe=j=>Number.isInteger(j.v)&&j.v>0?j.v:1;
/* fichier d'une version précédente (sans numéro : 1) amené au format actuel, étape par étape ; le fichier reçu n'est pas modifié */
function migrer(j){if(!objet(j))return j;let v=versionDe(j);for(;v<FORMAT;v++)j=MIGRATIONS[v]?MIGRATIONS[v](j):j;return j}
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
const LISTES=['win','rects','guides','crosses'],GROUPES=['roof','layer','orig'],MOTS=['title','artist','year','about','aboutH'],
  salleSaine=S=>sans(S,(k,v)=>['fc','chW','chM'].includes(k)?!teinte(v):k==='door'?!(objet(v)&&isFinite(v.e)&&isFinite(v.a)&&v.w>0):v!=null&&(LISTES.includes(k)?!Array.isArray(v):GROUPES.includes(k)?!objet(v):MOTS.includes(k)&&typeof v==='object')),
  surfacesSaines=SF=>Object.fromEntries(Object.entries(SF).filter(([,v])=>objet(v)).map(([k,v])=>[k,teinte(v.c)?v:{...v,c:'#ffffff'}]));
/* fichier qui n'est pas une exposition (liste de nombres, de textes…), ou plan dont une coordonnée est illisible (la salle s'ouvrait avec un mur sans position) :
   refusé (exception) avant de toucher à l'exposition ouverte */
function verifierFormat(j){const objs=a=>Array.isArray(a)&&a.every(objet),nbs=P=>Array.isArray(P)&&P.every(q=>Array.isArray(q)&&Number.isFinite(q[0])&&Number.isFinite(q[1]));
  if(!objs(Array.isArray(j)?j:j&&j.works)||(!Array.isArray(j)&&['chairs','blocks','texts'].some(k=>j[k]!=null&&!objs(j[k]))))throw new Error('ce n’est pas un projet de la galerie');
  const jS=(!Array.isArray(j)&&j.S)||{};if(typeof jS!=='object')throw new Error('réglages illisibles');if((jS.plan&&!nbs(jS.plan))||(jS.holes&&!(Array.isArray(jS.holes)&&jS.holes.every(nbs))))throw new Error('plan illisible')}
/* réglages propres à la forme de la salle : effacés à l'ouverture, puis salle rectangulaire de départ si le fichier n'en dit rien */
const REGLAGES_PLAN=['rects','guides','crosses','crossN','off','slotGap','layer','orig','rm','solid','holes','plan','ordAuto','we','weW'],salleNeuve=()=>({plan:null,planW:12,door:{e:1,a:0,c:'#d2d5da',w:3.5}});
/* œuvre ou texte sans mur valable : non accroché */
const murValable=k=>{const w=k.wall;k.wall=w!=null&&w!==''&&Number.isInteger(+w)?+w:-1;return k};
const lireOeuvre=k=>murValable(sain(sans(k,(n,v)=>n==='img'?typeof v!=='string':['fc','mc'].includes(n)&&!!v&&!teinte(v)),OEUVRE_NEUVE,LIMITES_MUR)),/* sans f ni m, les projecteurs du tableau n'avaient pas de position : tableau invisible et mur sans matière */
  lireTexte=t=>murValable(sain(sans(typeof t.text==='number'?{...t,text:String(t.text)}:t,(n,v)=>n==='text'?v!=null&&typeof v!=='string':n==='lines'?!Array.isArray(v):['color','bg'].includes(n)&&!teinte(v)),TEXTE_NEUF,LIMITES_MUR)),
  lireCube=b=>sain(b,CUBE_NEUF,{...LIMITES_OBJET,w:[1,5e3],h:[1,5e3],d:[1,5e3]}),
  lireMeuble=c=>sain(c,{x:0,z:0,ry:0,...(c.k==='t'?TABLE_NEUVE:{})},LIMITES_OBJET);
/* chaque objet a son identifiant : absent ou en double (fichier modifié à la main, deux projets réunis), deux tableaux montraient la même image et l'un des deux
   ne pouvait plus être choisi. Un nombre devient un texte, forme attendue par le catalogue */
const identifier=L=>{const vus=new Set();return L.map((o,i)=>{let id=typeof o.id==='number'?String(o.id):o.id;if(typeof id!=='string'||!id||vus.has(id))id='r'+i+Math.random().toString(36).slice(2);vus.add(id);return id===o.id?o:{...o,id}})};
/* un projet déjà migré et vérifié → les données de l'exposition, complètes et utilisables. Un projet intact ressort identique.
   depart : les réglages d'une exposition neuve, pour tout ce que le fichier ne précise pas ou dont la valeur est illisible (jamais ceux du projet précédent).
   Une simple liste d'œuvres (tout premier format) est acceptée : elle s'accroche dans la salle ouverte, passée comme depart */
function lireFormat(j,depart){const liste=Array.isArray(j),o=liste?{works:j}:j,jS=objet(o.S)?salleSaine(o.S):{},neuf={...sans(depart.S,k=>REGLAGES_PLAN.includes(k)),...salleNeuve()};
  return {S:{...jS,...sans(neuf,k=>k in jS)},SF:objet(o.SF)?surfacesSaines(o.SF):depart.SF,works:identifier(o.works.map(lireOeuvre)),texts:identifier((o.texts||[]).map(lireTexte)),blocks:identifier((o.blocks||[]).map(lireCube)),chairs:liste?depart.chairs:identifier((o.chairs||[]).map(lireMeuble))}}
/* l'exposition → le contenu du fichier, sans les objets 3D ni l'adresse temporaire des vidéos */
const ecrireFormat=({S,SF,chairs,blocks,texts,works})=>({v:FORMAT,S,SF,chairs:chairs.map(({_n,...c})=>c),blocks:blocks.map(({_n,_s,...b})=>b),texts:texts.map(({_r,...t})=>t),works:works.map(({_r,...k})=>k.video?{...k,vsrc:''}:k)});

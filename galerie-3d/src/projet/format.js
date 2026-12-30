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
/* contenu de la salle : même règle, élément par élément. valide() ne garde que ce qui est utilisable ; reparer() rend sa valeur de départ à un nombre illisible, sans rien ajouter à un élément intact */
const nb=v=>Number.isFinite(v),pointsDe=(P,n)=>Array.isArray(P)&&P.length>=n&&P.every(q=>Array.isArray(q)&&nb(q[0])&&nb(q[1])),numeroMur=e=>Number.isInteger(e)&&e>=0,
  reparer=(o,def,bornes)=>{const r=sain(o,{},bornes);for(const k in def)if(k in o&&!(k in r))r[k]=def[k];return r},
  FORMES=['rect','circle','L','T','Lr','poly'],LIMITES_PLAN={x:[-1e4,1e4],z:[-1e4,1e4],w:[.01,1e4],d:[.01,1e4],th:[.01,1e3]},
  formeSaine=q=>{const o=sain(q,{x:0,z:0,w:1,d:1},LIMITES_PLAN);if('t' in o&&!FORMES.includes(o.t))delete o.t;if(o.fill!=null&&!teinte(o.fill))delete o.fill;if('r' in o&&!nb(o.r))delete o.r;if('tr' in o)o.tr=(Array.isArray(o.tr)?o.tr:[]).filter(t=>objet(t)&&(t.ax==='x'||t.ax==='z')&&[t.d,t.y,t.w,t.h].every(nb)&&t.w>0&&t.h>0);/* perçages en travers */for(const k of ['cr','ck'])if(k in o&&!Array.isArray(o[k]))delete o[k];return o},
  formesSaines=L=>L.filter(q=>objet(q)&&(q.t!=='poly'||pointsDe(q.P,3))).map(formeSaine),
  reperesSains=L=>L.filter(g=>objet(g)&&(g.o==='v'||g.o==='h')&&nb(g.v)),
  emplacementsSains=L=>L.filter(c=>objet(c)&&numeroMur(c.wall)&&nb(c.a)&&(c.y==null||nb(c.y))),
  FENETRE_NEUVE={a:0,w:1.2,hh:1.4,y:.9,f:5,li:60,tr:0},fenetresSaines=L=>L.filter(w=>objet(w)&&numeroMur(w.e)).map(w=>reparer(w,{...FENETRE_NEUVE,c:'#2a2c30'},{a:[-1e3,1e3],w:[.05,500],hh:[.05,100],y:[0,100],f:[0,100],li:[0,100],tr:[0,100]})),
  calqueSain=l=>reparer(l,{op:.45,w:20,x:0,z:0,rot:0},{op:[0,1],w:[.01,1e4],x:[-1e4,1e4],z:[-1e4,1e4],rot:[-1e4,1e4]}),
  porteValable=d=>objet(d)&&numeroMur(d.e)&&nb(d.a)&&d.w>0&&d.w<=1e4,
  LISTE_SAINE={win:fenetresSaines,rects:formesSaines,guides:reperesSains,crosses:emplacementsSains,holes:L=>L.filter(P=>pointsDe(P,3)),
    /* lignes de la liste en attente d'image */lignes:L=>L.filter(l=>objet(l)&&typeof l.id==='string'&&l.id).map(l=>sans({...l,rang:nb(l.rang)?l.rang:1,title:String(l.title??'')},(k,v)=>objet(v)||Array.isArray(v)))},
  /* nombres de la salle : illisible ou hors de ces bornes, le réglage de départ */NOMBRES={planW:[.1,1e4],wh:[.5,100],slotGap:[0,1e3],off:[0,1e6]},
  nombreValable=(k,v)=>nb(v)&&v>=NOMBRES[k][0]&&v<=NOMBRES[k][1];
/* fichier de plan 2D (« Enregistrer le plan ») : entièrement lu et vérifié avant de toucher au plan ouvert. Ce qui est absent du fichier, ou illisible, n'est pas rendu : le réglage en place reste */
function lirePlan(j){const liste=Array.isArray(j),R=liste?j:objet(j)&&j.rects;if(!Array.isArray(R)||!R.every(objet)||R.some(q=>q.t==='poly'&&!pointsDe(q.P,3)))throw new Error('ce n’est pas un plan de la galerie');
  const o={rects:formesSaines(R)};if(liste)return o;
  if(objet(j.layer)&&typeof j.layer.src==='string'&&j.layer.src)o.layer={op:.45,w:20,x:0,z:0,rot:0,vis:true,...calqueSain(j.layer)};if(Array.isArray(j.guides))o.guides=reperesSains(j.guides);if(porteValable(j.door))o.door=j.door;
  return {...o,slotGap:nombreValable('slotGap',j.slotGap)?j.slotGap:0,off:nombreValable('off',j.off)?j.off:0,crosses:Array.isArray(j.crosses)?emplacementsSains(j.crosses):null}}
const LISTES=['win','rects','guides','crosses','holes','lignes'],GROUPES=['roof','layer','orig','wn','weW','trad','video'],MOTS=['title','artist','year','titleEn','about','aboutH','aboutEnH','contact','intro','introEn','introCadre'],
  salleSaine=S=>{const o=sans(S,(k,v)=>['fc','chW','chM'].includes(k)?!teinte(v):k==='door'?!porteValable(v):v!=null&&(k in NOMBRES?!nombreValable(k,v):k==='we'?!teinte(v):k==='start'?!(objet(v)&&nb(v.x)&&nb(v.z)):k==='orig'?!(objet(v)&&(v.plan==null||pointsDe(v.plan,3))):k==='layer'?!(objet(v)&&typeof v.src==='string'):LISTES.includes(k)?!Array.isArray(v):GROUPES.includes(k)?!objet(v):MOTS.includes(k)&&typeof v==='object'));
    for(const k in LISTE_SAINE)if(o[k])o[k]=LISTE_SAINE[k](o[k]);if(o.layer)o.layer=calqueSain(o.layer);if(o.weW)o.weW=sans(o.weW,(_,c)=>!teinte(c));return o},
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
const lireOeuvre=k=>murValable(sain(sans(k,(n,v)=>n==='tps'?!(nb(v)&&v>0):n==='audio'?!(typeof v==='string'&&/^(data:audio\/|img\/[\w-]+\.mp3$)/.test(v))/* un son du projet ou du dossier publié, jamais une adresse */:n==='img'||['titleEn','mediumEn','descEn','priceEn'].includes(n)?typeof v!=='string':n==='trad'?!objet(v):['fc','mc'].includes(n)&&!!v&&!teinte(v)),OEUVRE_NEUVE,LIMITES_MUR)),/* sans f ni m, les projecteurs du tableau n'avaient pas de position : tableau invisible et mur sans matière */
  lireTexte=t=>murValable(sain(sans(typeof t.text==='number'?{...t,text:String(t.text)}:t,(n,v)=>n==='text'?v!=null&&typeof v!=='string':n==='lines'||n==='linesEn'?!Array.isArray(v):n==='trad'?typeof v!=='string':['color','bg'].includes(n)&&!teinte(v)),TEXTE_NEUF,LIMITES_MUR)),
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

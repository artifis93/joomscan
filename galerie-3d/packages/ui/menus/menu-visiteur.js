/* ===== Menu du visiteur : plein écran, liste des œuvres, aide, raccourcis clavier, boutons œuvre précédente et suivante ===== */
const fsT=()=>{const d=document,e=d.documentElement,on=d.fullscreenElement||d.webkitFullscreenElement,rq=e.requestFullscreen||e.webkitRequestFullscreen,ex=d.exitFullscreen||d.webkitExitFullscreen;
  try{if(on){ex&&ex.call(d);return}
    if(rq){const p=rq.call(e);if(p&&p.catch)p.catch(()=>fsAlt());return}}catch(x){signale('visite',x)}
  fsAlt()};
const fsAlt=()=>{let fr=false;try{fr=window.self!==window.top}catch(x){fr=true}
  if(fr){window.open(location.href,'_blank');return}
  const b=document.body.classList.toggle('fsx');
  const t=document.getElementById('tip');t.textContent=b?"Plein écran indisponible sur ce navigateur : interface allégée. Pour masquer la barre Safari : Partager → Sur l'écran d'accueil.":'Interface normale';t.style.display='block';t.style.left='20px';t.style.top='70px';setTimeout(()=>{t.style.display='none'},4500);
  try{window.scrollTo(0,1)}catch(x){signale('visite',x)}};

/* liste des œuvres et aide : fenêtres React (ui/visiteur), remplies à l'ouverture */
const vueListe=MODULES.monter($('vl'),MODULES.FenetreListeOeuvres),vueAide=MODULES.monter($('hp'),MODULES.FenetreAide);
function fillVL(){const L=EXPO.tableaux.filter(k=>k.wall>=0),fermer=()=>$('vl').hidden=true;
  vueListe.afficher({titre:tr('list'),fermer:motFermer(),oeuvres:L.map((k,i)=>({cle:k.id||String(i),image:k.img,titre:selonLangue(k,'title'),h:String(k.h),l:String(k.w),audio:!!k.audio})),onChoisir:i=>{tour(0);toWork(L[i]);fermer()},onFermer:fermer})}
function remplirAide(){vueAide.afficher({mot:tr,fermer:motFermer(),onFermer:()=>$('hp').hidden=true})}
const menuAct={fs:fsT,help:()=>{remplirAide();$('hp').hidden=false},/* « Retour » : face au tableau n° 1 (même déplacement que les flèches) ; sans tableau, au centre de la salle */
  back:()=>{tour(0);const k=EXPO.tableaux.find(k=>k.wall>=0);k?toWork(k):g3dCenter()},tour:()=>tour(!tourT),list:()=>{fillVL();$('vl').hidden=false}}; /* about : ui/dialogs/a-propos */
const vueMenu=MODULES.monter($('vm'),MODULES.MenuVisiteur),fermerMenu=()=>$('vm').hidden=true;
/* langue changée, visite guidée lancée ou arrêtée : le menu suit */
function dessinerMenu(){vueMenu.afficher({langue:LANG,visite:!!tourT,mot:tr,fermer:motFermer(),onAction:a=>{menuAct[a]();fermerMenu()},onLangue:l=>{choisirLangue(l);etatModifie()},onFermer:fermerMenu})}
$('vmn').onclick=()=>{const m=$('vm'),b=$('vmn').getBoundingClientRect();m.hidden=false;if(b.width){const top=Math.max(8,b.top),right=Math.max(8,innerWidth-b.right);const bas=b.top>innerHeight/2;/* bouton en bas (téléphone) : le menu s'ouvre vers le haut */m.style.setProperty('top',bas?'auto':top+'px','important');m.style.setProperty('bottom',bas?Math.max(8,innerHeight-b.bottom)+'px':'auto','important');m.style.setProperty('right',right+'px','important')}};$('vfs').onclick=fsT;
/* Ctrl, Cmd ou Alt : raccourci du navigateur (Ctrl+F cherche, il ne met pas en plein écran) ; Espace et Entrée sur un bouton : c'est lui qu'on actionne */
addEventListener('keydown',e=>{if(inField(e)||e.ctrlKey||e.metaKey||e.altKey||[' ','Enter'].includes(e.key)&&e.target.closest&&e.target.closest('button,a,summary,[role=button]'))return;const k=e.key.toLowerCase();
  if(k==='f')fsT();else if(k==='k')tour(!tourT);
  else if(e.key===' '){e.preventDefault();if(viserVisible()){const t=$('tip');t.textContent=selonLangue(focusW,'title')+(LANG==='en'?' – Enter':' – Entrée');t.style.display='block';t.style.left='45%';t.style.top='62%';setTimeout(()=>t.style.display='none',2500)}}
  else if(e.key==='Enter'&&focusW&&EDITION.mode==='visit')showCard(focusW);
  else if(e.key==='Escape')[$('vm'),$('vl'),$('hp'),$('ab2'),$('card')].forEach(x=>x.hidden=true)});
/* la cible : au centre de la salle (g3dCenter, dans interaction/navigation/centre.js) */
$('ctr').onclick=()=>g3dCenter();
function updNav(){const n=document.getElementById('wnav');if(!n)return;const L=EXPO.tableaux.filter(k=>k.wall>=0);n.style.display=(L.length&&EDITION.mode==='visit')?'flex':'none';
  suivreSon()/* il redessine ces boutons */}
const vueBarre=MODULES.monter($('wnav'),MODULES.BoutonsOeuvres),aUnSite=w=>/^https?:\/\//i.test(w.url||'');
function dessinerBarre(){const v=VISITE.tableau,w=EXPO.tableaux.includes(v)&&v.wall>=0?v:null,en=LANG==='en';
  vueBarre.afficher({mots:{precedente:en?'Previous work':'Œuvre précédente',suivante:en?'Next work':'Œuvre suivante',lien:en?'Open the link':'Ouvrir le lien'},son:w&&w.audio?{nom:motSon(),joue:sonJoue(w)}:null,lien:!!w&&aUnSite(w),
    onPas:stepW,onSon:()=>ecouter(VISITE.tableau),onLien:()=>{if(VISITE.tableau&&aUnSite(VISITE.tableau))window.open(VISITE.tableau.url,'_blank','noopener')}})}
APRES.son.push(dessinerBarre);APRES.langue.push(dessinerMenu,dessinerBarre);APRES.visite.push(dessinerMenu);dessinerMenu();
$('fs').onclick=fsT;
/* les boutons suivent l’œuvre regardée et les œuvres accrochées ; exposition changée : la liste se ferme */
APRES.oeuvres.push(updNav);APRES.place.push(updNav);APRES.regard.push(k=>{updNav();if(!k)$('vl').hidden=true});updNav();
setTimeout(()=>{try{updNav()}catch(e){signale('visite',e)}},600);addEventListener('resize',()=>{try{updNav()}catch(e){signale('visite',e)}});
/* langue changée, fenêtre ouverte : elle suit */
APRES.langue.push(()=>{if(!$('vl').hidden)fillVL();if(!$('hp').hidden)remplirAide();if(!$('ab2').hidden)menuAct.about()});

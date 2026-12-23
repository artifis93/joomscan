/* l'exposition telle qu'elle est enregistrée (projet : objet, projectText : texte du fichier) */
const projet=()=>({S,SF,chairs:chairs.map(({_n,...c})=>c),blocks:blocks.map(({_n,_s,...b})=>b),texts:texts.map(({_r,...t})=>t),works:works.map(({_r,...k})=>k.video?{...k,vsrc:''}:k)}),projectText=()=>JSON.stringify(projet());
$('sv').onclick=()=>{saveAs(projectText(),(S.title||'galerie'),'Galerie 3D')};
$('op').onclick=()=>$('jf').click();
$('jf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{loadProject(JSON.parse(await f.text()))}catch(_){notify('Fichier de projet invalide.')}};
/* Ouvrir un projet : une seule fonction, étapes dans l'ordre (OUVRIR.x fournies par les sections suivantes).
   verifier : refuse un fichier qui n'est pas une exposition, avant de toucher à celle qui est ouverte ; renvoie de quoi la remettre en cas d'échec.
   completer : réglages par défaut pour ce que le fichier ne précise pas. apres : ce qui suit une ouverture réussie. */
var OUVRIR={apres:[]};
function loadProject(j){const remettre=OUVRIR.verifier&&OUVRIR.verifier(j);
  try{if(OUVRIR.completer)j=OUVRIR.completer(j);chargerProjet(j)}catch(e){if(remettre)remettre();throw e}
  OUVRIR.apres.forEach(f=>{try{f()}catch(e){console.warn('[Galerie3D] après ouverture',e)}})}
function chargerProjet(j){const nw=Array.isArray(j)?j:j.works;if(!Array.isArray(nw))throw 0;works=nw;['rects','guides','crosses','crossN','off','slotGap','layer','orig','rm','solid','holes','plan','ordAuto','we','weW'].forEach(k=>delete S[k]);S.plan=null;S.planW=12;S.door={e:1,a:0,c:'#d2d5da',w:3.5};try{if(typeof PX!=='undefined'){PX.ms=[];PX.sel=null;PX.ss=[];PX.sw=-1}}catch(e){console.warn('[Galerie3D]',e)}
  if(j.S)Object.assign(S,j.S);/* ancien fichier : les tirants de la halle portaient le même nom que l'image du plafond (ti) */if(S.roof&&typeof S.roof.ti==='boolean'){const {ti,...o}=S.roof;S.roof={...o,tir:ti}}
  if(j.SF){Object.keys(SF).forEach(k=>delete SF[k]);Object.assign(SF,j.SF)}if(j.chairs)chairs=j.chairs;blocks=j.blocks||[];texts=j.texts||[];
  /* fichier incomplet (ancien, modifié à la main) : œuvre ou texte sans mur valide = non accroché ; cube sans taille ni couleur = valeurs par défaut */
  [...works,...texts].forEach(k=>{const w=k.wall;k.wall=w!=null&&w!==''&&Number.isInteger(+w)?+w:-1});verifierPiles();blocks=blocks.map(b=>({id:'b'+Math.random().toString(36).slice(2),x:0,z:0,w:80,h:80,d:80,ry:0,c:'#d9d9d6',...b}));Object.keys(TX).forEach(k=>{try{TX[k].dispose()}catch(e){signale('libération de mémoire',e)}delete TX[k]});
  /* R3 (audit Babylon F3) : les œuvres ne sont construites qu'une fois (avant : rebuildAll() les construisait, puis TX était revidé et buildWorks() refait tout : images décodées et lumières créées deux fois) */sel=null;selT=null;rebuildAll();syncPanel()}
$('cx').onclick=()=>$('card').hidden=true;
$('fs').onclick=fsT;
$('add').onclick=()=>{pend=null;$('f').click()};
$('f').onchange=async e=>{const files=[...e.target.files],rates=[];e.target.value='';
  for(const f of files){const l=await lireImg(f);if(!l){rates.push(f.name);continue}const im=l.im,c=fitCv(im,3200);
    
    const n=works.length,ct=contour(c),pl=pend||SL().find(z=>!works.some(w=>slotMatch(z,w)));pend=null;works.push({id:'u'+Date.now()+n,title:f.name.replace(/\.[^.]+$/,''),year:'',medium:'',w:60,h:Math.round(60*im.height/im.width),
      wall:pl?pl.wall:-1,a:pl?pl.a:0,y:pl?pl.y:1.5,f:2.5,m:0,fc:'#141414',...(ct?{cont:ct,t:1.5,img:c.toDataURL('image/png')}:{img:c.toDataURL('image/jpeg',.93)})});{const k=works.at(-1);if(pl&&hits(k,k.wall,k.a,k.y)){const e=GE.E[k.wall],fa=e?freeA(k,k.wall,k.a,k.y,e.len/2-.2-hx(k).w):null;if(fa!==null)k.a=fa}if(!pl||hits(k,k.wall,k.a,k.y))placeFree(k)}}
  if(!$('plx').hidden){try{slotAdopt()}catch(_){console.warn('[Galerie3D]',_)}}buildWorks();if(!$('plx').hidden){try{pxFill();pxDraw()}catch(_){console.warn('[Galerie3D]',_)}}
  /* un message remplace le précédent : s'il y a plusieurs fichiers en cause, un seul message les nomme tous */
  if(rates.length>1)notify(rates.length+' fichiers sur '+files.length+' n’ont pas pu être ajoutés : '+rates.join(', '))};

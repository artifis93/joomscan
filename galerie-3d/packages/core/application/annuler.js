/* ===== Annuler la dernière action (bouton ↶ de la barre du haut, Ctrl+Z / ⌘Z), en mode édition =====
   Après chaque geste, l'exposition est photographiée telle qu'elle serait enregistrée (les images n'y sont gardées qu'une fois) ; annuler
   remet la photo précédente, sans déplacer le visiteur. 30 pas au plus, oubliés à l'ouverture d'un autre projet. Le plan 2D a son historique.
   Limites : pas de « rétablir » ; annuler la suppression d'une vidéo ne rend que son image fixe. */
{const bouton=$('undo'),MAX=30,IMG=new Map(),IMK=new Map(),L=[];let n=0,attente=0,calme=0;
  const cliche=()=>{try{return JSON.stringify(projet(),(_,v)=>{if(typeof v!=='string'||v.length<2000)return v;let k=IMK.get(v);if(!k){k='\u0001a'+(++n);IMK.set(v,k);IMG.set(k,v)}return k})}catch(e){signale('annuler',e);return null}};
  const actif=()=>EDITION.mode==='edit'&&!document.body.classList.contains('pub')&&!window._autoRestoring;
  const montrer=()=>{bouton.disabled=L.length<2};
  const noter=()=>{clearTimeout(attente);attente=0;if(!actif()||performance.now()<calme)return;const s=cliche();if(s&&s!==L[L.length-1]){L.push(s);if(L.length>MAX)L.shift()}montrer()};
  const bientot=()=>{clearTimeout(attente);attente=setTimeout(noter,500)};
  /* avant un geste : le précédent est noté s'il attend encore, et au tout premier geste, l'état de départ */
  const avant=()=>{if(attente||!L.length){calme=0;noter()}};
  ['pointerdown','keydown','dragenter'].forEach(ev=>addEventListener(ev,avant,true));
  ['pointerup','keyup','change','input','drop'].forEach(ev=>addEventListener(ev,bientot,true));
  APRES.etat.push(()=>{montrer();if(L.length)bientot()});
  OUVRIR.apres.push(()=>{clearTimeout(attente);attente=0;L.length=0;IMG.clear();IMK.clear();montrer()});
  const annuler=()=>{if(!actif())return;if(attente){calme=0;noter()}if(L.length<2)return;
    const videos=new Map(EXPO.tableaux.filter(k=>k.video&&k.vsrc).map(k=>[k.id,k.vsrc]));L.pop();
    try{const j=JSON.parse(L[L.length-1],(_,v)=>typeof v==='string'&&IMG.has(v)?IMG.get(v):v);j.works.forEach(k=>{if(k.video)k.vsrc=videos.get(k.id)||''});
      chargerProjet(j);for(const f of [fillUI,rzSet,updTitle,window.introEnregistree])try{f()}catch(e){signale('annuler',e)}
      /* ce que la remise en place ajuste d'elle-même ne compte pas comme une action */
      L[L.length-1]=cliche()||L[L.length-1];calme=performance.now()+700}
    catch(e){signale('annuler',e);notify('La dernière action n’a pas pu être annulée.')}
    montrer();etatModifie()};
  bouton.onclick=annuler;
  addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='z'&&!inField(e)&&$('plx').hidden&&!(document.getElementById('rte')&&!$('rte').hidden)&&actif()){e.preventDefault();annuler()}});
  montrer()}

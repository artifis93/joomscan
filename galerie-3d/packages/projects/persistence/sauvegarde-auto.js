/* ===== 29. v173 : sauvegarde automatique de l'exposition (dans le navigateur) + reprise à la réouverture + avertissement avant de fermer sans enregistrer ===== */
{const isPub=()=>{try{return PUB||document.body.classList.contains('pub')}catch(_){return false}};
 if(!isPub()&&typeof projectText==='function'&&!window._autoS){window._autoS=1;
  const K='g3dAuto',K2='g3dAuto2',KI=K+':';
  /* Une place par onglet ouvert : la place 0 (clés K et K2), puis 1, 2… (clés suivies de « :1 »…). Avec une seule place, le dernier onglet
     effaçait la sauvegarde de l'autre. Un verrou du navigateur dit si l'onglet d'une place est encore ouvert ; il tombe tout seul avec l'onglet,
     même après un plantage. Sans verrous (navigateur ancien) : une seule place, comme avant. */
  const PLACES=12,cle=(k,i)=>i?k+':'+i:k,verrous=navigator.locks;let place=0;
  const tenir=i=>!verrous?Promise.resolve(i?null:()=>{}):new Promise(ok=>{verrous.request('g3dAuto place '+i,{ifAvailable:true},v=>{if(!v){ok(null);return}return new Promise(lacher=>ok(lacher))}).catch(e=>{signale('sauvegarde automatique',e);ok(i?null:()=>{})})});
  let ready=false,fileT=null,lastT=null,dbP=null,warned=false;
  /* Les images pèsent presque tout : chacune est rangée une seule fois, à part (clé KI+numéro), et le texte de l'exposition n'en garde
     que la référence (images-a-part.ts). K : ancien format (tout dans un seul texte), encore relu, remplacé à la première sauvegarde. */
  const IMAGES=new MODULES.ImagesAPart(Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'-'),alleger=o=>IMAGES.alleger(o),refs=MODULES.references;
  const idb=()=>dbP||(dbP=new Promise((ok,ko)=>{try{const r=indexedDB.open('g3d',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}catch(e){ko(e)}}));
  /* une opération dans la base, tout ou rien ; faire(rayon, echec) rend de quoi lire le résultat une fois l'opération finie.
     Le navigateur peut couper la connexion (appareil mis en veille) : on en ouvre une neuve et on recommence une fois. Sans cela, plus rien n'était sauvegardé jusqu'au rechargement */
  const enBase=async(mode,faire,encore=true)=>{try{const d=await idb();return await new Promise((ok,ko)=>{const t=d.transaction('kv',mode),finir=faire(t.objectStore('kv'),e=>{try{t.abort()}catch(_){/* normal : déjà annulée */}ko(e)});
        t.oncomplete=()=>{try{ok(finir&&finir())}catch(e){ko(e)}};t.onerror=t.onabort=()=>ko(t.error||new Error('opération annulée'))})}catch(e){
      const d=dbP;dbP=null;if(d)d.then(x=>x.close()).catch(()=>{/* normal : jamais ouverte */});
      /* connexion coupée, et elle seule : une écriture refusée le serait encore */if(!encore||!['InvalidStateError','UnknownError','AbortError'].includes(e.name))throw e;return enBase(mode,faire,false)}};
  const plage=()=>IDBKeyRange.bound(KI,KI+'\uffff');
  /* textes des sauvegardes de toutes les places, et images dont ils ont besoin */
  const textes=()=>IDBKeyRange.bound(K2,K2+':\uffff'),imagesDe=(cles,vals,garde)=>new Set(cles.flatMap((k,i)=>garde(k)&&vals[i]?[...refs(vals[i].t)]:[]));
  const put=async v=>{IMAGES.garder([v.t,fileT]);const im=IMAGES.de(v.t);
    /* une seule transaction : images nouvelles, texte et ménage passent ensemble ou pas du tout. On regarde ce que la base contient vraiment :
       un autre onglet a pu y faire le ménage */
    try{await enBase('readwrite',(s,ko)=>{const T=s.getAll(textes()),TK=s.getAllKeys(textes()),q=s.getAllKeys(plage());
        q.onsuccess=()=>{try{const la=new Set(q.result.map(k=>k.slice(KI.length))),ailleurs=imagesDe(TK.result,T.result,x=>x!==cle(K2,place));for(const [id,x] of im)if(!la.has(id))s.put(x,KI+id);for(const id of la)if(!im.has(id)&&!ailleurs.has(id))s.delete(KI+id);s.put(v,cle(K2,place));if(!place)s.delete(K)}catch(e){ko(e)}}});warned=false;return true}catch(e){
      try{const s=JSON.stringify({...v,t:JSON.stringify(IMAGES.remettre(v.t).j)});if(s.length<4.5e6){localStorage.setItem(cle(K,place),s);return true}}catch(_){/* normal : message juste après */}if(!warned){warned=true;notify('Sauvegarde automatique impossible dans ce navigateur (exposition trop lourde ou stockage bloqué). Pensez à cliquer sur « Enregistrer ».')}return false}};
  /* la sauvegarde la plus récente de chacune de ces places ; j : l'exposition, images remises en place. Une seule lecture de la base : sur un appareil lent, chaque aller-retour compte */
  let illisibleAuDepart=false;const lire=async pls=>{const L=pls.map(()=>[]),im=new Map();
    try{await enBase('readonly',s=>{const Q=pls.map(pl=>(pl?[cle(K2,pl)]:[K,K2]).map(k=>s.get(k))),c=s.getAllKeys(plage()),x=s.getAll(plage());
        return ()=>{Q.forEach((q,n)=>L[n].push(...q.map(y=>y.result).filter(Boolean)));c.result.forEach((k,i)=>im.set(k.slice(KI.length),x.result[i]))}})}catch(e){illisibleAuDepart=true;signale('sauvegarde automatique',e)}
    return pls.map((pl,n)=>{try{const s=localStorage.getItem(cle(K,pl));if(s)L[n].push(JSON.parse(s))}catch(e){signale('sauvegarde automatique',e)}
      L[n].sort((a,b)=>(b.at||0)-(a.at||0));
      for(const v of L[n]){try{if(v.t)return {...v,...MODULES.remettreImages(v.t,id=>im.get(id))}}catch(e){signale('sauvegarde illisible',e)}}return null})};
  const get=async(pl=place)=>(await lire([pl]))[0];
  const del=async(pls=[place])=>{const mes=pls.map(i=>cle(K2,i));
    try{await enBase('readwrite',s=>{const T=s.getAll(textes()),TK=s.getAllKeys(textes()),q=s.getAllKeys(plage());
        q.onsuccess=()=>{const reste=imagesDe(TK.result,T.result,k=>!mes.includes(k));q.result.forEach(k=>{if(!reste.has(k.slice(KI.length)))s.delete(k)});mes.forEach(k=>s.delete(k));if(pls.includes(0))s.delete(K)}})}catch(e){signale('sauvegarde automatique',e)}try{pls.forEach(i=>localStorage.removeItem(cle(K,i)))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};
  /* Fichier › Dernier projet : copie du dernier projet enregistré ou ouvert, gardée dans ce navigateur (le navigateur ne laisse pas rouvrir un fichier
     du disque sans le redemander). DI : son nom seul, pour le menu. Stockage refusé : gardée en mémoire, jusqu'à la fermeture de la page */
  const D='g3dDernier',DI=D+'Nom';let dernierMem=null;
  const direDernier=n=>{$('opdn').textContent=n||''},
    base=(mode,f)=>enBase(mode,s=>{const q=f(s);return ()=>q&&q.result});
  const noterDernier=t=>{const nom=lastSaveName||S.title||'galerie';dernierMem=null;direDernier(nom);
    return base('readwrite',s=>{s.put({t,nom},D);s.put(nom,DI)}).catch(e=>{signale('dernier projet',e);dernierMem={t,nom}})};
  $('opd').onclick=async()=>{const v=dernierMem||await base('readonly',s=>s.get(D)).catch(e=>signale('dernier projet',e));
    if(!v)return notify('Aucun projet récent sur cet appareil : il apparaîtra ici dès que vous aurez enregistré ou ouvert un projet.');return ouvrirFichier(new File([v.t],v.nom+'.json',{type:'application/json'}))};
  base('readonly',s=>s.get(DI)).then(n=>{if(!dernierMem&&!$('opdn').textContent)direDernier(n)}).catch(e=>signale('dernier projet',e));
  /* illisible : rien n'est écrit, la sauvegarde précédente reste ; il faut le dire, sinon l'auteur se croit protégé */
  let illisible=false;const now=()=>{try{const t=alleger(projet());illisible=false;return t}catch(e){signale('sauvegarde automatique',e);if(!illisible){illisible=true;notify('Sauvegarde automatique interrompue : l’exposition ne peut pas être relue en ce moment. Cliquez sur « Enregistrer » ou annulez la dernière action.')}return null}};
  const hm=t=>{const d=new Date(t);return d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'})+' à '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})};
  /* pastille sur « Enregistrer » */
  const mark=t=>{const sv=document.getElementById('sv');if(!sv)return;const d=t!=null&&fileT!=null&&t!==fileT;if(sv.classList.contains('dirty')!==d){sv.classList.toggle('dirty',d);etatModifie()}sv.title=d?'Modifications non enregistrées dans un fichier'+(lastAt?' · sauvegarde automatique dans ce navigateur à '+new Date(lastAt).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):''):'Enregistrer l’exposition dans un fichier'};
  /* demander au navigateur de ne pas effacer ce stockage quand l'appareil manque de place ; il décide seul. Pas sur Firefox, qui interromprait le travail par une question */
  let demande=false;const proteger=()=>{if(demande)return;demande=true;if(navigator.storage?.persist&&!/Firefox/.test(navigator.userAgent))navigator.storage.persist().catch(e=>signale('stockage durable',e))};
  let lastAt=0,suite=Promise.resolve();
  /* une demande faite pendant une écriture attend son tour (elle n'est pas perdue) */
  const tick=(force,t0)=>suite=suite.then(()=>ecrireAuto(force,t0)).catch(e=>signale('sauvegarde automatique',e));
  const ecrireAuto=async(force,t0)=>{if(!ready)return;let t=t0!=null?t0:now();if(t==null)return;if(t===fileT)t=fileT;mark(t);if(t===lastT&&!force)return;if(await put({t,at:Date.now(),dirty:t!==fileT,title:S.title||'',n:EXPO.tableaux.length})){lastT=t;lastAt=Date.now();if(t!==fileT)proteger()}mark(t)};
  let deb=0;const soon=()=>{clearTimeout(deb);deb=setTimeout(()=>tick(),2500)};
  ['pointerup','keyup','change','input','drop'].forEach(ev=>addEventListener(ev,()=>{if(ready)soon()},true));
  setInterval(()=>{if(ready&&document.visibilityState==='visible')tick()},30000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')tick()});addEventListener('pagehide',()=>tick());
  addEventListener('beforeunload',e=>{if(!ready)return;const t=now();if(t!=null&&fileT!=null&&t!==fileT){tick(false,t);e.preventDefault();e.returnValue='';return ''}});
  /* enregistrement réussi dans un fichier : l'état devient « enregistré » */
  APRES.enregistre.push((text,desc)=>{if(desc==='Galerie 3D'){fileT=alleger(JSON.parse(text));mark(fileT);tick(true,fileT);noterDernier(text)}});
  /* ouvrir un fichier : ce qui est ouvert est déjà sur le disque */
  /* la salle finit de se mettre en place juste après (plan rouvert, tableaux décalés) : la référence est prise 0,4 s plus tard, ou juste avant
     le premier geste s'il vient plus tôt, sinon cette modification passait pour déjà enregistrée */
  let refT=0;const reference=()=>{if(!refT)return;clearTimeout(refT);refT=0;fileT=now();tick(true,fileT)};
  OUVRIR.apres.push(()=>{clearTimeout(refT);refT=OUVRIR.reprise?0:setTimeout(reference,400)});
  ['pointerdown','keydown','input','change','drop'].forEach(ev=>addEventListener(ev,reference,true));
  /* au démarrage : proposer de reprendre une exposition non enregistrée */
  const restore=rec=>{OUVRIR.reprise=true;try{loadProject(rec.j);etapes('reprise');if(rec.perdues)notify(rec.perdues+' image(s) de la sauvegarde automatique n’ont pas pu être relues.')}catch(e){notify('La sauvegarde automatique n’a pas pu être relue.');signale('reprise',e)}finally{OUVRIR.reprise=false}
    fileT='';setTimeout(()=>{ready=true;tick(true)},600)};
  const boot=async()=>{const base=now();fileT=base;
    /* places sans onglet ouvert : les expositions non enregistrées qui s'y trouvent sont à proposer ; les autres sauvegardes n'ont plus d'utilité */
    /* un onglet à la fois : deux onglets ouverts au même instant (session rétablie par le navigateur) se seraient disputé les places. Il ne garde ensuite que celles qu'il propose, et une libre pour lui */
    let libres=[],mienne;const recs=[],choisir=async()=>{const finies=[];(await Promise.all(Array.from({length:PLACES},(_,i)=>tenir(i)))).forEach((lacher,i)=>{if(lacher)libres.push({i,lacher})});
      (await lire(libres.map(l=>l.i))).forEach((rec,n)=>{const i=libres[n].i;if(rec&&rec.dirty&&alleger(rec.j)!==base)recs.push({...rec,place:i});else{if(mienne===undefined)mienne=i;if(rec)finies.push(i)}});
      /* base illisible : rien n'est effacé, et cet onglet prend la dernière place libre. La sauvegarde qu'on n'a pas pu lire était écrasée par la première modification */
      if(illisibleAuDepart&&libres.length){mienne=libres[libres.length-1].i;finies.length=0;notify('La sauvegarde automatique précédente n’a pas pu être lue. Elle n’est pas effacée : rechargez la page pour réessayer.')}
      if(finies.length)await del(finies);libres=libres.filter(l=>l.i===mienne||recs.some(r=>r.place===l.i)||l.lacher())};
    if(verrous)await verrous.request('g3dAuto ouverture',choisir).catch(e=>signale('sauvegarde automatique',e));else await choisir();
    const garder=p=>{/* plus de 12 onglets : la place 0, comme sans verrous */place=p===undefined?0:p;libres.forEach(l=>{if(l.i!==place)l.lacher()})};
    if(!recs.length){garder(mienne);ready=true;mark(base);return}
    recs.sort((a,b)=>(b.at||0)-(a.at||0));const rec=recs[0],plus=recs.length>1;
    /* il faut choisir avant de continuer : tant que la question restait posée, le travail n'était ni sauvegardé ni protégé à la fermeture
       (l'écrire aurait effacé l'exposition retrouvée) */
    const voile=document.createElement('div'),box=document.createElement('div');voile.id='g3drv';voile.append(box);box.id='g3drec';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',plus?'Expositions non enregistrées retrouvées':'Exposition non enregistrée retrouvée');
    const dit=r=>[ '« '+(r.title||'Sans titre')+' »',(r.n||0)+' œuvre'+((r.n||0)>1?'s':'')+' · modifiée le '+hm(r.at)];
    const reprendre=r=>{voile.remove();garder(r.place);restore(r);if(plus)notify('Les autres expositions retrouvées seront proposées à la prochaine ouverture de la galerie.')};
    box.innerHTML='<b>'+(plus?recs.length+' expositions non enregistrées retrouvées':'Exposition non enregistrée retrouvée')+'</b><div><span id="g3drt"></span><br><small id="g3drs"></small></div><small>'+(plus?'Elles ont été sauvegardées':'Elle a été sauvegardée')+' automatiquement dans ce navigateur. Pensez ensuite à cliquer sur « Enregistrer » pour en garder un fichier.</small><div class="bt"><button type="button" id="g3drn">Ignorer</button><button type="button" class="pr" id="g3dry">Reprendre</button></div>';
    document.body.appendChild(voile);[box.querySelector('#g3drt').textContent,box.querySelector('#g3drs').textContent]=dit(rec);
    /* plusieurs onglets ouverts au moment de la coupure : une ligne et un bouton par exposition */
    if(plus){const l=box.querySelector('#g3drt').parentNode;l.className='g3dl';l.textContent='';recs.forEach(r=>{const d=document.createElement('div'),x=document.createElement('span'),s=document.createElement('small'),b=document.createElement('button'),[t,q]=dit(r);
        b.type='button';b.className='pr';b.textContent='Reprendre';b.setAttribute('aria-label','Reprendre '+t);b.onclick=()=>reprendre(r);x.append(t,document.createElement('br'),s);s.textContent=q;d.append(x,b);l.append(d)});
      box.querySelector('#g3dry').remove();box.querySelector('#g3drn').textContent='Tout ignorer';l.querySelector('button').focus()}else{
    box.querySelector('#g3dry').focus();box.querySelector('#g3dry').onclick=()=>reprendre(rec)}
    box.querySelector('#g3drn').onclick=async()=>{voile.remove();await del(recs.map(r=>r.place));garder(mienne??recs[0].place);ready=true;mark(now())}};
  /* on attend la fin de l'ouverture (animation) pour lire l'état de départ */
  const wait=()=>{const l=document.getElementById('ldr');if(l&&!l.classList.contains('out')&&performance.now()<60000)return setTimeout(wait,500);setTimeout(boot,800)};wait();
  window._autoSave={tick,get,del,noterDernier,
    /* dernière version enregistrée dans un fichier, ou ouverte ; après une reprise automatique il n'y en a pas (null) */
    version:()=>fileT,enregistre:()=>fileT?IMAGES.remettre(fileT).j:null,state:()=>({ready,dirty:fileT!=null&&now()!==fileT})}}}


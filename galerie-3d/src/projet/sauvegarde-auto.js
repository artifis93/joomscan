/* ===== 29. v173 : sauvegarde automatique de l'exposition (dans le navigateur) + reprise à la réouverture + avertissement avant de fermer sans enregistrer ===== */
{const isPub=()=>{try{return PUB||document.body.classList.contains('pub')}catch(_){return false}};
 if(!isPub()&&typeof projectText==='function'&&!window._autoS){window._autoS=1;
  const K='g3dAuto',K2='g3dAuto2',KI=K+':';let ready=false,fileT=null,lastT=null,dbP=null,warned=false;
  /* Les images pèsent presque tout : chacune est rangée une seule fois, à part (clé KI+numéro), et le texte de l'exposition n'en garde
     que la référence. Une sauvegarde n'écrit donc que ce qui a changé. IMG : contenu → numéro ; deux textes sont égaux si et seulement si
     les expositions le sont. K : ancien format (tout dans un seul texte), encore relu, remplacé à la première sauvegarde. */
  const IMG=new Map(),REF='\u0001img:',SES=Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'-';let nImg=0;
  const alleger=o=>JSON.stringify(o,(_,v)=>{if(typeof v!=='string'||v.length<2000)return v;let id=IMG.get(v);if(!id)IMG.set(v,id=SES+(++nImg));return REF+id});
  const refs=t=>new Set([...(t||'').matchAll(/"\\u0001img:([^"]+)"/g)].map(m=>m[1]));
  const remplir=(t,im)=>{let perdues=0;const j=JSON.parse(t,(_,v)=>{if(typeof v!=='string'||!v.startsWith(REF))return v;const x=im.get(v.slice(REF.length));if(x===undefined){perdues++;return ''}return x});return {j,perdues}};
  const idb=()=>dbP||(dbP=new Promise((ok,ko)=>{try{const r=indexedDB.open('g3d',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}catch(e){ko(e)}}));
  const plage=()=>IDBKeyRange.bound(KI,KI+'\uffff');
  const put=async v=>{const ids=refs(v.t),im=new Map();
    {const g=refs(fileT);for(const [x,id] of IMG){if(ids.has(id))im.set(id,x);else if(!g.has(id))IMG.delete(x)}}
    /* une seule transaction : images nouvelles, texte et ménage passent ensemble ou pas du tout. On regarde ce que la base contient vraiment :
       un autre onglet a pu y faire le ménage */
    try{const d=await idb();await new Promise((ok,ko)=>{const t=d.transaction('kv','readwrite'),s=t.objectStore('kv'),q=s.getAllKeys(plage());
        q.onsuccess=()=>{try{const la=new Set(q.result.map(k=>k.slice(KI.length)));for(const [id,x] of im)if(!la.has(id))s.put(x,KI+id);for(const id of la)if(!im.has(id))s.delete(KI+id);s.put(v,K2);s.delete(K)}catch(e){try{t.abort()}catch(_){/* normal : déjà annulée */}ko(e)}};
        t.oncomplete=ok;t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error)});return true}catch(e){
      try{const s=JSON.stringify({...v,t:JSON.stringify(remplir(v.t,im).j)});if(s.length<4.5e6){localStorage.setItem(K,s);return true}}catch(_){/* normal : message juste après */}if(!warned){warned=true;notify('Sauvegarde automatique impossible dans ce navigateur (exposition trop lourde ou stockage bloqué). Pensez à cliquer sur « Enregistrer ».')}return false}};
  /* la sauvegarde la plus récente ; j : l'exposition, images remises en place */
  const get=async()=>{const L=[],im=new Map();
    try{const d=await idb();await new Promise((ok,ko)=>{const t=d.transaction('kv','readonly'),s=t.objectStore('kv');for(const k of [K,K2]){const q=s.get(k);q.onsuccess=()=>{if(q.result)L.push(q.result)}}
        const c=s.getAllKeys(plage()),x=s.getAll(plage());t.oncomplete=()=>{c.result.forEach((k,i)=>im.set(k.slice(KI.length),x.result[i]));ok()};t.onerror=()=>ko(t.error)})}catch(e){signale('sauvegarde automatique',e)}
    try{const s=localStorage.getItem(K);if(s)L.push(JSON.parse(s))}catch(e){signale('sauvegarde automatique',e)}
    L.sort((a,b)=>(b.at||0)-(a.at||0));
    for(const v of L){try{if(v.t)return {...v,...remplir(v.t,im)}}catch(e){signale('sauvegarde illisible',e)}}return null};
  const del=async()=>{try{const d=await idb();const s=d.transaction('kv','readwrite').objectStore('kv');s.delete(K);s.delete(K2);s.delete(plage())}catch(e){signale('sauvegarde automatique',e)}try{localStorage.removeItem(K)}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};
  const now=()=>{try{return alleger(projet())}catch(_){return null}};
  const hm=t=>{const d=new Date(t);return d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'})+' à '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})};
  /* pastille sur « Enregistrer » */
  const st=document.createElement('style');st.textContent='#sv{position:relative}#sv.dirty::after{content:"";position:absolute;top:5px;right:6px;width:8px;height:8px;border-radius:50%;background:#e8590c;box-shadow:0 0 0 2px #fff}'+
    '#g3drv{position:fixed;inset:0;z-index:var(--z-toast);background:#0005}#g3drec{position:fixed;left:50%;top:72px;transform:translateX(-50%);background:#fff;color:#1b1f27;border-radius:14px;box-shadow:0 10px 40px #0004;padding:16px 18px;width:min(460px,92vw);font:14px/1.45 system-ui,sans-serif;display:grid;gap:10px}#g3drec b{font-size:15px}#g3drec small{color:#666}#g3drec .bt{display:flex;gap:8px;justify-content:flex-end}#g3drec button{height:36px;padding:0 14px;border-radius:9px;border:1px solid #cfd3dc;background:#fff;font:600 13.5px system-ui;cursor:pointer}#g3drec button.pr{background:#1a6fe0;border-color:#1a6fe0;color:#fff}';document.head.appendChild(st);
  const mark=t=>{const sv=document.getElementById('sv');if(!sv)return;const d=t!=null&&fileT!=null&&t!==fileT;if(sv.classList.contains('dirty')!==d){sv.classList.toggle('dirty',d);etatModifie()}sv.title=d?'Modifications non enregistrées dans un fichier'+(lastAt?' · sauvegarde automatique dans ce navigateur à '+new Date(lastAt).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):''):'Enregistrer l’exposition dans un fichier'};
  let lastAt=0,suite=Promise.resolve();
  /* une demande faite pendant une écriture attend son tour (elle n'est pas perdue) */
  const tick=(force,t0)=>suite=suite.then(()=>ecrireAuto(force,t0)).catch(e=>signale('sauvegarde automatique',e));
  const ecrireAuto=async(force,t0)=>{if(!ready)return;let t=t0!=null?t0:now();if(t==null)return;if(t===fileT)t=fileT;mark(t);if(t===lastT&&!force)return;if(await put({t,at:Date.now(),dirty:t!==fileT,title:S.title||'',n:works.length})){lastT=t;lastAt=Date.now()}mark(t)};
  let deb=0;const soon=()=>{clearTimeout(deb);deb=setTimeout(()=>tick(),2500)};
  ['pointerup','keyup','change','input','drop'].forEach(ev=>addEventListener(ev,()=>{if(ready)soon()},true));
  setInterval(()=>{if(ready&&document.visibilityState==='visible')tick()},30000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')tick()});addEventListener('pagehide',()=>tick());
  addEventListener('beforeunload',e=>{if(!ready)return;const t=now();if(t!=null&&fileT!=null&&t!==fileT){tick(false,t);e.preventDefault();e.returnValue='';return ''}});
  /* enregistrement réussi dans un fichier : l'état devient « enregistré » */
  APRES.enregistre.push((text,desc)=>{if(desc==='Galerie 3D'){fileT=alleger(JSON.parse(text));mark(fileT);tick(true,fileT)}});
  /* ouvrir un fichier : ce qui est ouvert est déjà sur le disque */
  /* la salle finit de se mettre en place juste après (plan rouvert, tableaux décalés) : la référence est prise 0,4 s plus tard, ou juste avant
     le premier geste s'il vient plus tôt, sinon cette modification passait pour déjà enregistrée */
  let refT=0;const reference=()=>{if(!refT)return;clearTimeout(refT);refT=0;fileT=now();tick(true,fileT)};
  OUVRIR.apres.push(()=>{clearTimeout(refT);refT=window._autoRestoring?0:setTimeout(reference,400)});
  ['pointerdown','keydown','input','change','drop'].forEach(ev=>addEventListener(ev,reference,true));
  /* au démarrage : proposer de reprendre une exposition non enregistrée */
  const restore=rec=>{window._autoRestoring=true;try{loadProject(rec.j);try{fillUI()}catch(e){signale('réglages',e)}try{spawn()}catch(e){signale('point de départ',e)}if(rec.perdues)notify(rec.perdues+' image(s) de la sauvegarde automatique n’ont pas pu être relues.')}catch(e){notify('La sauvegarde automatique n’a pas pu être relue.');signale('reprise',e)}finally{window._autoRestoring=false}
    fileT='';setTimeout(()=>{ready=true;tick(true)},600)};
  const boot=async()=>{const base=now();fileT=base;const rec=await get();
    if(!rec||!rec.dirty||alleger(rec.j)===base){ready=true;mark(base);return}
    /* il faut choisir avant de continuer : tant que la question restait posée, le travail n'était ni sauvegardé ni protégé à la fermeture
       (l'écrire aurait effacé l'exposition retrouvée) */
    const voile=document.createElement('div'),box=document.createElement('div');voile.id='g3drv';voile.append(box);box.id='g3drec';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Exposition non enregistrée retrouvée');
    box.innerHTML='<b>Exposition non enregistrée retrouvée</b><div><span id="g3drt"></span><br><small id="g3drs"></small></div><small>Elle a été sauvegardée automatiquement dans ce navigateur. Pensez ensuite à cliquer sur « Enregistrer » pour en garder un fichier.</small><div class="bt"><button type="button" id="g3drn">Ignorer</button><button type="button" class="pr" id="g3dry">Reprendre</button></div>';
    document.body.appendChild(voile);box.querySelector('#g3drt').textContent='« '+(rec.title||'Sans titre')+' »';box.querySelector('#g3drs').textContent=(rec.n||0)+' œuvre'+((rec.n||0)>1?'s':'')+' · modifiée le '+hm(rec.at);
    box.querySelector('#g3dry').focus();box.querySelector('#g3dry').onclick=()=>{voile.remove();restore(rec)};
    box.querySelector('#g3drn').onclick=async()=>{voile.remove();await del();ready=true;mark(now())}};
  /* on attend la fin de l'ouverture (animation) pour lire l'état de départ */
  const wait=()=>{const l=document.getElementById('ldr');if(l&&!l.classList.contains('out')&&performance.now()<60000)return setTimeout(wait,500);setTimeout(boot,800)};wait();
  window._autoSave={tick,get,del,state:()=>({ready,dirty:fileT!=null&&now()!==fileT})}}}


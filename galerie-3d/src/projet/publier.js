/* ===== v41 : publier sur un site (WordPress…) : ZIP prêt à envoyer + code d'intégration responsive ===== */
function crc32(u){const T=crc32.t||(crc32.t=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})());let r=-1;for(let i=0;i<u.length;i++)r=T[(r^u[i])&255]^(r>>>8);return(r^-1)>>>0}
function makeZip(files){const en=new TextEncoder(),parts=[],cen=[],d=new Date(),dt=((d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate())&0xffff,tm=(d.getHours()<<11|d.getMinutes()<<5|(d.getSeconds()>>1))&0xffff;let off=0;
  files.forEach(f=>{const nm=en.encode(f.name),crc=crc32(f.data),sz=f.data.length,h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,crc,true);h.setUint32(18,sz,true);h.setUint32(22,sz,true);h.setUint16(26,nm.length,true);parts.push(h.buffer,nm,f.data);
    const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(12,tm,true);c.setUint16(14,dt,true);c.setUint32(16,crc,true);c.setUint32(20,sz,true);c.setUint32(24,sz,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);cen.push(c.buffer,nm);off+=30+nm.length+sz});
  let cs=0;cen.forEach(b=>cs+=b.byteLength);const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,e.buffer],{type:'application/zip'})}
const wpCode=(url,h,ttl)=>`<!-- Galerie 3D : collez ce bloc dans un bloc « HTML personnalisé » -->
<p style="text-align:right;margin:.2rem 0 .3rem;line-height:0"><a href="${url}" target="_blank" rel="noopener" title="Plein écran" aria-label="Plein écran" style="display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;color:#111;text-decoration:none"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></a></p>
<div class="g3d" style="--h:${h}vh">
<iframe src="${url}" title="${String(ttl).replace(/"/g,'&quot;')}" allow="fullscreen; autoplay" allowfullscreen loading="lazy"></iframe>
</div>
<style>
.g3d{position:relative;width:100%;height:clamp(420px,var(--h),900px);margin:1.5em 0;border-radius:12px;overflow:hidden;background:#e8e8e6}
.g3d iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
@media(max-width:700px){.g3d{height:78vh;height:78svh;border-radius:0}}
</style>`;
const joCode=(url,h,ttl)=>`<!-- Galerie 3D (Joomla 5 / 6) : collez ce code dans un module « Personnalisé » ou un article, avec l'éditeur « CodeMirror » ou « Aucun » -->
<p style="text-align:right;margin:.2rem 0 .3rem;line-height:0"><a href="${url}" target="_blank" rel="noopener" title="Plein écran" aria-label="Plein écran" style="display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;color:#111;text-decoration:none"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></a></p>
<div style="position:relative;width:100%;height:${h}vh;min-height:420px;max-height:900px;margin:1.2rem 0;overflow:hidden;background:#e8e8e6;border-radius:12px">
<iframe src="${url}" title="${String(ttl).replace(/"/g,'&quot;')}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" allow="fullscreen; autoplay" allowfullscreen loading="lazy"></iframe>
</div>`;
const optImgs=async(txt,maxPx,q)=>{const j=JSON.parse(txt);if(j.S&&j.S.layer)delete j.S.layer;
  const cache=new Map();
  const shrink=async u=>{if(cache.has(u))return cache.get(u);let out=u;
    try{const im=await imgOf(u);if(!im)throw new Error('image illisible');const w0=im.naturalWidth,h0=im.naturalHeight,k=Math.min(1,maxPx/Math.max(w0,h0)),w=Math.max(1,Math.round(w0*k)),h=Math.max(1,Math.round(h0*k)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);
      let alpha=false;if(/^data:image\/(png|webp|gif)/.test(u)){const d=x.getImageData(0,0,w,h).data;for(let i=3;i<d.length;i+=4*7){if(d[i]<250){alpha=true;break}}}
      let r;if(alpha)r=c.toDataURL('image/png');else{const f=document.createElement('canvas');f.width=w;f.height=h;const fx=f.getContext('2d');fx.fillStyle='#fff';fx.fillRect(0,0,w,h);fx.drawImage(c,0,0);r=f.toDataURL('image/jpeg',q)}
      if(r.length<u.length)out=r}catch(e){signale('projet',e)}
    cache.set(u,out);return out};
  const walk=async o=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){const v=o[k];if(typeof v==='string'&&v.startsWith('data:image/')&&v.length>60000)o[k]=await shrink(v);else if(v&&typeof v==='object')await walk(v)}};
  await walk(j);return JSON.stringify(j)};
/* v70 : dans le ZIP publié, les images sont des fichiers séparés (dossier img/) au lieu d'être écrites dans expo.json : chargement plus rapide, mise en cache par le navigateur */
/* nom tiré du contenu (empreinte de 53 bits) : la même image garde son nom d'une publication à l'autre, une autre image en a un autre. Numérotées 1, 2, 3…, un visiteur déjà venu
   pouvait revoir l'ancienne image, gardée par son navigateur, sous le titre d'une autre */
const empreinte=t=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36).padStart(11,'0')};
const splitImgs=txt=>{const j=JSON.parse(txt),files=[],seen=new Map();
  const walk=o=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){const v=o[k];
    if(typeof v==='string'&&/^data:image\/(jpeg|png|webp|gif);base64,/.test(v)&&v.length>4000){let p=seen.get(v);
      if(!p){try{const ext=v.slice(11,v.indexOf(';')).replace('jpeg','jpg'),b=atob(v.slice(v.indexOf(',')+1)),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);p='img/'+empreinte(v)+'.'+ext;files.push({name:p,data:u});seen.set(v,p)}catch(e){signale('projet',e);continue}}
      o[k]=p}else if(v&&typeof v==='object')walk(v)}};
  walk(j);return {json:JSON.stringify(j),files}};
/* contenu de la fenêtre « Publier votre galerie sur votre site » */
function htmlPublier({mb,nv}){return '<div class="bx" role="dialog" aria-modal="true" aria-label="Publier sur un site"><h2>Publier votre galerie sur votre site</h2>'
  +'<p>Solution la plus fiable : la galerie est placée dans un dossier de votre site, puis affichée dans une page grâce à un petit cadre (iframe) qui s’adapte à l’écran, ordinateur comme téléphone. Rien à installer dans WordPress.</p>'
  +'<div class="seg" id="pb_cms" role="group" aria-label="Votre site fonctionne avec"><button type="button" data-c="wp">WordPress</button><button type="button" data-c="jo">Joomla 5 / 6</button></div>'
  +'<div class="fl"><label>Adresse de votre site<input type="text" id="pb_site" placeholder="https://www.monsite.fr" autocapitalize="off" spellcheck="false"></label><label>Nom du dossier<input type="text" id="pb_dir" placeholder="expo3d" autocapitalize="off" spellcheck="false"></label></div>'
  +'<label><span>Hauteur de la galerie sur ordinateur : <b id="pb_hv">80</b> % de l’écran</span><input type="range" id="pb_h" min="55" max="95" step="5"></label>'
  +'<div class="fl"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="pb_opt" checked style="width:auto"><span><b>Optimiser les images</b> (recommandé) : chargement bien plus rapide, qualité quasi identique. Vos originaux ne sont pas modifiés.</span></label><label>Taille maximale des images<select id="pb_px"><option value="1600">1600 px (très léger)</option><option value="2048" selected>2048 px (recommandé)</option><option value="2560">2560 px (haute qualité)</option></select></label></div>'
  +'<div><div style="font-size:13px;color:#4a5060;margin-bottom:6px">Tester l’affichage par appareil dans l’éditeur (ordinateur, tablette, smartphone) : la galerie publiée choisit automatiquement.</div><div class="seg" id="pb_dv"><button type="button" data-d="">Automatique</button><button type="button" data-d="ordi">Ordinateur</button><button type="button" data-d="tablette">Tablette</button><button type="button" data-d="tel">Smartphone</button></div></div>'
  +'<div class="rw3"><button type="button" class="pri" id="pb_zip">1. Télécharger le dossier à publier (.zip)</button></div><p id="pb_info" style="font-size:12.5px"></p>'
  +(nv?'<div class="wn"><b>'+nv+' vidéo'+(nv>1?'s':'')+' non incluse'+(nv>1?'s':'')+'.</b> Les vidéos chargées ne sont pas enregistrées dans le projet : elles n’apparaîtront pas sur le site.</div>':'')
  +(mb>40?'<div class="wn"><b>Exposition lourde ('+mb.toFixed(0)+' Mo).</b> Le chargement sera long sur téléphone : réduisez le nombre ou la taille des images si possible.</div>':'')
  +'<div class="st"><i>1</i><div><b>Téléchargez le ZIP puis décompressez-le</b><p>Vous obtenez un dossier avec la galerie (<code>index.html</code>), votre exposition (<code>expo.json</code>, <span id="pb_mb"></span>), le code à coller et un mode d’emploi.</p></div></div>'
  +'<div class="st"><i>2</i><div><b>Envoyez ce dossier sur votre site</b><p>Avec un logiciel FTP (FileZilla…) ou le « Gestionnaire de fichiers » de votre hébergeur, déposez le dossier à la racine du site (souvent <code>public_html</code> ou <code>www</code>). Il sera visible à l’adresse <b id="pb_url"></b><br><b>Important :</b> ce nom de dossier doit être différent de l’adresse de vos pages (par exemple, si une page s’appelle « galerie3d », gardez « expo3d » pour le dossier), sinon votre site peut afficher la page à la place de la galerie.</p></div></div>'
  +'<div class="st" id="pb_s3"></div>'
  +'<label>Code à coller (mis à jour automatiquement)<textarea id="pb_code" readonly></textarea></label>'
  +'<div class="rw3"><button type="button" class="pri" id="pb_cp">2. Copier le code</button><button type="button" id="pb_x">Fermer</button></div>'
  +'<div class="st"><i>4</i><div><b>Vérifiez sur téléphone</b><p>Ouvrez la page sur votre mobile : la galerie occupe la largeur de l’écran ; l’icône ⤢ au-dessus de la galerie (ou le menu ☰) l’ouvre en plein écran.</p></div></div>'
  +'<details><summary>Bon à savoir</summary><p id="pb_know"></p></details></div>'}
/* étape « coller le code », selon le site */
const PUB_ETAPES={wp:'<b>Collez le code dans une page WordPress</b><p>Pages › Ajouter › bouton « + » › bloc <b>HTML personnalisé</b> › collez le code ci-dessous › Publier.</p>',
    jo:'<b>Collez le code dans Joomla 5 ou 6</b><p><b>a.</b> Autorisez les iframes : <em>Système › Configuration globale › Filtres de texte</em> › pour votre groupe (Super utilisateurs) choisissez « Aucun filtrage ».<br><b>b.</b> Le plus simple : <em>Utilisateurs › Gérer › votre compte › Paramètres de base › Éditeur</em> = « Éditeur - CodeMirror » (ou « Aucun »). TinyMCE retire souvent l’iframe ; si vous le gardez, ouvrez <em>Système › Greffons › Éditeur - TinyMCE</em> et retirez <code>iframe</code> de « Éléments interdits » (option absente de certaines versions récentes).<br><b>c.</b> <em>Contenu › Modules du site › Nouveau › Personnalisé</em> (ou <em>Contenu › Articles › Nouveau</em>) › collez le code ci-dessous › choisissez la position › Enregistrer et fermer.</p>'};
/* « Bon à savoir », selon le site */
const PUB_AIDE={wp:'• <b>WordPress.com (offre gratuite)</b> n’accepte ni dépôt de dossier ni iframe : utilisez WordPress.org chez un hébergeur, ou déposez le dossier sur un hébergement statique gratuit (Netlify, GitHub Pages, Cloudflare Pages) et gardez le même code en changeant l’adresse.<br>• Seuls les comptes <b>Administrateur</b> peuvent coller un iframe dans WordPress.<br>• Le site doit être en <b>https</b>, comme la galerie.<br>• Pour modifier l’exposition plus tard : rouvrez votre projet (.json), modifiez, puis refaites « Publier » et remplacez le dossier.<br>• La galerie publiée n’a besoin d’aucun autre site : le moteur 3D est dans le dossier (<code>moteur/</code>).',
    jo:'• Placez le dossier à la racine de Joomla, à côté de <code>administrator</code> et <code>components</code>, avec un nom qui n’existe pas déjà (évitez <code>images</code>, <code>media</code>, <code>templates</code>…).<br>• Ce code n’utilise ni balise <code>&lt;style&gt;</code> ni script : il passe mieux les filtres de Joomla. Il est identique pour Joomla 5 et 6 ; les intitulés de menus peuvent varier légèrement.<br>• Si l’iframe disparaît à l’enregistrement, une extension gratuite de type « Custom Code » est une solution de repli.<br>• Si votre template limite la largeur du contenu, choisissez une position de module pleine largeur ou réduisez la hauteur avec le curseur.<br>• Si vous avez activé une politique de sécurité (CSP) dans le greffon « System - HTTP Headers », autorisez votre propre domaine pour les cadres.<br>• Le site doit être en <b>https</b>. Pour modifier l’exposition : refaites « Publier » et remplacez le dossier.'};
/* fichier LISEZMOI.txt du dossier publié */
function modeEmploi({d,url}){return 'GALERIE 3D – DOSSIER À PUBLIER\n===============================\n\nContenu :\n- index.html : la galerie (mode visiteur, sans outils d’édition)\n- expo.json  : votre exposition (œuvres, salle, textes…)\n- img/       : les images de l’exposition (à envoyer avec le reste)\n- moteur/    : le moteur 3D (à envoyer avec le reste) : Babylon.js 6.49.0, licence Apache 2.0 ; reflets : Babylon.js Assets, licence CC BY 4.0\n- integration-wordpress.html : le code à coller dans WordPress\n- integration-joomla.html : le code à coller dans Joomla 5 ou 6\n\nÉtapes :\n1. Envoyez le dossier « '+d+' » à la racine de votre site (FTP ou gestionnaire de fichiers de l’hébergeur).\n   La galerie sera visible à : '+url()+'\n2. Dans WordPress : Pages > Ajouter > bloc « HTML personnalisé » > collez le contenu de integration-wordpress.html > Publier.\n   Dans Joomla 5/6 : Système > Configuration globale > Filtres de texte : « Aucun filtrage » pour votre groupe ; choisissez l’éditeur CodeMirror (ou Aucun) dans votre profil ; créez un module « Personnalisé » (ou un article) et collez integration-joomla.html.\n3. Testez sur ordinateur, tablette et téléphone (l’affichage s’adapte automatiquement à l’appareil).\n\nMettre à jour l’exposition : rouvrez votre projet (.json) dans la galerie, modifiez-le, refaites « Publier sur un site » puis remplacez le dossier sur votre site.\n\nImportant : le site doit être en https. WordPress.com gratuit n’accepte pas ce type de contenu (voir l’aide dans la fenêtre « Publier »).\n'}
/* prépare le dossier à publier (.zip) puis l'enregistre */
async function telechargerDossier({$$,folder,hr,url}){const en=new TextEncoder(),d=folder(),ttl=S.title||'Galerie 3D',zb=$$('pb_zip'),zl=zb.textContent;/* un tableau non accroché reste dans le projet : aucun visiteur ne le voit, et son image serait publique et alourdirait le site */const pj=projet();let expo=JSON.stringify({...pj,works:pj.works.filter(k=>k.wall>=0)});
    if($$('pb_opt').checked){zb.disabled=true;zb.textContent='Optimisation des images…';try{const t0=expo.length;expo=await optImgs(expo,+$$('pb_px').value,.85);$$('pb_info').textContent='Exposition : '+(t0/1048576).toFixed(1)+' Mo → '+(expo.length/1048576).toFixed(1)+' Mo après optimisation.'}catch(e){$$('pb_info').textContent='Optimisation impossible, images conservées telles quelles.'}zb.disabled=false;zb.textContent=zl}
    if(!PRISTINE){notify('Impossible de préparer la page de la galerie. Rechargez la page puis réessayez.');return}
    const idx=PRISTINE.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="g3d-visiteur" content="1">').replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+esc(ttl)+'</title>');
    const readme=modeEmploi({d,url});
    const spl=splitImgs(expo);const blob=makeZip([{name:d+'/index.html',data:en.encode(idx)},{name:d+'/expo.json',data:en.encode(spl.json)},...FICHIERS_MOTEUR.map(([id,,nom])=>({name:d+'/'+nom,data:en.encode($(id).textContent)})),...spl.files.map(f=>({name:d+'/'+f.name,data:f.data})),{name:d+'/integration-wordpress.html',data:en.encode(wpCode(url()+'index.html',hr.value,ttl))},{name:d+'/integration-joomla.html',data:en.encode(joCode(url()+'index.html',hr.value,ttl))},{name:d+'/LISEZMOI.txt',data:en.encode(readme)}]);
    const fn=d+'.zip';
    if(inViewer()){await dlSave(fn,blob);return}
    if(window.showSaveFilePicker){try{const h=await window.showSaveFilePicker({suggestedName:fn,types:[{description:'Archive ZIP',accept:{'application/zip':['.zip']}}]});const w=await h.createWritable();await w.write(blob);await w.close();return}catch(e){if(e&&e.name==='AbortError')return}}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},60000/* un appareil lent n'a pas fini d'écrire un gros dossier après 3 s */)}
$('pub').onclick=()=>{
  const json=texteAEnregistrer();if(!json)return;const nv=works.filter(k=>k.video&&k.wall>=0).length,mb=(json.length/1048576),sv0=(()=>{try{return JSON.parse(localStorage.getItem('g3dpub')||'{}')}catch(_){return{}}})();
  const o=document.createElement('div');o.className='pbd';
  o.innerHTML=htmlPublier({mb,nv});
  document.body.appendChild(o);
  const $$=id=>o.querySelector('#'+id),site=$$('pb_site'),dir=$$('pb_dir'),hr=$$('pb_h');site.value=sv0.site||'';dir.value=sv0.dir||'expo3d';hr.value=sv0.h||80;$$('pb_mb').textContent=mb.toFixed(1)+' Mo';
  let cms=sv0.cms==='jo'?'jo':'wp';const folder=()=>(dir.value||'expo3d').trim().replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'')||'expo3d',
    base=()=>{let u=(site.value||'').trim().replace(/[\s"'<>`]+/g,'');if(u&&!/^https?:\/\//i.test(u))u='https://'+u;return (u||'https://VOTRE-SITE').replace(/\/+$/,'')},
    url=()=>base()+'/'+folder()+'/',
    upd=()=>{$$('pb_hv').textContent=hr.value;$$('pb_url').textContent=url();$$('pb_code').value=(cms==='jo'?joCode:wpCode)(url()+'index.html',hr.value,S.title||'Galerie 3D');try{localStorage.setItem('g3dpub',JSON.stringify({site:site.value,dir:dir.value,h:hr.value,cms:cms}))}catch(_){signale('projet',_)}};
  [site,dir,hr].forEach(e=>e.oninput=upd);upd();
  const S3=PUB_ETAPES,
    KN=PUB_AIDE;
  const setCms=c=>{cms=c;$$('pb_cms').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.c===c));$$('pb_s3').innerHTML='<i>3</i><div>'+S3[c]+'</div>';$$('pb_know').innerHTML=KN[c];upd()};
  $$('pb_cms').querySelectorAll('button').forEach(b=>b.onclick=()=>setCms(b.dataset.c));setCms(cms);
  {const dv=$$('pb_dv'),mark=()=>dv.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.d===(DEVF||'')));dv.querySelectorAll('button').forEach(b=>b.onclick=()=>{setDev(b.dataset.d);mark()});mark()}

  const end=()=>o.remove();$$('pb_x').onclick=end;o.onclick=e=>{if(e.target===o)end()};o.onkeydown=e=>{if(e.key==='Escape')end();e.stopPropagation()};
  $$('pb_cp').onclick=async()=>{const t=$$('pb_code');try{await navigator.clipboard.writeText(t.value)}catch(_){t.select();document.execCommand('copy')}$$('pb_cp').textContent='Code copié ✓';setTimeout(()=>$$('pb_cp').textContent='2. Copier le code',2500)};
  $$('pb_zip').onclick=async()=>{try{await telechargerDossier({$$,folder,hr,url})}catch(e){signale('publication',e);notify('Le dossier à publier n’a pas pu être préparé : exposition trop lourde pour cet appareil ('+mb.toFixed(0)+' Mo). Cochez l’optimisation des images avec une taille plus petite, ou retirez des images.')}};
};
/* Mode « visiteur » (version publiée) : outils d'édition masqués, exposition chargée depuis expo.json */
const PUB=!!document.querySelector('meta[name=g3d-visiteur]');
if(PUB){document.body.classList.add('pub');window.__ldrAttente(true);fetch('expo.json',{cache:'no-cache'}/* le navigateur redemande au site s'il y a du nouveau */).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{loadProject(j);fillUI();spawn();try{eng.resize();menuAct.back()}catch(e){signale('projet',e)}window.__ldrAttente(false)}).catch(e=>{signale('exposition',e);window.__ldrPanne('L’exposition ne s’ouvre pas',location.protocol==='file:'?'Cette page doit être ouverte depuis votre site, pas depuis un fichier de l’ordinateur.':'Le fichier de l’exposition (expo.json) est absent, incomplet ou n’a pas pu être téléchargé. Vérifiez votre connexion, puis réessayez.')})}


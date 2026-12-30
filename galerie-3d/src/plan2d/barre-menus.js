/* ===== 30. v190 : plan 2D — barre de menus façon Illustrator (Fichier, Édition, Objet, Sélection, Affichage, Galerie, Fenêtre, Aide),
   fenêtre d'aperçu 3D (orbite, coupe, agrandissable) et panneau « Formes » (formes paramétriques, percer) ===== */
{const plx=$('plx'),side=$('pxside'),cvs=$('c');
  const MAC=/Mac|iPhone|iPad/.test(navigator.platform||''),K=s=>!s?'':MAC?s.replace(/Maj\+/g,'⇧').replace(/Alt\+/g,'⌥').replace(/Ctrl\+/g,'⌘'):s;
  const clk=id=>{const e=$(id);if(e&&!e.disabled)e.click()},on=id=>{const e=$(id);return !!e&&!e.disabled};
  const mine=()=>PX.ms.filter(q=>!q.base),refresh=()=>{pxFill();pxDraw()};
  /* l'historique du plan enregistre l'action (même libellé que pour un clic dans le plan) */
  const done=l=>{if(l)pxAct(l);try{dispatchEvent(new Event('pointerup'))}catch(e){signale('fin du glisser',e)}};
  const go3D=f=>{if(!plx.hidden)clk('pxok');setTimeout(f,60)},editing=()=>/visite/i.test($('mode').textContent);
  const PANES=[['prop','Propriétés'],['asp','Aspect (couleur)'],['mob','Mobilier'],['al','Aligner et Pathfinder'],['cal','Calques'],['his','Historique'],['oeu','Ordre des œuvres'],['sl','Emplacements'],['ouv','Ouverture de la pièce'],['fen','Fenêtres'],['ren','Renfoncement'],['fond','Image de fond']];
  const paneEl=k=>{const b=side.querySelector('[data-gt="'+k+'"]');return b&&b.closest('.gx')},
    paneOn=k=>{const b=side.querySelector('[data-gt="'+k+'"]');return !side.classList.contains('hid')&&!!b&&b.classList.contains('on')&&!!paneEl(k)&&paneEl(k).offsetParent!==null};
  const tab=k=>{if(side.classList.contains('hid'))clk('pxpan');if(window.pxTab)pxTab(k)};
  const selAll=()=>{PX.ms=[...S.rects];PX.sel=PX.ms[PX.ms.length-1]||null;refresh()},selNone=()=>{PX.ms=[];PX.sel=null;refresh()};
  const zoom=k=>zoomAt(k,W_()/2,H_()/2);

  /* ---------- Fichier : Enregistrer (réécrit le fichier ouvert ou déjà enregistré) / Enregistrer sous… ---------- */
  let fh=null,reuse=null;const fichier=f=>{fh=f;etatModifie()};const sp0=window.showSaveFilePicker;
  let wrote=false;
  /* « Enregistrer » réutilise le fichier choisi ; wrote ne passe à vrai que si l'écriture dans ce fichier aboutit */
  const spW=sp0?async function(o){if(reuse){const r=reuse;reuse=null;return {name:r.name,createWritable:async()=>{const w=await r.createWritable();return {write:t=>w.write(t),close:async()=>{await w.close();wrote=true}}}}}const r=await sp0.call(window,o);try{if(o&&o.types&&o.types[0].description==='Galerie 3D')fichier(r)}catch(e){signale('enregistrement',e)}return r}:null;
  if(spW)window.showSaveFilePicker=spW;
  const fname=()=>fh?fh.name:((S.title||'Sans titre')+'.json');
  async function save(){if(fh&&window.showSaveFilePicker===spW){reuse=fh;wrote=false;const f=fh,r=enregistrerProjet();reuse=null;if(!await r)return;
      if(wrote)notify('Enregistré dans « '+f.name+' ».');else{fichier(null);notify('« '+f.name+' » n’est plus accessible : l’exposition a été téléchargée à la place.')}return}
    enregistrerProjet()}
  const saveNew=()=>{reuse=null;enregistrerProjet()};
  async function openFile(){if(!window.showOpenFilePicker){clk('op');return}let hd;try{[hd]=await window.showOpenFilePicker({types:[{description:'Galerie 3D',accept:{'application/json':['.json']}}]})}catch(_){return}
    let f;try{f=await hd.getFile()}catch(e){signale('ouverture du projet',e);notify('« '+hd.name+' » n’est plus accessible.');return}if(await ouvrirFichier(f))fichier(hd)}
  /* ouvert sans accès au fichier : « Enregistrer » redemandera où écrire ; ouverture refusée ou abandonnée : rien ne change */
  OUVRIR.apres.push(()=>fichier(null));
  /* une exposition ouverte pendant que le plan est affiché : le plan est relu */
  OUVRIR.apres.push(()=>{if(!plx.hidden&&!window._autoRestoring)setTimeout(()=>{if(plx.hidden)return;plx.hidden=true;$('plb').click()},0)});

  /* ---------- contenu des menus ---------- */
  const al=(l,k,n)=>({l,en:()=>mine().length>=(n||1),f:()=>{const b=plx.querySelector('[data-al="'+k+'"]');b&&b.click()}});
  const pf=(l,k)=>({l,en:()=>mine().length>=2,f:()=>{const b=plx.querySelector('[data-pf="'+k+'"]');b&&b.click()}});
  const btn=(l,id,x)=>Object.assign({l,en:()=>on(id),f:()=>clk(id)},x||{});
  const tool=(l,t,k)=>({l,k,ck:()=>PX.tool===t,f:()=>setTool(t)});
  const M=[
    {t:'Fichier',it:[{l:'Ouvrir…',k:'Ctrl+O',f:openFile},{l:'Dernier projet',f:()=>clk('opd')},{l:'Enregistrer',k:'Ctrl+S',f:save},{l:'Enregistrer sous…',k:'Maj+Ctrl+S',f:saveNew},'-',
      {l:'Importer',sub:()=>[{l:'Images d’œuvres…',f:()=>clk('add')},{l:'Vidéo…',f:()=>clk('addv')},'-',{l:'Image de fond du plan…',f:()=>{tab('fond');clk('lyim')}}]},
      {l:'Plan seul',sub:()=>[{l:'Ouvrir un plan…',f:()=>clk('pxop')},{l:'Enregistrer le plan…',f:()=>clk('pxsv')}]},'-',
      {l:'Publier sur un site…',f:()=>go3D(()=>clk('pub'))},'-',{l:'Fermer le plan',k:'',f:()=>clk('pxok')}]},
    {t:'Édition',it:[{l:'Annuler',k:'Ctrl+Z',en:()=>on('pxhb'),f:()=>clk('pxun')},{l:'Rétablir',k:'Maj+Ctrl+Z',en:()=>on('pxhf'),f:()=>clk('pxre')},'-',
      {l:'Dupliquer',k:'Ctrl+D',en:()=>mine().length>0,f:()=>{pxDup();done('Dupliquer')}},{l:'Répéter (copies décalées)…',en:()=>mine().length>0,f:()=>{tab('prop');const e=$('pxrn');e&&e.focus()}},
      {l:'Supprimer',k:'Suppr',en:()=>mine().length>0,f:()=>{pxDelete();done('Supprimer')}},'-',
      btn('Prendre un instantané','pxhsn'),btn('Effacer l’historique','pxhcl')]},
    {t:'Objet',it:[
      {l:'Transformer',sub:()=>[btn('Pivoter de 90° à gauche','pxrotl'),btn('Pivoter de 90° à droite','pxrotr'),'-',btn('Miroir horizontal','pxfh'),btn('Miroir vertical','pxfv')]},
      {l:'Aligner',sub:()=>[al('À gauche','l'),al('Centrer horizontalement','c'),al('À droite','r'),'-',al('En haut','t'),al('Centrer verticalement','m'),al('En bas','b'),'-',
        al('Répartir l’espacement horizontal','dh',3),al('Répartir les centres horizontaux','dhc',3),al('Répartir l’espacement vertical','dv',3),al('Répartir les centres verticaux','dvc',3)]},
      {l:'Pathfinder',sub:()=>[pf('Unir','u'),pf('Soustraire','d'),pf('Intersecter','i'),pf('Exclure','x')]},
      btn('Répéter (copies décalées)','pxrep'),'-',
      {l:'Formes paramétriques…',ck:()=>!fm.hidden&&fmTab==='new',f:()=>showForms('new')},{l:'Percer la forme sélectionnée…',ck:()=>!fm.hidden&&fmTab==='hole',f:()=>showForms('hole')},'-',
      {l:'Couleur…',f:()=>tab('asp')},{l:'Proportions du rond verrouillées',ck:()=>$('pxlk').checked,f:()=>$('pxlk').click()},
      {l:'Verrouiller les formes',ck:()=>!!(PX.lk&&PX.lk.sh),f:()=>{const b=plx.querySelector('[data-lk="sh"]');b&&b.click()}}]},
    {t:'Sélection',it:[{l:'Tout sélectionner',k:'Ctrl+A',f:selAll},{l:'Désélectionner',k:'Maj+Ctrl+A',en:()=>PX.ms.length>0,f:selNone},
      {l:'Inverser la sélection',f:()=>{const s=new Set(PX.ms);PX.ms=S.rects.filter(q=>!s.has(q)&&!q.base);PX.sel=PX.ms[PX.ms.length-1]||null;refresh()}},'-',
      {l:'La pièce (forme de base)',en:()=>S.rects.some(q=>q.base),f:()=>{const b=S.rects.find(q=>q.base);PX.ms=[b];PX.sel=b;refresh()}},
      {l:'Mobilier',sub:()=>[...side.querySelectorAll('button[title^="Sélectionner les"]')].map(b=>({l:b.title.replace(/^Sélectionner les /,'').replace(/ dans le plan$/,'').replace(/^./,c=>c.toUpperCase()),f:()=>b.click()}))}]},
    {t:'Affichage',it:[{l:'Zoom avant',k:'Ctrl++',f:()=>zoom(1.25)},{l:'Zoom arrière',k:'Ctrl+-',f:()=>zoom(1/1.25)},{l:'Ajuster à la fenêtre',k:'Ctrl+0',f:()=>pxFit()},
      {l:'Taille réelle (100 %)',f:()=>{const z=$('pxzm');z.value='100';z.dispatchEvent(new Event('change',{bubbles:true}))}},'-',
      {l:'Règles',ck:()=>PX.rul,f:()=>clk('tg_rul')},{l:'Grille',ck:()=>PX.grid,f:()=>clk('tg_grid')},{l:'Magnétisme',ck:()=>PX.mag,f:()=>clk('tg_mag')},btn('Effacer les repères','pxcg'),'-',
      {l:'Aperçu 3D',k:'Maj+F3',ck:()=>pv.on,f:()=>pvShow(!pv.on)},{l:'Aperçu 3D agrandi',ck:()=>pv.on&&pv.big,f:()=>{pvShow(true);pvBig(!pv.big)}}]},
    {t:'Galerie',it:[{l:'Voir en 3D',f:()=>clk('pxok')},{l:'Mode visite',ck:()=>!editing(),f:()=>go3D(()=>{if(editing())clk('mode')})},{l:'Mode édition 3D',ck:editing,f:()=>go3D(()=>{if(!editing())clk('mode')})},
      {l:'Choisir un espace…',f:()=>go3D(()=>clk('spb'))},'-',
      {l:'Ouverture de la pièce',f:()=>{tab('ouv');setTool('door')}},{l:'Ajouter une fenêtre',f:()=>{tab('fen');clk('pxwadd')}},{l:'Ajouter un renfoncement',f:()=>{tab('ren');clk('pxnadd')}},'-',
      {l:'Emplacements des tableaux',sub:()=>[tool('Outil Emplacements','slot','E'),tool('Ajouter un tableau','addw'),tool('Carré de départ (n° 1)','start','N'),'-',
        {l:'Même espace à gauche et à droite',f:()=>{tab('sl');slotEntre()}},{l:'Appliquer l’espacement',f:()=>{tab('sl');clk('pxsap')}},{l:'Réorganiser automatiquement',f:()=>{tab('sl');clk('pxsre')}}]},
      {l:'Ordonner les œuvres selon les repères',f:()=>{tab('oeu');clk('pxordr')}},btn('Mobilier : couleurs d’origine','pxmobr'),'-',
      {l:'Plein écran',ck:()=>!!document.fullscreenElement,f:()=>clk('fs')}]},
    {t:'Fenêtre',it:()=>[...PANES.map(([k,l])=>({l,ck:()=>paneOn(k),f:()=>tab(k)})),'-',
      {l:'Outils',ck:()=>!$('pxtools').classList.contains('hid'),f:()=>{$('pxtools').classList.toggle('hid');pxSize();pxDraw()}},
      {l:'Panneaux',ck:()=>!side.classList.contains('hid'),f:()=>clk('pxpan')},
      {l:'Aperçu 3D',k:'Maj+F3',ck:()=>pv.on,f:()=>pvShow(!pv.on)},{l:'Formes',ck:()=>!fm.hidden,f:()=>fm.hidden?showForms():(fm.hidden=true)},'-',
      {h:'Écrans'},{l:'Vue 3D — visite',f:()=>go3D(()=>{if(editing())clk('mode')})},{l:'Vue 3D — mode édition',f:()=>go3D(()=>{if(!editing())clk('mode')})},
      {l:'Plan 2D',ck:()=>!plx.hidden,f:()=>{}},{l:'Choisir un espace',f:()=>go3D(()=>clk('spb'))},{l:'Publier sur un site',f:()=>go3D(()=>clk('pub'))},'-',
      {l:'Réinitialiser la disposition',f:()=>{$('pxtools').classList.remove('hid');if(side.classList.contains('hid'))clk('pxpan');fm.hidden=true;pv.r=null;pvBig(false);pvShow(false);pxSize();pxDraw()}}]},
    {t:'Aide',it:[{l:'Raccourcis clavier…',k:'F1',f:()=>help()},{l:'À propos de la Galerie 3D',f:()=>notify(document.title.replace(/\s*\(.*\)$/,'')+' — éditeur d’exposition en 3D.')}]}];

  /* ---------- barre et menus déroulants ---------- */
  const bar=document.createElement('div');bar.id='pxmb';bar.setAttribute('role','menubar');
  bar.innerHTML='<b class="lg" title="Galerie 3D">G3</b>'+M.map((m,i)=>'<button class="mt" type="button" role="menuitem" aria-haspopup="true" data-m="'+i+'">'+m.t+'</button>').join('')+'<span class="dn" id="pxmbn"></span>';
  plx.insertBefore(bar,plx.firstChild);
  const kb=document.createElement('input');kb.id='pxmk';kb.readOnly=true;kb.setAttribute('inputmode','none');kb.tabIndex=-1;kb.setAttribute('aria-hidden','true');document.body.appendChild(kb);
  const name=()=>{const d=$('sv').classList.contains('dirty');$('pxmbn').innerHTML=esc(fname())+(d?' <i title="Modifications non enregistrées">●</i>':'')};
  APRES.etat.push(()=>{if(!plx.hidden)name()});
  let cur=-1;const dd=[];
  const items=x=>(typeof x==='function'?x():x)||[];
  function build(list,x,y,lvl){const d=document.createElement('div');d.className='pxdd';d.setAttribute('role','menu');d._it=list;d._hi=-1;
    d.innerHTML=list.map((it,i)=>it==='-'?'<div class="sep"></div>':it.h?'<div class="mh">'+esc(it.h)+'</div>':
      '<div class="mi'+(it.en&&!it.en()?' dis':'')+'" role="menuitem" data-i="'+i+'"><span class="ck">'+(it.ck&&it.ck()?'✓':'')+'</span><b>'+esc(it.l)+'</b>'+(it.sub?'<span class="ar">▸</span>':it.k?'<kbd>'+esc(K(it.k))+'</kbd>':'')+'</div>').join('');
    document.body.appendChild(d);const w=d.offsetWidth,hh=d.offsetHeight;
    if(x+w>innerWidth-4)x=lvl?Math.max(4,x-w-(dd[lvl-1]?dd[lvl-1].offsetWidth:0)+4):innerWidth-w-4;if(y+hh>innerHeight-4)y=Math.max(4,innerHeight-hh-4);
    d.style.left=x+'px';d.style.top=y+'px';d.addEventListener('pointerover',e=>{const r=e.target.closest('.mi');if(r)hl(lvl,+r.dataset.i,true)});
    d.addEventListener('pointerdown',e=>e.preventDefault());d.addEventListener('click',e=>{const r=e.target.closest('.mi');if(r)run(lvl,+r.dataset.i)});return d}
  function trim(lvl){while(dd.length>lvl+1)dd.pop().remove()}
  function hl(lvl,i,sub){const d=dd[lvl];if(!d)return;trim(lvl);d._hi=i;d.querySelectorAll('.mi').forEach(r=>r.classList.toggle('hi',+r.dataset.i===i));
    const it=d._it[i];if(sub&&it&&it.sub&&!(it.en&&!it.en())){const r=d.querySelector('[data-i="'+i+'"]').getBoundingClientRect();dd.push(build(items(it.sub),r.right-2,r.top-5,lvl+1))}}
  function ouvrirMenu(i){fermerMenu();cur=i;const b=bar.querySelector('[data-m="'+i+'"]');b.classList.add('on');name();const r=b.getBoundingClientRect();dd.push(build(items(M[i].it),r.left,r.bottom+1,0));if(!matchMedia('(pointer:coarse)').matches)kb.focus({preventScroll:true})}
  function fermerMenu(){trim(-1);if(cur>=0){const b=bar.querySelector('.mt.on');b&&b.classList.remove('on')}cur=-1;if(document.activeElement===kb)kb.blur()}
  function run(lvl,i){const d=dd[lvl],it=d&&d._it[i];if(!it||it==='-'||it.h)return;if(it.en&&!it.en())return;if(it.sub){hl(lvl,i,true);if(dd[lvl+1])hl(lvl+1,first(dd[lvl+1]));return}
    fermerMenu();try{it.f()}catch(e){signale('menu',e)}if(!plx.hidden)done()}
  const first=d=>d._it.findIndex(it=>it!=='-'&&!it.h);
  const step=(d,s)=>{const n=d._it.length;let i=d._hi;for(let k=0;k<n;k++){i=(i+s+n)%n;const it=d._it[i];if(it!=='-'&&!it.h)return i}return d._hi};
  /* les clics de la barre ne doivent pas nommer l'action suivante de l'historique */bar.addEventListener('click',e=>e.stopPropagation());
  bar.addEventListener('pointerdown',e=>{const b=e.target.closest('.mt');if(!b)return;e.preventDefault();const i=+b.dataset.m;if(cur===i)fermerMenu();else ouvrirMenu(i)});
  bar.addEventListener('pointerover',e=>{const b=e.target.closest('.mt');if(b&&cur>=0&&+b.dataset.m!==cur)ouvrirMenu(+b.dataset.m)});
  addEventListener('pointerdown',e=>{if(cur>=0&&!bar.contains(e.target)&&!dd.some(d=>d.contains(e.target)))fermerMenu()},true);
  addEventListener('blur',fermerMenu);addEventListener('resize',fermerMenu);
  kb.addEventListener('keydown',e=>{if(cur<0)return;const lvl=dd.length-1,d=dd[lvl],k=e.key;e.preventDefault();e.stopPropagation();
    if(k==='ArrowDown'||k==='ArrowUp')hl(lvl,step(d,k==='ArrowDown'?1:-1));
    else if(k==='ArrowRight'){const it=d._it[d._hi];if(it&&it.sub)run(lvl,d._hi);else ouvrirMenu((cur+1)%M.length)}
    else if(k==='ArrowLeft'){if(lvl>0)trim(lvl-1);else ouvrirMenu((cur+M.length-1)%M.length)}
    else if(k==='Enter'||k===' '){if(d._hi>=0)run(lvl,d._hi)}
    else if(k==='Escape'){if(lvl>0)trim(lvl-1);else fermerMenu()}
    else if(k==='Tab')fermerMenu()});
  kb.addEventListener('blur',()=>setTimeout(()=>{if(cur>=0&&document.activeElement!==kb)fermerMenu()},0));
  /* raccourcis du menu Fichier / Sélection / Aide (les autres existent déjà dans le plan) */
  /* Ctrl+S, Maj+Ctrl+S et Ctrl+O marchent partout dans l'éditeur, champs de saisie et vue 3D compris (pas dans l'exposition publiée), au lieu d'ouvrir « Enregistrer la page » du navigateur */
  addEventListener('keydown',e=>{const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;if(mod&&!e.altKey&&(k==='s'||k==='o')&&!document.body.classList.contains('pub')){e.preventDefault();
    /* fenêtre affichée devant : pas d'autre projet derrière elle (l'éditeur écrivait ensuite la présentation du premier dans le second) ; texte en cours d'écriture : validé, puis enregistré avec le reste (il manquait dans le fichier) */
    const f=fenetreDevant();if(k==='o'){if(!f)openFile();return}if(f&&f.closest('#rte'))f.querySelector('[data-c=save]').click();e.shiftKey?saveNew():save();return}if(plx.hidden)return;
    const hp=$('pxhelp');if(hp){if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();hp.remove()}return}if(inField(e))return;
    if(mod&&e.shiftKey&&k==='a'){e.preventDefault();selNone()}
    else if(e.key==='F3'&&e.shiftKey){e.preventDefault();pvShow(!pv.on)}
    else if(e.key==='F1'){e.preventDefault();help()}
    else if(e.key==='F10'||(e.altKey&&!mod&&k==='f'&&!e.shiftKey)){e.preventDefault();ouvrirMenu(0);hl(0,first(dd[0]))}},true);
  function help(){const L=[['Outils',''],['V / A','Sélection / sélection directe'],['P','Plume'],['M / L','Rectangle / rond'],['W, Y, T, U','Mur droit, angle L, Té, L arrondi'],['O / E / N','Ouverture / emplacements / carré de départ'],['H, Espace','Main (déplacer la vue)'],['Z / Maj+Z','Zoom / dézoom'],
      ['Édition',''],['Ctrl+Z / Maj+Ctrl+Z','Annuler / rétablir'],['Ctrl+D','Dupliquer'],['Suppr','Supprimer'],['Flèches (Maj)','Déplacer de 5 cm (25 cm)'],['Ctrl+A / Maj+Ctrl+A','Tout sélectionner / désélectionner'],['Échap','Désélectionner'],
      ['Fichier et affichage',''],['Ctrl+O / Ctrl+S / Maj+Ctrl+S','Ouvrir / enregistrer / enregistrer sous'],['Ctrl+0','Ajuster à la fenêtre'],['Ctrl++ / Ctrl+-','Zoom avant / arrière'],['Maj+F3','Aperçu 3D'],['F10 ou Alt+F','Ouvrir les menus au clavier']];
    const b=document.createElement('div');b.id='pxhelp';b.innerHTML='<div class="hb" role="dialog" aria-label="Raccourcis clavier"><div class="pvh"><b>Raccourcis clavier du plan</b><span><button type="button" data-v="x" title="Fermer">✕</button></span></div><table>'+
      L.map(([a,c])=>c?'<tr><td><kbd>'+esc(K(a))+'</kbd></td><td>'+esc(c)+'</td></tr>':'<tr><th colspan="2">'+esc(a)+'</th></tr>').join('')+'</table></div>';
    document.body.appendChild(b);const x=()=>b.remove();b.addEventListener('click',e=>{if(e.target===b||e.target.closest('[data-v="x"]'))x()});
    b.querySelector('button').focus()}

  /* ---------- fenêtre d'aperçu 3D (la vue 3D de la galerie, posée dans une fenêtre déplaçable et agrandissable) ---------- */
  const fr=document.createElement('div');fr.id='pxpv';fr.className='pxw';fr.hidden=true;
  fr.innerHTML='<div class="pvh"><b>Aperçu 3D</b><span><button type="button" data-v="mode" title="Vue en orbite autour de la salle / vue du visiteur">Orbite</button><button type="button" data-v="cut" class="on" title="Couper au-dessus des murs pour voir l’intérieur">Coupe</button><button type="button" data-v="fit" title="Recentrer la vue (double-clic)">⌖</button><button type="button" data-v="big" title="Agrandir / réduire (double-clic sur la barre)">⤢</button><button type="button" data-v="x" title="Fermer (Maj+F3)">✕</button></span></div><div class="pvb"></div><span class="pvn">'+(matchMedia('(pointer:coarse)').matches?'Un doigt : tourner · deux doigts : zoom et déplacement':'Glisser : tourner · Maj ou clic droit : déplacer · molette : zoom')+'</span><i class="pvr"></i>';
  document.body.appendChild(fr);
  const pv={on:false,big:false,vis:false,cut:true,r:null,st:null,cam:null};const pvb=fr.querySelector('.pvb');
  const ocam=()=>{if(!pv.cam){const c=pv.cam=new BABYLON.ArcRotateCamera('pxpvCam',-Math.PI/2,.9,20,new BABYLON.Vector3(0,1.4,0),scene);c.minZ=.05;c.maxZ=2000;c.fov=.8;rzPipe()}return pv.cam};
  /* cadrage : le sol et les murs de la salle (pas le décor extérieur) */
  function pvFit(){const c=ocam();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y1=0;const box=re=>scene.meshes.forEach(m=>{try{if(!re.test(m.name)||!m.isEnabled()||!m.getTotalVertices())return;const b=m.getBoundingInfo().boundingBox,a=b.minimumWorld,e=b.maximumWorld;
      x0=Math.min(x0,a.x);x1=Math.max(x1,e.x);z0=Math.min(z0,a.z);z1=Math.max(z1,e.z);y1=Math.max(y1,e.y)}catch(e){signale('cadrage de l’aperçu',e)}});box(/^floor$/);if(!(x1>x0))box(/^wp$/);
    if(!(x1>x0))[x0,x1,z0,z1]=[-6,6,-4,4];c.target=new BABYLON.Vector3((x0+x1)/2,Math.min(1.2,y1/3),(z0+z1)/2);c.alpha=-Math.PI/2;c.beta=.85;
    const ext=Math.max(x1-x0,z1-z0,4);c.radius=ext/(2*Math.tan(c.fov/2))*.95+2;c.lowerRadiusLimit=.5;c.upperRadiusLimit=ext*6+20}
  function pvCut(){const orb=pv.on&&!plx.hidden&&!pv.vis;if(orb&&pv.fog===undefined){pv.fog=scene.fogEnabled;scene.fogEnabled=false}else if(!orb&&pv.fog!==undefined){scene.fogEnabled=pv.fog;pv.fog=undefined}scene.clipPlane=pvCoupe()?new BABYLON.Plane(0,1,0,-((typeof h==='number'?h:3)+.004)):null}
  /* « Coupe » : on voit le dessus des murs (leur épaisseur de 20 cm), comme sur une maquette. Le plan de coupe passe 4 mm au-dessus
     des murs (il tranche pignons et rives), et le toit (roofN : plafond, poutres, verrières, rails) est masqué pendant le dessin de
     l'aperçu seulement, puis remis à chaque image : un toit reconstruit pendant que l'aperçu est ouvert est masqué lui aussi.
     Les fenêtres (vitre, cadre, halo : GE.VIT) le sont toujours dans l'aperçu : on y voit des ouvertures vides, sans reflet. */
  const pvCoupe=()=>pv.on&&!plx.hidden&&!pv.vis&&pv.cut;let pvCache=null;
  scene.onBeforeRenderObservable.add(()=>{if(!pv.on||plx.hidden)return;pvCache=[...(pvCoupe()&&typeof roofN!=='undefined'?roofN:[]),...(GE&&GE.VIT||[])].filter(m=>m&&!m.isDisposed()&&m.isVisible);pvCache.forEach(m=>{m.isVisible=false})});
  scene.onAfterRenderObservable.add(()=>{if(!pvCache)return;pvCache.forEach(m=>{if(!m.isDisposed())m.isVisible=true});pvCache=null});
  function rect(){const W=$('pxcw').getBoundingClientRect();if(pv.big)return {x:W.left+6,y:W.top+6,w:W.width-12,h:W.height-36};
    /* écran étroit : toute la largeur, en bas ; le plan reste visible au-dessus */if(!pv.r)pv.r=W.width<500?{w:W.width-12,h:W.height*.42,x:W.left+6}:{w:Math.min(400,W.width*.45),h:Math.min(270,W.height*.45)};const r=pv.r;if(r.y==null){r.x??=W.right-r.w-14;r.y=W.bottom-r.h-34}
    r.w=Math.max(220,Math.min(r.w,innerWidth-8));r.h=Math.max(150,Math.min(r.h,innerHeight-8));r.x=Math.max(0,Math.min(r.x,innerWidth-r.w));r.y=Math.max(0,Math.min(r.y,innerHeight-r.h));return r}
  function placerApercu(){if(!pv.on||plx.hidden)return;const r=rect();Object.assign(fr.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
    const b=pvb.getBoundingClientRect(),s=cvs.style;[['left',b.left+'px'],['top',b.top+'px'],['width',b.width+'px'],['height',b.height+'px'],/* au-dessus du plan (+ 1), sous la fenêtre d'aperçu (+ 3) */['z-index','calc(var(--z-drawer) + 2)']].forEach(([k,v])=>s.setProperty(k,v,'important'));try{eng.resize()}catch(e){signale('taille de l’image',e)}}
  function attach(){if(pv.st===null)pv.st=cvs.getAttribute('style')||'';fr.hidden=false;scene.activeCamera=pv.vis?cam:ocam();fr.classList.toggle('vis',pv.vis);pvCut();placerApercu()}
  function detach(){fr.hidden=true;if(pv.st!==null){if(pv.st)cvs.setAttribute('style',pv.st);else cvs.removeAttribute('style');pv.st=null}scene.activeCamera=cam;scene.clipPlane=null;if(pv.fog!==undefined){scene.fogEnabled=pv.fog;pv.fog=undefined}try{eng.resize()}catch(e){signale('taille de l’image',e)}}
  function pvShow(v){if(v&&!pv.on){pv.on=true;const first=!pv.cam;attach();if(first)pvFit()}else if(!v&&pv.on){pv.on=false;detach()}btnPv.classList.toggle('on',pv.on)}
  function pvBig(v){pv.big=v;fr.querySelector('[data-v="big"]').classList.toggle('on',v);placerApercu()}
  fr.querySelector('.pvh').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;
    if(v==='x')pvShow(false);else if(v==='big')pvBig(!pv.big);else if(v==='fit'){pv.vis=false;b.parentNode.querySelector('[data-v="mode"]').textContent='Orbite';attach();pvFit()}
    else if(v==='cut'){pv.cut=!pv.cut;b.classList.toggle('on',pv.cut);pvCut()}else if(v==='mode'){pv.vis=!pv.vis;b.textContent=pv.vis?'Visiteur':'Orbite';attach()}});
  fr.querySelector('.pvh').addEventListener('dblclick',e=>{if(!e.target.closest('button'))pvBig(!pv.big)});
  const drag=(el,fn)=>el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();el.setPointerCapture(e.pointerId);let lx=e.clientX,ly=e.clientY;const btn=e.button,sh=e.shiftKey;
    const mv=ev=>{fn(ev.clientX-lx,ev.clientY-ly,btn,sh||ev.shiftKey);lx=ev.clientX;ly=ev.clientY},up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up)};
    el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)});
  drag(fr.querySelector('.pvh'),(dx,dy)=>{if(pv.big)return;const r=rect();r.x+=dx;r.y+=dy;placerApercu()});
  drag(fr.querySelector('.pvr'),(dx,dy)=>{if(pv.big)pvBig(false);const r=rect();r.w+=dx;r.h+=dy;placerApercu()});
  const pvPan=(dx,dy)=>{const c=ocam(),k=c.radius*.0016,ca=Math.cos(c.alpha),sa=Math.sin(c.alpha);c.target.x+=(-sa*dx+ca*dy)*k;c.target.z+=(ca*dx+sa*dy)*k},
    pvZoom=k=>{const c=ocam();c.radius=Math.max(c.lowerRadiusLimit||.5,Math.min(c.upperRadiusLimit||500,c.radius*k))};
  /* deux doigts : écarter ou pincer = zoom, glisser ensemble = déplacer */
  const DG=new Map(),pince=()=>{const [a,b]=[...DG.values()];return {d:Math.max(10,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
  pvb.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')DG.set(e.pointerId,{x:e.clientX,y:e.clientY})});
  pvb.addEventListener('pointermove',e=>{if(!DG.has(e.pointerId))return;const a=DG.size===2&&pince();DG.set(e.pointerId,{x:e.clientX,y:e.clientY});if(a){const b=pince();pvZoom(a.d/b.d);pvPan(b.x-a.x,b.y-a.y)}});
  ['pointerup','pointercancel'].forEach(t=>pvb.addEventListener(t,e=>DG.delete(e.pointerId)));
  drag(pvb,(dx,dy,b,sh)=>{if(DG.size>1)return;const c=ocam();if(b===2||b===1||sh)pvPan(dx,dy);
    else{c.alpha-=dx*.008;c.beta=Math.max(.05,Math.min(1.55,c.beta-dy*.008))}});
  pvb.addEventListener('wheel',e=>{e.preventDefault();pvZoom(Math.exp(e.deltaY*.0012))},{passive:false});
  pvb.addEventListener('contextmenu',e=>e.preventDefault());pvb.addEventListener('dblclick',()=>pvFit());
  new MutationObserver(()=>{if(!pv.on)return;if(plx.hidden)detach();else attach()}).observe(plx,{attributes:true,attributeFilter:['hidden']});
  addEventListener('resize',()=>setTimeout(placerApercu,0));try{new ResizeObserver(()=>placerApercu()).observe($('pxcw'))}catch(e){signale('aperçu 3D',e)}
  /* le toit et la hauteur des murs peuvent changer : la coupe suit */
  APRES.etat.push(()=>{if(pv.on&&!plx.hidden)pvCut()});
  const btnPv=document.createElement('button');btnPv.className='tg2';btnPv.id='pxpvb';btnPv.type='button';btnPv.title='Afficher / masquer la fenêtre d’aperçu 3D (Maj+F3)';btnPv.textContent='Aperçu 3D';
  const btnFm=document.createElement('button');btnFm.type='button';btnFm.className='tg2';btnFm.id='pxfmb';btnFm.title='Formes paramétriques et perçage';btnFm.textContent='Formes';
  /* Aperçu 3D et Voir en 3D restent visibles à droite quand la barre défile (téléphone, tablette) */const fixes=document.createElement('span');fixes.id='pxmbd';fixes.append(btnPv,$('pxok'));$('pxmbn').before(btnFm,fixes);[btnFm,btnPv].forEach(b=>b.addEventListener('click',e=>e.stopPropagation()));btnPv.onclick=()=>pvShow(!pv.on);btnFm.onclick=()=>fm.hidden?showForms():(fm.hidden=true);

  /* ---------- panneau « Formes » : formes paramétriques (comme les primitives d'un logiciel 3D) et perçage ---------- */
  const IC={poly:'M12 3l8.5 6.2-3.2 10H6.7L3.5 9.2z',star:'M12 2.5l2.6 6.3 6.6.5-5 4.3 1.6 6.6L12 16.6l-5.8 3.6 1.6-6.6-5-4.3 6.6-.5z',ell:'M12 5c5 0 9 3.1 9 7s-4 7-9 7-9-3.1-9-7 4-7 9-7z',
    arc:'M4 15a8 8 0 0 1 16 0h-4a4 4 0 0 0-8 0z',rr:'M8 5h8a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z',cross:'M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z'};
  const TN={poly:'Polygone',star:'Étoile',ell:'Ellipse',arc:'Arc (anneau ouvert)',rr:'Rectangle arrondi',cross:'Croix'};
  const fm=document.createElement('div');fm.id='pxfm';fm.className='pxw';fm.hidden=true;
  const fld=(id,l,v,st,mn,mx)=>'<label data-k="'+id+'">'+l+'<input id="pxf_'+id+'" type="number" value="'+v+'" step="'+st+'"'+(mn!=null?' min="'+mn+'"':'')+(mx!=null?' max="'+mx+'"':'')+'></label>';
  fm.innerHTML='<div class="pvh"><b>Formes</b><span><button type="button" data-v="x" title="Fermer">✕</button></span></div><div class="fb">'+
    '<div class="tb"><button type="button" data-ft="new" class="on">Créer</button><button type="button" data-ft="hole">Percer</button></div>'+
    '<div data-fp="new" class="fb" style="padding:0"><div class="ty">'+Object.keys(IC).map(k=>'<button type="button" data-ty="'+k+'" title="'+TN[k]+'"><svg viewBox="0 0 24 24" width="20" height="20"><path d="'+IC[k]+'" fill="#555"/></svg></button>').join('')+'</div>'+
    '<canvas id="pxfmc" width="480" height="220"></canvas><div class="g2">'+fld('w','Largeur (m)',3,.1,.1)+fld('d','Profondeur (m)',3,.1,.1)+fld('rot','Rotation (°)',0,5)+fld('n','Côtés',6,1,3,64)+fld('k','Rayon intérieur (%)',45,5,5,95)+
    fld('a','Ouverture (°)',180,5,10,350)+fld('t','Épaisseur (m)',.6,.05,.05)+fld('r','Arrondi (m)',.5,.05,0)+fld('s','Segments',32,1,8,128)+'</div>'+
    '<button type="button" class="go" id="pxfmgo">Créer au centre de la vue</button><div class="nt" id="pxfmn">Après la création, les réglages modifient la forme tant qu’elle reste sélectionnée (comme dans un logiciel 3D).</div></div>'+
    '<div data-fp="hole" class="fb" style="padding:0" hidden><label>Sens du perçage<select id="pxf_sens"><option value="y">De haut en bas (comme sur le plan)</option><option value="x">En travers, selon l’axe X</option><option value="z">En travers, selon l’axe Z</option></select></label>'+
    '<div class="g2" id="pxfmt" hidden>'+fld('tw','Largeur (m)',.6,.05,.1)+fld('th','Hauteur (m)',.6,.05,.1)+fld('td','Décalage sur la face (m)',0,.05)+fld('ty','Bas du trou (m)',1.2,.05,0)+'</div><div id="pxfmv"><div class="g2"><label>Forme du trou<select id="pxf_ht"><option value="rect">Rectangle</option><option value="ell">Rond</option><option value="poly">Polygone</option></select></label>'+fld('hn','Côtés',6,1,3,32)+
    fld('hw','Largeur (m)',.6,.05,.05)+fld('hd','Profondeur (m)',.6,.05,.05)+fld('ox','Décalage X (m)',0,.1)+fld('oz','Décalage Z (m)',0,.1)+'</div><label class="ck" style="flex-direction:row;align-items:center;gap:6px;font-size:12px;color:#333"><input type="checkbox" id="pxf_hg" style="height:auto;width:auto"> Plusieurs trous (grille)</label>'+
    '<div class="g2" id="pxfmg" hidden>'+fld('hc','Colonnes',2,1,1,20)+fld('hr','Rangées',1,1,1,20)+fld('hx','Entraxe X (m)',2,.1,.1)+fld('hz','Entraxe Z (m)',2,.1,.1)+'</div>'+
    '</div><canvas id="pxfmh" width="480" height="220"></canvas><button type="button" class="go" id="pxfmhgo">Percer la forme sélectionnée</button><button type="button" class="go" id="pxfmhx" hidden>Reboucher les trous en travers</button>'+
    '<div class="nt" id="pxfmhn">Dans la pièce (forme de base), chaque trou devient un pilier. Une autre forme est entaillée : le trou doit alors toucher son bord.</div></div></div>';
  document.body.appendChild(fm);
  const F=id=>$('pxf_'+id),val=(id,d)=>{const v=num(F(id).value);return isFinite(v)?v:d};
  let fmTab='new',ty='poly',lastQ=null,lastSig='',lastC=null,msgT=0;
  const SHOW={poly:['n'],star:['n','k'],ell:['s'],arc:['a','t','s'],rr:['r'],cross:['t']};
  function setTy(k){ty=k;fm.querySelectorAll('[data-ty]').forEach(b=>b.classList.toggle('on',b.dataset.ty===k));['n','k','a','t','r','s'].forEach(f=>fm.querySelector('[data-k="'+f+'"]').hidden=!SHOW[k].includes(f));
    fm.querySelector('[data-k="n"]').firstChild.textContent=k==='star'?'Branches':'Côtés';draw()}
  /* contour d'une forme, centré sur (0, 0) */
  function gen(t,p){const w=Math.max(.05,p.w)/2,d=Math.max(.05,p.d)/2,P=[];const E=(a,f)=>[w*f*Math.cos(a),d*f*Math.sin(a)];
    if(t==='poly'||t==='ell'){const n=t==='ell'?Math.round(Math.max(8,Math.min(128,p.s))):Math.round(Math.max(3,Math.min(64,p.n))),o=t==='poly'?-Math.PI/2+(n%2?0:Math.PI/n):0;for(let i=0;i<n;i++)P.push(E(o+2*Math.PI*i/n,1))}
    else if(t==='star'){const n=Math.round(Math.max(3,Math.min(40,p.n))),k=Math.max(.05,Math.min(.95,p.k/100));for(let i=0;i<2*n;i++)P.push(E(-Math.PI/2+Math.PI*i/n,i%2?k:1))}
    else if(t==='arc'){const A=Math.max(10,Math.min(350,p.a))*Math.PI/180,n=Math.max(4,Math.round(Math.max(8,Math.min(128,p.s))*A/(2*Math.PI))),tt=Math.min(Math.max(.05,p.t),Math.min(w,d)*.95),a0=Math.PI/2-A/2;
      for(let i=0;i<=n;i++)P.push(E(a0+A*i/n,1));for(let i=n;i>=0;i--){const a=a0+A*i/n;P.push([(w-tt)*Math.cos(a),(d-tt)*Math.sin(a)])}}
    else if(t==='rr'){const r=Math.max(0,Math.min(p.r,w,d)),m=r>.001?6:0;[[w-r,d-r,0],[-w+r,d-r,1],[-w+r,-d+r,2],[w-r,-d+r,3]].forEach(([cx,cz,q])=>{for(let i=0;i<=m;i++){const a=(q+i/(m||1))*Math.PI/2;P.push([cx+r*Math.cos(a),cz+r*Math.sin(a)])}})}
    else if(t==='cross'){const a=Math.min(Math.max(.05,p.t),w*1.9)/2,b=Math.min(Math.max(.05,p.t),d*1.9)/2;P.push([a,b],[a,d],[-a,d],[-a,b],[-w,b],[-w,-b],[-a,-b],[-a,-d],[a,-d],[a,-b],[w,-b],[w,b])}
    else if(t==='rect')P.push([w,d],[-w,d],[-w,-d],[w,-d]);
    const ro=(p.rot||0)*Math.PI/180,c=Math.cos(ro),s=Math.sin(ro),Q=P.map(([x,z])=>[rd3(x*c-z*s),rd3(x*s+z*c)]);
    /* pas de sommets confondus (coins d'un arrondi maximal) */
    return Q.filter((q,i)=>{const o=Q[(i+1)%Q.length];return Math.abs(q[0]-o[0])+Math.abs(q[1]-o[1])>.002})}
  /* 500 m au plus, comme les champs L et P du plan */const prm=()=>({w:Math.min(500,val('w',3)),d:Math.min(500,val('d',3)),rot:val('rot',0),n:val('n',6),k:val('k',45),a:val('a',180),t:val('t',.6),r:val('r',.5),s:val('s',32)});
  const at=(P,cx,cz)=>P.map(([x,z])=>[rd3(x+cx),rd3(z+cz)]);
  const sig=q=>JSON.stringify(shapePoly(q));
  /* aperçu dans le panneau */
  function paint(c,polys,hl){const g=c.getContext('2d'),W=c.width,Hh=c.height;g.clearRect(0,0,W,Hh);const all=polys.flat();if(!all.length)return;
    const xs=all.map(p=>p[0]),zs=all.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),k=Math.min((W-30)/((x1-x0)||1),(Hh-30)/((z1-z0)||1));
    c.echelle=k;const X=x=>W/2+(x-(x0+x1)/2)*k,Z=z=>Hh/2-(z-(z0+z1)/2)*k;polys.forEach((P,i)=>{g.beginPath();P.forEach(([x,z],j)=>j?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.closePath();
      g.fillStyle=i&&hl?'#fff':'#c9d8f5';g.strokeStyle=i&&hl?'#c0392b':'#2f6fe0';g.lineWidth=2;g.fill();g.stroke()})}
  function draw(){if(fm.hidden)return;if(fmTab==='new')paint($('pxfmc'),[gen(ty,prm())]);else holes(true)}
  /* modifier la dernière forme créée, si elle est encore sélectionnée et inchangée */
  let tm=0;function live(commit){draw();if(!lastQ||!S.rects.includes(lastQ)||PX.ms.length!==1||PX.ms[0]!==lastQ||sig(lastQ)!==lastSig)return;
    setPts(lastQ,enPilier(at(gen(ty,prm()),lastC[0],lastC[1])));lastSig=sig(lastQ);pxDraw();clearTimeout(tm);tm=setTimeout(()=>{try{pxApply();pxFill();pxDraw();lastSig=sig(lastQ)}catch(e){signale('forme',e)}if(commit)done('Forme : '+TN[ty].toLowerCase())},commit?0:150)}
  function create(){if(plx.hidden)return;const c=[rd2(PX.v.x),rd2(PX.v.z)];pxSnap();const q=newPoly(enPilier(at(gen(ty,prm()),c[0],c[1])));q.th=.3;S.rects.push(q);PX.ms=[q];PX.sel=q;pxApply();refresh();
    lastQ=q;lastSig=sig(q);lastC=c;done(TN[ty]);$('pxfmn').classList.remove('bad');$('pxfmn').textContent='« '+TN[ty]+' » créé. Modifiez les réglages : la forme suit tant qu’elle reste sélectionnée.'}
  /* percer : trous en grille, centrés sur la forme sélectionnée */
  function holePolys(q){const P=shapePoly(q),xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2+val('ox',0),cz=(Math.min(...zs)+Math.max(...zs))/2+val('oz',0);
    const t=F('ht').value,g=F('hg').checked,nc=g?Math.round(Math.max(1,Math.min(20,val('hc',1)))):1,nr=g?Math.round(Math.max(1,Math.min(20,val('hr',1)))):1,gx=val('hx',2),gz=val('hz',2),p={w:val('hw',.6),d:val('hd',.6),n:val('hn',6),s:32,rot:0},o=gen(t==='ell'?'ell':t==='poly'?'poly':'rect',p),L=[];
    for(let i=0;i<nc;i++)for(let j=0;j<nr;j++)L.push(at(o,cx+(i-(nc-1)/2)*gx,cz+(j-(nr-1)/2)*gz));return L}
  /* sens X ou Z : la forme vue de face (longueur de la face × hauteur des murs), avec les trous déjà faits et celui que l'on règle */
  function travers(q,sens){const x=sens==='x',P=shapePoly(q),u=P.map(p=>x?p[1]:p[0]),long=Math.max(...u)-Math.min(...u),haut=typeof h==='number'?h:3,n=$('pxfmhn'),
    w=val('tw',.6),ht=val('th',.6),d=val('td',0),y=val('ty',1.2),rect=(d,y,w,ht)=>[[d-w/2,y],[d+w/2,y],[d+w/2,y+ht],[d-w/2,y+ht]];
    paint($('pxfmh'),[rect(0,0,long,haut),...(q.tr||[]).filter(t=>t.ax===sens).map(t=>rect(t.d,t.y,t.w,t.h)),rect(d,y,w,ht)],true);
    const refus=S.solid||q.base?'Choisissez une cloison ou un volume posé dans la pièce (pour un mur de la pièce : outil Fenêtre).':q.t==='circle'?'Une forme ronde ne se perce pas en travers.':w<.1||ht<.1?'Le trou est trop petit.':
      Math.abs(d)+w/2>long/2-.2+1e-6?'La face fait '+fmN(long)+' m : gardez 20 cm de chaque côté du trou (essayez l’autre sens).':y<SKH()+.02||y+ht>haut-.1+1e-6?'Le trou doit rester au-dessus de la plinthe et à 10 cm sous le haut du mur.':
      faces(P,sens,d,w)||'';
    const pris=(q.tr||[]).some(t=>t.ax===sens&&Math.abs(t.d-d)<(t.w+w)/2&&y<t.y+t.h&&t.y<y+ht);
    return {refus,pris,t:{ax:sens,d,y,w,h:ht},n}}
  /* le trou doit ressortir : chaque face qu'il rencontre le contient en entier (marge de 20 cm), et elles vont par deux. Sinon, dans un L, il ne serait percé que d'un côté */
  function faces(P,sens,d,w){const m=sens==='x'?0:1,o=1-m,u=P.map(p=>p[o]),pos=(Math.min(...u)+Math.max(...u))/2+d,g=pos-w/2,dr=pos+w/2;let n=0;
    const angle='Le trou rencontre un angle de la forme : déplacez-le ou réduisez-le (20 cm de chaque côté).',segs=[];
    for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],lo=Math.min(a[o],b[o]),hi=Math.max(a[o],b[o]);if(hi-lo<1e-6)continue;
      if(Math.abs(b[m]-a[m])>.33*(hi-lo)){if(hi>g+1e-6&&lo<dr-1e-6)return angle;continue}segs.push({p:(a[m]+b[m])/2,lo,hi})}
    for(const f of facesAlignees(segs)){if(f.hi<=g+1e-6||f.lo>=dr-1e-6)continue;if(g<f.lo+.2-1e-6||dr>f.hi-.2+1e-6)return angle;n++}
    return n&&n%2===0?'':'Le trou ne traverserait pas la forme à cet endroit.'}
  function holes(only){if(!only)msgT=Date.now();const q=PX.ms.length===1?PX.ms[0]:null,n=$('pxfmhn'),b=$('pxfmhgo');b.disabled=!q;fm.querySelector('[data-k="hn"]').hidden=F('ht').value!=='poly';$('pxfmg').hidden=!F('hg').checked;
    const sens=F('sens').value;$('pxfmt').hidden=sens==='y';$('pxfmv').hidden=sens!=='y';$('pxfmhx').hidden=!(q&&q.tr&&q.tr.length);
    if(!q){paint($('pxfmh'),[]);if(only&&Date.now()-msgT<6000)return;n.classList.remove('bad');n.textContent='Sélectionnez une seule forme : la pièce (les trous deviennent des piliers) ou une autre forme (entaille sur son bord).';return}
    if(sens!=='y'){const r=travers(q,sens);n.classList.toggle('bad',!!r.refus);if(only){const ferme=(q.tr||[]).some(t=>!percees(q,t).L.length);n.classList.toggle('bad',!!r.refus||ferme);n.textContent=ferme?'La forme a changé : un trou n’est plus percé. « Reboucher » l’enlève.':r.refus||(r.pris?'Ce trou est percé. Déplacez-le dans l’aperçu pour en percer un autre.':'Glissez le trou dans l’aperçu, puis « Percer ».');return}
      if(shLk())return;const refus=r.refus||(r.pris?'Il y a déjà un trou à cet endroit.':'');n.classList.toggle('bad',!!refus);if(refus){n.textContent=refus;return}pxSnap();q.tr=[...q.tr||[],r.t];pxApply();refresh();done('Percer en travers');n.textContent='Trou percé.';holes(true);n.textContent='Trou percé.';return}
    const H=holePolys(q);paint($('pxfmh'),[shapePoly(q),...H],true);if(only)return;
    if(shLk())return;
    if(F('hg').checked&&((val('hc',1)>=1.5&&Math.abs(val('hx',2))<val('hw',.6))||(val('hr',1)>=1.5&&Math.abs(val('hz',2))<val('hd',.6)))){n.classList.add('bad');n.textContent='Les trous se chevauchent : l’entraxe doit être au moins égal à la taille du trou.';return}
    if(q.base){const B=shapePoly(q);if(H.some(P=>P.some(([x,z])=>!ptIn(x,z,B)))){n.classList.add('bad');n.textContent='Un trou dépasse de la pièce : réduisez-le ou déplacez-le (décalage).';return}
      pxSnap();const nw=H.map(P=>newPoly(enPilier(P)));S.rects.push(...nw);PX.ms=nw;PX.sel=nw[nw.length-1];pxApply();refresh();done('Percer : '+nw.length+' pilier'+(nw.length>1?'s':''));
      n.classList.remove('bad');n.textContent=nw.length+' pilier'+(nw.length>1?'s':'')+' ajouté'+(nw.length>1?'s':'')+' dans la pièce.';return}
    let res;try{res=PF.run('d',[shapePoly(q),...H])}catch(e){n.classList.add('bad');n.textContent=e&&e.message==='trou'?'Impossible : le trou serait fermé à l’intérieur de cette forme. Faites-le déborder du bord (décalage), ou percez la pièce elle-même.':'Perçage impossible sur cette forme.';return}
    res=(res||[]).filter(P=>P&&P.length>=3);if(!res.length){n.classList.add('bad');n.textContent='Le trou couvre toute la forme : rien n’est modifié.';return}
    pxSnap();pxRemove([q]);const nw=res.map(P=>newPoly(enPilier(P)));S.rects.push(...nw);PX.ms=nw;PX.sel=nw[nw.length-1];pxApply();refresh();done('Percer');n.classList.remove('bad');n.textContent='Forme entaillée.'}
  function showForms(t){if(plx.hidden)return;fm.hidden=false;if(!fm.style.left){const W=$('pxcw').getBoundingClientRect();fm.style.left=Math.max(4,W.right-262-14)+'px';fm.style.top=(W.top+10)+'px'}if(t)fmTabSet(t);draw()}
  function fmTabSet(t){fmTab=t;fm.querySelectorAll('[data-ft]').forEach(b=>b.classList.toggle('on',b.dataset.ft===t));fm.querySelectorAll('[data-fp]').forEach(p=>p.hidden=p.dataset.fp!==t);draw()}
  fm.querySelector('.pvh').addEventListener('click',e=>{if(e.target.closest('[data-v="x"]'))fm.hidden=true});
  drag(fm.querySelector('.pvh'),(dx,dy)=>{const r=fm.getBoundingClientRect();fm.style.left=Math.max(0,Math.min(innerWidth-r.width,r.left+dx))+'px';fm.style.top=Math.max(0,Math.min(innerHeight-40,r.top+dy))+'px'});
  fm.addEventListener('click',e=>{const a=e.target.closest('[data-ft]'),b=e.target.closest('[data-ty]');if(a)fmTabSet(a.dataset.ft);if(b){setTy(b.dataset.ty);live(true)}});
  fm.addEventListener('input',e=>{if(e.target.closest('[data-fp="new"]'))live(false);else draw()});
  fm.addEventListener('change',e=>{if(e.target.closest('[data-fp="new"]'))live(true)});
  /* « Percer » : le trou se déplace à la souris (ou au doigt) dans l'aperçu ; cela règle les champs Décalage X et Z. L'échelle du début du geste est gardée */
  {const c=$('pxfmh');let G=null;c.style.cursor='move';c.style.touchAction='none';
    c.addEventListener('pointerdown',e=>{if(PX.ms.length!==1||e.button>0||!c.echelle)return;e.preventDefault();const t=F('sens').value!=='y',ch=t?['td','ty']:['ox','oz'];G={x:e.clientX,y:e.clientY,ch,ox:val(ch[0],0),oz:val(ch[1],0),k:c.echelle*c.getBoundingClientRect().width/c.width};try{c.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}});
    c.addEventListener('pointermove',e=>{if(!G)return;const pas=v=>String(Math.round(v*20)/20);/* champs numériques : le point, pas la virgule */F(G.ch[0]).value=pas(G.ox+(e.clientX-G.x)/G.k);F(G.ch[1]).value=pas(G.oz-(e.clientY-G.y)/G.k);holes(true)});
    const fin=()=>{G=null};c.addEventListener('pointerup',fin);c.addEventListener('pointercancel',fin)}
  $('pxfmhx').onclick=()=>{const q=PX.ms.length===1?PX.ms[0]:null;if(!q||!q.tr||shLk())return;pxSnap();delete q.tr;pxApply();refresh();done('Reboucher les trous');holes(true)};
  /* sur le plan : un perçage en travers se voit (bande claire bordée de pointillés rouges, à l'endroit et à la largeur du trou) */
  /* ce qu'un trou perce aujourd'hui dans la forme : des paires de faces, comme en 3D. Rétrécie ou tournée après coup, la forme peut ne plus être percée */
  function percees(q,t){const P=shapePoly(q),r=facesPercees(t,P,P.map((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1e-6,d=[dx/len,dz/len];return {i,m:[(a[0]+b[0])/2,(a[1]+b[1])/2],d,n:[-d[1],d[0]],len}})),L=[];
    if(q.t!=='circle'&&r.hh>=.05)for(let k=0;k+1<r.faces.length;k+=2)L.push([r.faces[k].p,r.faces[k+1].p]);return {x:r.x,pos:r.pos,L}}
  PXC.dessin.push(()=>{try{if(!PX.lv.sh||S.solid)return;(S.rects||[]).forEach(q=>{if(q.base||!q.tr||!q.tr.length)return;const c=pxx;
    q.tr.forEach(t=>{const {x,pos,L}=percees(q,t),g=pos-t.w/2,d=pos+t.w/2;L.forEach(([p0,p1])=>{const A=x?[sx(p0),sz(d)]:[sx(g),sz(p1)],B=x?[sx(p1),sz(g)]:[sx(d),sz(p0)];
      c.save();c.fillStyle='rgba(255,255,255,.85)';c.fillRect(A[0],A[1],B[0]-A[0],B[1]-A[1]);c.strokeStyle='#c0392b';c.lineWidth=1.5;c.setLineDash([5,3]);c.beginPath();
      if(x){c.moveTo(A[0],A[1]);c.lineTo(B[0],A[1]);c.moveTo(A[0],B[1]);c.lineTo(B[0],B[1])}else{c.moveTo(A[0],A[1]);c.lineTo(A[0],B[1]);c.moveTo(B[0],A[1]);c.lineTo(B[0],B[1])}c.stroke();c.restore()})})})}catch(e){signale('trous sur le plan',e)}});
  $('pxfmgo').onclick=create;$('pxfmhgo').onclick=()=>holes(false);
  /* les touches tapées dans le panneau ne doivent pas agir sur le plan */
  fm.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur()});
  addEventListener('pointerup',()=>{if(!fm.hidden&&fmTab==='hole')setTimeout(()=>holes(true),80)},true);
  new MutationObserver(()=>btnFm.classList.toggle('on',!fm.hidden)).observe(fm,{attributes:true,attributeFilter:['hidden']});
  /* petit écran (téléphone) : à la première ouverture du plan, le panneau de droite est replié pour laisser la place au dessin (Fenêtre › Panneaux le rouvre) */
  let narrowDone=false;const narrow=()=>{if(narrowDone||plx.hidden||innerWidth>=700)return;narrowDone=true;if(!side.classList.contains('hid'))clk('pxpan');try{pxSize();pxFit()}catch(e){signale('dessin du plan',e)}};
  new MutationObserver(()=>{if(plx.hidden){fm.hidden=true;fermerMenu()}else{name();narrow()}}).observe(plx,{attributes:true,attributeFilter:['hidden']});
  setTy('poly');
  window._PXM={M,open:ouvrirMenu,close:fermerMenu,pv,pvShow,pvBig,showForms,gen,save,saveNew,fh:()=>fh}}

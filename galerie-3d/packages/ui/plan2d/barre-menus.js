/* ===== 30. v190 : plan 2D — barre de menus façon Illustrator (Fichier, Édition, Objet, Sélection, Affichage, Galerie, Fenêtre, Aide),
   fenêtre d'aperçu 3D (orbite, coupe, agrandissable) et panneau « Formes » (formes paramétriques, percer) ===== */
{const plx=$('plx'),side=$('pxside');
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
  OUVRIR.apres.push(()=>{if(!plx.hidden&&!OUVRIR.reprise)setTimeout(()=>{if(plx.hidden)return;plx.hidden=true;$('plb').click()},0)});

  /* ---------- contenu des menus ---------- */
  const al=(l,k,n)=>({l,en:()=>mine().length>=(n||1),f:()=>{const b=plx.querySelector('[data-al="'+k+'"]');b&&b.click()}});
  const pf=(l,k)=>({l,en:()=>mine().length>=2,f:()=>{const b=plx.querySelector('[data-pf="'+k+'"]');b&&b.click()}});
  const btn=(l,id,x)=>Object.assign({l,en:()=>on(id),f:()=>clk(id)},x||{});
  const tool=(l,t,k)=>({l,k,ck:()=>PX.tool===t,f:()=>setTool(t)});
  const M=[
    {t:'Fichier',it:[{l:'Ouvrir…',k:'Ctrl+O',f:openFile},{l:'Dernier projet',f:()=>clk('opd')},{l:'Enregistrer',k:'Ctrl+S',f:save},{l:'Enregistrer sous…',k:'Maj+Ctrl+S',f:saveNew},'-',
      {l:'Importer',sub:()=>[{l:'Images d’œuvres…',f:()=>clk('add')},{l:'Vidéo…',f:()=>clk('addv')},'-',{l:'Image de fond du plan…',f:()=>{tab('fond');clk('lyim')}}]},
      {l:'Plan seul',sub:()=>[{l:'Ouvrir un plan…',f:()=>clk('pxop')},{l:'Enregistrer le plan…',f:()=>clk('pxsv')}]},'-',
      {l:'Publier sur un site…',f:()=>go3D(()=>clk('pub'))},{l:'Exporter en vidéo…',f:()=>go3D(()=>videoOuvrir())},'-',{l:'Fermer le plan',k:'',f:()=>clk('pxok')}]},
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
      {l:'Formes paramétriques…',ck:()=>!fm.hidden&&FORMES.onglet()==='new',f:()=>showForms('new')},{l:'Percer la forme sélectionnée…',ck:()=>!fm.hidden&&FORMES.onglet()==='hole',f:()=>showForms('hole')},'-',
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
  const pv={on:false,big:false,vis:false,cut:true,r:null,st:null,vu:false};const pvb=fr.querySelector('.pvb');
  function rect(){const W=$('pxcw').getBoundingClientRect();if(pv.big)return {x:W.left+6,y:W.top+6,w:W.width-12,h:W.height-36};
    /* écran étroit : toute la largeur, en bas ; le plan reste visible au-dessus */if(!pv.r)pv.r=W.width<500?{w:W.width-12,h:W.height*.42,x:W.left+6}:{w:Math.min(400,W.width*.45),h:Math.min(270,W.height*.45)};const r=pv.r;if(r.y==null){r.x??=W.right-r.w-14;r.y=W.bottom-r.h-34}
    r.w=Math.max(220,Math.min(r.w,innerWidth-8));r.h=Math.max(150,Math.min(r.h,innerHeight-8));r.x=Math.max(0,Math.min(r.x,innerWidth-r.w));r.y=Math.max(0,Math.min(r.y,innerHeight-r.h));return r}
  function placerApercu(){if(!pv.on||plx.hidden)return;const r=rect();Object.assign(fr.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
    const b=pvb.getBoundingClientRect(),s=$('c').style;[['left',b.left+'px'],['top',b.top+'px'],['width',b.width+'px'],['height',b.height+'px'],/* au-dessus du plan (+ 1), sous la fenêtre d'aperçu (+ 3) */['z-index','calc(var(--z-drawer) + 2)']].forEach(([k,v])=>s.setProperty(k,v,'important'));APERCU.taille()}
  function attach(){const c=$('c');if(pv.st===null)pv.st=c.getAttribute('style')||'';fr.hidden=false;APERCU.montrer(pv.vis);fr.classList.toggle('vis',pv.vis);placerApercu()}
  function detach(){const c=$('c');fr.hidden=true;if(pv.st!==null){if(pv.st)c.setAttribute('style',pv.st);else c.removeAttribute('style');pv.st=null}APERCU.cacher()}
  function pvShow(v){if(v&&!pv.on){pv.on=true;const first=!pv.vu;pv.vu=true;attach();if(first)APERCU.cadrer()}else if(!v&&pv.on){pv.on=false;detach()}btnPv.classList.toggle('on',pv.on)}
  function pvBig(v){pv.big=v;fr.querySelector('[data-v="big"]').classList.toggle('on',v);placerApercu()}
  fr.querySelector('.pvh').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;
    if(v==='x')pvShow(false);else if(v==='big')pvBig(!pv.big);else if(v==='fit'){pv.vis=false;b.parentNode.querySelector('[data-v="mode"]').textContent='Orbite';attach();APERCU.cadrer()}
    else if(v==='cut'){pv.cut=!pv.cut;b.classList.toggle('on',pv.cut);APERCU.couper(pv.cut)}else if(v==='mode'){pv.vis=!pv.vis;b.textContent=pv.vis?'Visiteur':'Orbite';attach()}});
  fr.querySelector('.pvh').addEventListener('dblclick',e=>{if(!e.target.closest('button'))pvBig(!pv.big)});
  const drag=(el,fn)=>el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();el.setPointerCapture(e.pointerId);let lx=e.clientX,ly=e.clientY;const btn=e.button,sh=e.shiftKey;
    const mv=ev=>{fn(ev.clientX-lx,ev.clientY-ly,btn,sh||ev.shiftKey);lx=ev.clientX;ly=ev.clientY},up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up)};
    el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)});
  drag(fr.querySelector('.pvh'),(dx,dy)=>{if(pv.big)return;const r=rect();r.x+=dx;r.y+=dy;placerApercu()});
  drag(fr.querySelector('.pvr'),(dx,dy)=>{if(pv.big)pvBig(false);const r=rect();r.w+=dx;r.h+=dy;placerApercu()});
  /* deux doigts : écarter ou pincer = zoom, glisser ensemble = déplacer */
  const DG=new Map(),pince=()=>{const [a,b]=[...DG.values()];return {d:Math.max(10,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
  pvb.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')DG.set(e.pointerId,{x:e.clientX,y:e.clientY})});
  pvb.addEventListener('pointermove',e=>{if(!DG.has(e.pointerId))return;const a=DG.size===2&&pince();DG.set(e.pointerId,{x:e.clientX,y:e.clientY});if(a){const b=pince();APERCU.zoomer(a.d/b.d);APERCU.glisser(b.x-a.x,b.y-a.y)}});
  ['pointerup','pointercancel'].forEach(t=>pvb.addEventListener(t,e=>DG.delete(e.pointerId)));
  drag(pvb,(dx,dy,b,sh)=>{if(DG.size<2)APERCU[b===2||b===1||sh?'glisser':'tourner'](dx,dy)});
  pvb.addEventListener('wheel',e=>{e.preventDefault();APERCU.zoomer(Math.exp(e.deltaY*.0012))},{passive:false});
  pvb.addEventListener('contextmenu',e=>e.preventDefault());pvb.addEventListener('dblclick',()=>APERCU.cadrer());
  new MutationObserver(()=>{if(!pv.on)return;if(plx.hidden)detach();else attach()}).observe(plx,{attributes:true,attributeFilter:['hidden']});
  addEventListener('resize',()=>setTimeout(placerApercu,0));try{new ResizeObserver(()=>placerApercu()).observe($('pxcw'))}catch(e){signale('aperçu 3D',e)}
  const btnPv=document.createElement('button');btnPv.className='tg2';btnPv.id='pxpvb';btnPv.type='button';btnPv.title='Afficher / masquer la fenêtre d’aperçu 3D (Maj+F3)';btnPv.textContent='Aperçu 3D';
  const btnFm=document.createElement('button');btnFm.type='button';btnFm.className='tg2';btnFm.id='pxfmb';btnFm.title='Formes paramétriques et perçage';btnFm.textContent='Formes';
  /* Aperçu 3D et Voir en 3D restent visibles à droite quand la barre défile (téléphone, tablette) */const fixes=document.createElement('span');fixes.id='pxmbd';fixes.append(btnPv,$('pxok'));$('pxmbn').before(btnFm,fixes);[btnFm,btnPv].forEach(b=>b.addEventListener('click',e=>e.stopPropagation()));btnPv.onclick=()=>pvShow(!pv.on);btnFm.onclick=()=>fm.hidden?showForms():(fm.hidden=true);

  const FORMES=creerPanneauFormes({bouton:btnFm,drag,done,refresh}),fm=FORMES.panneau,showForms=FORMES.montrer;
  /* petit écran (téléphone) : à la première ouverture du plan, le panneau de droite est replié pour laisser la place au dessin (Fenêtre › Panneaux le rouvre) */
  let narrowDone=false;const narrow=()=>{if(narrowDone||plx.hidden||innerWidth>=700)return;narrowDone=true;if(!side.classList.contains('hid'))clk('pxpan');try{pxSize();pxFit()}catch(e){signale('dessin du plan',e)}};
  new MutationObserver(()=>{if(plx.hidden){fm.hidden=true;fermerMenu()}else{name();narrow()}}).observe(plx,{attributes:true,attributeFilter:['hidden']});
  window._PXM={M,open:ouvrirMenu,close:fermerMenu,pv,pvShow,pvBig,showForms,gen:FORMES.contour,save,saveNew,fh:()=>fh}}

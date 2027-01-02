/* ===== Exporter en vidéo, 4/4 : la fenêtre =====
   Réglages gardés avec l'exposition (S.video ; temps devant un tableau : k.tps). La musique choisie n'est pas enregistrée dans le projet
   (fichier trop lourd) : elle reste le temps de la session. */
const VID={tour:0,fen:null,musique:null,musiqueNom:'',onglet:'format',occupe:false,stop:false,lecture:0,resultat:null};
const videoLegendeNeuve=()=>({police:'',gras:false,taille:100,couleur:'#ffffff',contour:0,contourCouleur:'#000000',cadre:'boite',cadreCouleur:'#0a0b0d',opacite:62,place:'bas-gauche'});
const videoNeuf=()=>({police:'georgia',polices:[],leg:videoLegendeNeuve(),dest:'youtube',codec:'auto',duree:6,vitesse:'normale',legendes:true,sons:true,volume:.6,lien:'',exclus:[],
  gen:[{titre:S.title||'Galerie 3D',sous:'Exposition',duree:4,fond:'salle',effet:'montee',couleur:'#ffffff',place:'centre'}],
  fin:[{titre:'Merci de votre visite',sous:'',duree:3,fond:'noir',effet:'fondu',couleur:'#ffffff',place:'centre'},{titre:'Visitez la galerie en 3D',sous:'',duree:5,fond:'salle',effet:'fondu',couleur:'#ffffff',place:'centre'}]});
/* les réglages de l'exposition, complétés et remis dans des valeurs utilisables (fichier modifié à la main) */
function videoReglages(){const n=videoNeuf(),v=S.video&&typeof S.video==='object'?S.video:{},r=S.video=v;
  for(const k in n)if(typeof r[k]!==typeof n[k]||Array.isArray(n[k])!==Array.isArray(r[k]))r[k]=n[k];
  if(!VID_DESTINATIONS[r.dest])r.dest='youtube';if(!MODULES.VITESSES[r.vitesse])r.vitesse='normale';r.duree=Math.max(1,Math.min(600,r.duree||6));
  for(const k of ['gen','fin'])r[k]=r[k].filter(c=>c&&typeof c==='object');
  /* complété sans le remplacer : les champs affichés écrivent dans cet objet */
  if(!r.leg||typeof r.leg!=='object')r.leg={};const neuve=videoLegendeNeuve();for(const k in neuve)if(typeof r.leg[k]!==typeof neuve[k])r.leg[k]=neuve[k];r.polices=r.polices.filter(p=>p&&typeof p.id==='string'&&typeof p.nom==='string'&&/^data:/.test(p.data));
  for(const c of [...r.gen,...r.fin])if(c.logo&&!/^data:image\/png;base64,/.test(c.logo))delete c.logo;return r}
/* les polices et les images dont les cartons et la légende ont besoin : la promesse se termine quand tout est prêt à dessiner */
function videoAttendre(P){const r=videoReglages(),ids=new Set([r.police,r.leg.police,...[...r.gen,...r.fin].map(c=>c.police)].filter(Boolean));
  return Promise.all([...[...ids].map(videoChargerPolice),...[...P.images.values()].map(i=>i.pret)])}
const videoOeuvres=()=>EXPO.tableaux.filter(k=>k.wall>=0);
/* tout ce qu'il faut pour dessiner : montage, images des cartons. voix : Map id → son décodé (allonge l'arrêt), vide pour une estimation */
function videoPreparer(voix){const r=videoReglages(),d=VID_DESTINATIONS[r.dest],asp=d.w/d.h;
  const arrets=videoOeuvres().filter(k=>!r.exclus.includes(k.id)).map(k=>{const q=cadrage(k,asp,asp<1?.9:.82,true),son=voix&&voix.get(k.id);
    return {id:k.id,pose:{x:q.x,z:q.z,vise:q.vise,y:q.vy,ry:q.ry,pitch:q.pitch,fov:q.fovb},duree:Math.max(+k.tps||r.duree,son?son.duration+.8:0),nom:{titre:selonLangue(k,'title')||'',artiste:k.artist||''}}});
  const centre=centerPoint(),vers=arrets[0]?Math.atan2(arrets[0].pose.x-centre.x,arrets[0].pose.z-centre.z):0,depart={x:centre.x,z:centre.z,y:1.7,ry:vers,pitch:0,fov:MODULES.CHAMP_NORMAL};
  const fin=r.fin.map((c,i)=>i===r.fin.length-1&&r.lien?{...c,sous:(c.sous?c.sous+'\n':'')+r.lien}:c);
  const images=new Map;[...r.gen,...r.fin].forEach(c=>{if(c.logo)images.set(c.logo,videoImageDe(c.logo));if(c.fond!=='oeuvre')return;const k=EXPO.tableaux.find(w=>w.id===c.image)||videoOeuvres()[0];if(!k)return;c.image=k.id;images.set(k.id,videoImageDe(k.img))});
  return {M:MODULES.monterVideo({gen:r.gen,fin,depart,arrets,libre:inRoom,vitesse:r.vitesse}),depart,images,legendes:r.legendes,style:r.leg,police:r.police,arrets}}
const videoPoids=(duree,d)=>Math.max(1,Math.round(duree*(d.debit+160e3)/8/1e6));
/* texte prêt à coller sous la vidéo : titre, lien, et les chapitres (YouTube : le premier à 0:00, au moins 10 s entre deux) */
function videoDescription(P){const r=videoReglages(),L=['0:00 Générique'];let dernier=0;
  P.M.plans.forEach(p=>{if(p.type==='arret'&&p.nom.titre&&p.t0-dernier>=10){L.push(MODULES.repereVideo(p.t0)+' '+p.nom.titre+(p.nom.artiste?' — '+p.nom.artiste:''));dernier=p.t0}});
  return (S.title||'Galerie 3D')+' — visite de l’exposition\n'+(r.lien?'\nVisiter la galerie en 3D : '+r.lien+'\n':'')+(L.length>2?'\n'+L.join('\n')+'\n':'')}
function videoFermer(){if(VID.occupe)return notify('La vidéo est en cours : « Arrêter » d’abord.');videoArretLecture();if(VID.fen){VID.fen.remove();VID.fen=null}VID.resultat=null}
function videoOuvrir(){if(PUB)return;if(VID.fen)return;if(!videoOeuvres().length)return notify('Accrochez au moins un tableau avant de créer la vidéo.');
  videoReglages();const o=document.createElement('div');o.id='vdm';VID.fen=o;
  o.innerHTML='<div class="vbx" role="dialog" aria-modal="true" aria-label="Exporter en vidéo"><header><b>Exporter en vidéo</b><span id="vd_total"></span><button type="button" id="vd_x" aria-label="Fermer">✕</button></header>'
    +'<div class="vcorps"><section class="vapercu"><canvas id="vd_c"></canvas><div class="vlect"><button type="button" id="vd_play">▶ Aperçu</button><input type="range" id="vd_t" min="0" max="1000" value="0" aria-label="Position dans la vidéo"><span id="vd_h">0:00</span></div><div id="vd_frise" aria-label="Déroulé de la vidéo"></div></section>'
    +'<section class="vreg"><nav>'+[['format','1. Format'],['debut','2. Début'],['visite','3. Visite'],['textes','4. Textes'],['son','5. Son'],['fin','6. Fin'],['creer','7. Créer'],['aide','8. Publier']].map(([k,n])=>'<button type="button" data-o="'+k+'">'+n+'</button>').join('')+'</nav><div id="vd_p"></div></section></div></div>';
  o.onkeydown=e=>{if(e.key==='Escape')videoFermer();e.stopPropagation()};
  document.body.append(o);$('vd_x').onclick=videoFermer;o.querySelector('nav').onclick=e=>{const b=e.target.closest('[data-o]');if(b&&!VID.occupe){VID.onglet=b.dataset.o;videoPage()}};
  $('vd_t').oninput=()=>{videoArretLecture();videoMontrer(+$('vd_t').value/1000*videoPreparer().M.duree)};$('vd_play').onclick=()=>VID.lecture?videoArretLecture():videoLire();
  videoPage();videoMontrer(1)}
/* un réglage a changé : gardé avec l'exposition, estimation et aperçu refaits */
function videoChange(revoir){etatModifie();VID.resultat=null;if(revoir!==false)videoPage();else videoResume();if(!VID.occupe)videoMontrer(Math.min(VID.vu||1,videoPreparer().M.duree))}
function videoResume(){const P=videoPreparer(),d=VID_DESTINATIONS[videoReglages().dest],avecSons=videoReglages().sons&&P.M.plans.some(p=>p.type==='arret'&&(EXPO.tableaux.find(k=>k.id===p.id)||{}).audio);
  $('vd_total').textContent='Durée prévue : '+(avecSons?'au moins ':'')+MODULES.dureeDite(P.M.duree)+' · environ '+videoPoids(P.M.duree,d)+' Mo';
  $('vd_frise').innerHTML='';P.M.plans.forEach(p=>{const i=document.createElement('i');i.className='v_'+p.type;i.style.flexGrow=p.d;
    const k=p.type==='arret'&&EXPO.tableaux.find(w=>w.id===p.id);if(k){const im=document.createElement('img');im.src=k.img;im.alt=p.nom.titre||'Tableau';i.append(im)}else if(p.type==='carton')i.textContent=p.carton.titre||'Carton';
    i.title=(p.type==='carton'?'Carton : '+(p.carton.titre||''):p.type==='arret'?p.nom.titre||'Tableau':'Déplacement')+' — '+Math.round(p.d)+' s';
    i.onclick=()=>{videoArretLecture();videoMontrer(p.t0+p.d/2)};$('vd_frise').append(i)});return P}
/* dessine l’aperçu à l’instant t, réduit à 960 points au plus */
const videoApercuK=d=>Math.min(1,960/Math.max(d.w,d.h));
function videoVignette(P,t){const d=VID_DESTINATIONS[videoReglages().dest],k=videoApercuK(d),toile=$('vd_c');toile.width=Math.round(d.w*k);toile.height=Math.round(d.h*k);
  videoImage(toile.getContext('2d'),toile.width,toile.height,P,t);VID.vu=t;$('vd_t').value=Math.round(t/P.M.duree*1000);$('vd_h').textContent=MODULES.repereVideo(t)+' / '+MODULES.repereVideo(P.M.duree)}
function videoMontrer(t){if(VID.occupe||!VID.fen)return;const P=videoPreparer(),d=VID_DESTINATIONS[videoReglages().dest],k=videoApercuK(d),remettre=videoScene(Math.round(d.w*k),Math.round(d.h*k));
  try{videoVignette(P,t)}catch(e){signale('aperçu de la vidéo',e)}finally{remettre()}
  /* une police ou une image pas encore prête : l’aperçu est redessiné quand elle arrive */
  const attendu=++VID.tour;videoAttendre(P).then(()=>{if(attendu!==VID.tour||!VID.fen||VID.occupe||VID.lecture)return;const r2=videoScene(Math.round(d.w*k),Math.round(d.h*k));try{videoVignette(P,t)}catch(e){signale('aperçu de la vidéo',e)}finally{r2()}})}
function videoLire(){const P=videoPreparer(),d=VID_DESTINATIONS[videoReglages().dest],k=videoApercuK(d),remettre=videoScene(Math.round(d.w*k),Math.round(d.h*k)),t0=performance.now()-(VID.vu<P.M.duree-1?VID.vu||0:0)*1000;
  const pas=()=>{const t=(performance.now()-t0)/1000;if(!VID.lecture)return;if(t>=P.M.duree)return videoArretLecture();try{videoVignette(P,t)}catch(e){signale('aperçu de la vidéo',e);return videoArretLecture()}VID.lecture=requestAnimationFrame(pas)};
  VID.remettre=remettre;VID.lecture=requestAnimationFrame(pas);$('vd_play').textContent='❚❚ Pause'}
function videoArretLecture(){if(!VID.lecture)return;cancelAnimationFrame(VID.lecture);VID.lecture=0;if(VID.remettre){VID.remettre();VID.remettre=null}if($('vd_play'))$('vd_play').textContent='▶ Aperçu'}
/* les champs d'un onglet : h crée un élément avec ses propriétés et ses enfants (les textes de l'utilisateur ne passent jamais par innerHTML) */
const videoEl=(nom,props,...enfants)=>{const e=Object.assign(document.createElement(nom),props||{});e.append(...enfants.filter(x=>x!=null));return e};
const videoChoix=(liste,valeur,quand)=>{const s=videoEl('select',{onchange:()=>quand(s.value)},...Object.entries(liste).map(([v,n])=>videoEl('option',{value:v},n)));s.value=valeur;return s};
const videoChamp=(nom,champ,aide)=>videoEl('label',{className:'vch'},videoEl('span',null,nom),champ,aide?videoEl('small',null,aide):null);
/* le choix d’une police : les familles par usage, puis celles que l’on a importées ; vide = « comme la vidéo » */
function videoChoixPolice(r,valeur,quand,commun){const s=videoEl('select',{onchange:()=>quand(s.value)},commun?videoEl('option',{value:''},'Comme la vidéo'):null,
    ...MODULES.POLICES.map(([nom,L])=>videoEl('optgroup',{label:nom},...L.map(([id,n])=>videoEl('option',{value:id},n)))),
    r.polices.length?videoEl('optgroup',{label:'Mes polices'},...r.polices.map(x=>videoEl('option',{value:x.id},x.nom))):null);s.value=valeur||(commun?'':'georgia');return s}
/* police, taille, couleur, contour et fond d’un texte ; o : le carton ou la légende ; d : ce qui s’affiche quand rien n’est réglé */
function videoStyle(r,o,d){const garde=(k,v,revoir)=>{o[k]=v;videoChange(revoir)},
    nombre=(k,min,max)=>videoEl('input',{type:'number',min,max,value:o[k]??d[k],oninput:e=>{if(e.target.value!=='')garde(k,MODULES.nombreBorne(e.target.value,min,max,d[k]),false)}}),
    teinte=k=>videoEl('input',{type:'color',value:MODULES.teinteOuDefaut(o[k],d[k]),onchange:e=>garde(k,e.target.value,false)});
  return [videoEl('div',{className:'vlig'},videoChamp('Police',videoChoixPolice(r,o.police,v=>garde('police',v,false),true)),videoChamp('Taille (%)',nombre('taille',40,250)),videoChamp('Couleur du texte',teinte('couleur'))),
    videoEl('label',{className:'vcase'},videoEl('input',{type:'checkbox',checked:!!o.gras,onchange:e=>garde('gras',e.target.checked,false)}),' Titre en gras'),
    videoEl('div',{className:'vlig'},videoChamp('Contour (0 à 10)',nombre('contour',0,10)),videoChamp('Couleur du contour',teinte('contourCouleur'))),
    videoEl('div',{className:'vlig'},videoChamp('Fond du texte',videoChoix(MODULES.CHOIX_VIDEO.cadres,o.cadre||d.cadre,v=>garde('cadre',v))),...((o.cadre||d.cadre)==='aucun'?[]:[videoChamp('Couleur du fond',teinte('cadreCouleur')),videoChamp('Opacité (%)',nombre('opacite',0,100))]))]}
const VID_STYLE_CARTON={taille:100,couleur:'#ffffff',contour:0,contourCouleur:'#000000',cadre:'aucun',cadreCouleur:'#0a0b0d',opacite:60};
/* ajouter, placer, retirer le logo d’un carton */
function videoLogo(c){const fichier=videoEl('input',{type:'file',accept:'.svg,.png,.ai,.pdf,.jpg,.jpeg,.webp,image/*',hidden:true,onchange:async e=>{const f=e.target.files[0];if(!f)return;
      try{c.logo=await MODULES.lireLogo(f,videoPdf);videoChange()}catch(x){signale('logo',x);notify('Logo non ajouté : '+(x&&x.message||'fichier illisible'))}e.target.value=''}});
  return [videoEl('div',{className:'vlig'},c.logo?videoEl('img',{className:'vlogo',src:c.logo,alt:'Logo'}):null,videoEl('button',{type:'button',className:'vajlogo',onclick:()=>fichier.click()},c.logo?'Changer le logo…':'Ajouter un logo (SVG, AI, PNG)…'),
      c.logo?videoEl('button',{type:'button',onclick:()=>{delete c.logo;videoChange()}},'Retirer le logo'):null,fichier),
    c.logo?videoEl('div',{className:'vlig'},videoChamp('Place du logo',videoChoix(MODULES.CHOIX_VIDEO.logos,c.logoPlace||'dessus',v=>{c.logoPlace=v;videoChange(false)})),
      videoChamp('Largeur du logo (%)',videoEl('input',{type:'number',min:5,max:90,value:c.logoTaille??25,onchange:e=>{c.logoTaille=MODULES.nombreBorne(e.target.value,5,90,25);videoChange(false)}}))):null]}
function videoCartons(p,r,cle){r[cle].forEach((c,i)=>{const garde=(k,v,revoir)=>{c[k]=v;videoChange(revoir)},saisie=(k,el)=>{el.value=c[k]??'';el.onchange=()=>garde(k,k==='duree'?Math.max(1,Math.min(60,+el.value||4)):el.value,false);return el};
    const bouger=n=>{const L=r[cle];[L[i],L[i+n]]=[L[i+n],L[i]];videoChange()};
    p.append(videoEl('fieldset',null,videoEl('legend',null,'Carton '+(i+1)),
      videoChamp('Titre',saisie('titre',videoEl('input',{type:'text'}))),videoChamp('Texte dessous',saisie('sous',videoEl('textarea',{rows:2}))),
      videoEl('div',{className:'vlig'},videoChamp('Durée (s)',saisie('duree',videoEl('input',{type:'number',min:1,max:60,step:.5}))),videoChamp('Fond',videoChoix(MODULES.CHOIX_VIDEO.fonds,c.fond||'noir',v=>garde('fond',v))),
        c.fond==='oeuvre'?videoChamp('Tableau',videoChoix(Object.fromEntries(videoOeuvres().map((k,n)=>[k.id,(n+1)+'. '+(selonLangue(k,'title')||'Sans titre')])),c.image||(videoOeuvres()[0]||{}).id,v=>garde('image',v,false))):null),
      videoEl('div',{className:'vlig'},videoChamp('Effet',videoChoix(MODULES.CHOIX_VIDEO.effets,c.effet||'fondu',v=>garde('effet',v,false))),videoChamp('Place',videoChoix(MODULES.CHOIX_VIDEO.places,c.place||'centre',v=>garde('place',v,false))),),
      ...videoStyle(r,c,VID_STYLE_CARTON),...videoLogo(c),
      videoEl('div',{className:'vlig'},videoEl('button',{type:'button',disabled:!i,onclick:()=>bouger(-1)},'↑ Monter'),videoEl('button',{type:'button',disabled:i===r[cle].length-1,onclick:()=>bouger(1)},'↓ Descendre'),videoEl('button',{type:'button',onclick:()=>{r[cle].splice(i,1);videoChange()}},'Retirer'))))});
  p.append(videoEl('button',{type:'button',className:'vplus',onclick:()=>{r[cle].push({titre:'Nouveau carton',sous:'',duree:4,fond:'noir',effet:'fondu',couleur:'#ffffff',place:'centre'});videoChange()}},'+ Ajouter un carton'))}
const VID_PAGES={
  textes(p,r){const fichier=videoEl('input',{type:'file',accept:'.woff2,.woff,.ttf,.otf',hidden:true,onchange:async e=>{const f=e.target.files[0];if(!f)return;
        try{const x=await MODULES.importerPolice(f);r.polices.push(x);r.police=x.id;videoChange()}catch(err){signale('police importée',err);notify('Police non ajoutée : '+(err&&err.message||'fichier illisible'))}e.target.value=''}});
    p.append(videoEl('p',{className:'vexp'},'La police de toute la vidéo. Chaque carton peut en choisir une autre.'),videoChamp('Police de la vidéo',videoChoixPolice(r,r.police,v=>{r.police=v;videoChange(false)})),
      videoEl('div',{className:'vlig'},videoEl('button',{type:'button',onclick:()=>fichier.click()},'Importer une police…'),fichier),
      videoEl('p',{className:'vexp'},'Satoshi : sa licence ne permet pas de la livrer avec la galerie. Téléchargez-la sur fontshare.com, puis importez le fichier .otf ou .woff2.'),
      videoEl('h4',null,'Titre et artiste sous les tableaux'),
      videoEl('label',{className:'vcase'},videoEl('input',{type:'checkbox',checked:r.legendes,onchange:e=>{r.legendes=e.target.checked;videoChange(false)}}),' Les écrire pendant l’arrêt devant un tableau'),
      videoChamp('Place',videoChoix(MODULES.CHOIX_VIDEO.placesLegende,r.leg.place,v=>{r.leg.place=v;videoChange(false);videoVoirTableau()})),...videoStyle(r,r.leg,videoLegendeNeuve()),
      videoEl('button',{type:'button',id:'vd_voir',onclick:()=>videoVoirTableau(true)},'Voir sur un tableau (le suivant à chaque clic)'))},
  format(p,r){const d=VID_DESTINATIONS[r.dest],info=videoEl('p',{className:'vexp'},d.pourquoi),codec=videoEl('p',{className:'vexp',id:'vd_codec'},'Recherche des formats de cet appareil…');
    p.append(videoChamp('Où sera publiée la vidéo ?',videoChoix(Object.fromEntries(Object.entries(VID_DESTINATIONS).map(([k,v])=>[k,v.nom])),r.dest,v=>{r.dest=v;videoChange()})),info,
      videoChamp('Encodage',videoChoix({auto:'Automatique (conseillé)',h265:'H.265',h264:'H.264'},r.codec,v=>{r.codec=v;videoChange()})),codec);
    videoCodecs(d).then(L=>{if(!codec.isConnected)return;const c=videoCodecChoisi(L,r.codec);
      codec.textContent=!c?'Ce navigateur ne sait pas créer de vidéo : ouvrez la galerie avec Chrome, Edge ou Safari à jour, sur un ordinateur.':c.id==='h265'?'La vidéo sera en H.265 : même qualité qu’en H.264 pour un fichier plus petit.':
        (r.codec==='h265'?'Cet appareil ne sait pas fabriquer du H.265 : la vidéo':'La vidéo')+' sera en '+c.nom+(L.some(x=>x.id==='h265')?'':' (le H.265 demande en général un Mac ou un PC récent avec Chrome ou Safari)')+'. YouTube et les réseaux sociaux l’acceptent.'})},
  debut(p,r){p.append(videoEl('p',{className:'vexp'},'Le générique d’ouverture : un ou plusieurs cartons, l’un après l’autre.'));videoCartons(p,r,'gen')},
  visite(p,r){p.append(videoEl('p',{className:'vexp'},'La caméra part du centre de la salle, va devant le premier tableau, puis passe d’un tableau à l’autre dans l’ordre de la visite guidée, en contournant les cloisons.'),
      videoEl('div',{className:'vlig'},videoChamp('Temps devant chaque tableau (s)',videoEl('input',{type:'number',min:1,max:600,step:.5,value:r.duree,onchange:e=>{r.duree=Math.max(1,Math.min(600,+e.target.value||6));videoChange()}})),
        videoChamp('Vitesse des déplacements',videoChoix({lente:'Lente',normale:'Normale',rapide:'Rapide'},r.vitesse,v=>{r.vitesse=v;videoChange(false)}))));
    const t=videoEl('table',null,videoEl('tr',null,...['Filmé','Tableau','Secondes'].map(x=>videoEl('th',null,x))));
    videoOeuvres().forEach(k=>{const nom=(selonLangue(k,'title')||'Sans titre')+(k.audio?' 🎧':'');
      t.append(videoEl('tr',null,videoEl('td',null,videoEl('input',{type:'checkbox',checked:!r.exclus.includes(k.id),ariaLabel:'Filmer « '+nom+' »',onchange:e=>{r.exclus=r.exclus.filter(x=>x!==k.id);if(!e.target.checked)r.exclus.push(k.id);videoChange(false)}})),
        videoEl('td',null,videoEl('img',{src:k.img,alt:''}),' '+nom),videoEl('td',null,videoEl('input',{type:'number',min:1,max:600,step:.5,value:k.tps||'',placeholder:r.duree,ariaLabel:'Secondes devant « '+nom+' »',onchange:e=>{const v=+e.target.value;if(v>0)k.tps=Math.min(600,v);else delete k.tps;videoChange(false)}}))))});
    p.append(t,videoEl('p',{className:'vexp'},'Case « Secondes » vide : le temps général ci-dessus.'))},
  son(p,r){const fichier=videoEl('input',{type:'file',accept:'audio/*',hidden:true,onchange:async e=>{const f=e.target.files[0];if(!f)return;try{VID.musique=await videoDecoder(f);VID.musiqueNom=f.name;VID.resultat=null}catch(x){signale('musique de la vidéo',x);notify('« '+f.name+' » n’a pas pu être lu : choisissez un MP3, M4A ou WAV.')}videoPage()}});
    p.append(videoEl('p',{className:'vexp'},'Une musique pour toute la vidéo (elle recommence si elle est plus courte, et baisse pendant les commentaires). Vérifiez que vous avez le droit de la publier : YouTube coupe ou bloque les musiques protégées.'),
      videoEl('div',{className:'vlig'},videoEl('button',{type:'button',onclick:()=>fichier.click()},VID.musique?'Changer la musique…':'Ajouter une musique…'),VID.musique?videoEl('button',{type:'button',onclick:()=>{VID.musique=null;VID.musiqueNom='';VID.resultat=null;videoPage()}},'Retirer'):null),fichier,
      videoEl('p',null,VID.musique?VID.musiqueNom+' — '+MODULES.dureeDite(VID.musique.duration):'Aucune musique.'),
      videoChamp('Volume de la musique',videoEl('input',{type:'range',min:0,max:100,value:Math.round(r.volume*100),onchange:e=>{r.volume=e.target.value/100;videoChange(false)}})),
      videoEl('label',{className:'vcase'},videoEl('input',{type:'checkbox',checked:r.sons,onchange:e=>{r.sons=e.target.checked;videoChange(false)}}),' Faire entendre les commentaires audio des tableaux (🎧) ; l’arrêt dure au moins le temps du commentaire'))},
  fin(p,r){p.append(videoEl('p',{className:'vexp'},'Le générique de fin. Le lien est écrit sur le dernier carton. Dans une vidéo il ne se clique pas : l’onglet « Publier » prépare la description, où il est cliquable.'),
      videoChamp('Lien vers la galerie 3D',videoEl('input',{type:'url',placeholder:'https://…',value:r.lien,onchange:e=>{r.lien=e.target.value.trim();videoChange(false)}})));videoCartons(p,r,'fin')},
  creer(p){const P=videoPreparer(),d=VID_DESTINATIONS[videoReglages().dest];
    const barre=videoEl('progress',{max:1,value:0,hidden:true}),etat=videoEl('p',{id:'vd_etat',role:'status'}),
      go=videoEl('button',{type:'button',className:'pri',id:'vd_go',onclick:()=>videoCreer(go,stop,barre,etat,garder)},'Créer la vidéo'),
      stop=videoEl('button',{type:'button',hidden:true,onclick:()=>{VID.stop=true}},'Arrêter'),
      garder=videoEl('button',{type:'button',className:'pri',id:'vd_sv',hidden:!VID.resultat,onclick:()=>enregistrerFichier(S.title||'galerie','.mp4',VID.resultat.blob,'Vidéo','video/mp4')},'Enregistrer la vidéo (.mp4)');
    p.append(videoEl('p',{className:'vexp'},'Durée '+MODULES.dureeDite(P.M.duree)+', '+d.w+' × '+d.h+' points, '+VID_IPS+' images par seconde, qualité 3D maximale (images calculées plus fines puis réduites, photos en pleine définition, ombres renforcées). Le calcul se fait sur cet appareil, image par image : gardez cet onglet ouvert et visible jusqu’à la fin.'),
      videoEl('div',{className:'vlig'},go,stop,garder),barre,etat);if(VID.resultat)etat.textContent=VID.resultat.texte},
  aide(p){const texte=videoEl('textarea',{rows:9,value:videoDescription(videoPreparer()),id:'vd_desc'});
    const bloc=(titre,...L)=>[videoEl('h4',null,titre),videoEl('ol',null,...L.map(x=>videoEl('li',null,x)))];
    p.append(videoEl('p',{className:'vexp'},'Description prête à coller (titre, lien, chapitres) :'),texte,videoEl('button',{type:'button',onclick:async()=>{try{await navigator.clipboard.writeText(texte.value);notify('Description copiée.')}catch(e){signale('copie',e);texte.select();notify('Copiez le texte sélectionné (Ctrl + C ou ⌘ + C).')}}},'Copier la description'),
      ...bloc('YouTube','Ouvrez youtube.com, connectez-vous, puis « Créer » (+) › « Mettre en ligne une vidéo ».','Choisissez le fichier .mp4 enregistré.','Titre ; dans « Description », collez le texte ci-dessus.','Indiquez si la vidéo est destinée aux enfants, puis la visibilité : « Non répertoriée » pour la montrer à qui vous voulez avant de la rendre publique.'),
      ...bloc('Vimeo','vimeo.com › « Upload » (mettre en ligne), choisissez le fichier, collez la description.'),
      ...bloc('Facebook','Nouvelle publication › « Photo/vidéo » › le fichier .mp4 ; collez la description.'),
      ...bloc('Instagram et TikTok','Choisissez d’abord « vertical 9:16 » dans l’onglet Format.','Envoyez le fichier sur le téléphone, puis « Nouveau » › « Reel » (Instagram) ou « + » › « Importer » (TikTok). La durée acceptée est limitée : vérifiez-la dans l’application.'))}};
function videoPage(){if(!VID.fen)return;const p=$('vd_p'),haut=p.scrollTop,meme=p.dataset.o===VID.onglet,r=videoReglages();p.textContent='';p.dataset.o=VID.onglet;VID.fen.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.o===VID.onglet));
  VID_PAGES[VID.onglet](p,r);videoResume();if(meme)p.scrollTop=haut}
/* montre un tableau dans l’aperçu : celui qu’on regarde déjà, sinon le premier ; suivant : passe au tableau d’après (le bouton) */
function videoVoirTableau(suivant){const L=videoPreparer().M.plans.filter(q=>q.type==='arret');if(!L.length)return notify('Aucun tableau n’est filmé : cochez-en un dans l’onglet Visite.');
  const i=L.findIndex(q=>(VID.vu||0)>=q.t0&&(VID.vu||0)<q.t0+q.d),p=L[i<0?0:suivant===true?(i+1)%L.length:i];videoArretLecture();videoMontrer(p.t0+p.d/2)}
/* « Automatique » : le meilleur disponible ; un choix précis indisponible : le suivant */
const videoCodecChoisi=(L,voulu)=>L.find(c=>c.id===voulu)||L[0]||null;
async function videoCreer(go,stop,barre,etat,garder){const r=videoReglages(),d=VID_DESTINATIONS[r.dest];videoArretLecture();
  let L=await videoCodecs(d);if(!L.length){etat.textContent='Ce navigateur ne sait pas créer de vidéo : ouvrez la galerie avec Chrome, Edge ou Safari à jour, sur un ordinateur.';return}
  VID.occupe=true;VID.stop=false;VID.resultat=null;go.disabled=true;garder.hidden=true;stop.hidden=false;barre.hidden=false;barre.value=0;
  try{etat.textContent='Préparation du son…';const voix=new Map;
    if(r.sons)for(const k of videoOeuvres())if(k.audio&&!r.exclus.includes(k.id))try{voix.set(k.id,await videoDecoder(k.audio))}catch(e){signale('commentaire audio',e);notify('Le commentaire de « '+(k.title||'Sans titre')+' » n’a pas pu être lu : il manquera dans la vidéo.')}
    const P=videoPreparer(voix),son=await videoBandeSon(P.M,VID.musique,r.volume,voix);
    await videoAttendre(P);
    let sortie=null;/* un format annoncé peut échouer en route : le suivant prend le relais */
    for(let codec=videoCodecChoisi(L,r.codec);codec&&!sortie&&!VID.stop;codec=L[0]){const t0=performance.now();
      try{sortie=await videoFabriquer(P,d,codec,son,(k,toile)=>{barre.value=k;const passe=(performance.now()-t0)/1000;
          etat.textContent='Calcul en '+codec.nom+' : '+Math.round(k*100)+' %'+(k>.03?' — encore environ '+MODULES.dureeDite(passe/k*(1-k)):'');const v=$('vd_c');v.getContext('2d').drawImage(toile,0,0,v.width,v.height)},()=>VID.stop)}
      catch(e){signale('vidéo en '+codec.nom,e);L=L.filter(c=>c!==codec);if(!L.length)throw e}
      if(!sortie&&VID.stop)break}
    if(!sortie){etat.textContent='Vidéo abandonnée.';return}
    const texte='Vidéo prête : '+MODULES.dureeDite(P.M.duree)+', '+(sortie.blob.size/1e6).toFixed(1)+' Mo, '+sortie.codec.nom+(son?sortie.son?', avec le son':' — SANS le son : cet appareil ne sait pas l’encoder':', sans son')+'.';
    VID.resultat={blob:sortie.blob,texte};etat.textContent=texte;garder.hidden=false}
  catch(e){signale('création de la vidéo',e);etat.textContent='La vidéo n’a pas pu être créée ('+(e&&e.message||e)+'). Essayez « Envoi léger » dans l’onglet Format.'}
  finally{VID.occupe=false;go.disabled=false;stop.hidden=true;barre.hidden=true;videoMontrer(1)}}
$('vid').onclick=()=>videoOuvrir();

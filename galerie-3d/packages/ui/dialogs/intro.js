/* Texte d'introduction : sur l'écran de chargement du visiteur, avec la jauge en bas puis le bouton « Entrer ».
   S.intro (texte mis en page, enregistré avec l'exposition) ; absent ou vide : le titre et la jauge seulement.
   L'édition s'ouvre toujours sur une salle vide : aucun texte à son démarrage ; « Aperçu » montre celui de l'exposition ouverte. */
{/* ce texte a longtemps été celui de toute galerie qui n'en avait pas. Il ne reste que pour l'exposition dont il parle, enregistrée sans lui */
  const ORIGINE='<h3 style="text-align:center">Du portrait à la Métamorphose</h3><p style="text-align:justify">Du portrait à la Métamorphose saisit l’identité au moment précis où elle refuse de se laisser enfermer. Jean-Luc Faure nous invite à regarder ce qui se passe sous la surface : l’instant où une silhouette cesse de poser, tremble, se fissure et devient autre chose.</p><p style="text-align:justify">À travers une écriture graphique d’une grande intensité — faite de réseaux nerveux, de lavis incandescents et de vides qui respirent — il transforme la figure humaine en territoire mouvant. Ici, l’encre file, les couleurs s’entrechoquent, un œil s’ouvre au milieu d’un chaos vivant, un élan de survie prend la forme d’un oiseau-guerrier ou d’un totem hésitant.</p><p style="text-align:justify">Visages multiples, présences animales, paysages intérieurs : le dessin n’illustre plus, il met en tension.</p><p style="text-align:justify">C’est un parcours sensible et frontal, où la puissance du geste ne tient jamais à distance, mais ouvre un espace de résonance où chacun peut s’égarer, se reconnaître et accepter la part d’inconnu qui nous habite.</p>',
  sienne=()=>S.intro===undefined&&/portrait.*m[ée]tamorphose/i.test(S.title||''),
  texte=()=>rtClean(S.intro===undefined?(sienne()?ORIGINE:''):S.intro);INTRO.texte=texte;
  /* version anglaise (S.introEn) ; jamais écrite, la traduction du texte d'origine s'il est montré */
  const ORIGINE_EN='<h3 style="text-align:center">From Portrait to Metamorphosis</h3><p style="text-align:justify">From Portrait to Metamorphosis captures identity at the precise moment when it refuses to be confined. Jean-Luc Faure invites us to look at what happens beneath the surface: the instant when a figure stops posing, trembles, cracks open and becomes something else.</p><p style="text-align:justify">Through a graphic language of great intensity — made of nervous networks, incandescent washes and breathing voids — he turns the human figure into shifting ground. Here the ink races, colours collide, an eye opens in the midst of a living chaos, a surge of survival takes the shape of a warrior bird or a hesitant totem.</p><p style="text-align:justify">Multiple faces, animal presences, inner landscapes: drawing no longer illustrates, it creates tension.</p><p style="text-align:justify">It is a sensitive and direct journey, where the power of the gesture never keeps us at a distance, but opens a space of resonance where each of us can get lost, recognise ourselves and accept the share of the unknown that dwells within us.</p>',
    texteEn=()=>rtClean(S.introEn!==undefined?S.introEn:sienne()?ORIGINE_EN:'');INTRO.texteEn=texteEn;
  /* traduction d'origine restée en place alors que le français a changé : à refaire à la publication */
  INTRO.perimee=()=>S.introEn!==undefined&&rtText(S.introEn)===rtText(rtClean(ORIGINE_EN))&&rtText(texte())!==rtText(rtClean(ORIGINE));
  /* « FR · EN » au-dessus du texte, quand les deux versions existent. vrai : l'écran de chargement, dont le choix vaut pour toute la visite ;
     faux : l'aperçu, qui ne change que son propre texte */
  const langues=(l,fr,en,vrai)=>{let z=l.querySelector('#ldrlg');const t=l.querySelector('#ldrin');if(!fr||!en||!t){if(z)z.remove();return}
    if(!z){z=document.createElement('div');z.id='ldrlg';t.before(z)}
    const poser=g=>{t.innerHTML=g==='en'?en:fr;t.lang=g;z.querySelectorAll('a').forEach(a=>a.classList.toggle('on',a.dataset.lg===g));if(!vrai)return;
      window.__ldrLang=g;choisirLangue(g);const b=l.querySelector('button');if(b){b.textContent=g==='en'?'Enter the gallery':'Entrer dans la galerie';document.getElementById('ldrt').textContent=g==='en'?'The gallery is ready':'La galerie est prête'}};
    z.innerHTML='<a href="#" data-lg="fr">FR</a><a href="#" data-lg="en">EN</a>';z.querySelectorAll('a').forEach(a=>a.onclick=e=>{e.preventDefault();poser(a.dataset.lg)});poser(vrai?LANG:'fr')};
  /* cadre autour de tout le texte : « style|épaisseur|couleur », gardé dans S.introCadre ; valeur illisible : trait fin gris */
  const lire=v=>{const m=/^(none|solid|double|dashed|dotted)\|(\d{1,2})\|(#[0-9a-f]{6})$/i.exec(v||'');return m?{t:m[1],e:Math.min(20,Math.max(1,+m[2])),c:m[3]}:{t:'solid',e:1,c:'#8f8c86'}},
    css=v=>{const d=lire(v);return d.t==='none'?'':(d.t==='double'?Math.max(3,d.e):d.e)+'px '+d.t+' '+d.c};
  INTRO.cadreLire=lire;INTRO.cadreCss=css;
  const ecran=document.getElementById('ldr'),style=ecran&&ecran.querySelector('style').cloneNode(true);
  /* copies gardées par d'anciennes versions, montrées à tort au démarrage d'une galerie vide */
  try{['','en','cadre'].forEach(k=>localStorage.removeItem('g3dintro'+k))}catch(e){signale('introduction',e)}
  const appliquer=()=>{const h=texte();window.__ldrIntro(h,css(S.introCadre));if(ecran&&ecran.isConnected)langues(ecran,h,texteEn(),true)};
  OUVRIR.apres.push(appliquer);
  /* aperçu : le même écran que les visiteurs, jauge pleine, avec un bouton pour le fermer */
  const apercu=()=>{const h=texte();if(!h){notify('Écrivez d’abord le texte d’introduction.');return}
    const o=document.createElement('div');o.id='ldr';o.className='texte';o.setAttribute('role','dialog');o.append(style.cloneNode(true));
    const t=document.createElement('div');t.id='ldrin';t.innerHTML=h;t.style.border=css(S.introCadre);const j=document.createElement('div');j.className='br';j.innerHTML='<i style="width:100%"></i>';
    const b=document.createElement('button');b.type='button';b.textContent='Fermer l’aperçu';b.onclick=()=>o.remove();o.onkeydown=e=>{if(e.key==='Escape')o.remove();e.stopPropagation()};
    o.append(t,j,b);langues(o,h,texteEn(),false);document.body.append(o);b.focus()};
  INTRO.enregistree=appliquer;
  const zone=document.getElementById('paw');if(zone){const r=document.createElement('div');r.className='rw3';r.id='intro_bt';
    r.innerHTML='<button type="button" id="intro_ed" title="Le texte affiché pendant le chargement de la galerie">✎ Texte d’introduction</button><button type="button" id="intro_vu">Aperçu</button>';
    zone.closest('label')?zone.closest('label').after(r):zone.after(r);
    r.querySelector('#intro_ed').onclick=()=>window.rtOpenIntro();r.querySelector('#intro_vu').onclick=apercu}}

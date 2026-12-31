/* Texte d'introduction : sur l'écran de chargement, avec la jauge en bas puis le bouton « Entrer ».
   S.intro (texte mis en page, enregistré avec l'exposition) ; jamais écrit (S.intro absent), le texte d'origine ci-dessous ;
   vidé par l'auteur (S.intro vide), il ne reste que le titre et la jauge.
   L'écran de chargement apparaît avant que l'exposition soit relue : une copie est gardée dans ce navigateur (g3dintro).
   Limite : sur un autre appareil, le texte n'apparaît au démarrage qu'après une première ouverture de l'exposition. */
{const DEFAUT=window.__ldrDefaut/* écrit dans overlay.html : il s'affiche dès la première image */,
  texte=()=>rtClean(S.intro===undefined?DEFAUT:S.intro);window.introTexte=texte;
  /* version anglaise (S.introEn) ; jamais écrite, la traduction du texte d'origine, tant que le français est celui d'origine */
  const DEFAUT_EN='<h3 style="text-align:center">From Portrait to Metamorphosis</h3><p style="text-align:justify">From Portrait to Metamorphosis captures identity at the precise moment when it refuses to be confined. Jean-Luc Faure invites us to look at what happens beneath the surface: the instant when a figure stops posing, trembles, cracks open and becomes something else.</p><p style="text-align:justify">Through a graphic language of great intensity — made of nervous networks, incandescent washes and breathing voids — he turns the human figure into shifting ground. Here the ink races, colours collide, an eye opens in the midst of a living chaos, a surge of survival takes the shape of a warrior bird or a hesitant totem.</p><p style="text-align:justify">Multiple faces, animal presences, inner landscapes: drawing no longer illustrates, it creates tension.</p><p style="text-align:justify">It is a sensitive and direct journey, where the power of the gesture never keeps us at a distance, but opens a space of resonance where each of us can get lost, recognise ourselves and accept the share of the unknown that dwells within us.</p>',
    texteEn=()=>rtClean(S.introEn!==undefined?S.introEn:S.intro===undefined?DEFAUT_EN:'');window.introTexteEn=texteEn;
  /* traduction d'origine restée en place alors que le français a changé : à refaire à la publication */
  window.introPerimee=()=>S.introEn!==undefined&&rtText(S.introEn)===rtText(rtClean(DEFAUT_EN))&&rtText(texte())!==rtText(rtClean(DEFAUT));
  /* « FR · EN » au-dessus du texte, quand les deux versions existent. vrai : l'écran de chargement, dont le choix vaut pour toute la visite ;
     faux : l'aperçu, qui ne change que son propre texte */
  const langues=(l,fr,en,vrai)=>{let z=l.querySelector('#ldrlg');const t=l.querySelector('#ldrin');if(!fr||!en||!t){if(z)z.remove();return}
    if(!z){z=document.createElement('div');z.id='ldrlg';t.before(z)}
    const poser=g=>{t.innerHTML=g==='en'?en:fr;t.lang=g;z.querySelectorAll('a').forEach(a=>a.classList.toggle('on',a.dataset.lg===g));if(!vrai)return;
      window.__ldrLang=g;LANG=g;applyLang();const b=l.querySelector('button');if(b){b.textContent=g==='en'?'Enter the gallery':'Entrer dans la galerie';document.getElementById('ldrt').textContent=g==='en'?'The gallery is ready':'La galerie est prête'}};
    z.innerHTML='<a href="#" data-lg="fr">FR</a><a href="#" data-lg="en">EN</a>';z.querySelectorAll('a').forEach(a=>a.onclick=e=>{e.preventDefault();poser(a.dataset.lg)});poser(vrai?LANG:'fr')};
  /* cadre autour de tout le texte : « style|épaisseur|couleur », gardé dans S.introCadre ; valeur illisible : trait fin gris */
  const lire=v=>{const m=/^(none|solid|double|dashed|dotted)\|(\d{1,2})\|(#[0-9a-f]{6})$/i.exec(v||'');return m?{t:m[1],e:Math.min(20,Math.max(1,+m[2])),c:m[3]}:{t:'solid',e:1,c:'#8f8c86'}},
    css=v=>{const d=lire(v);return d.t==='none'?'':(d.t==='double'?Math.max(3,d.e):d.e)+'px '+d.t+' '+d.c};
  window.introCadreLire=lire;window.introCadreCss=css;
  const CLE='g3dintro',ecran=document.getElementById('ldr'),style=ecran&&ecran.querySelector('style').cloneNode(true),
  garder=h=>{if(PUB)return;try{/* texte d'origine : rien à garder, l'écran le montre de lui-même */if(S.intro===undefined)localStorage.removeItem(CLE);else localStorage.setItem(CLE,h);localStorage.setItem(CLE+'cadre',S.introCadre||'');if(S.introEn===undefined)localStorage.removeItem(CLE+'en');else localStorage.setItem(CLE+'en',S.introEn)}catch(e){signale('introduction',e)}};
  if(ecran&&!PUB){let h=null,k='',en=null;try{h=localStorage.getItem(CLE);en=localStorage.getItem(CLE+'en');k=localStorage.getItem(CLE+'cadre')}catch(e){signale('introduction',e)}const fr=rtClean(h===null?DEFAUT:h);window.__ldrIntro(fr,css(k));langues(ecran,fr,rtClean(en!==null?en:h===null?DEFAUT_EN:''),true)}
  const appliquer=()=>{const h=texte();garder(h);window.__ldrIntro(h,css(S.introCadre));if(ecran&&ecran.isConnected)langues(ecran,h,texteEn(),true)};
  OUVRIR.apres.push(appliquer);
  /* aperçu : le même écran que les visiteurs, jauge pleine, avec un bouton pour le fermer */
  const apercu=()=>{const h=texte();if(!h){notify('Écrivez d’abord le texte d’introduction.');return}
    const o=document.createElement('div');o.id='ldr';o.className='texte';o.setAttribute('role','dialog');o.append(style.cloneNode(true));
    const t=document.createElement('div');t.id='ldrin';t.innerHTML=h;t.style.border=css(S.introCadre);const j=document.createElement('div');j.className='br';j.innerHTML='<i style="width:100%"></i>';
    const b=document.createElement('button');b.type='button';b.textContent='Fermer l’aperçu';b.onclick=()=>o.remove();o.onkeydown=e=>{if(e.key==='Escape')o.remove();e.stopPropagation()};
    o.append(t,j,b);langues(o,h,texteEn(),false);document.body.append(o);b.focus()};
  window.introEnregistree=appliquer;
  const zone=document.getElementById('paw');if(zone){const r=document.createElement('div');r.className='rw3';r.id='intro_bt';
    r.innerHTML='<button type="button" id="intro_ed" title="Le texte affiché pendant le chargement de la galerie">✎ Texte d’introduction</button><button type="button" id="intro_vu">Aperçu</button>';
    zone.closest('label')?zone.closest('label').after(r):zone.after(r);
    r.querySelector('#intro_ed').onclick=()=>window.rtOpenIntro();r.querySelector('#intro_vu').onclick=apercu}}

/* Texte d'introduction : sur l'écran de chargement, avec la jauge en bas puis le bouton « Entrer ».
   S.intro (texte mis en page, enregistré avec l'exposition) ; jamais écrit (S.intro absent), le texte d'origine ci-dessous ;
   vidé par l'auteur (S.intro vide), il ne reste que le titre et la jauge.
   L'écran de chargement apparaît avant que l'exposition soit relue : une copie est gardée dans ce navigateur (g3dintro).
   Limite : sur un autre appareil, le texte n'apparaît au démarrage qu'après une première ouverture de l'exposition. */
{const DEFAUT=window.__ldrDefaut/* écrit dans overlay.html : il s'affiche dès la première image */,
  texte=()=>rtClean(S.intro===undefined?DEFAUT:S.intro);window.introTexte=texte;
  /* cadre autour de tout le texte : « style|épaisseur|couleur », gardé dans S.introCadre ; valeur illisible : trait fin gris */
  const lire=v=>{const m=/^(none|solid|double|dashed|dotted)\|(\d{1,2})\|(#[0-9a-f]{6})$/i.exec(v||'');return m?{t:m[1],e:Math.min(20,Math.max(1,+m[2])),c:m[3]}:{t:'solid',e:1,c:'#8f8c86'}},
    css=v=>{const d=lire(v);return d.t==='none'?'':(d.t==='double'?Math.max(3,d.e):d.e)+'px '+d.t+' '+d.c};
  window.introCadreLire=lire;window.introCadreCss=css;
  const CLE='g3dintro',ecran=document.getElementById('ldr'),style=ecran&&ecran.querySelector('style').cloneNode(true),
  garder=h=>{if(PUB)return;try{/* texte d'origine : rien à garder, l'écran le montre de lui-même */if(S.intro===undefined)localStorage.removeItem(CLE);else localStorage.setItem(CLE,h);localStorage.setItem(CLE+'cadre',S.introCadre||'')}catch(e){signale('introduction',e)}};
  if(ecran&&!PUB){let h=null,k='';try{h=localStorage.getItem(CLE);k=localStorage.getItem(CLE+'cadre')}catch(e){signale('introduction',e)}window.__ldrIntro(rtClean(h===null?DEFAUT:h),css(k))}
  const appliquer=()=>{const h=texte();garder(h);window.__ldrIntro(h,css(S.introCadre))};
  OUVRIR.apres.push(appliquer);
  /* aperçu : le même écran que les visiteurs, jauge pleine, avec un bouton pour le fermer */
  const apercu=()=>{const h=texte();if(!h){notify('Écrivez d’abord le texte d’introduction.');return}
    const o=document.createElement('div');o.id='ldr';o.className='texte';o.setAttribute('role','dialog');o.append(style.cloneNode(true));
    const t=document.createElement('div');t.id='ldrin';t.innerHTML=h;t.style.border=css(S.introCadre);const j=document.createElement('div');j.className='br';j.innerHTML='<i style="width:100%"></i>';
    const b=document.createElement('button');b.type='button';b.textContent='Fermer l’aperçu';b.onclick=()=>o.remove();o.onkeydown=e=>{if(e.key==='Escape')o.remove();e.stopPropagation()};
    o.append(t,j,b);document.body.append(o);b.focus()};
  window.introEnregistree=appliquer;
  const zone=document.getElementById('paw');if(zone){const r=document.createElement('div');r.className='rw3';r.id='intro_bt';
    r.innerHTML='<button type="button" id="intro_ed" title="Le texte affiché pendant le chargement de la galerie">✎ Texte d’introduction</button><button type="button" id="intro_vu">Aperçu</button>';
    zone.closest('label')?zone.closest('label').after(r):zone.after(r);
    r.querySelector('#intro_ed').onclick=()=>window.rtOpenIntro();r.querySelector('#intro_vu').onclick=apercu}}

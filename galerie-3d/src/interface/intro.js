/* Texte d'introduction : il remplace l'animation de l'écran de chargement, avec la jauge en bas puis le bouton « Entrer ».
   S.intro (texte mis en page, enregistré avec l'exposition) ; sans texte, l'animation d'origine reste.
   L'écran de chargement apparaît avant que l'exposition soit relue : une copie est gardée dans ce navigateur (g3dintro).
   Limite : sur un autre appareil, le texte n'apparaît au démarrage qu'après une première ouverture de l'exposition. */
{const CLE='g3dintro',ecran=document.getElementById('ldr'),style=ecran&&ecran.querySelector('style').cloneNode(true),
  garder=h=>{if(PUB)return;try{h?localStorage.setItem(CLE,h):localStorage.removeItem(CLE)}catch(e){signale('introduction',e)}};
  if(ecran&&!PUB){let h='';try{h=localStorage.getItem(CLE)||''}catch(e){signale('introduction',e)}if(h)window.__ldrIntro(rtClean(h))}
  const appliquer=()=>{const h=rtClean(S.intro||'');garder(h);window.__ldrIntro(h)};
  OUVRIR.apres.push(appliquer);
  /* aperçu : le même écran que les visiteurs, jauge pleine, avec un bouton pour le fermer */
  const apercu=()=>{const h=rtClean(S.intro||'');if(!h){notify('Écrivez d’abord le texte d’introduction.');return}
    const o=document.createElement('div');o.id='ldr';o.className='texte';o.setAttribute('role','dialog');o.append(style.cloneNode(true));
    const t=document.createElement('div');t.id='ldrin';t.innerHTML=h;const j=document.createElement('div');j.className='br';j.innerHTML='<i style="width:100%"></i>';
    const b=document.createElement('button');b.type='button';b.textContent='Fermer l’aperçu';b.onclick=()=>o.remove();o.onkeydown=e=>{if(e.key==='Escape')o.remove();e.stopPropagation()};
    o.append(t,j,b);document.body.append(o);b.focus()};
  window.introEnregistree=appliquer;
  const zone=document.getElementById('paw');if(zone){const r=document.createElement('div');r.className='rw3';r.id='intro_bt';
    r.innerHTML='<button type="button" id="intro_ed" title="Le texte affiché pendant le chargement de la galerie">✎ Texte d’introduction</button><button type="button" id="intro_vu">Aperçu</button>';
    zone.closest('label')?zone.closest('label').after(r):zone.after(r);
    r.querySelector('#intro_ed').onclick=()=>window.rtOpenIntro();r.querySelector('#intro_vu').onclick=apercu}}

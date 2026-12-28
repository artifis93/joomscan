/* Texte d'introduction : il remplace l'animation de l'écran de chargement, avec la jauge en bas puis le bouton « Entrer ».
   S.intro (texte mis en page, enregistré avec l'exposition) ; jamais écrit (S.intro absent), le texte d'origine ci-dessous ;
   vidé par l'auteur (S.intro vide), l'animation d'origine revient.
   L'écran de chargement apparaît avant que l'exposition soit relue : une copie est gardée dans ce navigateur (g3dintro).
   Limite : sur un autre appareil, le texte n'apparaît au démarrage qu'après une première ouverture de l'exposition. */
{const DEFAUT=`<h3 style="text-align:center">Du portrait à la Métamorphose</h3><p style="text-align:justify">Du portrait à la Métamorphose saisit l’identité au moment précis où elle refuse de se laisser enfermer. Jean-Luc Faure nous invite à regarder ce qui se passe sous la surface : l’instant où une silhouette cesse de poser, tremble, se fissure et devient autre chose.</p><p style="text-align:justify">À travers une écriture graphique d’une grande intensité — faite de réseaux nerveux, de lavis incandescents et de vides qui respirent — il transforme la figure humaine en territoire mouvant. Ici, l’encre file, les couleurs s’entrechoquent, un œil s’ouvre au milieu d’un chaos vivant, un élan de survie prend la forme d’un oiseau-guerrier ou d’un totem hésitant.</p><p style="text-align:justify">Visages multiples, présences animales, paysages intérieurs : le dessin n’illustre plus, il met en tension.</p><p style="text-align:justify">C’est un parcours sensible et frontal, où la puissance du geste ne tient jamais à distance, mais ouvre un espace de résonance où chacun peut s’égarer, se reconnaître et accepter la part d’inconnu qui nous habite.</p>`,
  texte=()=>rtClean(S.intro===undefined?DEFAUT:S.intro);window.introTexte=texte;
  /* cadre autour de tout le texte : « style|épaisseur|couleur », gardé dans S.introCadre ; valeur illisible : trait fin gris */
  const lire=v=>{const m=/^(none|solid|double|dashed|dotted)\|(\d{1,2})\|(#[0-9a-f]{6})$/i.exec(v||'');return m?{t:m[1],e:Math.min(20,Math.max(1,+m[2])),c:m[3]}:{t:'solid',e:1,c:'#8f8c86'}},
    css=v=>{const d=lire(v);return d.t==='none'?'':(d.t==='double'?Math.max(3,d.e):d.e)+'px '+d.t+' '+d.c};
  window.introCadreLire=lire;window.introCadreCss=css;
  const CLE='g3dintro',ecran=document.getElementById('ldr'),style=ecran&&ecran.querySelector('style').cloneNode(true),
  garder=h=>{if(PUB)return;try{localStorage.setItem(CLE,h);localStorage.setItem(CLE+'cadre',S.introCadre||'')}catch(e){signale('introduction',e)}};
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

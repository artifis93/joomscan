/* ===== Menu du haut : Fichier, Ajouter, Espace =====
   Les boutons gardent leurs identifiants (op, pub, add, addv, spb, plb, fs, mode, sv) : chaque fonction reste branchée là où elle est écrite.
   data-clic : même action qu'un bouton d'un panneau ; data-onglet : ouvre cet onglet du panneau de droite. */
{const nav=$('mh'),sac=$('mhb'),TT0=[...nav.querySelectorAll('.mt0')],petit=()=>getComputedStyle(sac).display!=='none';
  const ouvert=()=>TT0.find(b=>b.getAttribute('aria-expanded')==='true');
  const montrer=t=>TT0.forEach(b=>b.setAttribute('aria-expanded',b===t));
  const feuille=v=>{/* le menu visiteur ☰ passerait par-dessus */if(v)$('vm').hidden=true;nav.classList.toggle('ouv',v);sac.setAttribute('aria-expanded',v)};
  const fermerTout=()=>{montrer(null);feuille(false)};
  sac.onclick=()=>feuille(!nav.classList.contains('ouv'));
  TT0.forEach(t=>{t.onclick=()=>montrer(ouvert()===t?null:t);
    /* un menu est ouvert : passer sur le titre voisin l'ouvre à sa place (souris) */
    t.onpointerenter=e=>{if(e.pointerType==='mouse'&&ouvert()&&ouvert()!==t)montrer(t)}});
  nav.addEventListener('click',e=>{const b=e.target.closest('.mi');if(!b)return;fermerTout();const {clic,onglet}=b.dataset;if(!clic&&!onglet)return;
    if(clic!=='sv'&&EDITION.mode!=='edit')$('mode').click();const c=onglet?document.querySelector('[data-rt="'+onglet+'"]'):$(clic);if(c)c.click()});
  addEventListener('pointerdown',e=>{if(!nav.contains(e.target)&&!sac.contains(e.target))fermerTout()},true);addEventListener('resize',fermerTout);
  /* clavier : flèches dans le menu et d'un menu à l'autre, Échap ferme et revient au titre */
  nav.addEventListener('keydown',e=>{const t=ouvert(),L=petit()?[...nav.querySelectorAll('.mi')]:t?[...t.nextElementSibling.querySelectorAll('.mi')]:[],i=L.indexOf(document.activeElement),k=e.key;let c=null;
    if(k==='Escape'){fermerTout();c=petit()?sac:t}
    else if((k==='ArrowDown'||k==='ArrowUp')&&(t||petit()))c=L[(i+(k==='ArrowDown'?1:i<0?0:-1)+L.length)%L.length];
    else if(k==='ArrowDown'&&TT0.includes(e.target)){montrer(e.target);c=e.target.nextElementSibling.querySelector('.mi')}
    else if((k==='ArrowRight'||k==='ArrowLeft')&&t){const n=TT0[(TT0.indexOf(t)+(k==='ArrowRight'?1:TT0.length-1))%TT0.length];montrer(n);c=n}
    if(c||k==='Escape'){e.preventDefault();e.stopPropagation();c&&c.focus()}});
  $('cdg').onclick=copierDiagnostic;
}

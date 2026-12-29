/* -- 9. Fiche d'une œuvre ouverte : la barre de boutons (menu ☰ et ses icônes) disparaît, elle revient à la fermeture de la fiche -- */
{const cd=document.getElementById('card');if(cd){const sync=()=>{const on=!cd.hidden&&getComputedStyle(cd).display!=='none';document.body.classList.toggle('cardon',on);if(on){const vm=document.getElementById('vm');if(vm&&!vm.hidden)vm.hidden=true}};
  new MutationObserver(sync).observe(cd,{attributes:true,attributeFilter:['hidden','class','style']});sync()}}
/* -- 11. Lien « Plein écran » posé sur la page du site par le code d'intégration : remplacé par l'icône ⤢, masqué sur téléphone (seulement si la page et la galerie sont sur le même site) -- */
{const FSI='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';
  const fix=()=>{let pd=null;try{if(window.self===window.top)return;pd=window.parent.document;void pd.body}catch(_){return}
    const me=location.href.split('#')[0].split('?')[0];
    pd.querySelectorAll('a[href]').forEach(a=>{if(a.dataset.g3dIco)return;let h='';try{h=new URL(a.getAttribute('href'),pd.baseURI).href.split('#')[0].split('?')[0]}catch(_){return}
      const t=(a.textContent||'').trim()||a.title||a.getAttribute('aria-label')||'';if(h!==me||!/plein\s*[ée]cran|fullscreen|vollbild|pantalla/i.test(t))return;
      /* téléphone : pas de bouton d'agrandissement, il couvrait la fiche ; « Plein écran » reste dans le menu */
      if(document.body.classList.contains('dev-phone')){a.dataset.g3dIco='1';a.style.setProperty('display','none','important');return}
      a.dataset.g3dIco='1';a.innerHTML=FSI;a.title=a.title||'Plein écran';a.setAttribute('aria-label','Plein écran');
      Object.assign(a.style,{display:'inline-flex',alignItems:'center',justifyContent:'center',width:'40px',height:'40px',padding:'0',borderRadius:'50%',color:'#111',textDecoration:'none',lineHeight:'0'});
      if(a.classList.contains('g3d-open'))Object.assign(a.style,{background:'rgba(255,255,255,.92)',boxShadow:'0 2px 10px rgba(0,0,0,.15)'})})};
  fix();setTimeout(fix,1500)}
/* -- 12. Visite guidée : le bouton ▷ devient ■ (cliquer arrête la visite) ; pendant la visite, flèches, boutons œuvre précédente / suivante, recentrage et plan disparaissent -- */
{const PLAY='<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>',STOP='<svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="1.8" style="fill:currentColor"/></svg>';
  const sync=()=>{const on=!!tourT;document.body.classList.toggle('touron',on);const b=document.querySelector('#vm [data-a=tour]');if(b){const i=b.querySelector('i');if(i&&i.dataset.s!==String(on)){i.innerHTML=on?STOP:PLAY;i.dataset.s=String(on)}b.classList.toggle('on',on);b.setAttribute('aria-label',tr(on?'stop':'tour'));b.title=tr(on?'stop':'tour')}};
  APRES.visite.push(sync);APRES.etat.push(sync);sync()}

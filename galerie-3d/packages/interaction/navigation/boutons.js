/* -- 9. Fiche d'une œuvre ouverte : la barre de boutons (menu ☰ et ses icônes) disparaît, elle revient à la fermeture de la fiche -- */
{const cd=document.getElementById('card');if(cd){const sync=()=>{const on=!cd.hidden&&getComputedStyle(cd).display!=='none';document.body.classList.toggle('cardon',on);if(on){const vm=document.getElementById('vm');if(vm&&!vm.hidden)vm.hidden=true}};
  new MutationObserver(sync).observe(cd,{attributes:true,attributeFilter:['hidden','class','style']});sync()}}
/* -- 11. Lien « Plein écran » posé sur la page du site par les codes d'intégration d'avant le 29/12/2026 : masqué, il recouvrait le menu ☰, où « Plein écran » se trouve aussi (seulement si la page et la galerie sont sur le même site) -- */
{const fix=()=>{let pd=null;try{if(window.self===window.top)return;pd=window.parent.document;void pd.body}catch(_){return}
    const me=location.href.split('#')[0].split('?')[0];
    pd.querySelectorAll('a[href]').forEach(a=>{let h='';try{h=new URL(a.getAttribute('href'),pd.baseURI).href.split('#')[0].split('?')[0]}catch(_){return}
      const t=(a.textContent||'').trim()||a.title||a.getAttribute('aria-label')||'';if(h===me&&/plein\s*[ée]cran|fullscreen|vollbild|pantalla/i.test(t))a.style.setProperty('display','none','important')})};
  fix();setTimeout(fix,1500)}
/* -- 12. Visite guidée : le bouton ▷ devient ■ (cliquer arrête la visite) ; pendant la visite, flèches, boutons œuvre précédente / suivante, recentrage et plan disparaissent -- */
{const PLAY='<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>',STOP='<svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="1.8" style="fill:currentColor"/></svg>';
  const sync=()=>{const on=!!tourT;document.body.classList.toggle('touron',on);const b=document.querySelector('#vm [data-a=tour]');if(b){const i=b.querySelector('i');if(i&&i.dataset.s!==String(on)){i.innerHTML=on?STOP:PLAY;i.dataset.s=String(on)}b.classList.toggle('on',on);b.setAttribute('aria-label',tr(on?'stop':'tour'));b.title=tr(on?'stop':'tour')}};
  APRES.visite.push(sync);APRES.etat.push(sync);sync()}

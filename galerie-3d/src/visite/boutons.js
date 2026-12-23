/* -- 9. Fiche d'une œuvre ouverte : la barre de boutons (menu ☰ et ses icônes) disparaît, elle revient à la fermeture de la fiche -- */
{const cd=document.getElementById('card');if(cd){const st=document.createElement('style');st.textContent='body.cardon #vm,body.cardon #vui,body.cardon #vl,body.cardon #hp{display:none!important}';document.head.appendChild(st);
  const sync=()=>{const on=!cd.hidden&&getComputedStyle(cd).display!=='none';document.body.classList.toggle('cardon',on);if(on){const vm=document.getElementById('vm');if(vm&&!vm.hidden)vm.hidden=true}};
  new MutationObserver(sync).observe(cd,{attributes:true,attributeFilter:['hidden','class','style']});sync()}}
/* -- 10. Flèches de déplacement et boutons œuvre précédente / suivante calés en bas de l'écran, contre le bord -- */
{const st=document.createElement('style');st.textContent='#pad{bottom:max(10px,env(safe-area-inset-bottom));right:10px}body.edit #pad{left:10px;right:auto}'+
  'body:not(.dev-phone) #wnav{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 108px);right:10px}body.dev-tablet:not(.edit) #wnav{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 136px)}';document.head.appendChild(st)}
/* -- 11. Ancien code d'intégration : le lien « Plein écran ↗ » posé sur la page du site est remplacé par l'icône ⤢ (seulement si la page et la galerie sont sur le même site) -- */
{const FSI='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';
  const fix=()=>{let pd=null;try{if(window.self===window.top)return;pd=window.parent.document;void pd.body}catch(_){return}
    const me=location.href.split('#')[0].split('?')[0];
    pd.querySelectorAll('a[href]').forEach(a=>{if(a.dataset.g3dIco)return;let h='';try{h=new URL(a.getAttribute('href'),pd.baseURI).href.split('#')[0].split('?')[0]}catch(_){return}
      const t=(a.textContent||'').trim();if(h!==me||!/plein\s*[ée]cran|fullscreen|vollbild|pantalla/i.test(t))return;
      a.dataset.g3dIco='1';a.innerHTML=FSI;a.title=a.title||'Plein écran';a.setAttribute('aria-label','Plein écran');
      Object.assign(a.style,{display:'inline-flex',alignItems:'center',justifyContent:'center',width:'40px',height:'40px',padding:'0',borderRadius:'50%',color:'#111',textDecoration:'none',lineHeight:'0'});
      if(a.classList.contains('g3d-open'))Object.assign(a.style,{background:'rgba(255,255,255,.92)',boxShadow:'0 2px 10px rgba(0,0,0,.15)'})})};
  fix();setTimeout(fix,1500)}
/* -- 12. Visite guidée : le bouton ▷ devient ■ (cliquer arrête la visite) ; pendant la visite, flèches, boutons œuvre précédente / suivante, recentrage et plan disparaissent -- */
{const st=document.createElement('style');st.textContent='body.touron #pad,body.touron #wnav,body.touron #pnav,body.touron #mmw,body.touron #ctr,body.touron #rcb{display:none!important}#vm [data-a=tour].on i{color:#c0392b}';document.head.appendChild(st);
  const PLAY='<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>',STOP='<svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="1.8" style="fill:currentColor"/></svg>';
  const sync=()=>{const on=!!tourT;document.body.classList.toggle('touron',on);const b=document.querySelector('#vm [data-a=tour]');if(b){const i=b.querySelector('i');if(i&&i.dataset.s!==String(on)){i.innerHTML=on?STOP:PLAY;i.dataset.s=String(on)}b.classList.toggle('on',on);b.setAttribute('aria-label',tr(on?'stop':'tour'));b.title=tr(on?'stop':'tour')}};
  APRES.visite.push(sync);setInterval(sync,500);sync()}
/* -- 13. Positions de caméra interverties : « Retour » (menu) ⇄ bouton de centrage du plan -- */
{let done=false;const swap=()=>{const c=document.getElementById('ctr');if(!c||typeof c.onclick!=='function'||done&&c.onclick.__sw)return;
  const ctrFn=c.__orig||c.onclick,backFn=menuAct.__orig||menuAct.back;c.__orig=ctrFn;menuAct.__orig=backFn;
  menuAct.back=()=>ctrFn.call(c);const f=()=>{/* v186 : la cible place la caméra au centre de la pièce (décalée si un objet gêne) */if(window.g3dCenter){try{g3dCenter();return}catch(e){console.warn('[Galerie3D] centre',e)}}backFn()};f.__sw=1;c.onclick=f;done=true};
  setTimeout(swap,0);setTimeout(swap,2500);setTimeout(swap,8000)}

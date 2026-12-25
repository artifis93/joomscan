/* ===== 20. v165 : fenêtre « À propos » mieux mise en page + champ Présentation lisible dans l'onglet Expo ===== */
{/* #ab2p était un <p> : on le remplace par un bloc pour y mettre des paragraphes */
  {const p=document.getElementById('ab2p');if(p&&p.tagName==='P'){const d=document.createElement('div');d.id='ab2p';p.replaceWith(d)}}
  const nW=()=>works.filter(k=>k.wall>=0).length,wl=n=>(typeof LANG==='undefined'||LANG==='fr')?(n+' œuvre'+(n>1?'s':'')):(n+' '+tr('works'));
  const PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>',LIST='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>';
  menuAct.about=function(){const t=document.getElementById('ab2t'),p=document.getElementById('ab2p');t.textContent=S.title||'Exposition';t.dataset.eye=(typeof LANG==='undefined'||LANG==='fr')?'Exposition':tr('about');
    const who=[S.artist?'<b>'+esc(S.artist)+'</b>':'',S.year?esc(S.year):''].filter(Boolean).join(' · '),h=aboutHTML(),n=nW();
    p.innerHTML=(who?'<div class="who">'+who+'</div>':'')+((S.aboutH||S.about||'').trim()?'<div class="txt">'+h+'</div>':'')+'<div class="ft"><span class="n">'+wl(n)+'</span>'+(n?'<button type="button" data-g="list">'+LIST+esc(tr('list'))+'</button><button type="button" class="pr" data-g="tour">'+PLAY+esc(tr('tour'))+'</button>':'')+'</div>';
    p.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{document.getElementById('ab2').hidden=true;menuAct[b.dataset.g]()});document.getElementById('ab2').hidden=false;const bx=document.querySelector('#ab2>div');if(bx)bx.scrollTop=0};
  /* onglet Expo : la présentation a sa propre ligne, avec un aperçu et un grand bouton */
  const pa=document.getElementById('pa'),lb=pa&&pa.closest('label');
  if(pa&&lb&&!document.querySelector('.prw')){const w=document.createElement('div');w.className='prw';w.innerHTML='<span class="pl">Présentation</span><div class="prv" tabindex="0" role="button" title="Cliquer pour écrire ou modifier la présentation"></div><button type="button" class="peb">✎ Écrire / modifier la présentation</button>';
    lb.parentNode.insertBefore(w,lb.nextSibling);lb.hidden=true;lb.style.display='none';const pv=w.querySelector('.prv'),go=()=>{const b=document.getElementById('pae');if(b)b.click();else pa.click()};pv.onclick=go;pv.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}};w.querySelector('.peb').onclick=go;
    let last=null;const rf=()=>{const k=(S.aboutH||'')+'|'+(S.about||'');if(k===last)return;last=k;pv.innerHTML=(S.aboutH||S.about||'').trim()?aboutHTML():'<i class="e">Aucune présentation pour l’instant. Cliquez pour l’écrire : le propos de l’exposition, l’artiste, la démarche…</i>'};APRES.etat.push(rf);rf()}}


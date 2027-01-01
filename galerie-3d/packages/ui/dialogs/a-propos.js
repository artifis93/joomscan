/* ===== 20. v165 : fenêtre « À propos » mieux mise en page + champ Présentation lisible dans l'onglet Expo ===== */
{const nW=()=>EXPO.tableaux.filter(k=>k.wall>=0).length,wl=n=>LANG==='fr'?(n+' œuvre'+(n>1?'s':'')):(n+' '+tr('works')),fenetre=$('ab2'),vue=MODULES.monter(fenetre,MODULES.FenetreAPropos),fermer=()=>fenetre.hidden=true,aller=quoi=>()=>{fermer();menuAct[quoi]()};
  menuAct.about=()=>{const en=LANG==='en'&&S.aboutEnH,n=nW();
    vue.afficher({titre:selonLangue(S,'title')||'Exposition',artiste:String(S.artist||''),annee:String(S.year||''),texte:(en||S.aboutH||S.about||'').trim()?en?rtClean(S.aboutEnH):aboutHTML():'',compte:wl(n),visitable:n>0,
      mots:{fermer:motFermer(),liste:tr('list'),visite:tr('tour')},onFermer:fermer,onListe:aller('list'),onVisite:aller('tour')});
    fenetre.hidden=false;fenetre.firstElementChild.scrollTop=0};
  /* onglet Expo : la présentation a sa propre ligne, avec un aperçu et un grand bouton */
  const pa=document.getElementById('pa'),lb=pa&&pa.closest('label');
  if(pa&&lb&&!document.querySelector('.prw')){const w=document.createElement('div');w.className='prw';w.innerHTML='<span class="pl">Présentation</span><div class="prv" tabindex="0" role="button" title="Cliquer pour écrire ou modifier la présentation"></div><button type="button" class="peb">✎ Écrire / modifier la présentation</button>';
    lb.parentNode.insertBefore(w,lb.nextSibling);lb.hidden=true;lb.style.display='none';const pv=w.querySelector('.prv'),go=()=>{const b=document.getElementById('pae');if(b)b.click();else pa.click()};pv.onclick=go;pv.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}};w.querySelector('.peb').onclick=go;
    let last=null;const rf=()=>{const k=(S.aboutH||'')+'|'+(S.about||'');if(k===last)return;last=k;pv.innerHTML=(S.aboutH||S.about||'').trim()?aboutHTML():'<i class="e">Aucune présentation pour l’instant. Cliquez pour l’écrire : le propos de l’exposition, l’artiste, la démarche…</i>'};APRES.etat.push(rf);rf()}}


/* ===== 20. v165 : fenêtre « À propos » mieux mise en page + champ Présentation lisible dans l'onglet Expo ===== */
{const nW=()=>EXPO.tableaux.filter(k=>k.wall>=0).length,wl=n=>LANG==='fr'?(n+' œuvre'+(n>1?'s':'')):(n+' '+tr('works')),fenetre=$('ab2'),vue=MODULES.monter(fenetre,MODULES.FenetreAPropos),fermer=()=>fenetre.hidden=true,aller=quoi=>()=>{fermer();menuAct[quoi]()};
  menuAct.about=()=>{const en=LANG==='en'&&S.aboutEnH,n=nW();
    vue.afficher({titre:selonLangue(S,'title')||'Exposition',artiste:String(S.artist||''),annee:String(S.year||''),texte:(en||S.aboutH||S.about||'').trim()?en?rtClean(S.aboutEnH):aboutHTML():'',compte:wl(n),visitable:n>0,
      mots:{fermer:motFermer(),liste:tr('list'),visite:tr('tour')},onFermer:fermer,onListe:aller('list'),onVisite:aller('tour')});
    fenetre.hidden=false;fenetre.firstElementChild.scrollTop=0};}

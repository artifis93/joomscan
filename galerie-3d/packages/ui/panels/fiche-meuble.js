/* ===== 39. v189 : fiche à gauche pour chaque meuble (modèle, matière principale, structure : couleur, matière, texture importée),
   panneau « Couleurs du mobilier » retiré, cubes dessinés et déplaçables dans le plan 2D, coussins du fauteuil lounge arrondis ===== */
{
  /* -- a. l'ancien panneau global « Couleurs du mobilier » (bois / métal de toutes les chaises) disparaît : chaque meuble a sa fiche -- */
  try{const cc=document.getElementById('ccw'),cd=cc&&cc.closest('.cd2');if(cd){cd.hidden=true;cd.style.display='none'}}catch(e){signale('ancien panneau',e)}
  const $e=$;
  /* -- b. la fiche : un onglet par rôle de pièce, avec la couleur, la matière, la répétition du motif et l'image -- */
  const cur=()=>{try{return EDITION.mode==='edit'&&CHOIX.meuble&&CHOIX.meuble.k!=='t'&&CHOIX.meuble.k!=='f'?CHOIX.meuble:null}catch(_){return null}};
  const refaire=c=>{buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}},
    changer=(x,f)=>{const c=cur();if(!c)return;c.mo=c.mo||{};c.mo[x]=c.mo[x]||{};f(c.mo[x]);refaire(c)};
  const vue=MODULES.monter($e('erz'),MODULES.PanneauFicheObjet),NOMS={p:'matière principale',s:'structure',t:'tronc'};
  const onglet=(c,x,nom,teinte)=>{const o=c.mo&&c.mo[x]||{},t=o.t||'orig',p='erz_'+x;return {nom:nom||'',dessin:x==='p'?'style':'mob',cache:!teinte,champs:[
    {type:'couleur',id:p+'c',nom:'Couleur',valeur:o.c||teinte||'#cccccc',onFrappe:v=>changer(x,o=>{o.c=v;if(!o.t)o.t='orig'})},
    {type:'choix',id:p+'t',nom:'Matière',options:[['orig','D’origine'],...MATIERES_COMMUNES,['none',UNIE_SEULE],IMAGE_PERSO],valeur:t,onValide:v=>{changer(x,o=>{o.t=v});const c=cur();if(v==='img'&&c&&!(c.mo[x]&&c.mo[x].i))$e(p+'if').click()}},
    {type:'nombre',id:p+'s',nom:'Répétition du motif',min:.5,max:40,pas:.5,valeur:o.s||REPET(t),cache:t==='orig'||t==='none',onValide:v=>changer(x,o=>{o.s=entre(v,.5,40,2)})},
    {type:'image',id:p+'i',fichier:p+'if',nom:'Importer une texture ('+NOMS[x]+')…',onImage:f=>choisirImage(f,src=>changer(x,o=>{o.i=src;o.t='img';if(!o.s)o.s=2;if(!o.c)o.c='#ffffff'}))},
    {type:'bouton',id:p+'r',nom:'Revenir aux réglages d’origine',dessin:'reset',cache:!(c.mo&&c.mo[x]),onClic:()=>{const c=cur();if(!c||!c.mo)return;delete c.mo[x];if(!Object.keys(c.mo).length)delete c.mo;refaire(c)}}]}};
  const remplir=(c,modele)=>{const teintes=MATIERES_MEUBLE.couleurs(c),L=MATIERES_MEUBLE.noms(c);
    vue.afficher({titre:window.pxFurnName&&c._n?window.pxFurnName(c):'Meuble',idTitre:'erzt',dessin:'mob',onglets:[{nom:'Modèle',dessin:'dim',cache:!modele,champs:[{type:'place',id:'erz_m',nom:''}]},
      ...MATIERES_MEUBLE.roles.map((x,i)=>onglet(c,x,L[i],teintes[x])),actionsFiche('erz_',()=>{const c=cur();if(c)dupliquerMeuble(c,.6)},retirerMeuble)]})};
  const fill=()=>{const c=cur(),op=$e('rzop');$e('erz').hidden=!c;if(c)remplir(c,!!op&&!op.hidden&&[...op.querySelectorAll('label')].some(l=>!l.hidden))};
  remplir({},true);
  /* les réglages de modèle (Modèle, Structure, Longueur…), écrits par chaque famille de meubles dans la barre du bas, prennent leur place dans la fiche */
  {const op=$e('rzop');if(op)$e('erz_m').appendChild(op)}
  window.pxFicheFill=fill;
  APRES.panneau.push(fill);APRES.matieres.push(c=>{if(c===cur())fill()});
  setTimeout(()=>{try{syncPanel()}catch(e){signale('panneau',e)}},0);
}

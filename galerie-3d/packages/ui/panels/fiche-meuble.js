/* ===== 39. v189 : fiche à gauche pour chaque meuble (modèle, matière principale, structure : couleur, matière, texture importée),
   panneau « Couleurs du mobilier » retiré, cubes dessinés et déplaçables dans le plan 2D, coussins du fauteuil lounge arrondis ===== */
{
  /* -- a. l'ancien panneau global « Couleurs du mobilier » (bois / métal de toutes les chaises) disparaît : chaque meuble a sa fiche -- */
  try{const cc=document.getElementById('ccw'),cd=cc&&cc.closest('.cd2');if(cd){cd.hidden=true;cd.style.display='none'}}catch(e){signale('ancien panneau',e)}
  const $e=$;
  /* -- b. les réglages de modèle (Modèle, Structure, Longueur…) passent de la barre du bas à la fiche -- */
  const mvOp=()=>{const op=$e('rzop'),hm=$e('erz_m');if(op&&hm&&op.parentNode!==hm)hm.appendChild(op);return op};mvOp();
  /* -- c. la fiche -- */
  const ROLES=MATIERES_MEUBLE.roles;
  const cur=()=>{try{return EDITION.mode==='edit'&&CHOIX.meuble&&CHOIX.meuble.k!=='t'&&CHOIX.meuble.k!=='f'?CHOIX.meuble:null}catch(_){return null}};
  const tabs=()=>[...document.querySelectorAll('#erz>.ptabs>button')];
  const fill=()=>{const c=cur(),P=$e('erz');if(!P)return;P.hidden=!c;if(!c)return;mvOp();
    try{$e('erzt').lastChild.nodeValue=(window.pxFurnName?window.pxFurnName(c):'Meuble')}catch(e){signale('fiche du mobilier',e)}
    const op=$e('rzop'),hasM=!!op&&!op.hidden&&[...op.querySelectorAll('label')].some(l=>!l.hidden);$e('erz_none').hidden=hasM;
    const teintes=MATIERES_MEUBLE.couleurs(c),L=MATIERES_MEUBLE.noms(c),T=tabs();
    if(T.length>=5){T[0].hidden=!hasM;ROLES.forEach((x,i)=>{T[i+1].querySelector('span').textContent=L[i]||'';T[i+1].hidden=!teintes[x]});
      const on=T.findIndex(b=>b.classList.contains('on'));if(on<0||T[on].hidden){const f=T.find(b=>!b.hidden);if(f)f.click()}}
    ROLES.forEach(x=>{const o=(c.mo&&c.mo[x])||{};
      const t=o.t||'orig';$e('erz_'+x+'t').value=t;if(document.activeElement!==$e('erz_'+x+'c'))$e('erz_'+x+'c').value=o.c||teintes[x]||'#cccccc';
      $e('erz_'+x+'s').value=o.s||REPET(t);$e('erz_'+x+'sl').hidden=t==='orig'||t==='none';$e('erz_'+x+'r').hidden=!c.mo||!c.mo[x]})};
  window.pxFicheFill=fill;
  APRES.panneau.push(fill);APRES.matieres.push(c=>{if(c===cur())fill()});
  const upd=(x,fn)=>{const c=cur();if(!c)return;c.mo=c.mo||{};c.mo[x]=c.mo[x]||{};fn(c.mo[x]);buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}};
  ROLES.forEach(x=>{const ci=$e('erz_'+x+'c'),ti=$e('erz_'+x+'t'),si=$e('erz_'+x+'s'),fi=$e('erz_'+x+'if');
    ci.addEventListener('input',()=>upd(x,o=>{o.c=ci.value;if(!o.t)o.t='orig'}));
    ti.onchange=()=>{const v=ti.value;upd(x,o=>{o.t=v});const c=cur();if(v==='img'&&c&&!(c.mo[x]&&c.mo[x].i))fi.click()};
    si.onchange=()=>upd(x,o=>{o.s=Math.max(.5,Math.min(40,+String(si.value).replace(',','.')||2))});
    $e('erz_'+x+'i').onclick=()=>fi.click();
    $e('erz_'+x+'r').onclick=()=>{const c=cur();if(!c||!c.mo)return;delete c.mo[x];if(!Object.keys(c.mo).length)delete c.mo;buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}};
    fi.onchange=e=>{const f=e.target.files[0];e.target.value='';fileImg(f,768,.88,src=>
      upd(x,o=>{o.i=src;o.t='img';if(!o.s)o.s=2;if(!o.c)o.c='#ffffff'}))}});
  $e('erz_del').onclick=()=>{const b=$e('cd');if(b)b.click()};
  $e('erz_dup').onclick=()=>{const c=cur();if(!c)return;dupliquerMeuble(c,.6)};
  setTimeout(()=>{try{syncPanel()}catch(e){signale('panneau',e)}},0);
}

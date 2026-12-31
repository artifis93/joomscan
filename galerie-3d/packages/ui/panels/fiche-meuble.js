/* ===== 39. v189 : fiche à gauche pour chaque meuble (modèle, matière principale, structure : couleur, matière, texture importée),
   panneau « Couleurs du mobilier » retiré, cubes dessinés et déplaçables dans le plan 2D, coussins du fauteuil lounge arrondis ===== */
{
  /* -- a. l'ancien panneau global « Couleurs du mobilier » (bois / métal de toutes les chaises) disparaît : chaque meuble a sa fiche -- */
  try{const cc=document.getElementById('ccw'),cd=cc&&cc.closest('.cd2');if(cd){cd.hidden=true;cd.style.display='none'}}catch(e){signale('ancien panneau',e)}
  const $e=$;
  /* -- b. les réglages de modèle (Modèle, Structure, Longueur…) passent de la barre du bas à la fiche -- */
  const mvOp=()=>{const op=$e('rzop'),hm=$e('erz_m');if(op&&hm&&op.parentNode!==hm)hm.appendChild(op);return op};mvOp();
  /* -- c. rôles des pièces : « p » = matière principale (assise, coque, plateau…), « s » = structure (pieds, cadre), « t » = tronc et tiges, « - » = garde son aspect (terre, galets, joint creux, écran) -- */
  const ROLES=['p','s','t'],PIECE=[[/^(soil|pebble|spine|gap|scr|spath|pet[wo]|potsh)$/,'-'],[/^(pgl|leaf|tleaf)/,'s'],[/^(pot|oakleg)/,'p'],[/^(dtop|sfoak)/,'s']];
  const piece=m=>{const k=(m.metadata.origMat||m.material)._piece,f=k&&PIECE.find(q=>q[0].test(k));return f?f[1]:''};
  const LAB={'':['Assise et dossier','Pieds'],c:['Assise et dossier','Pieds'],lf:['Coussins','Cadre bois'],ct:['Coque','Pieds'],tv:['Plateau','Pieds'],tb:['Plateau','Pieds'],
    bn:['Assise','Pieds'],bm:['Assise','Pieds'],bk:['Cuir','Pieds'],sf:['Revêtement','Pieds'],pl:['Socle','Sculpture'],tr:['Pot','Feuillage','Tronc'],po:['Cordon','Potelets'],dk:['Meuble','Plateau'],vt:['Socle','Sculpture']};
  const labs=c=>LAB[c.k||'']||['Matière principale','Structure'];
  const parts=c=>!c||!c._n?[]:c._n.getChildMeshes(false).filter(m=>m.metadata&&m.metadata.chair===c&&m.material&&m.isVisible!==false&&!(m.thinInstanceCount>0&&piece(m)!=='s')&&!(m.material.alpha<1)&&m.name!=='cs'&&!/^sel/.test(m.name));
  const roleOf=(m,c)=>{const md=m.metadata;if(md.role)return md.role;const mt=md.origMat||m.material,q=piece(m);if(q)return q;if(c.k==='tr')return 't';if(c.k==='pl')return m.name==='rzs'?'s':'p';if(!c.k||c.k==='c')return mt===chW?'p':'s';return (mt.metallic||0)>=.5?'s':'p'};
  const hexOf=mt=>{try{const k=mt.albedoColor||mt.diffuseColor;return k?k.toHexString().toLowerCase():'#cccccc'}catch(_){return '#cccccc'}};
  const TC=new Map();const tint=(mt,hex)=>{const key=mt.uniqueId+'|'+hex;let q=TC.get(key);if(q&&!q.isDisposed?.())return q;q=mt.clone('rztint');if(q.albedoColor)q.albedoColor=col(hex);else if(q.diffuseColor)q.diffuseColor=col(hex);if(piece({metadata:{},material:mt})==='s'&&mt.albedoTexture?.url)neutUrl(mt.albedoTexture.url,s=>{/* feuillage : nervures gardées, vert d'origine retiré, sinon toute couleur vire au brun */if(q.isDisposed?.())return;const o=q.albedoTexture,n=new BABYLON.Texture(s,scene);n.hasAlpha=o.hasAlpha;n.uScale=o.uScale;n.vScale=o.vScale;q.albedoTexture=n;o.dispose()});TC.set(key,q);return q};
  const applyMo=c=>{const ms=parts(c);ms.forEach(m=>{if(!m.metadata.origMat)m.metadata.origMat=m.material});if(!c.mo)return;
    ROLES.forEach(x=>{const o=c.mo[x]||(x==='s'&&c.k==='bm'?c.mo.p/* banc d'un seul bloc : les pieds suivent l'assise tant qu'ils n'ont pas leur réglage */:null);if(!o)return;ms.filter(m=>roleOf(m,c)===x).forEach(m=>{const om=m.metadata.origMat;
      if(!o.t||o.t==='orig'){if(o.c)m.material=tint(om,o.c)}else m.material=fmMat(o.c||hexOf(om),o.t,false,o.i,o.s,om.useAlphaFromAlbedoTexture?om:null)})})};
  window.pxMatieres=c=>{applyMo(c);if(c===cur())fill()};
  APRES.meubles.push(()=>EXPO.meubles.forEach(c=>{try{applyMo(c)}catch(e){signale('matières meuble',e)}}));
  /* chaque couleur essayée (glisser le sélecteur) créait une matière et ses textures, gardées pour toujours en cache : après une pause, libérer celles qu'aucun objet n'utilise plus */
  {let pg=0;const purge=()=>{const used=new Set();scene.meshes.forEach(m=>{if(m.material){used.add(m.material);(m.material.subMaterials||[]).forEach(x=>used.add(x))}const o=m.metadata&&m.metadata.origMat;if(o)used.add(o)});
      try{Object.values(RZM).forEach(x=>used.add(x))}catch(e){signale('matières',e)}
      [TC,TBM].forEach(M=>M.forEach((mt,k)=>{if(used.has(mt))return;M.delete(k);try{if(!mt.isDisposed?.())mt.dispose(false,true)}catch(e){signale('libération de mémoire',e)}}))};
    const plusTard=()=>{clearTimeout(pg);pg=setTimeout(()=>{try{purge()}catch(e){signale('purge matières',e)}},1500)};APRES.meubles.push(plusTard);APRES.cubes.push(plusTard)}
  /* -- d. la fiche -- */
  const cur=()=>{try{return EDITION.mode==='edit'&&CHOIX.meuble&&CHOIX.meuble.k!=='t'&&CHOIX.meuble.k!=='f'?CHOIX.meuble:null}catch(_){return null}};
  const tabs=()=>[...document.querySelectorAll('#erz>.ptabs>button')];
  const fill=()=>{const c=cur(),P=$e('erz');if(!P)return;P.hidden=!c;if(!c)return;mvOp();
    try{$e('erzt').lastChild.nodeValue=(window.pxFurnName?window.pxFurnName(c):'Meuble')}catch(e){signale('fiche du mobilier',e)}
    const op=$e('rzop'),hasM=!!op&&!op.hidden&&[...op.querySelectorAll('label')].some(l=>!l.hidden);$e('erz_none').hidden=hasM;
    const ms=parts(c),L=labs(c),T=tabs();
    if(T.length>=5){T[0].hidden=!hasM;ROLES.forEach((x,i)=>{T[i+1].querySelector('span').textContent=L[i]||'';T[i+1].hidden=!ms.some(m=>roleOf(m,c)===x)});
      const on=T.findIndex(b=>b.classList.contains('on'));if(on<0||T[on].hidden){const f=T.find(b=>!b.hidden);if(f)f.click()}}
    ROLES.forEach(x=>{const o=(c.mo&&c.mo[x])||{},m=ms.find(q=>roleOf(q,c)===x),om=m&&(m.metadata.origMat||m.material);
      const t=o.t||'orig';$e('erz_'+x+'t').value=t;if(document.activeElement!==$e('erz_'+x+'c'))$e('erz_'+x+'c').value=o.c||(om?hexOf(om):'#cccccc');
      $e('erz_'+x+'s').value=o.s||REPET(t);$e('erz_'+x+'sl').hidden=t==='orig'||t==='none';$e('erz_'+x+'r').hidden=!c.mo||!c.mo[x]})};
  window.pxFicheFill=fill;
  APRES.panneau.push(fill);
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
  /* -- f. fauteuil lounge : coussins aux arêtes arrondies (boîte « gonflée » : arrondi de 3,5 cm) -- */
  const rbox=(r,c,w,h,d,rad,x,y,z,mat,rx)=>{const s=BABYLON.MeshBuilder.CreateSphere('rzc',{segments:24,diameter:2,updatable:true},scene),P=s.getVerticesData('position'),N=[];
    const hx=Math.max(.001,w/2-rad),hy=Math.max(.001,h/2-rad),hz=Math.max(.001,d/2-rad);
    for(let i=0;i<P.length;i+=3){const nx=P[i],ny=P[i+1],nz=P[i+2],sg=v=>v>1e-6?1:v<-1e-6?-1:0;
      P[i]=sg(nx)*hx+nx*rad;P[i+1]=sg(ny)*hy+ny*rad;P[i+2]=sg(nz)*hz+nz*rad;N.push(nx,ny,nz)}
    s.setVerticesData('position',P);s.setVerticesData('normal',N);s.refreshBoundingInfo();s.parent=r;s.position.set(x,y,z);if(rx)s.rotation.x=rx;s.material=mat;s.metadata={chair:c,role:'p'};return s};
  const _lf=RZK.lf;RZK.lf=function(r,c){_lf(r,c);try{const ms=r.getChildMeshes(false).filter(m=>m.name==='rzb'&&m.metadata&&m.metadata.chair===c);
    ms.forEach(m=>{const bi=m.getBoundingInfo().boundingBox,e=bi.extendSize,w=e.x*2,h=e.y*2,d=e.z*2;rbox(r,c,w,h,d,Math.min(.035,h*.3),m.position.x,m.position.y,m.position.z,m.material,m.rotation.x);m.dispose()})}catch(e){signale('coussins',e)}
    r.getChildMeshes(false).forEach(m=>{if(m.metadata&&m.metadata.chair===c&&!m.metadata.role)m.metadata.role='s'})};
  /* rôles explicites des nouveaux meubles (v188) */
  const tagK=(k,pr)=>{const f=RZK[k];RZK[k]=function(r,c){f(r,c);r.getChildMeshes(false).forEach(m=>{if(m.metadata&&m.metadata.chair===c&&!m.metadata.role)m.metadata.role=pr(m,c)?'p':'s'})}};
  tagK('ct',m=>m.name==='rzm');tagK('tv',m=>m.name==='rzb'&&m.getBoundingInfo().boundingBox.extendSize.y<.02&&m.getBoundingInfo().boundingBox.extendSize.x>.3);tagK('tb',m=>m.name==='rzb'&&m.getBoundingInfo().boundingBox.extendSize.y<.02);
  setTimeout(()=>{try{syncPanel()}catch(e){signale('panneau',e)}},0);
}

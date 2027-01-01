/* ===== Matières d'un meuble : rôle de chaque pièce (matière principale, structure, tronc), couleur et matière choisies par l'auteur, coussins arrondis du fauteuil lounge ===== */
const MATIERES_MEUBLE={};
{ /* -- c. rôles des pièces : « p » = matière principale (assise, coque, plateau…), « s » = structure (pieds, cadre), « t » = tronc et tiges, « - » = garde son aspect (terre, galets, joint creux, écran) -- */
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
  window.pxMatieres=c=>{applyMo(c);etapes('matieres',c)};
  APRES.meubles.push(()=>EXPO.meubles.forEach(c=>{try{applyMo(c)}catch(e){signale('matières meuble',e)}}));
  /* chaque couleur essayée (glisser le sélecteur) créait une matière et ses textures, gardées pour toujours en cache : après une pause, libérer celles qu'aucun objet n'utilise plus */
  {let pg=0;const purge=()=>{const used=new Set();scene.meshes.forEach(m=>{if(m.material){used.add(m.material);(m.material.subMaterials||[]).forEach(x=>used.add(x))}const o=m.metadata&&m.metadata.origMat;if(o)used.add(o)});
      try{Object.values(RZM).forEach(x=>used.add(x))}catch(e){signale('matières',e)}
      [TC,TBM].forEach(M=>M.forEach((mt,k)=>{if(used.has(mt))return;M.delete(k);try{if(!mt.isDisposed?.())mt.dispose(false,true)}catch(e){signale('libération de mémoire',e)}}))};
    const plusTard=()=>{clearTimeout(pg);pg=setTimeout(()=>{try{purge()}catch(e){signale('purge matières',e)}},1500)};APRES.meubles.push(plusTard);APRES.cubes.push(plusTard)}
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
  /* pour la fiche : les rôles, leurs noms, et la couleur d'origine des pièces de chaque rôle (absente : ce meuble n'en a pas) */
  Object.assign(MATIERES_MEUBLE,{roles:ROLES,noms:labs,couleurs(c){const ms=parts(c),o={};ROLES.forEach(x=>{const m=ms.find(q=>roleOf(q,c)===x);if(m)o[x]=hexOf(m.metadata.origMat||m.material)});return o}});
}

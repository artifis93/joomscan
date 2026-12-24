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
    bn:['Assise','Pieds'],bm:['Assise','Pieds'],bk:['Cuir','Pieds'],sf:['Revêtement','Pieds'],pl:['Socle','Sculpture'],tr:['Pot','Feuillage','Tronc'],po:['Cordon','Potelets'],dk:['Meuble','Plateau'],vt:['Socle','Cadre']};
  const labs=c=>LAB[c.k||'']||['Matière principale','Structure'];
  const parts=c=>!c||!c._n?[]:c._n.getChildMeshes(false).filter(m=>m.metadata&&m.metadata.chair===c&&m.material&&m.isVisible!==false&&!(m.thinInstanceCount>0&&piece(m)!=='s')&&!(m.material.alpha<1)&&m.name!=='cs'&&!/^sel/.test(m.name));
  const roleOf=(m,c)=>{const md=m.metadata;if(md.role)return md.role;const mt=md.origMat||m.material,q=piece(m);if(q)return q;if(c.k==='tr')return 't';if(c.k==='pl')return m.name==='rzs'?'s':'p';if(!c.k||c.k==='c')return mt===chW?'p':'s';return (mt.metallic||0)>=.5?'s':'p'};
  const hexOf=mt=>{try{const k=mt.albedoColor||mt.diffuseColor;return k?k.toHexString().toLowerCase():'#cccccc'}catch(_){return '#cccccc'}};
  const TC=new Map();const tint=(mt,hex)=>{const key=mt.uniqueId+'|'+hex;let q=TC.get(key);if(q&&!q.isDisposed?.())return q;q=mt.clone('rztint');if(q.albedoColor)q.albedoColor=col(hex);else if(q.diffuseColor)q.diffuseColor=col(hex);if(piece({metadata:{},material:mt})==='s'&&mt.albedoTexture?.url)neutUrl(mt.albedoTexture.url,s=>{/* feuillage : nervures gardées, vert d'origine retiré, sinon toute couleur vire au brun */if(q.isDisposed?.())return;const o=q.albedoTexture,n=new BABYLON.Texture(s,scene);n.hasAlpha=o.hasAlpha;n.uScale=o.uScale;n.vScale=o.vScale;q.albedoTexture=n;o.dispose()});TC.set(key,q);return q};
  const applyMo=c=>{const ms=parts(c);ms.forEach(m=>{if(!m.metadata.origMat)m.metadata.origMat=m.material});if(!c.mo)return;
    ROLES.forEach(x=>{const o=c.mo[x]||(x==='s'&&c.k==='bm'?c.mo.p/* banc d'un seul bloc : les pieds suivent l'assise tant qu'ils n'ont pas leur réglage */:null);if(!o)return;ms.filter(m=>roleOf(m,c)===x).forEach(m=>{const om=m.metadata.origMat;
      if(!o.t||o.t==='orig'){if(o.c)m.material=tint(om,o.c)}else m.material=fmMat(o.c||hexOf(om),o.t,false,o.i,o.s,om.useAlphaFromAlbedoTexture?om:null)})})};
  window.pxMatieres=c=>{applyMo(c);if(c===cur())fill()};
  APRES.meubles.push(()=>chairs.forEach(c=>{try{applyMo(c)}catch(e){console.warn('[Galerie3D] matières meuble',e)}}));
  /* chaque couleur essayée (glisser le sélecteur) créait une matière et ses textures, gardées pour toujours en cache : après une pause, libérer celles qu'aucun objet n'utilise plus */
  {let pg=0;const purge=()=>{const used=new Set();scene.meshes.forEach(m=>{if(m.material){used.add(m.material);(m.material.subMaterials||[]).forEach(x=>used.add(x))}const o=m.metadata&&m.metadata.origMat;if(o)used.add(o)});
      try{Object.values(RZM).forEach(x=>used.add(x))}catch(e){signale('matières',e)}
      [TC,TBM].forEach(M=>M.forEach((mt,k)=>{if(used.has(mt))return;M.delete(k);try{if(!mt.isDisposed?.())mt.dispose(false,true)}catch(e){signale('libération de mémoire',e)}}))};
    const plusTard=()=>{clearTimeout(pg);pg=setTimeout(()=>{try{purge()}catch(e){console.warn('[Galerie3D] purge matières',e)}},1500)};APRES.meubles.push(plusTard);APRES.cubes.push(plusTard)}
  /* -- d. la fiche -- */
  const cur=()=>{try{return mode==='edit'&&selC&&selC.k!=='t'&&selC.k!=='f'?selC:null}catch(_){return null}};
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
  $e('erz_dup').onclick=()=>{const c=cur();if(!c)return;const n=JSON.parse(JSON.stringify({...c,_n:undefined}));delete n._n;n.id='c'+Date.now();n.x=+c.x+.6;n.z=+c.z+.6;chairs.push(n);buildChairs();try{selChair(n)}catch(e){signale('fiche du meuble',e)}};
  /* -- e. cubes dans le plan 2D : dessinés à leur place et dans leur couleur ; flèche noire = choisir et déplacer, Suppr = retirer -- */
  const B={sel:null,hov:null,drag:null};window._PXB=B;
  const bvis=()=>PX.lv.mb!==0,blk=()=>!!PX.lk.mb;
  const bpoly=b=>{const w=b.w/200,d=b.d/200,r=+b.ry||0,co=Math.cos(r),si=Math.sin(r);return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,z])=>[b.x+x*co+z*si,b.z-x*si+z*co])};
  const bhit=(X,Y)=>{if(!bvis()||typeof blocks==='undefined')return null;const gx=wx(X),gz=wz(Y),tol=3/PX.v.ps;for(let i=blocks.length-1;i>=0;i--){const b=blocks[i],r=+b.ry||0,co=Math.cos(r),si=Math.sin(r),dx=gx-b.x,dz=gz-b.z,lx=dx*co-dz*si,lz=dx*si+dz*co;if(Math.abs(lx)<=b.w/200+tol&&Math.abs(lz)<=b.d/200+tol)return b}return null};
  const _pf=window.pxFurn;window.pxFurn=function(cx){const r=_pf?_pf.apply(this,arguments):undefined;try{if(typeof blocks==='undefined'||!blocks.length||!bvis())return r;if(!blocks.includes(B.sel))B.sel=null;
    const sh=window.pxFurnShade||{mix:(a)=>a,lum:()=>.5};cx.save();cx.setLineDash([]);cx.lineJoin='round';
    blocks.forEach(b=>{const P=bpoly(b).map(p=>[sx(p[0]),sz(p[1])]),F=b.c||'#d9d9d6',on=b===B.sel||b===selB,hv=b===B.hov;cx.beginPath();P.forEach((p,i)=>cx[i?'lineTo':'moveTo'](p[0],p[1]));cx.closePath();
      cx.fillStyle=F;cx.fill();cx.strokeStyle=sh.lum(F)>.78?'#5c636a':sh.mix(F,'#000',.45);cx.lineWidth=2;cx.stroke();
      /* diagonales légères : on lit « volume » et non « tapis » */cx.beginPath();cx.moveTo(P[0][0],P[0][1]);cx.lineTo(P[2][0],P[2][1]);cx.moveTo(P[1][0],P[1][1]);cx.lineTo(P[3][0],P[3][1]);cx.strokeStyle=sh.lum(F)>.5?'rgba(0,0,0,.18)':'rgba(255,255,255,.3)';cx.lineWidth=1;cx.stroke();
      if(on||hv){cx.beginPath();P.forEach((p,i)=>cx[i?'lineTo':'moveTo'](p[0],p[1]));cx.closePath();if(on){cx.fillStyle='rgba(25,113,194,.12)';cx.fill()}cx.setLineDash(on?[]:[4,3]);cx.strokeStyle='#1971c2';cx.lineWidth=on?2.4:1.8;cx.stroke();cx.setLineDash([])}
      if(on){const t='Cube · '+b.w+' × '+b.d+' × '+b.h+' cm',C=[sx(b.x),sz(b.z)];cx.font='600 11px system-ui,sans-serif';const tw=cx.measureText(t).width;cx.fillStyle='rgba(255,255,255,.9)';cx.fillRect(C[0]-tw/2-4,C[1]+10,tw+8,16);cx.fillStyle='#1971c2';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(t,C[0],C[1]+18)}});
    cx.restore()}catch(e){console.warn('[Galerie3D] cubes 2D',e)}return r};
  const XY=pxPt;
  const plxH=()=>{const p=$e('plx');return !p||p.hidden};
  const moveMesh=b=>{try{if(b._n){b._n.position.x=b.x;b._n.position.z=b.z}if(b._s){b._s.position.x=b.x;b._s.position.z=b.z}}catch(e){signale('cubes',e)}};
  pxc.parentNode.addEventListener('pointerdown',e=>{if(e.target!==pxc||PX.tool!=='sel'||e.button>0||PX.space||plxH())return;const [X,Y]=XY(e);
    try{if(window._PXF&&window._PXF.drag)return}catch(e){signale('sélection',e)}
    if(PX.sel&&PX.ms.length===1&&pxHandles(PX.sel).some(q=>Math.abs(q.X-X)<8&&Math.abs(q.Y-Y)<8))return;
    const b=bhit(X,Y);if(!b){if(B.sel){B.sel=null;pxDraw()}return}
    e.stopPropagation();e.preventDefault();B.sel=b;try{window._PXF.ms=[]}catch(e){signale('sélection',e)}PX.sel=null;PX.ms=[];PX.ss=[];
    if(blk()){try{pxMsg('Calque « Mobilier » verrouillé : ouvrez son cadenas (Calques) pour déplacer les cubes.',true)}catch(e){signale('message du plan',e)}pxDraw();return}
    B.drag={b,gx:wx(X),gz:wz(Y),x:b.x,z:b.z,moved:0};pxAct('Déplacer : cube');try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()},true);
  addEventListener('pointermove',e=>{const D=B.drag;if(!D)return;e.stopPropagation();const [X,Y]=XY(e),r2=rd2;D.b.x=r2(D.x+wx(X)-D.gx);D.b.z=r2(D.z+wz(Y)-D.gz);D.moved=1;moveMesh(D.b);pxc.style.cursor='move';pxDraw()},true);
  addEventListener('pointerup',()=>{const D=B.drag;if(!D)return;B.drag=null;if(D.moved){try{buildBlocks()}catch(e){signale('cubes',e)}try{if(selB===D.b)fillBlock()}catch(e){signale('fiche du cube',e)}}pxDraw()},true);
  pxc.addEventListener('pointermove',e=>{if(B.drag||PX.mode)return;const b=bhit(e.offsetX,e.offsetY);let ch=null;try{ch=window._PXF&&window._PXF.hov}catch(e){signale('sélection',e)}
    const nb=ch?null:b;if(nb!==B.hov){B.hov=nb;pxDraw()}if(nb){const t=$e('pxftip');if(t){t.textContent='Cube '+nb.w+' × '+nb.d+' cm'+(blk()?' — verrouillé':'');t.style.left=(e.clientX+14)+'px';t.style.top=(e.clientY+16)+'px';t.style.display='block'}if(PX.tool==='sel')pxc.style.cursor=blk()?'not-allowed':'move'}});
  addEventListener('keydown',e=>{if(!B.sel||plxH()||inField(e)||e.ctrlKey||e.metaKey)return;const k=e.key,b=B.sel;
    if(k==='Delete'||k==='Backspace'){if(blk())return;pxAct('Supprimer : cube');blocks=blocks.filter(z=>z!==b);if(selB===b)selB=null;B.sel=null;buildBlocks();try{syncPanel()}catch(e){signale('panneau',e)}}
    else if(k.startsWith('Arrow')){if(blk())return;const s=e.shiftKey?.25:.05,r2=rd2;b.x=r2(b.x+(k==='ArrowLeft'?-s:k==='ArrowRight'?s:0));b.z=r2(b.z+(k==='ArrowUp'?s:k==='ArrowDown'?-s:0));buildBlocks()}
    else if(k==='Escape')B.sel=null;else return;e.preventDefault();e.stopPropagation();pxDraw()},true);
  /* -- f. fauteuil lounge : coussins aux arêtes arrondies (boîte « gonflée » : arrondi de 3,5 cm) -- */
  const rbox=(r,c,w,h,d,rad,x,y,z,mat,rx)=>{const s=BABYLON.MeshBuilder.CreateSphere('rzc',{segments:24,diameter:2,updatable:true},scene),P=s.getVerticesData('position'),N=[];
    const hx=Math.max(.001,w/2-rad),hy=Math.max(.001,h/2-rad),hz=Math.max(.001,d/2-rad);
    for(let i=0;i<P.length;i+=3){const nx=P[i],ny=P[i+1],nz=P[i+2],sg=v=>v>1e-6?1:v<-1e-6?-1:0;
      P[i]=sg(nx)*hx+nx*rad;P[i+1]=sg(ny)*hy+ny*rad;P[i+2]=sg(nz)*hz+nz*rad;N.push(nx,ny,nz)}
    s.setVerticesData('position',P);s.setVerticesData('normal',N);s.refreshBoundingInfo();s.parent=r;s.position.set(x,y,z);if(rx)s.rotation.x=rx;s.material=mat;s.metadata={chair:c,role:'p'};return s};
  const _lf=RZK.lf;RZK.lf=function(r,c){_lf(r,c);try{const ms=r.getChildMeshes(false).filter(m=>m.name==='rzb'&&m.metadata&&m.metadata.chair===c);
    ms.forEach(m=>{const bi=m.getBoundingInfo().boundingBox,e=bi.extendSize,w=e.x*2,h=e.y*2,d=e.z*2;rbox(r,c,w,h,d,Math.min(.035,h*.3),m.position.x,m.position.y,m.position.z,m.material,m.rotation.x);m.dispose()})}catch(e){console.warn('[Galerie3D] coussins',e)}
    r.getChildMeshes(false).forEach(m=>{if(m.metadata&&m.metadata.chair===c&&!m.metadata.role)m.metadata.role='s'})};
  /* rôles explicites des nouveaux meubles (v188) */
  const tagK=(k,pr)=>{const f=RZK[k];RZK[k]=function(r,c){f(r,c);r.getChildMeshes(false).forEach(m=>{if(m.metadata&&m.metadata.chair===c&&!m.metadata.role)m.metadata.role=pr(m,c)?'p':'s'})}};
  tagK('ct',m=>m.name==='rzm');tagK('tv',m=>m.name==='rzb'&&m.getBoundingInfo().boundingBox.extendSize.y<.02&&m.getBoundingInfo().boundingBox.extendSize.x>.3);tagK('tb',m=>m.name==='rzb'&&m.getBoundingInfo().boundingBox.extendSize.y<.02);
  setTimeout(()=>{try{syncPanel()}catch(e){signale('panneau',e)}},0);
}

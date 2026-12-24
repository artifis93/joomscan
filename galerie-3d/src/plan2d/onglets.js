/* ===== 34. v185 : panneaux du plan 2D regroupés en onglets, par priorité =====
   Objet : Propriétés · Aspect · Aligner · Pathfinder
   Plan  : Calques · Historique · Œuvres · Emplacements
   Pièce : Ouverture · Fenêtre · Renfoncement · Fond
   Les éléments existants sont déplacés (mêmes id, mêmes réglages) ; onglet actif et groupes repliés mémorisés ;
   l'onglet utile s'ouvre tout seul (outil Fenêtre, Ouverture, Renfoncement, Emplacements…). */
{const side=document.getElementById('pxside');if(side&&!document.getElementById('gxA')){
  const $g=$,secOf=id=>{const e=$g(id);return e?e.closest('section'):null};
  const UNDO='<svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 7H4v5M4.5 11.5A8 8 0 1 1 7 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        REDO='<svg viewBox="0 0 24 24" width="18" height="18"><path d="M15 7h5v5M19.5 11.5A8 8 0 1 0 17 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const his=$g('pxhis'),cal=secOf('pxlist'),ord=secOf('pxord'),al=secOf('ptal'),prop=secOf('pxx');
  /* contenu « Aspect » : du titre « Aspect — … » jusqu'à la partie Ouverture */
  const kids=prop?[...prop.children]:[],ai=kids.findIndex(k=>k.classList.contains('lbl')&&/^Aspect/.test(k.textContent.trim())),di=kids.indexOf($g('pxdoor'));
  const asp=ai>=0?kids.slice(ai,di>ai?di:undefined).filter(k=>!['pxdoor','pxwin','pxnich','pxly'].includes(k.id)):[];
  if(asp[0])asp[0].textContent='Couleur de la forme';
  const propN=kids.filter(k=>!k.classList.contains('pph')&&!asp.includes(k)&&!['pxdoor','pxwin','pxnich','pxly'].includes(k.id));
  const body=s=>s?[...s.children].filter(k=>!k.classList.contains('pph')):[];
  /* boutons Annuler / Rétablir de l'historique : icônes lisibles, dans le pied de l'onglet */
  const hb=$g('pxhb'),hf=$g('pxhf');if(hb){hb.innerHTML=UNDO;hb.setAttribute('aria-label','Annuler')}if(hf){hf.innerHTML=REDO;hf.setAttribute('aria-label','Rétablir')}
  const hbar=document.createElement('div');hbar.className='gxhb';if(hb){const w=document.createElement('span');w.className='gxud';w.append(hb,hf);hbar.appendChild(w);const hc=$g('pxhc');if(hc)hbar.appendChild(hc);const hl=$g('pxhl');if(hl)hl.before(hbar)}
  /* v186 : onglet Mobilier — couleur de chaque famille dans le plan (et le petit plan d'orientation), sélection d'une famille */
  function mobP(){const p=document.createElement('div');p.id='pxmob';
    p.innerHTML='<div class="lbl">Couleurs du mobilier dans le plan</div><div id="pxmobl"></div><div class="lbl small">Clic sur une couleur : la changer. « Choisir » sélectionne tous les meubles de la famille. Les mêmes couleurs sont reprises dans le petit plan d’orientation de la vue 3D.</div><div class="gr"><button type="button" id="pxmobr">Couleurs d’origine</button></div>';
    const L=p.querySelector('#pxmobl');
    const all=()=>typeof chairs!=='undefined'&&chairs?chairs:[];
    p.fill=()=>{const FA=window.pxFurnFam||[];L.innerHTML=FA.map(f=>{const n=all().filter(c=>window.pxFurnFamOf(c)===f).length;return '<div class="mr" data-f="'+f.id+'"><button type="button" class="msw" title="Changer la couleur : '+f.n+'" style="background:'+window.pxFurnCol(f.id)+'"></button><span>'+f.n+'</span><i>'+n+'</i><button type="button" class="mch"'+(n?'':' disabled')+' title="Sélectionner les '+f.n.toLowerCase()+' dans le plan">Choisir</button></div>'}).join('')};
    L.addEventListener('click',e=>{const r=e.target.closest('.mr');if(!r)return;const id=r.dataset.f,f=(window.pxFurnFam||[]).find(x=>x.id===id);if(!f)return;
      if(e.target.closest('.msw')){const sw=e.target.closest('.msw'),old=window.pxFurnCol(id);
        window.pxTSL(old,{at:sw,title:'Couleur — '+f.n,def:f.c,live:h=>{sw.style.background=h;window.pxFurnSetCol(id,h)},ok:h=>{window.pxFurnSetCol(id,h&&h.toLowerCase()!==f.c?h:null);p.fill()},cancel:()=>{window.pxFurnSetCol(id,old===f.c?null:old);p.fill()}});return}
      if(e.target.closest('.mch')){const F=window._PXF;if(!F)return;F.ms=all().filter(c=>window.pxFurnFamOf(c)===f);PX.ms=[];PX.sel=null;PX.ss=[];try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()}});
    p.querySelector('#pxmobr').onclick=()=>{(window.pxFurnFam||[]).forEach(f=>window.pxFurnSetCol(f.id,null));p.fill()};
    const st=document.createElement('style');st.textContent='#pxmobl{display:grid;gap:2px;padding:2px 10px 6px}#pxmobl .mr{display:flex;align-items:center;gap:8px;min-height:28px}#pxmobl .mr span{flex:1;font-size:12px}#pxmobl .mr i{font-style:normal;color:#777;font-size:11px;min-width:14px;text-align:right}'+
      '#pxmobl .msw{width:24px!important;height:20px!important;min-width:0!important;padding:0!important;border:1px solid #868e96!important;border-radius:4px!important;cursor:pointer;flex:none}#pxmobl .mch{height:22px!important;min-height:0!important;padding:0 8px!important;font-size:11px!important}';
    document.head.appendChild(st);p.fill();return p}
  const oldTabs=al&&al.querySelector('.tabs');
  const G=[
    {id:'gxA',t:[['prop','Propriétés',propN],['asp','Aspect',asp],['mob','Mobilier',[mobP()]],['al','Aligner',[$g('ptal'),$g('ptpf')],'Alignement et Pathfinder (combiner les formes)']]},
    {id:'gxC',t:[['cal','Calques',body(cal)],['his','Historique',body(his)],['oeu','Œuvres',body(ord)],['sl','Emplac.',[$g('ptsl')],'Emplacements des tableaux']]},
    {id:'gxB',t:[['ouv','Ouverture',[$g('pxdoor')]],['fen','Fenêtre',[$g('pxwin')]],['ren','Renfoncement',[$g('pxnich')]],['fond','Fond',[$g('pxly')]]]}];
  let M={};try{M=JSON.parse(localStorage.getItem('g3dTabs')||'{}')||{}}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}
  const save=()=>{try{localStorage.setItem('g3dTabs',JSON.stringify(M))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};
  const st=document.createElement('style');st.textContent=
    '.gx{border-bottom:1px solid #c4c4c4;background:#f1f1f1;flex:none}'+
    '.gxt{display:flex;flex-wrap:wrap;align-items:stretch;background:#dedede;border-bottom:1px solid #c9c9c9;position:sticky;top:0;z-index:2}'+
    '#pxside .gxt button{border:0!important;border-right:1px solid #cbcbcb!important;border-radius:0!important;background:transparent!important;font:inherit;font-size:11px!important;color:#444!important;padding:6px 6px 5px!important;margin:0!important;height:auto!important;min-height:0!important;min-width:0!important;cursor:pointer;white-space:nowrap;line-height:1.2!important;box-shadow:none!important;flex:none}'+
    '#pxside .gxt button:hover{background:#e9e9e9!important;color:#111!important}#pxside .gxt button.on{background:#f1f1f1!important;color:#111!important;font-weight:600;box-shadow:inset 0 2px 0 #3d5bd9!important}'+
    '#pxside .gxt .gxc{margin-left:auto!important;border-right:0!important;padding:0 8px!important;color:#666!important;font-size:10px!important}'+
    '.gx.col .gxb{display:none}#pxside .gx.col .gxt button.on{box-shadow:none!important;background:transparent!important}'+
    '.gxp{display:none}.gxp.on{display:block}.gxp>#ptal,.gxp>#ptpf,.gxp>#ptsl{display:block!important}'+
    '.gxp>.ppf{border-top:1px solid #dcdcdc}.gxud{display:flex;gap:2px;margin-right:4px}'+
    '.gxud button{display:inline-flex!important;align-items:center;justify-content:center;width:30px;height:26px;border:1px solid #c4c4c4!important;background:#fff!important;border-radius:4px;color:#222!important;padding:0!important}'+
    '.gxud button:hover:not(:disabled){background:#e0e8ff!important;border-color:#7f97e8!important}.gxud button:disabled{opacity:.35}'+
    '.gxe{padding:10px 12px;color:#777;font-size:11.5px}.gxhb{display:flex;align-items:center;gap:8px;padding:5px 8px;border-bottom:1px solid #dcdcdc;background:#ececec}.gxhb #pxhc{color:#666;font-size:11px}';
  document.head.appendChild(st);
  const groups={};
  G.forEach(g=>{const el=document.createElement('section');el.className='gx';el.id=g.id;const bar=document.createElement('div');bar.className='gxt';bar.setAttribute('role','tablist');
    const bd=document.createElement('div');bd.className='gxb';const P={};
    g.t.forEach(([k,l,nodes,tt])=>{const b=document.createElement('button');b.type='button';b.dataset.gt=k;b.textContent=l;b.title=tt||l;b.setAttribute('role','tab');bar.appendChild(b);
      const p=document.createElement('div');p.className='gxp';p.dataset.gp=k;nodes.filter(Boolean).forEach(n=>p.appendChild(n));if(!p.children.length)p.innerHTML='<div class="gxe">Rien à régler ici.</div>';bd.appendChild(p);P[k]=p;
      b.onclick=()=>{if(b.classList.contains('on')&&!el.classList.contains('col')){el.classList.add('col');M[g.id+'c']=1;save();return}ouvrirOnglet(g.id,k,true)}});
    const c=document.createElement('button');c.type='button';c.className='gxc';c.title='Replier / déplier ce groupe';c.textContent='▾';c.onclick=()=>{const v=!el.classList.contains('col');el.classList.toggle('col',v);M[g.id+'c']=v?1:0;c.textContent=v?'▸':'▾';save()};bar.appendChild(c);
    el.append(bar,bd);groups[g.id]={el,bar,P,c,keys:g.t.map(t=>t[0])}});
  function ouvrirOnglet(gid,k,user){const g=groups[gid];if(!g||!g.P[k])return;if(k==='mob'){const mp=$g('pxmob');if(mp&&mp.fill)mp.fill()}g.bar.querySelectorAll('[data-gt]').forEach(b=>{b.classList.toggle('on',b.dataset.gt===k);b.setAttribute('aria-selected',b.dataset.gt===k)});
    Object.entries(g.P).forEach(([kk,p])=>p.classList.toggle('on',kk===k));g.el.classList.remove('col');g.c.textContent='▾';M[gid]=k;M[gid+'c']=0;save();
    if(k==='sl'){const ob=oldTabs&&oldTabs.querySelector('[data-pt="'+k+'"]');if(ob&&!ob.classList.contains('on'))ob.click()}
    if(!user)try{const r=g.el.getBoundingClientRect(),R=side.getBoundingClientRect();if(r.top<R.top||r.top>R.bottom-60)side.scrollTop+=r.top-R.top-4}catch(e){signale('défilement du panneau',e)}}
  window.pxTab=(k)=>{if(k==='pf')k='al';for(const id in groups)if(groups[id].P[k]){ouvrirOnglet(id,k,true);return true}return false};
  /* les anciens onglets Alignement / Pathfinder / Emplacements (cachés) restent utilisables par le code : ils ouvrent le bon onglet */
  if(oldTabs){oldTabs.hidden=true;oldTabs.style.display='none';groups.gxA.el.appendChild(oldTabs);oldTabs.querySelectorAll('[data-pt]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.pt==='pf'?'al':b.dataset.pt,id=k==='sl'?'gxC':'gxA';const g=groups[id];if(g&&!g.P[k].classList.contains('on'))ouvrirOnglet(id,k,true)}))}
  [his,cal,ord,al,prop].forEach(s=>{if(s&&s.parentNode)s.remove()});if(his){his.removeAttribute('id');groups.gxC.P.his.id='pxhis'}
  side.prepend(groups.gxA.el,groups.gxC.el,groups.gxB.el);
  ouvrirOnglet('gxA',M.gxA&&groups.gxA.P[M.gxA]?M.gxA:'prop',true);ouvrirOnglet('gxC',M.gxC&&groups.gxC.P[M.gxC]?M.gxC:'cal',true);ouvrirOnglet('gxB',M.gxB&&groups.gxB.P[M.gxB]?M.gxB:'ouv',true);
  for(const id in groups)if(M[id+'c']){groups[id].el.classList.add('col');groups[id].c.textContent='▸'}
  /* onglet ouvert selon l'outil ou la sélection */
  let last='';
  const auto=()=>{let k='';const W=window._winAPI;
    if(PX.tool==='win'||(W&&W.WS>=0))k='fen';else if(PX.tool==='nich')k='ren';else if(PX.tool==='door')k='ouv';else if(['slot','start','addw'].includes(PX.tool)||(PX.ss&&PX.ss.length&&!PX.ms.length))k='sl';
    else if(S.layer&&S.layer.src&&PX.lmv)k='fond';
    if(k&&k!==last){for(const id in groups)if(groups[id].P[k]){const p=groups[id].P[k];if(!p.classList.contains('on')||groups[id].el.classList.contains('col'))ouvrirOnglet(id,k,false)}}last=k};
  PXC.fiche.push(()=>{try{const mp=$g('pxmob');if(mp&&mp.fill&&mp.offsetParent)mp.fill()}catch(e){signale('fiche du mobilier',e)}try{auto()}catch(err){console.warn('[Galerie3D] onglets',err)}});
  const lb=$g('lyim');if(lb)lb.addEventListener('click',()=>{if(window.pxTab)pxTab('fond')});
}}

/* ===== 35. v186 : la cible du petit plan place la caméra au centre de la pièce ; si un meuble, un socle ou un mur gêne,
   on prend la place libre la plus proche du centre (spirale autour du centre) ===== */
{const DOWN=new BABYLON.Vector3(0,-1,0);
  const pred=m=>m&&m.isEnabled()&&m.isVisible&&m.getTotalVertices&&m.getTotalVertices()>0&&m!==selRing&&!(m.material&&m.material.alpha===0);
  const segD=(x,z,e)=>{const a=[e.m[0]-e.d[0]*e.len/2,e.m[1]-e.d[1]*e.len/2],t=Math.max(0,Math.min(e.len,(x-a[0])*e.d[0]+(z-a[1])*e.d[1]));return Math.hypot(x-(a[0]+e.d[0]*t),z-(a[1]+e.d[1]*t))};
  const solid=(x,z)=>{const r=scene.pickWithRay(new BABYLON.Ray(new BABYLON.Vector3(x,2.05,z),DOWN,1.9),pred);return !!(r&&r.hit)};
  const free=window.g3dFree=(x,z,cl)=>{cl=cl||.5;if(!inRoom(x,z))return false;if(GE.E.some(e=>segD(x,z,e)<cl))return false;
    for(const c of (typeof chairs!=='undefined'?chairs:[])){if(Math.hypot((+c.x)-x,(+c.z)-z)<.45)return false}
    if(solid(x,z))return false;for(let i=0;i<8;i++){const a=i/8*Math.PI*2;if(solid(x+Math.cos(a)*cl*.8,z+Math.sin(a)*cl*.8))return false}return true};
  window.g3dCenter=()=>{try{tour(0)}catch(e){signale('arrêt de la visite',e)}const c0=centerPoint();let p=null;
    for(let r=0;r<=6&&!p;r+=.25)for(let k=0,n=r?Math.max(8,Math.round(r*16)):1;k<n;k++){const a=k/n*Math.PI*2,x=c0.x+r*Math.cos(a),z=c0.z+r*Math.sin(a);if(free(x,z)){p={x,z};break}}
    if(!p)p=freeNear(c0.x,c0.z)||c0;
    goal=null;goalYaw=null;cam.position.x=p.x;cam.position.z=p.z;cam.cameraDirection.scaleInPlace(0);lastOK={x:p.x,z:p.z};viewY=1.7;viewPitch=0;
    try{SETTLE=0}catch(e){signale('cadrage',e)}try{if(typeof FOV0!=='undefined'){FOVB=FOV0;FOVT=FOV0}}catch(e){signale('champ de vision',e)}
    let ry=null;const k0=works.find(x=>x.wall>=0);if(k0){const q=pos(k0.wall,k0.a,k0.y);ry=Math.atan2(q[0]-p.x,q[2]-p.z);curW=k0}else if(S.start&&isFinite(S.start.ry))ry=S.start.ry;else{const e=[...GE.E].sort((a,b)=>b.len-a.len)[0];if(e)ry=Math.atan2(-e.n[0],-e.n[1])}
    if(ry!==null&&isFinite(ry))cam.rotation.y=ry;mmT=0;try{updNav()}catch(e){signale('navigation',e)}return p};
}


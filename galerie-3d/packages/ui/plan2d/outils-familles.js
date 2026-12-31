/* ===== 36. v186 : barre d'outils du plan regroupée par familles, façon Adobe — un bouton par famille (dernier outil choisi),
   petit triangle dans le coin : appui long, clic sur le coin ou clic droit = menu déroulant de la famille ; Alt+clic = outil suivant ===== */
{const bar=document.getElementById('pxtools');if(bar&&!bar.querySelector('.tgp')){
  const GR=[{id:'base',n:'Formes simples',t:['rect','circle','wall']},{id:'ang',n:'Formes à angles',t:['L','T','Lr']},
            {id:'ouv',n:'Ouvertures',t:['door','win','nich']},{id:'empl',n:'Emplacements',t:['slot','addw','start']}];
  let CUR={};try{CUR=JSON.parse(localStorage.getItem('g3dToolGrp')||'{}')||{}}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}
  const btn=t=>bar.querySelector('[data-tool="'+t+'"]');
  const groups=GR.map(g=>{const bs=g.t.map(btn).filter(Boolean);if(!bs.length)return null;const w=document.createElement('div');w.className='tgp';w.dataset.g=g.id;w.title='';bs[0].before(w);bs.forEach(b=>w.appendChild(b));return Object.assign({w,bs},g)}).filter(Boolean);
  /* ordre : les formes simples puis à angles ; ouvertures et emplacements ensemble après le séparateur */
  {const hr=[...bar.querySelectorAll('hr')];const G=id=>groups.find(g=>g.id===id);const a=G('base'),b=G('ang'),o=G('ouv'),e=G('empl');
    if(a&&b)a.w.after(b.w);if(o&&hr[1]){hr[1].after(o.w);if(e)o.w.after(e.w)}}
  const show=(g,t)=>{if(!g.t.includes(t))return;g.cur=t;g.bs.forEach(b=>b.classList.toggle('tgh',b.dataset.tool!==t));CUR[g.id]=t;try{localStorage.setItem('g3dToolGrp',JSON.stringify(CUR))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};
  groups.forEach(g=>show(g,g.t.includes(CUR[g.id])&&btn(CUR[g.id])?CUR[g.id]:g.bs[0].dataset.tool));
  window.pxToolGroups=groups;
  let fly=null;const close=()=>{if(fly){fly.remove();fly=null}};
  const nameOf=b=>(b.title||b.dataset.tool).split(/ — | : /)[0].replace(/\s*\([^)]*\)\s*$/,'');
  const keyOf=b=>{const m=(b.title||'').match(/\(([A-Z]|Maj\+[A-Z])\)/);return m?m[1]:''};
  const open=g=>{close();fly=document.createElement('div');fly.id='pxtfly';fly.setAttribute('role','menu');
    fly.innerHTML='<div class="h">'+g.n+'</div>'+g.bs.map(b=>'<button type="button" role="menuitem" data-t="'+b.dataset.tool+'" class="'+(b.dataset.tool===g.cur?'on':'')+'">'+(b.querySelector('svg')?b.querySelector('svg').outerHTML:'')+'<span>'+nameOf(b)+'</span><kbd>'+keyOf(b)+'</kbd></button>').join('');
    document.body.appendChild(fly);const R=g.w.getBoundingClientRect();fly.style.left=(R.right+4)+'px';fly.style.top=Math.max(6,Math.min(innerHeight-fly.offsetHeight-6,R.top-24))+'px';
    fly.addEventListener('click',e=>{const it=e.target.closest('[data-t]');if(!it)return;show(g,it.dataset.t);close();setTool(it.dataset.t)})};
  window.pxToolFly=id=>{const g=groups.find(x=>x.id===id);if(g)open(g)};
  groups.forEach(g=>{let tm=0,lp=false,t0=0;
    g.w.addEventListener('pointerdown',e=>{if(e.button)return;lp=false;t0=performance.now();clearTimeout(tm);tm=setTimeout(()=>{lp=true;open(g)},380)});
    ['pointerup','pointerleave','pointercancel'].forEach(t=>g.w.addEventListener(t,()=>clearTimeout(tm)));
    g.w.addEventListener('click',e=>{const r=g.w.getBoundingClientRect(),corner=e.clientX-r.left>25&&e.clientY-r.top>25;
      if(!lp&&t0&&performance.now()-t0>=380&&!e.altKey){clearTimeout(tm);lp=true;open(g)}t0=0;
      if(lp){lp=false;e.stopPropagation();e.preventDefault();return}
      if(corner){e.stopPropagation();e.preventDefault();open(g);return}
      if(e.altKey){e.stopPropagation();e.preventDefault();const i=g.t.indexOf(g.cur),n=g.t[(i+1)%g.t.length];show(g,n);setTool(n)}},true);
    g.w.addEventListener('contextmenu',e=>{e.preventDefault();open(g)})});
  addEventListener('pointerdown',e=>{if(fly&&!fly.contains(e.target)&&!e.target.closest('.tgp'))close()},true);
  addEventListener('keydown',e=>{if(fly&&e.key==='Escape')close()},true);
  /* raccourcis clavier et autres changements d'outil : la famille affiche l'outil actif */
  PXC.outil.push(()=>{try{groups.forEach(g=>{if(g.t.includes(PX.tool)&&g.cur!==PX.tool)show(g,PX.tool)})}catch(e){signale('plan 2D',e)}});
}}


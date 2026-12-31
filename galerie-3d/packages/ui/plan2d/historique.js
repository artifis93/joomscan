/* ===== 24. v168 : panneau « Historique » du plan 2D (façon Photoshop) — chaque action devient un état ; clic = revenir à cet état ; instantanés ===== */
{const side=document.getElementById('pxside');if(side&&typeof pxState==='function'&&!document.getElementById('pxhis')){
  const MAX=50,H={L:[],cur:-1,snaps:[],busy:false};let act=null,tmr=0;window._PXH=H;window._pxAct=l=>{act=l};
  /* cubes inclus dans l'historique (déplacement / suppression dans le plan) */const bOf=()=>(typeof blocks!=='undefined'?blocks:[]).map(x=>{const o={};for(const k in x)if(k[0]!=='_')o[k]=x[k];return o});
  /* les images (textures importées des meubles…) ne sont gardées qu'une fois : chaque état de l'historique n'en garde qu'une référence */
  const IMG=new Map(),IMK=new Map();let nImg=0;
  const pack=t=>t.replace(/data:[^"\\]{2000,}/g,u=>{let k=IMK.get(u);if(k===undefined){k=++nImg;IMG.set(k,u);IMK.set(u,k)}return '@@g3dimg'+k+'@@'}),unpack=t=>t.replace(/@@g3dimg(\d+)@@/g,(m,k)=>IMG.get(+k)||m);
  /* une image qu'aucun état ni instantané ne montre plus est oubliée */
  const trier=()=>{if(!IMG.size)return;const vus=new Set();for(const e of [...H.L,...H.snaps])for(const m of (e.s+e.cl).matchAll(/@@g3dimg(\d+)@@/g))vus.add(+m[1]);for(const [k,u] of IMG)if(!vus.has(k)){IMG.delete(k);IMK.delete(u)}};H.images=()=>IMG.size;
  const stOf=()=>pack(JSON.stringify({p:pxState(),w:S.win||[],b:bOf(),h:S.wh||3}));
  /* aspect des murs, gardé à côté de l'état : il sert à rendre ses couleurs à un mur supprimé puis rétabli */
  const clOf=()=>pack(JSON.stringify([SF,S.wn||{},S.weW||{}]));
  const thumb=()=>{try{const c=document.createElement('canvas');c.width=56;c.height=38;const g=c.getContext('2d'),W=pxc.width,Hh=pxc.height,k=Math.max(W/56,Hh/38);g.fillStyle='#fff';g.fillRect(0,0,56,38);g.drawImage(pxc,(56-W/k)/2,(38-Hh/k)/2,W/k,Hh/k);return c.toDataURL('image/jpeg',.6)}catch(_){return ''}};
  const hm=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
  const MODEL={move:'Déplacer',size:'Redimensionner',vtx:'Déplacer un point',seg:'Déplacer un côté',draw:'Dessiner',guide:'Repère',gmove:'Déplacer un repère',dmove:'Déplacer l’ouverture',dw:'Largeur de l’ouverture',sdrag:'Déplacer un emplacement',ly:'Déplacer le calque de fond'};
  const TOOLL={rect:'Rectangle',wall:'Mur droit',circle:'Rond / ellipse',L:'Angle L',T:'Té',Lr:'L arrondi',pen:'Plume',scale:'Mise à l’échelle',slot:'Emplacement',start:'Carré de départ',addw:'Ajouter un tableau',door:'Ouverture',win:'Fenêtre'};
  /* nom de l'action : déduit de ce qui vient d'être fait */
  const name=(o,n)=>{try{const a=JSON.parse(o),b=JSON.parse(n);if(a.h!==b.h)return 'Hauteur des murs : '+String(b.h).replace('.',',')+' m';if(JSON.stringify(a.p)===JSON.stringify(b.p)&&JSON.stringify(a.w)===JSON.stringify(b.w)&&JSON.stringify(a.b||[])!==JSON.stringify(b.b||[])){const x=(a.b||[]).length,y=(b.b||[]).length;return y<x?(act&&/^Supprimer :/.test(act)?act:'Supprimer : cube'):y>x?'Ajouter : cube':(act&&/cube|objets/i.test(act)?act:'Déplacer : cube')}
      if(JSON.stringify(a.p)===JSON.stringify(b.p)){const x=a.w.length,y=b.w.length;if(y>x)return 'Ajouter une fenêtre';if(y<x)return 'Supprimer une fenêtre';if(act&&/^Fenêtre :/.test(act))return act;const i=b.w.findIndex((w,k)=>JSON.stringify(w)!==JSON.stringify(a.w[k])),u=a.w[i],v=b.w[i];if(u&&v){if(u.w!==v.w)return 'Largeur de la fenêtre';if(u.e!==v.e)return 'Fenêtre sur un autre mur';if(u.a!==v.a)return 'Déplacer la fenêtre'}return 'Modifier une fenêtre'}
      const pa=JSON.parse(a.p),pb=JSON.parse(b.p);if(pb.r.length>pa.r.length&&!act)return 'Nouvelle forme';if(pb.r.length<pa.r.length&&!act)return 'Supprimer';if(JSON.stringify(pa.d)!==JSON.stringify(pb.d)&&!act)return 'Ouverture'}catch(e){signale('historique',e)}return act||'Modification'};
  const ICON={Fen:'▭',Ouv:'⇆',Sup:'✕',Rec:'▢',Mur:'▬',Ron:'◯',Dép:'✥',Red:'⤡',Pl:'✒',Emp:'▣',Rep:'┼',Ali:'☰',Piv:'↻',Mir:'⇋',Dup:'⧉',Cou:'◧',Ouvrir:'📂'};
  const ico=l=>{if(/^Instantané/.test(l))return '📷';if(/fenêtre/i.test(l))return '<span style="color:#1a6fe0">▭</span>';if(/^Supprimer/.test(l))return '✕';for(const k in ICON)if(l.indexOf(k)===0)return ICON[k];return '•'};
  function record(lbl){if(H.busy||document.getElementById('plx').hidden)return;const n=stOf(),c=H.L[H.cur];if(c&&c.s===n){act=null;return}
    const L=lbl||name(c?c.s:n,n);H.L.length=H.cur+1;H.L.push({s:n,cl:clOf(),l:L,t:hm(),im:thumb()});while(H.L.length>MAX)H.L.shift();H.cur=H.L.length-1;act=null;trier();draw()}
  let pend=null;const later=(l,ms)=>{if(l==null&&tmr&&pend)l=pend;pend=l;clearTimeout(tmr);tmr=setTimeout(()=>{tmr=0;pend=null;record(l)},ms||60)};
  function go(i,fromSnap){if(tmr){/* action en attente : l'enregistrer (avec son libellé) puis retrouver l'entrée visée, dont le numéro a pu changer (historique plein) ; une étape « suivante » effacée par cette action n'existe plus */const tg=fromSnap?null:H.L[i];clearTimeout(tmr);tmr=0;const l=pend;pend=null;record(l);if(!fromSnap){i=H.L.indexOf(tg);if(i<0)return}}const e=fromSnap?H.snaps[i]:H.L[i];if(!e)return;H.busy=true;try{const o=JSON.parse(unpack(e.s));S.win=JSON.parse(JSON.stringify(o.w||[]));const haut=o.h&&o.h!==(S.wh||3);if(haut)S.wh=o.h;try{window._winDesel&&window._winDesel()}catch(e){signale('fenêtres',e)}pxRestore(o.p,e.cl&&JSON.parse(unpack(e.cl)));try{window._winMemo&&window._winMemo()}catch(e){signale('fenêtres',e)}if(o.b&&typeof blocks!=='undefined'&&JSON.stringify(o.b)!==JSON.stringify(bOf())){blocks=o.b.map(x=>({...x}));const has=b=>b&&blocks.find(z=>z.id===b.id)||null;CHOIX.choisir('cube',has(CHOIX.cube));try{const P=window._PXF;if(P){P.ms=P.ms.map(c=>chairs.includes(c)?c:has(c)).filter(Boolean);P.hov=null;P.drag=null}}catch(e){signale('sélection',e)}try{buildBlocks()}catch(e){signale('cubes',e)}try{syncPanel()}catch(e){signale('panneau',e)}}if(haut)try{rebuildAll(true);syncPanel()}catch(e){signale('hauteur des murs',e)}try{winUI.fill&&winUI.fill()}catch(e){signale('fenêtres',e)}}finally{H.busy=false}
    if(fromSnap){H.L.length=H.cur+1;H.L.push({s:e.s,cl:e.cl,l:e.l,t:hm(),im:e.im});H.cur=H.L.length-1}else H.cur=i;draw()}
  function reset(l){H.L=[{s:stOf(),cl:clOf(),l:l||'Ouverture du plan',t:hm(),im:thumb()}];H.cur=0;trier();draw()}
  /* panneau */
  const sec=document.createElement('section');sec.className='pp';sec.id='pxhis';
  sec.innerHTML='<div class="pph"><b>Historique</b><span><button id="pxhb" title="Étape précédente (Ctrl+Z)">↶</button><button id="pxhf" title="Étape suivante (Ctrl+Maj+Z)">↷</button></span></div><div id="pxhl"></div><div class="ppf"><span id="pxhc"></span><button id="pxhsn" title="Créer un instantané de l’état actuel (il reste en haut de la liste, même si l’historique est effacé)">📷 Instantané</button><button id="pxhdl" title="Supprimer cet état et tous ceux qui suivent">🗑</button><button id="pxhcl" title="Effacer l’historique (garde l’état actuel)">Effacer</button></div>';
  side.insertBefore(sec,side.firstChild);
  const hl=sec.querySelector('#pxhl'),$h=$;
  function draw(){let x='';H.snaps.forEach((e,i)=>{x+='<div class="hr hs" data-s="'+i+'" title="Instantané — cliquez pour revenir à cet état"><img src="'+e.im+'" alt=""><b>'+esc(e.l)+'</b><small>'+e.t+'</small></div>'});
    H.L.forEach((e,i)=>{x+='<div class="hr'+(i===H.cur?' on':i>H.cur?' fu':'')+'" data-i="'+i+'" title="Cliquez pour revenir à cet état"><img src="'+e.im+'" alt=""><i>'+(i===0?'⌂':ico(e.l))+'</i><b>'+esc(e.l)+'</b><small>'+e.t+'</small></div>'});hl.innerHTML=x;
    const on=hl.querySelector('.on');if(on){const r=on.getBoundingClientRect(),R=hl.getBoundingClientRect();if(r.bottom>R.bottom)hl.scrollTop+=r.bottom-R.bottom;else if(r.top<R.top)hl.scrollTop-=R.top-r.top}
    $h('pxhc').textContent=(H.cur+1)+' / '+H.L.length+' état'+(H.L.length>1?'s':'');$h('pxhb').disabled=H.cur<=0;$h('pxhf').disabled=H.cur>=H.L.length-1;$h('pxhdl').disabled=H.cur<=0}
  hl.addEventListener('click',e=>{const r=e.target.closest('.hr');if(!r)return;if(r.dataset.s!==undefined)go(+r.dataset.s,true);else go(+r.dataset.i)});
  $h('pxhb').onclick=()=>{flush();if(H.cur>0)go(H.cur-1)};$h('pxhf').onclick=()=>{flush();if(H.cur<H.L.length-1)go(H.cur+1)};
  $h('pxhsn').onclick=()=>{record();const e=H.L[H.cur];H.snaps.push({s:e.s,cl:e.cl,l:'Instantané '+(H.snaps.length+1),t:hm(),im:thumb()});draw()};
  $h('pxhdl').onclick=()=>{if(H.cur<=0)return;const i=H.cur;go(i-1);H.L.length=i;draw()};
  $h('pxhcl').onclick=()=>{reset('État actuel')};
  /* Annuler / Rétablir de la barre du plan et Ctrl+Z passent par l'historique (fenêtres comprises) */
  $('pxun').onclick=()=>$h('pxhb').click();$('pxre').onclick=()=>$h('pxhf').click();
  /* repérage des actions */
  const plx=document.getElementById('plx');
  pxc.parentNode.addEventListener('pointerdown',e=>{if(e.target!==pxc)return;const m=PX.mode;act=(m==='draw'&&TOOLL[PX.tool])||MODEL[m]||(PX.tool==='win'?null:TOOLL[PX.tool])||null;if(m==='move'&&PX.ms.length>1)act='Déplacer '+PX.ms.length+' formes';if(m==='sdrag'&&PX.st&&PX.st.fresh)act='Ajouter un emplacement'},false);
  pxc.parentNode.addEventListener('pointerdown',e=>{if(e.target===pxc&&PX.tool==='win')act=null},true);
  addEventListener('pointerup',()=>{if(!plx.hidden)later()},true);
  /* une nouvelle action commence (ou Annuler / Rétablir) alors que la précédente attend encore son enregistrement (fil principal chargé) : l'enregistrer d'abord, sinon les deux fusionnent sous le libellé de la seconde, ou Annuler recule de deux étapes */
  const flush=()=>{if(!tmr||plx.hidden)return;clearTimeout(tmr);tmr=0;const l=pend;pend=null;record(l)};
  addEventListener('keydown',e=>{if(!/^(Shift|Control|Alt|Meta)$/.test(e.key))flush()},true);addEventListener('pointerdown',flush,true);
  plx.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||sec.contains(b)||b.closest('#pxhis,.gxt')||b.id==='pxun'||b.id==='pxre'||b.dataset.tool)return;const t=(b.title||b.textContent||'').split(/ — | \(|\n/)[0].trim();if(t)act=t.length>34?t.slice(0,32)+'…':t;later(t&&t.length>34?t.slice(0,32)+'…':t)},true);
  plx.addEventListener('change',e=>{const el=e.target;if(sec.contains(el)||el.closest('#pxhis'))return;let l=null;if(el.closest('#pxnich')){const r=el.closest('label');l='Renfoncement : '+(r?(r.firstChild.textContent||'').trim().split(' (')[0].toLowerCase():'réglage')}else if(el.closest('#pxwin')){const r=el.closest('label');l='Fenêtre : '+(r?r.textContent.trim().split(' (')[0].toLowerCase():'réglage')}else{const lb=el.closest('label');const sc=el.closest('#pxdoor')?'Ouverture : ':'';l=lb?sc+(/* barre du haut : sans l'unité */lb.closest('#pxinfo')?lb.firstChild:lb).textContent.trim().replace(/\s+/g,' ').slice(0,28):null}
    if(el.id==='pxjf')l='Ouvrir un plan';later(l,120)},true);
  addEventListener('keyup',e=>{if(plx.hidden||inField(e))return;const k=e.key;if(k==='Delete'||k==='Backspace')act='Supprimer';else if(/^Arrow/.test(k))act='Déplacer (clavier)';else if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='d')act='Dupliquer';else if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(k))return;later(null,80)},true);
  /* à l'ouverture du plan : historique repart de l'état courant (s'il a changé ailleurs) */
  new MutationObserver(()=>{if(!plx.hidden){setTimeout(()=>{const n=stOf(),c=H.L[H.cur];/* une action faite juste après l'ouverture attend encore son enregistrement : elle gardera son nom */if(!c)reset();else if(!tmr&&c.s!==n){H.L.length=H.cur+1;H.L.push({s:n,cl:clOf(),l:'Modifié hors du plan',t:hm(),im:thumb()});H.cur=H.L.length-1;draw()}},350)}}).observe(plx,{attributes:true,attributeFilter:['hidden']});
  /* autre projet ouvert : historique et instantanés sont ceux de l'exposition précédente (« Annuler » remettait ses murs et ses cubes dans la nouvelle) */
  OUVRIR.apres.push(()=>{clearTimeout(tmr);tmr=0;pend=act=null;H.L=[];H.cur=-1;H.snaps=[];IMG.clear();IMK.clear();draw();setTimeout(()=>{if(!plx.hidden&&H.cur<0)reset()},400)});
  if(!plx.hidden)setTimeout(reset,300);draw()}}

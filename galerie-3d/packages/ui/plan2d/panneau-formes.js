/* ===== Panneau « Formes » du plan 2D : formes paramétriques (comme les primitives d'un logiciel 3D) et perçage.
   bouton : celui de la barre, allumé quand le panneau est ouvert ; drag, done et refresh : outils de la barre de menus ===== */
function creerPanneauFormes({bouton,drag,done,refresh}){const plx=$('plx');
  const IC={poly:'M12 3l8.5 6.2-3.2 10H6.7L3.5 9.2z',star:'M12 2.5l2.6 6.3 6.6.5-5 4.3 1.6 6.6L12 16.6l-5.8 3.6 1.6-6.6-5-4.3 6.6-.5z',ell:'M12 5c5 0 9 3.1 9 7s-4 7-9 7-9-3.1-9-7 4-7 9-7z',
    arc:'M4 15a8 8 0 0 1 16 0h-4a4 4 0 0 0-8 0z',rr:'M8 5h8a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z',cross:'M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z'};
  const TN={poly:'Polygone',star:'Étoile',ell:'Ellipse',arc:'Arc (anneau ouvert)',rr:'Rectangle arrondi',cross:'Croix'};
  const fm=document.createElement('div');fm.id='pxfm';fm.className='pxw';fm.hidden=true;
  const fld=(id,l,v,st,mn,mx)=>'<label data-k="'+id+'">'+l+'<input id="pxf_'+id+'" type="number" value="'+v+'" step="'+st+'"'+(mn!=null?' min="'+mn+'"':'')+(mx!=null?' max="'+mx+'"':'')+'></label>';
  fm.innerHTML='<div class="pvh"><b>Formes</b><span><button type="button" data-v="x" title="Fermer">✕</button></span></div><div class="fb">'+
    '<div class="tb"><button type="button" data-ft="new" class="on">Créer</button><button type="button" data-ft="hole">Percer</button></div>'+
    '<div data-fp="new" class="fb" style="padding:0"><div class="ty">'+Object.keys(IC).map(k=>'<button type="button" data-ty="'+k+'" title="'+TN[k]+'"><svg viewBox="0 0 24 24" width="20" height="20"><path d="'+IC[k]+'" fill="#555"/></svg></button>').join('')+'</div>'+
    '<canvas id="pxfmc" width="480" height="220"></canvas><div class="g2">'+fld('w','Largeur (m)',3,.1,.1)+fld('d','Profondeur (m)',3,.1,.1)+fld('rot','Rotation (°)',0,5)+fld('n','Côtés',6,1,3,64)+fld('k','Rayon intérieur (%)',45,5,5,95)+
    fld('a','Ouverture (°)',180,5,10,350)+fld('t','Épaisseur (m)',.6,.05,.05)+fld('r','Arrondi (m)',.5,.05,0)+fld('s','Segments',32,1,8,128)+'</div>'+
    '<button type="button" class="go" id="pxfmgo">Créer au centre de la vue</button><div class="nt" id="pxfmn">Après la création, les réglages modifient la forme tant qu’elle reste sélectionnée (comme dans un logiciel 3D).</div></div>'+
    '<div data-fp="hole" class="fb" style="padding:0" hidden><label>Sens du perçage<select id="pxf_sens"><option value="y">De haut en bas (comme sur le plan)</option><option value="x">En travers, selon l’axe X</option><option value="z">En travers, selon l’axe Z</option></select></label>'+
    '<div class="g2" id="pxfmt" hidden>'+fld('tw','Largeur (m)',.6,.05,.1)+fld('th','Hauteur (m)',.6,.05,.1)+fld('td','Décalage sur la face (m)',0,.05)+fld('ty','Bas du trou (m)',1.2,.05,0)+'</div><div id="pxfmv"><div class="g2"><label>Forme du trou<select id="pxf_ht"><option value="rect">Rectangle</option><option value="ell">Rond</option><option value="poly">Polygone</option></select></label>'+fld('hn','Côtés',6,1,3,32)+
    fld('hw','Largeur (m)',.6,.05,.05)+fld('hd','Profondeur (m)',.6,.05,.05)+fld('ox','Décalage X (m)',0,.1)+fld('oz','Décalage Z (m)',0,.1)+'</div><label class="ck" style="flex-direction:row;align-items:center;gap:6px;font-size:12px;color:#333"><input type="checkbox" id="pxf_hg" style="height:auto;width:auto"> Plusieurs trous (grille)</label>'+
    '<div class="g2" id="pxfmg" hidden>'+fld('hc','Colonnes',2,1,1,20)+fld('hr','Rangées',1,1,1,20)+fld('hx','Entraxe X (m)',2,.1,.1)+fld('hz','Entraxe Z (m)',2,.1,.1)+'</div>'+
    '</div><canvas id="pxfmh" width="480" height="220"></canvas><button type="button" class="go" id="pxfmhgo">Percer la forme sélectionnée</button><button type="button" class="go" id="pxfmhx" hidden>Reboucher les trous en travers</button>'+
    '<div class="nt" id="pxfmhn">Dans la pièce (forme de base), chaque trou devient un pilier. Une autre forme est entaillée : le trou doit alors toucher son bord.</div></div></div>';
  document.body.appendChild(fm);
  const F=id=>$('pxf_'+id),val=(id,d)=>{const v=num(F(id).value);return isFinite(v)?v:d};
  let fmTab='new',ty='poly',lastQ=null,lastSig='',lastC=null,msgT=0;
  const SHOW={poly:['n'],star:['n','k'],ell:['s'],arc:['a','t','s'],rr:['r'],cross:['t']};
  function setTy(k){ty=k;fm.querySelectorAll('[data-ty]').forEach(b=>b.classList.toggle('on',b.dataset.ty===k));['n','k','a','t','r','s'].forEach(f=>fm.querySelector('[data-k="'+f+'"]').hidden=!SHOW[k].includes(f));
    fm.querySelector('[data-k="n"]').firstChild.textContent=k==='star'?'Branches':'Côtés';draw()}
  /* contour d'une forme, centré sur (0, 0) */
  function gen(t,p){const w=Math.max(.05,p.w)/2,d=Math.max(.05,p.d)/2,P=[];const E=(a,f)=>[w*f*Math.cos(a),d*f*Math.sin(a)];
    if(t==='poly'||t==='ell'){const n=t==='ell'?Math.round(Math.max(8,Math.min(128,p.s))):Math.round(Math.max(3,Math.min(64,p.n))),o=t==='poly'?-Math.PI/2+(n%2?0:Math.PI/n):0;for(let i=0;i<n;i++)P.push(E(o+2*Math.PI*i/n,1))}
    else if(t==='star'){const n=Math.round(Math.max(3,Math.min(40,p.n))),k=Math.max(.05,Math.min(.95,p.k/100));for(let i=0;i<2*n;i++)P.push(E(-Math.PI/2+Math.PI*i/n,i%2?k:1))}
    else if(t==='arc'){const A=Math.max(10,Math.min(350,p.a))*Math.PI/180,n=Math.max(4,Math.round(Math.max(8,Math.min(128,p.s))*A/(2*Math.PI))),tt=Math.min(Math.max(.05,p.t),Math.min(w,d)*.95),a0=Math.PI/2-A/2;
      for(let i=0;i<=n;i++)P.push(E(a0+A*i/n,1));for(let i=n;i>=0;i--){const a=a0+A*i/n;P.push([(w-tt)*Math.cos(a),(d-tt)*Math.sin(a)])}}
    else if(t==='rr'){const r=Math.max(0,Math.min(p.r,w,d)),m=r>.001?6:0;[[w-r,d-r,0],[-w+r,d-r,1],[-w+r,-d+r,2],[w-r,-d+r,3]].forEach(([cx,cz,q])=>{for(let i=0;i<=m;i++){const a=(q+i/(m||1))*Math.PI/2;P.push([cx+r*Math.cos(a),cz+r*Math.sin(a)])}})}
    else if(t==='cross'){const a=Math.min(Math.max(.05,p.t),w*1.9)/2,b=Math.min(Math.max(.05,p.t),d*1.9)/2;P.push([a,b],[a,d],[-a,d],[-a,b],[-w,b],[-w,-b],[-a,-b],[-a,-d],[a,-d],[a,-b],[w,-b],[w,b])}
    else if(t==='rect')P.push([w,d],[-w,d],[-w,-d],[w,-d]);
    const ro=(p.rot||0)*Math.PI/180,c=Math.cos(ro),s=Math.sin(ro),Q=P.map(([x,z])=>[rd3(x*c-z*s),rd3(x*s+z*c)]);
    /* pas de sommets confondus (coins d'un arrondi maximal) */
    return Q.filter((q,i)=>{const o=Q[(i+1)%Q.length];return Math.abs(q[0]-o[0])+Math.abs(q[1]-o[1])>.002})}
  /* 500 m au plus, comme les champs L et P du plan */const prm=()=>({w:Math.min(500,val('w',3)),d:Math.min(500,val('d',3)),rot:val('rot',0),n:val('n',6),k:val('k',45),a:val('a',180),t:val('t',.6),r:val('r',.5),s:val('s',32)});
  const at=(P,cx,cz)=>P.map(([x,z])=>[rd3(x+cx),rd3(z+cz)]);
  const sig=q=>JSON.stringify(shapePoly(q));
  /* aperçu dans le panneau */
  function paint(c,polys,hl){const g=c.getContext('2d'),W=c.width,Hh=c.height;g.clearRect(0,0,W,Hh);const all=polys.flat();if(!all.length)return;
    const {x0,x1,z0,z1}=bboxOf(all),k=Math.min((W-30)/((x1-x0)||1),(Hh-30)/((z1-z0)||1));
    c.echelle=k;const X=x=>W/2+(x-(x0+x1)/2)*k,Z=z=>Hh/2-(z-(z0+z1)/2)*k;polys.forEach((P,i)=>{g.beginPath();P.forEach(([x,z],j)=>j?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.closePath();
      g.fillStyle=i&&hl?'#fff':'#c9d8f5';g.strokeStyle=i&&hl?'#c0392b':'#2f6fe0';g.lineWidth=2;g.fill();g.stroke()})}
  function draw(){if(fm.hidden)return;if(fmTab==='new')paint($('pxfmc'),[gen(ty,prm())]);else holes(true)}
  /* modifier la dernière forme créée, si elle est encore sélectionnée et inchangée */
  let tm=0;function live(commit){draw();if(!lastQ||!S.rects.includes(lastQ)||PX.ms.length!==1||PX.ms[0]!==lastQ||sig(lastQ)!==lastSig)return;
    setPts(lastQ,enPilier(at(gen(ty,prm()),lastC[0],lastC[1])));lastSig=sig(lastQ);pxDraw();clearTimeout(tm);tm=setTimeout(()=>{try{pxApply();pxFill();pxDraw();lastSig=sig(lastQ)}catch(e){signale('forme',e)}if(commit)done('Forme : '+TN[ty].toLowerCase())},commit?0:150)}
  function create(){if(plx.hidden)return;const c=[rd2(PX.v.x),rd2(PX.v.z)];const q=newPoly(enPilier(at(gen(ty,prm()),c[0],c[1])));q.th=.3;S.rects.push(q);PX.ms=[q];PX.sel=q;pxApply();refresh();
    lastQ=q;lastSig=sig(q);lastC=c;done(TN[ty]);$('pxfmn').classList.remove('bad');$('pxfmn').textContent='« '+TN[ty]+' » créé. Modifiez les réglages : la forme suit tant qu’elle reste sélectionnée.'}
  /* percer : trous en grille, centrés sur la forme sélectionnée */
  function holePolys(q){const P=shapePoly(q),{x0,x1,z0,z1}=bboxOf(P),cx=(x0+x1)/2+val('ox',0),cz=(z0+z1)/2+val('oz',0);
    const t=F('ht').value,g=F('hg').checked,nc=g?Math.round(Math.max(1,Math.min(20,val('hc',1)))):1,nr=g?Math.round(Math.max(1,Math.min(20,val('hr',1)))):1,gx=val('hx',2),gz=val('hz',2),p={w:val('hw',.6),d:val('hd',.6),n:val('hn',6),s:32,rot:0},o=gen(t==='ell'?'ell':t==='poly'?'poly':'rect',p),L=[];
    for(let i=0;i<nc;i++)for(let j=0;j<nr;j++)L.push(at(o,cx+(i-(nc-1)/2)*gx,cz+(j-(nr-1)/2)*gz));return L}
  /* sens X ou Z : la forme vue de face (longueur de la face × hauteur des murs), avec les trous déjà faits et celui que l'on règle */
  function travers(q,sens){const x=sens==='x',P=shapePoly(q),u=P.map(p=>x?p[1]:p[0]),long=Math.max(...u)-Math.min(...u),haut=SALLE.hauteur,n=$('pxfmhn'),
    w=val('tw',.6),ht=val('th',.6),d=val('td',0),y=val('ty',1.2),rect=(d,y,w,ht)=>[[d-w/2,y],[d+w/2,y],[d+w/2,y+ht],[d-w/2,y+ht]];
    paint($('pxfmh'),[rect(0,0,long,haut),...(q.tr||[]).filter(t=>t.ax===sens).map(t=>rect(t.d,t.y,t.w,t.h)),rect(d,y,w,ht)],true);
    const refus=S.solid||q.base?'Choisissez une cloison ou un volume posé dans la pièce (pour un mur de la pièce : outil Fenêtre).':q.t==='circle'?'Une forme ronde ne se perce pas en travers.':w<.1||ht<.1?'Le trou est trop petit.':
      Math.abs(d)+w/2>long/2-.2+1e-6?'La face fait '+fmN(long)+' m : gardez 20 cm de chaque côté du trou (essayez l’autre sens).':y<SKH()+.02||y+ht>haut-.1+1e-6?'Le trou doit rester au-dessus de la plinthe et à 10 cm sous le haut du mur.':
      faces(P,sens,d,w)||'';
    const pris=(q.tr||[]).some(t=>t.ax===sens&&Math.abs(t.d-d)<(t.w+w)/2&&y<t.y+t.h&&t.y<y+ht);
    return {refus,pris,t:{ax:sens,d,y,w,h:ht},n}}
  /* le trou doit ressortir : chaque face qu'il rencontre le contient en entier (marge de 20 cm), et elles vont par deux. Sinon, dans un L, il ne serait percé que d'un côté */
  function faces(P,sens,d,w){const m=sens==='x'?0:1,o=1-m,u=P.map(p=>p[o]),pos=(Math.min(...u)+Math.max(...u))/2+d,g=pos-w/2,dr=pos+w/2;let n=0;
    const angle='Le trou rencontre un angle de la forme : déplacez-le ou réduisez-le (20 cm de chaque côté).',segs=[];
    for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],lo=Math.min(a[o],b[o]),hi=Math.max(a[o],b[o]);if(hi-lo<1e-6)continue;
      if(Math.abs(b[m]-a[m])>.33*(hi-lo)){if(hi>g+1e-6&&lo<dr-1e-6)return angle;continue}segs.push({p:(a[m]+b[m])/2,lo,hi})}
    for(const f of MODULES.facesAlignees(segs)){if(f.hi<=g+1e-6||f.lo>=dr-1e-6)continue;if(g<f.lo+.2-1e-6||dr>f.hi-.2+1e-6)return angle;n++}
    return n&&n%2===0?'':'Le trou ne traverserait pas la forme à cet endroit.'}
  function holes(only){if(!only)msgT=Date.now();const q=PX.ms.length===1?PX.ms[0]:null,n=$('pxfmhn'),b=$('pxfmhgo');b.disabled=!q;fm.querySelector('[data-k="hn"]').hidden=F('ht').value!=='poly';$('pxfmg').hidden=!F('hg').checked;
    const sens=F('sens').value;$('pxfmt').hidden=sens==='y';$('pxfmv').hidden=sens!=='y';$('pxfmhx').hidden=!(q&&q.tr&&q.tr.length);
    if(!q){paint($('pxfmh'),[]);if(only&&Date.now()-msgT<6000)return;n.classList.remove('bad');n.textContent='Sélectionnez une seule forme : la pièce (les trous deviennent des piliers) ou une autre forme (entaille sur son bord).';return}
    if(sens!=='y'){const r=travers(q,sens);n.classList.toggle('bad',!!r.refus);if(only){const ferme=(q.tr||[]).some(t=>!percees(q,[t]).length);n.classList.toggle('bad',!!r.refus||ferme);n.textContent=ferme?'La forme a changé : un trou n’est plus percé. « Reboucher » l’enlève.':r.refus||(r.pris?'Ce trou est percé. Déplacez-le dans l’aperçu pour en percer un autre.':'Glissez le trou dans l’aperçu, puis « Percer ».');return}
      if(shLk())return;const refus=r.refus||(r.pris?'Il y a déjà un trou à cet endroit.':'');n.classList.toggle('bad',!!refus);if(refus){n.textContent=refus;return}q.tr=[...q.tr||[],r.t];pxApply();refresh();done('Percer en travers');n.textContent='Trou percé.';holes(true);n.textContent='Trou percé.';return}
    const H=holePolys(q);paint($('pxfmh'),[shapePoly(q),...H],true);if(only)return;
    if(shLk())return;
    if(F('hg').checked&&((val('hc',1)>=1.5&&Math.abs(val('hx',2))<val('hw',.6))||(val('hr',1)>=1.5&&Math.abs(val('hz',2))<val('hd',.6)))){n.classList.add('bad');n.textContent='Les trous se chevauchent : l’entraxe doit être au moins égal à la taille du trou.';return}
    if(q.base){const B=shapePoly(q);if(H.some(P=>P.some(([x,z])=>!ptIn(x,z,B)))){n.classList.add('bad');n.textContent='Un trou dépasse de la pièce : réduisez-le ou déplacez-le (décalage).';return}
      const nw=H.map(P=>newPoly(enPilier(P)));S.rects.push(...nw);PX.ms=nw;PX.sel=nw[nw.length-1];pxApply();refresh();done('Percer : '+nw.length+' pilier'+(nw.length>1?'s':''));
      n.classList.remove('bad');n.textContent=nw.length+' pilier'+(nw.length>1?'s':'')+' ajouté'+(nw.length>1?'s':'')+' dans la pièce.';return}
    let res;try{res=MODULES.combiner('d',[shapePoly(q),...H])}catch(e){n.classList.add('bad');n.textContent=e&&e.message==='trou'?'Impossible : le trou serait fermé à l’intérieur de cette forme. Faites-le déborder du bord (décalage), ou percez la pièce elle-même.':'Perçage impossible sur cette forme.';return}
    res=(res||[]).filter(P=>P&&P.length>=3);if(!res.length){n.classList.add('bad');n.textContent='Le trou couvre toute la forme : rien n’est modifié.';return}
    pxRemove([q]);const nw=res.map(P=>newPoly(enPilier(P)));S.rects.push(...nw);PX.ms=nw;PX.sel=nw[nw.length-1];pxApply();refresh();done('Percer');n.classList.remove('bad');n.textContent='Forme entaillée.'}
  function showForms(t){if(plx.hidden)return;fm.hidden=false;if(!fm.style.left){const W=$('pxcw').getBoundingClientRect();fm.style.left=Math.max(4,W.right-262-14)+'px';fm.style.top=(W.top+10)+'px'}if(t)fmTabSet(t);draw()}
  function fmTabSet(t){fmTab=t;fm.querySelectorAll('[data-ft]').forEach(b=>b.classList.toggle('on',b.dataset.ft===t));fm.querySelectorAll('[data-fp]').forEach(p=>p.hidden=p.dataset.fp!==t);draw()}
  fm.querySelector('.pvh').addEventListener('click',e=>{if(e.target.closest('[data-v="x"]'))fm.hidden=true});
  drag(fm.querySelector('.pvh'),(dx,dy)=>{const r=fm.getBoundingClientRect();fm.style.left=Math.max(0,Math.min(innerWidth-r.width,r.left+dx))+'px';fm.style.top=Math.max(0,Math.min(innerHeight-40,r.top+dy))+'px'});
  fm.addEventListener('click',e=>{const a=e.target.closest('[data-ft]'),b=e.target.closest('[data-ty]');if(a)fmTabSet(a.dataset.ft);if(b){setTy(b.dataset.ty);live(true)}});
  fm.addEventListener('input',e=>{if(e.target.closest('[data-fp="new"]'))live(false);else draw()});
  fm.addEventListener('change',e=>{if(e.target.closest('[data-fp="new"]'))live(true)});
  /* « Percer » : le trou se déplace à la souris (ou au doigt) dans l'aperçu ; cela règle les champs Décalage X et Z. L'échelle du début du geste est gardée */
  {const c=$('pxfmh');let G=null;c.style.cursor='move';c.style.touchAction='none';
    c.addEventListener('pointerdown',e=>{if(PX.ms.length!==1||e.button>0||!c.echelle)return;e.preventDefault();const t=F('sens').value!=='y',ch=t?['td','ty']:['ox','oz'];G={x:e.clientX,y:e.clientY,ch,ox:val(ch[0],0),oz:val(ch[1],0),k:c.echelle*c.getBoundingClientRect().width/c.width};try{c.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}});
    c.addEventListener('pointermove',e=>{if(!G)return;const pas=v=>String(Math.round(v*20)/20);/* champs numériques : le point, pas la virgule */F(G.ch[0]).value=pas(G.ox+(e.clientX-G.x)/G.k);F(G.ch[1]).value=pas(G.oz-(e.clientY-G.y)/G.k);holes(true)});
    const fin=()=>{G=null};c.addEventListener('pointerup',fin);c.addEventListener('pointercancel',fin)}
  $('pxfmhx').onclick=()=>{const q=PX.ms.length===1?PX.ms[0]:null;if(!q||!q.tr||shLk())return;delete q.tr;pxApply();refresh();done('Reboucher les trous');holes(true)};
  /* sur le plan : un perçage en travers se voit (bande claire bordée de pointillés rouges, à l'endroit et à la largeur du trou) */
  /* ce qu'un trou perce aujourd'hui dans la forme : des paires de faces, comme en 3D. Rétrécie ou tournée après coup, la forme peut ne plus être percée */
  const percees=(q,trous)=>{const P=shapePoly(q);return q.t==='circle'?[]:percer([[P,trous,MODULES.construireMurs([P],[],null).E.map((e,i)=>({e,i}))]]).tunnels};
  PXC.dessin.push(()=>{try{if(!PX.lv.sh||S.solid)return;(S.rects||[]).forEach(q=>{if(q.base||!q.tr||!q.tr.length)return;const c=pxx;
    percees(q,q.tr).forEach(({x,pos,w,p0,p1})=>{const g=pos-w/2,d=pos+w/2,A=x?[sx(p0),sz(d)]:[sx(g),sz(p1)],B=x?[sx(p1),sz(g)]:[sx(d),sz(p0)];
      c.save();c.fillStyle='rgba(255,255,255,.85)';c.fillRect(A[0],A[1],B[0]-A[0],B[1]-A[1]);c.strokeStyle='#c0392b';c.lineWidth=1.5;c.setLineDash([5,3]);c.beginPath();
      if(x){c.moveTo(A[0],A[1]);c.lineTo(B[0],A[1]);c.moveTo(A[0],B[1]);c.lineTo(B[0],B[1])}else{c.moveTo(A[0],A[1]);c.lineTo(A[0],B[1]);c.moveTo(B[0],A[1]);c.lineTo(B[0],B[1])}c.stroke();c.restore()})})}catch(e){signale('trous sur le plan',e)}});
  $('pxfmgo').onclick=create;$('pxfmhgo').onclick=()=>holes(false);
  /* les touches tapées dans le panneau ne doivent pas agir sur le plan */
  fm.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur()});
  addEventListener('pointerup',()=>{if(!fm.hidden&&fmTab==='hole')setTimeout(()=>holes(true),80)},true);
  new MutationObserver(()=>bouton.classList.toggle('on',!fm.hidden)).observe(fm,{attributes:true,attributeFilter:['hidden']});
  setTy('poly');
  return {panneau:fm,montrer:showForms,onglet:()=>fmTab,contour:gen}}

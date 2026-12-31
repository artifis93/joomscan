/* ===== 31. v179-v181 : plan 2D — le mobilier dessiné en filaire, à sa place et dans son orientation (calque « Mobilier » : œil + cadenas) ;
   flèche noire : clic = choisir un meuble (Maj : en ajouter), glisser = déplacer toute la sélection, rond bleu = tourner (Maj : par 15°),
   rectangle de sélection = formes + meubles + emplacements ; flèches = déplacer, Suppr = retirer ; au survol, son nom (« Fauteuil 1 »…) ;
   barre du haut : nom, dimensions, orientation de l'objet choisi ===== */
{
  /* tous les objets posés au sol : le cube est un meuble comme un autre (il garde sa liste à lui dans le projet, pour que les anciens fichiers s'ouvrent) */
  const tous=()=>[...blocks,...chairs],cube=c=>blocks.includes(c);
  const fp=c=>{if(cube(c))return [c.w/100,c.d/100];try{if(RZK&&RZK[c.k]){const d=RZD(c);if(d&&d[0]>0&&d[1]>0)return [d[0],d[1]]}}catch(e){signale('taille du meuble',e)}
    return c.k==='t'?[+c.tw||1,c.sh==='round'?(+c.tw||1):(+c.td||1)]:c.k==='f'?[.72,.8]:[.5,.5]};
  const round=c=>(c.k==='t'&&c.sh==='round')||c.k==='tr';
  const NM={f:'Fauteuil',t:'Table',sf:'Canapé',bn:'Banc capitonné',bm:'Banc design',bk:'Banc cuir',pl:'Socle',tr:'Plante',po:'Potelets',dk:'Banque d’accueil',vt:'Vitrine',lf:'Fauteuil lounge',ct:'Chaise coque',tv:'Table réfectoire',tb:'Table bois'};
  const kn=c=>cube(c)?'Cube':NM[c.k]||'Chaise';
  const nameOf=window.pxFurnName=c=>{const k=kn(c);let i=0;for(const z of tous()){if(kn(z)===k)i++;if(z===c)break}return k+' '+i};
  const F={ms:[],hov:null,drag:null,co:null,prev:[]};window._PXF=F;
  Object.defineProperty(F,'sel',{get(){return F.ms.length===1?F.ms[0]:null},set(v){F.ms=v?[v]:[]}});
  const vis=()=>PX.lv.mb!==0,lk=()=>!!PX.lk.mb;
  const live=c=>c&&(chairs.includes(c)||cube(c));
  const deg=r=>Math.round((((r*180/Math.PI)%360)+360)%360)%360;
  /* rotation de Babylon autour de Y : x' = x·cos + z·sin ; z' = −x·sin + z·cos (et l'inverse pour le test de clic) */
  const toW=(c,lx,lz)=>{const r=+c.ry||0,co=Math.cos(r),si=Math.sin(r);return [c.x+lx*co+lz*si,c.z-lx*si+lz*co]};
  const inside=(c,gx,gz,tol)=>{const [w,d]=fp(c),r=+c.ry||0,co=Math.cos(r),si=Math.sin(r),dx=gx-c.x,dz=gz-c.z;
    if(round(c))return Math.hypot(dx,dz)<=w/2+tol;const lx=dx*co-dz*si,lz=dx*si+dz*co;return Math.abs(lx)<=w/2+tol&&Math.abs(lz)<=d/2+tol};
  const hit=(X,Y)=>{if(!vis())return null;const gx=wx(X),gz=wz(Y),tol=3/PX.v.ps;for(const c of tous().reverse()){if(isFinite(+c.x)&&isFinite(+c.z)&&inside(c,gx,gz,tol))return c}return null};
  /* poignée de rotation : rond bleu à 24 px au-delà du bord, dans l'axe local +z du meuble */
  const rotH=c=>{const [w,d]=fp(c),ext=(round(c)?w:d)/2,P=toW(c,0,ext+24/PX.v.ps),E=toW(c,0,ext);return {X:sx(P[0]),Y:sz(P[1]),eX:sx(E[0]),eY:sz(E[1])}};
  const showRot=()=>F.sel&&PX.tool==='sel'&&!lk()&&vis();
  const rnd=rd2,act=pxAct;
  const move=c=>{try{if(!c._n)return;if(!cube(c))return placeChair(c);for(const m of [c._n,c._s])if(m){m.position.x=c.x;m.position.z=c.z;m.rotation.y=+c.ry||0}}catch(e){signale('placement',e)}};
  /* geste terminé : les cubes déplacés sont refaits, avec leur ombre, et leur fiche est relue */
  const fini=L=>{if(!L.some(cube))return;buildBlocks();if(L.includes(CHOIX.cube))fillBlock()};
  /* v186 : familles de mobilier et couleurs (chaises marron, tables blanches, canapés gris foncé, plantes vertes…), réglables dans l'onglet Mobilier */
  const FAM=[{id:'ch',n:'Chaises et fauteuils',k:['','c','f','lf','ct'],c:'#8b5a2b'},{id:'tb',n:'Tables et banque d’accueil',k:['t','dk','tv','tb'],c:'#ffffff'},{id:'sf',n:'Canapés et bancs',k:['sf','bn','bm','bk'],c:'#3d4246'},
    {id:'pt',n:'Plantes',k:['tr'],c:'#2f9e44'},{id:'so',n:'Socles et vitrines',k:['pl','vt'],c:'#c9ced4'},{id:'po',n:'Potelets à cordon',k:['po'],c:'#9c1c2b'}];
  let FCOL={};try{FCOL=JSON.parse(localStorage.getItem('g3dFurnCol')||'{}')||{}}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}
  const famOf=c=>FAM.find(f=>f.k.includes(c&&c.k||''))||FAM[0];
  window.pxFurnFam=FAM;window.pxFurnFamOf=famOf;
  window.pxFurnCol=c=>{const f=typeof c==='string'?FAM.find(x=>x.id===c):famOf(c);return (f&&FCOL[f.id])||(f?f.c:'#8b5a2b')};
  window.pxFurnSetCol=(id,hex)=>{if(hex)FCOL[id]=hex;else delete FCOL[id];try{localStorage.setItem('g3dFurnCol',JSON.stringify(FCOL))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}try{pxDraw()}catch(e){signale('dessin du plan',e)}try{mmT=0}catch(e){signale('dessin du plan',e)}};
  const h2r=h=>{h=String(h).replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16)||0;return [n>>16&255,n>>8&255,n&255]};
  const mix=(h,m,a)=>{const A=h2r(h),B=h2r(m);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*a).toString(16).padStart(2,'0')).join('')};
  const lum=h=>{const [r,g,b]=h2r(h);return (.299*r+.587*g+.114*b)/255};
  window.pxFurnShade={mix,lum};
  window.pxFurnDraw=function(cx,c,W,w,d,ps,on,hv,isRound){const F=cube(c)?c.c||'#d9d9d6':window.pxFurnCol(c),L=lum(F),E=L>.78?'#5c636a':mix(F,'#000',.45),D=L<.4?mix(F,'#fff',.38):mix(F,'#000',.28),k=c.k||'',big=Math.min(w,d)*ps>=9;
    const poly=P=>{cx.beginPath();P.forEach((p,i)=>cx[i?'lineTo':'moveTo'](p[0],p[1]));cx.closePath()};
    const R=(x0,z0,x1,z1)=>poly([W(x0,z0),W(x1,z0),W(x1,z1),W(x0,z1)]);
    const circ=(lx,lz,r)=>{const C=W(lx,lz);cx.beginPath();cx.arc(C[0],C[1],Math.max(1.5,r*ps),0,7)};
    const paint=(fill,stroke,lw)=>{if(fill){cx.fillStyle=fill;cx.fill()}if(stroke){cx.strokeStyle=stroke;cx.lineWidth=lw||2;cx.stroke()}};
    const line=(a,b,col,lw)=>{const A=W(a[0],a[1]),B=W(b[0],b[1]);cx.beginPath();cx.moveTo(A[0],A[1]);cx.lineTo(B[0],B[1]);cx.strokeStyle=col;cx.lineWidth=lw||1.2;cx.stroke()};
    const w2=w/2,d2=d/2;cx.save();cx.lineJoin='round';
    if(cube(c)){R(-w2,-d2,w2,d2);paint(F,E,2);/* diagonales légères : on lit « volume » et non « tapis » */const X=L>.5?'rgba(0,0,0,.18)':'rgba(255,255,255,.3)';line([-w2,-d2],[w2,d2],X,1);line([w2,-d2],[-w2,d2],X,1)}
    else if(k==='tr'){const r=w/2;for(let i=0;i<7;i++){const a=i/7*Math.PI*2+(+c.ry||0),C=W(Math.cos(a)*r*.5,Math.sin(a)*r*.5);cx.beginPath();cx.ellipse(C[0],C[1],Math.max(2,r*.5*ps),Math.max(1,r*.24*ps),-a,0,7);paint(F,E,1.4)}
      circ(0,0,Math.min(.22,r*.3));paint(mix(F,'#000',.35),E,1.4)}
    else if(isRound){const r=w/2;circ(0,0,r);paint(F,E,2);if(big){circ(0,0,Math.max(.02,r-.07));paint(null,D,1)}}
    else if(k==='sf'){const bk=Math.min(.24,d*.25),ar=Math.min(.2,w*.12);R(-w2,-d2,w2,d2);paint(F,E,2);
      if(big){R(-w2,d2-bk,w2,d2);paint(mix(F,'#000',.25),E,1.2);R(-w2,-d2,-w2+ar,d2);paint(mix(F,'#000',.18),E,1.2);R(w2-ar,-d2,w2,d2);paint(mix(F,'#000',.18),E,1.2);
        const sw=w-2*ar,n=Math.max(1,Math.round(sw/.7));for(let i=1;i<n;i++){const x=-w2+ar+sw*i/n;line([x,-d2+.04],[x,d2-bk],D,1.2)}}}
    else if(k===''||k==='c'||k==='f'||k==='lf'||k==='ct'){const bk=k==='f'||k==='lf'?Math.min(.18,d*.24):Math.min(.1,d*.22),ar=k==='f'||k==='lf'?Math.min(.12,w*.17):0;R(-w2,-d2,w2,d2);paint(F,E,2);
      if(big){R(-w2,d2-bk,w2,d2);paint(mix(F,'#000',.3),E,1.2);if(ar){R(-w2,-d2,-w2+ar,d2-bk);paint(mix(F,'#000',.18),E,1.1);R(w2-ar,-d2,w2,d2-bk);paint(mix(F,'#000',.18),E,1.1)}}}
    else if(k==='bn'||k==='bm'||k==='bk'){R(-w2,-d2,w2,d2);paint(F,E,2);if(big){if(k==='bn'){const n=Math.max(2,Math.round(w/.3));for(let i=1;i<n;i++)for(const z of [-d2/2,d2/2]){circ(-w2+w*i/n,z,.018);paint(D)}}else{const n=Math.max(2,Math.round(w/.6));for(let i=1;i<n;i++){const x=-w2+w*i/n;line([x,-d2],[x,d2],D,1)}}}}
    else if(k==='t'||k==='tv'||k==='tb'){R(-w2,-d2,w2,d2);paint(F,E,2);if(big){R(-w2+.06,-d2+.06,w2-.06,d2-.06);paint(null,D,1)}}
    else if(k==='dk'){R(-w2,-d2,w2,d2);paint(F,E,2);if(big){R(-w2,-d2,w2,-d2+Math.min(.3,d*.3));paint(mix(F,'#000',.15),E,1.2)}}
    else if(k==='vt'){const m=Math.min(.09,w*.12);/* socle cylindrique : vitrine ronde */if((c.pf||'cube')!=='cube'){circ(0,0,w2);paint(F,E,2);if(big){circ(0,0,Math.max(.02,w2-m));paint('rgba(165,216,255,.75)',D,1)}}
      else{R(-w2,-d2,w2,d2);paint(F,E,2);if(big){R(-w2+m,-d2+m,w2-m,d2-m);paint('rgba(165,216,255,.75)',D,1)}}}
    else if(k==='pl'){R(-w2,-d2,w2,d2);paint(F,E,2);if(big){const m=Math.min(w,d)*.28;R(-m,-m,m,m);paint(mix(F,'#000',.4),E,1)}}
    else if(k==='po'){const x=w2-.12;line([-x,0],[x,0],F,Math.max(2.5,.05*ps));const n=w>1.8?3:2;for(let i=0;i<n;i++){circ(-x+2*x*i/(n-1),0,.07);paint('#adb5bd','#343a40',1.4)}}
    else{R(-w2,-d2,w2,d2);paint(F,E,2)}
    if(on||hv){cx.beginPath();if(isRound||k==='tr'||(k==='vt'&&(c.pf||'cube')!=='cube')){const C=W(0,0);cx.arc(C[0],C[1],Math.max(2,w2*ps)+2,0,7)}else{const P=[W(-w2,-d2),W(w2,-d2),W(w2,d2),W(-w2,d2)];poly(P)}
      if(on){cx.fillStyle='rgba(25,113,194,.12)';cx.fill()}cx.setLineDash(on?[]:[4,3]);cx.strokeStyle='#1971c2';cx.lineWidth=on?2.4:1.8;cx.stroke();cx.setLineDash([])}
    cx.restore()};
  window.pxFurn=function(cx){if(!vis()||!tous().length)return;const ps=PX.v.ps;
    F.ms=F.ms.filter(live);if(!live(F.hov))F.hov=null;
    /* une forme est déplacée à la souris : les meubles choisis la suivent */
    if(PX.mode==='move'&&F.co&&F.co.length&&PX.st&&PX.st.o&&PX.st.o[0]){const o=PX.st.o[0],dx=o.q.x-o.x,dz=o.q.z-o.z;F.co.forEach(k=>{const x=rnd(k.x+dx),z=rnd(k.z+dz);if(x!==k.c.x||z!==k.c.z){k.c.x=x;k.c.z=z;move(k.c)}})}
    cx.save();cx.setLineDash([]);cx.lineJoin='round';
    tous().forEach(c=>{if(!isFinite(+c.x)||!isFinite(+c.z))return;const [w,d]=fp(c),on=F.ms.includes(c),hv=c===F.hov;
      const W=(lx,lz)=>{const p=toW(c,lx,lz);return [sx(p[0]),sz(p[1])]};
      window.pxFurnDraw(cx,c,W,w,d,ps,on,hv,round(c))});
    const c=F.sel;if(c&&PX.tool==='sel'){if(showRot()){const h=rotH(c);cx.strokeStyle='#1971c2';cx.lineWidth=1.2;cx.setLineDash([3,3]);cx.beginPath();cx.moveTo(h.eX,h.eY);cx.lineTo(h.X,h.Y);cx.stroke();cx.setLineDash([]);
      cx.fillStyle='#fff';cx.beginPath();cx.arc(h.X,h.Y,6,0,7);cx.fill();cx.lineWidth=2;cx.stroke()}
      cx.font='600 11px system-ui,sans-serif';const t=nameOf(c)+' · '+deg(+c.ry||0)+'°'+(lk()?' 🔒':''),C=[sx(c.x),sz(c.z)],tw=cx.measureText(t).width;
      cx.fillStyle='rgba(255,255,255,.9)';cx.fillRect(C[0]-tw/2-4,C[1]+10,tw+8,16);cx.fillStyle='#1971c2';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(t,C[0],C[1]+18)}
    cx.restore()};
  /* info-bulle au survol */
  const tip=document.createElement('div');tip.id='pxftip';tip.style.cssText='position:fixed;z-index:calc(var(--z-modal) + 5);pointer-events:none;background:#212529;color:#fff;font:600 12px system-ui,sans-serif;padding:3px 7px;border-radius:4px;white-space:nowrap;display:none';document.body.appendChild(tip);
  const hideTip=()=>{tip.style.display='none'};
  const plx=()=>document.getElementById('plx');
  const XY=pxPt;
  const lkMsg=()=>{pxMsg('Calque « Mobilier » verrouillé : ouvrez son cadenas (Calques) pour déplacer ou tourner les meubles.',true);PX._orT=Date.now()};
  pxc.parentNode.addEventListener('pointerdown',e=>{if(e.target!==pxc||PX.tool!=='sel'||e.button>0||PX.space||plx().hidden)return;F.prev=PX.ms.slice();const [X,Y]=XY(e);
    let c=null,mode=null;
    if(showRot()){const h=rotH(F.sel);if(Math.hypot(h.X-X,h.Y-Y)<=9){mode='rot';c=F.sel}}
    if(!mode){
      /* priorité aux poignées de la forme choisie et aux emplacements de tableaux */
      if(PX.sel&&PX.ms.length===1&&poigneeSous(PX.sel,X,Y))return;
      try{if(PX.lv.sl&&!PX.lk.sl&&slotHit(X,Y))return}catch(e){signale('emplacements',e)}
      c=hit(X,Y);if(!c)return;mode='move'}
    e.stopPropagation();e.preventDefault();hideTip();try{window._winDesel&&window._winDesel()}catch(e){signale('fenêtres',e)}
    if(mode==='move'){if(e.shiftKey){if(F.ms.includes(c)){F.ms=F.ms.filter(z=>z!==c);try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw();return}F.ms=[...F.ms,c]}
      else if(!F.ms.includes(c)){F.ms=[c];PX.sel=null;PX.ms=[];PX.ss=[]}}
    if(lk()){lkMsg();try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw();return}
    let q=[];if(mode==='move'&&PX.ms.length){if(orLk(PX.ms))orMsg();else q=PX.ms.map(s=>({q:s,x:s.x,z:s.z}))}
    F.drag={c,mode,gx:wx(X),gz:wz(Y),o:F.ms.map(z=>({c:z,x:z.x,z:z.z})),q,moved:0};
    const n=F.ms.length+q.length;act(mode==='rot'?'Pivoter : '+nameOf(c):n>1?'Déplacer '+n+' objets':'Déplacer : '+nameOf(c));
    try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()},true);
  /* clic hors meuble : la sélection de meubles suit celle des formes (Maj = garder) */
  pxc.parentNode.addEventListener('pointerdown',e=>{if(e.target!==pxc||PX.tool!=='sel'||e.button>0)return;F.co=null;
    if(PX.mode==='move'&&PX.sel){if(!e.shiftKey&&!F.prev.includes(PX.sel))F.ms=[];F.co=lk()?null:F.ms.map(c=>({c,x:c.x,z:c.z}))}
    else if((PX.mode==='box'||PX.mode==='sdrag'||PX.mode==='size')&&!e.shiftKey)F.ms=[]});
  addEventListener('pointermove',e=>{const D=F.drag;if(!D)return;e.stopPropagation();const [X,Y]=XY(e),c=D.c,gx=wx(X),gz=wz(Y);
    if(D.mode==='move'){const dx=gx-D.gx,dz=gz-D.gz;{const L=D.o.map(k=>[k.c,rnd(k.x+dx),rnd(k.z+dz)]);/* des formes bougent avec eux : ils les suivent */if(D.q.length)L.forEach(([c,x,z])=>{c.x=x;c.z=z});else deplacerAuSol(L);D.o.forEach(k=>move(k.c))}D.q.forEach(k=>{k.q.x=rd2(k.x+dx);k.q.z=rd2(k.z+dz)})}
    else{let a=Math.atan2(gx-c.x,gz-c.z);const st=(e.shiftKey?15:1)*Math.PI/180;a=Math.round(a/st)*st;c.ry=Math.round(a*1e4)/1e4;move(c)}
    D.moved=1;pxc.style.cursor=D.mode==='rot'?'grabbing':'move';pxDraw()},true);
  addEventListener('pointerup',()=>{const bouges=F.drag?F.drag.moved?F.drag.o:[]:F.co||[];F.suivis=new Set((F.drag&&F.drag.q.length?F.drag.o:F.co||[]).map(k=>k.c));F.co=null;const D=F.drag;if(D){F.drag=null;if(D.moved&&D.q.length)pxApply();try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()}fini(bouges.map(k=>k.c))},true);
  pxc.addEventListener('pointermove',e=>{if(F.drag||PX.mode){hideTip();return}const X=e.offsetX,Y=e.offsetY;let c=hit(X,Y);
    const onR=showRot()&&(h=>Math.hypot(h.X-X,h.Y-Y)<=9)(rotH(F.sel));if(onR)c=F.sel;
    if(c!==F.hov){F.hov=c;pxDraw()}
    if(c){tip.textContent=(onR?'Tourner : '+nameOf(c)+' (Maj : par 15°)':nameOf(c))+(lk()?' — verrouillé':'');tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY+16)+'px';tip.style.display='block';if(PX.tool==='sel')pxc.style.cursor=lk()?'not-allowed':onR?'grab':'move'}else hideTip()});
  pxc.addEventListener('pointerleave',()=>{hideTip();if(F.hov){F.hov=null;pxDraw()}});
  /* rectangle de sélection : formes (inchangé) + meubles dont le centre est dedans + emplacements de tableaux */
  PXC.cadre.push((add,inB)=>{
    if(vis()){const inn=tous().filter(c=>inB(c.x,c.z));F.ms=add?[...new Set([...F.ms,...inn])]:inn}
    if(PX.lv.sl)try{const ss=slotsNow().filter(t=>{const E=GE.E[t.wall];return E&&inB(E.m[0]+E.d[0]*t.a,E.m[1]+E.d[1]*t.a)}).map(t=>({wall:t.wall,a:t.a,y:t.y}));
      PX.ss=add?[...PX.ss,...ss.filter(z=>!PX.ss.some(q=>skm(q,z)))]:ss}catch(e){signale('emplacements',e)}});
  /* flèches avec des formes : les meubles choisis avancent avec elles, avant que la salle soit refaite (sinon ils auraient avancé deux fois avec une salle entière) */
  F.avec=(dx,dz)=>{F.ms=F.ms.filter(live);if(!F.ms.length||lk())return;F.ms.forEach(c=>{c.x=rnd(c.x+dx);c.z=rnd(c.z+dz);move(c)});fini(F.ms);F.suivis=new Set(F.ms);F.fait=true};
  /* clavier : flèches, Suppr, Échap sur les meubles choisis (les formes choisies en même temps sont traitées par le plan) */
  addEventListener('keydown',e=>{F.ms=F.ms.filter(live);if(!F.ms.length||plx().hidden||inField(e)||e.ctrlKey||e.metaKey)return;const k=e.key;
    if(k.startsWith('Arrow')){if(F.fait)F.fait=false;else if(lk()){lkMsg()}else{const s=e.shiftKey?.25:.05;const L=F.ms.map(c=>[c,rnd(c.x+(k==='ArrowLeft'?-s:k==='ArrowRight'?s:0)),rnd(c.z+(k==='ArrowUp'?s:k==='ArrowDown'?-s:0))]);deplacerAuSol(L);F.ms.forEach(move);fini(F.ms)}}
    else if(k==='Delete'||k==='Backspace'){if(lk()){lkMsg()}else{const cubes=F.ms.some(cube);if(F.ms.length===1)act('Supprimer : '+nameOf(F.ms[0]));F.ms.forEach(c=>{const L=cube(c)?blocks:chairs;L.splice(L.indexOf(c),1);CHOIX.oublierSi('meuble',c);CHOIX.oublierSi('cube',c)});F.ms=[];buildChairs();if(cubes)buildBlocks();try{syncPanel()}catch(e){signale('panneau',e)}}}
    else if(k==='Escape'){F.ms=[]}
    else return;
    if(!PX.ms.length){e.preventDefault();e.stopPropagation()}try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()},true);
  /* barre du haut : ce qui est choisi, avec dimensions et orientation — v182 : les valeurs se modifient directement (Entrée pour valider) */
  const v2=x=>String(Math.round((+x||0)*100)/100).replace('.',',');
  const fire=(id,v)=>{const el=document.getElementById(id);if(!el)return;el.value=String(v);el.dispatchEvent(new Event('change',{bubbles:true}))};
  let FK='';const ORP=[0,15,30,45,60,90,120,135,150,180,210,225,270,315];
  const render=(I1,key,parts)=>{const sig=key+'|'+parts.map(p=>typeof p==='string'?p:p.l+'='+p.v+(p.dis?'d':'')).join('|');
    if(I1.contains(document.activeElement)&&FK.split('|')[0]===key)return;if(sig===FK&&I1.firstElementChild)return;FK=sig;
    I1.innerHTML=parts.map((p,i)=>typeof p==='string'?'<span class="ti">'+esc(p)+'</span>':p.f?'<button type="button" data-i="'+i+'" title="'+esc(p.t)+'">'+esc(p.l)+'</button>':(p.pre?'<span class="tfw">':'')+'<label class="tf" title="'+esc(p.t||p.l)+'">'+esc(p.l)+
      (p.opts?'<select data-i="'+i+'"'+(p.dis?' disabled':'')+'>'+p.opts.map(o=>'<option'+(String(o)===String(p.v)?' selected':'')+'>'+o+'</option>').join('')+'</select>'
        :'<input data-i="'+i+'" type="text" inputmode="decimal" value="'+esc(p.v)+'"'+(p.dis?' disabled':'')+'>')+(p.u?'<i>'+p.u+'</i>':'')+'</label>'+
      (p.pre?'<select class="pre" data-i="'+i+'" title="Réglages prédéfinis"'+(p.dis?' disabled':'')+'><option value="">▾</option>'+p.pre.map(o=>'<option value="'+o+'">'+o+(p.u||'')+'</option>').join('')+'</select></span>':'')).join('');
    I1._parts=parts;I1.title=parts.map(p=>typeof p==='string'?p:p.f?p.l:p.l+' '+p.v+(p.u||'')).join(' · ')};
  const poser=(c,x,z)=>{if(!deplacerAuSol([[c,x,z]]))notify('Cette position est hors de la salle : le meuble reste où il était.');move(c);fini([c])};
  const furnParts=c=>{const d=lk(),[W,D]=fp(c),P=[];
    if(cube(c))[['L','w','Largeur'],['P','d','Profondeur'],['H','h','Hauteur']].forEach(([l,k,t])=>P.push({l,v:v2(c[k]),u:'cm',dis:d,t:t+' du cube',set:v=>{c[k]=Math.max(5,v);fini([c])}}));
    else if(c.k==='t'){if(c.sh==='round')P.push({l:'Ø',v:v2(c.tw),u:'m',dis:d,t:'Diamètre de la table',set:v=>{c.tw=Math.max(.4,Math.min(4,v));buildChairs()}});
      else{P.push({l:'L',v:v2(c.tw),u:'m',dis:d,t:'Longueur de la table',set:v=>{c.tw=Math.max(.4,Math.min(6,v));buildChairs()}});P.push({l:'P',v:v2(c.td),u:'m',dis:d,t:'Profondeur de la table',set:v=>{c.td=Math.max(.4,Math.min(4,v));buildChairs()}})}}
    else if(['bn','bm','po','dk'].includes(c.k))P.push({l:'L',v:v2(c.L||(RZC[c.k]&&RZC[c.k].L)||W),u:'m',dis:d,t:'Longueur',set:v=>{c.L=Math.max(.6,Math.min(8,v));buildChairs()}},v2(D)+' m de prof.');
    else P.push(round(c)?'Ø '+v2(W)+' m':v2(W)+' × '+v2(D)+' m');
    P.push({l:'Orientation',v:deg(+c.ry||0),u:'°',dis:d,pre:ORP,t:'Orientation en degrés, sens des aiguilles d’une montre (saisie libre ou réglage prédéfini)',set:v=>{c.ry=Math.round(((((v%360)+360)%360)*Math.PI/180)*1e4)/1e4;move(c);fini([c])}});
    P.push({l:'X',v:v2(c.x),u:'m',dis:d,set:v=>poser(c,rnd(v),c.z)},{l:'Z',v:v2(c.z),u:'m',dis:d,set:v=>poser(c,c.x,rnd(v))});
    if(d)P.push('verrouillé');return P};
  /* même bouton que dans l'onglet Emplacements : sur téléphone, les onglets ne sont pas affichés */
  const egal=()=>({l:'⇤ Même espace ⇥',t:$('pxsev').title,f:slotEntre});
  /* hauteur d'extrusion : une seule pour toute la salle (murs, formes et piliers), la même que dans Salle › Forme de la salle, qui la contrôle et l'applique */
  const hauteur=d=>({l:'Hauteur des murs',v:v2(S.wh||3),u:'m',dis:d,pre:[2.4,2.7,3,3.5,4,5,6,8].map(v=>v2(v)),t:'Hauteur d’extrusion : tous les murs et toutes les formes du plan montent à cette hauteur en 3D (2,4 à 12 m)',set:v=>fire('pwh',v)});
  const topInfo=()=>{const S1=document.getElementById('pxsel'),I1=document.getElementById('pxinfo');if(!S1||!I1)return;F.ms=F.ms.filter(live);
    const nF=F.ms.length,nS=PX.ms.length,nT=PX.ss.length,A=window._winAPI,w=A&&A.WS>=0?A.wins()[A.WS]:null;let s=null,key='',parts=null;
    if(nF===1&&!nS&&!nT){const c=F.ms[0];s=nameOf(c);key='f'+c.id;parts=furnParts(c)}
    else if((nF&&(nS||nT||nF>1))||(nT&&nS)){const p=[];if(nS)p.push(nS+' forme'+(nS>1?'s':''));if(nF)p.push(nF+' meuble'+(nF>1?'s':''));if(nT)p.push(nT+' emplacement'+(nT>1?'s':''));s=(nF+nS+nT)+' objets choisis';key='m';parts=[p.join(' · ')]}
    else if(nS===1){const q=PX.ms[0],P=shapePoly(q),d=!!(PX.lk.sh||(PX.lk.or&&q.base));s=shName(q);key='s'+S.rects.indexOf(q);
      parts=[{l:'L',v:v2(q.w),u:'m',dis:d,t:'Largeur',set:v=>fire('pxw',v)},{l:'P',v:v2(q.d),u:'m',dis:d,t:'Profondeur',set:v=>fire('pxd',v)},hauteur(d),
        {l:'Orientation',v:String(Math.round(pxOri(q)*10)/10).replace('.',','),u:'°',dis:d||q.t==='circle'&&Math.abs(q.w-q.d)<1e-6,pre:ORP,t:'Orientation en degrés, sens des aiguilles d’une montre (saisie libre ou réglage prédéfini)',set:v=>window.pxSetOri(q,v)},
        {l:'X',v:v2(q.x),u:'m',dis:d,t:'X du coin bas-gauche',set:v=>fire('pxx',v)},{l:'Z',v:v2(q.z),u:'m',dis:d,t:'Z du coin bas-gauche',set:v=>fire('pxz',v)},
        fmN(polyArea(P))+' m² · '+P.length+' points'+(d?' · verrouillée':'')]}
    else if(nT&&!nS){if(nT===1){const t=PX.ss[0];s='Emplacement de tableau';key='t';parts=[egal(),'mur '+((t.wall|0)+1)+' · à '+fmN(+t.a||0)+' m du milieu du mur'+(t.y!=null?' · hauteur '+fmN(+t.y)+' m':'')]}else{s=nT+' emplacements de tableaux';key='t';parts=[egal()]}}
    else if(w&&!nS){const g=A.seg(w),P=A.poly(),d=!!PX.lk.sh;let o=0;if(g&&P){const C=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);let n=[-g.d[1],g.d[0]];if((C[0]-g.m[0])*n[0]+(C[1]-g.m[1])*n[1]<0)n=[-n[0],-n[1]];o=deg(Math.atan2(n[0],n[1]))}
      s=(w.o?'Ouverture ':'Fenêtre ')+(A.WS+1);key='w'+A.WS;parts=[{l:'Largeur',v:v2(g?g.ww:+w.w||1.2),u:'m',dis:d,set:v=>fire('pxww',v)},{l:'Position',v:v2(g?g.ac:+w.a||0),u:'m',dis:d,t:'Décalage depuis le milieu du mur',set:v=>fire('pxwa',v)},
        ...(w.o?[]:[{l:'Hauteur',v:v2(+w.hh||1.4),u:'m',dis:d,set:v=>fire('pxwh',v)},{l:'Allège',v:v2(+w.y||.9),u:'m',dis:d,set:v=>fire('pxwy',v)}]),'mur '+((w.e|0)+1)+' · orientation '+o+'°'+(d?' · verrouillée':'')]}
    if(s===null){if(nS)return;s='Aucune sélection';key='0';parts=[hauteur(false)]}
    if(S1.textContent!==s)S1.textContent=s;render(I1,key,parts)};
  {const I1=document.getElementById('pxinfo');if(I1){
    I1.addEventListener('change',e=>{const el=e.target.closest('[data-i]');if(!el)return;const p=(I1._parts||[])[+el.dataset.i];if(el.classList.contains('pre')&&el.value==='')return;const v=parseFloat(String(el.value).replace(',','.'));
      FK='';if(p&&p.set&&isFinite(v)&&!p.dis){if(el.classList.contains('pre'))act(p.l+' : '+el.value+(p.u||''));try{p.set(v)}catch(err){signale('barre du haut',err)}}try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw();try{el.blur()}catch(e){signale('champ de saisie',e)}});
    I1.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;b.blur();const p=I1._parts[+b.dataset.i];if(p&&p.f)p.f()});
    I1.addEventListener('keydown',e=>{if(e.target.dataset.i===undefined||e.target.tagName==='BUTTON')return;if(e.key==='Enter'){e.preventDefault();e.target.blur()}else if(e.key==='Escape'){FK='';e.target.blur();topInfo()}});
    }}
  PXC.fiche.push(()=>{try{topInfo()}catch(e){signale('barre du haut',e)}});
  PXC.dessin.push(()=>{try{topInfo()}catch(e){signale('barre du haut',e)}});
}


/* Plan 2D : supprimer, créer, ajouter un point, combiner, aligner, tourner, dupliquer, cadrer la vue */
/* v180 : cadenas « Plan 3D d’origine » fermé = la pièce de base ne bouge pas par erreur */
function orLk(L){L=(L||[]).filter(Boolean);if(!L.length||!PX.lk)return false;if(PX.lk.sh){PX._lkw='sh';return true}if(PX.lk.or&&L.some(q=>q.base)){PX._lkw='or';return true}return false}
function shLk(){if(PX.lk&&PX.lk.sh&&PX.ms.length){PX._lkw='sh';orMsg();return true}return false}
function orMsg(){PX._orT=0;pxMsg(PX._lkw==='sh'?'Calque « Formes du plan » verrouillé : ouvrez son cadenas (Calques) pour déplacer ou modifier les formes.':'Pièce d’origine verrouillée : ouvrez le cadenas « Plan 3D d’origine » (Calques) pour la déplacer ou la modifier.',true);PX._orT=Date.now()}
function pxDelete(){if(shLk())return;if(PX.ms.some(q=>q.base))pxMsg('La forme de base ne peut pas être supprimée (vous pouvez la modifier).',true);if(!PX.ms.filter(q=>!q.base).length)return;pxRemove(PX.ms);PX.sel=null;PX.ms=[];pxApply();pxFill();pxDraw()}
function pxCreate(t,x,z,w,d){const q={x,z,w,d,t,th:.3,r:0};if(t==='circle'){q.t='circle'}S.rects.push(q);PX.sel=q;PX.ms=[q];return q}
const DEFD={rect:[3,2],wall:[3,.2],circle:[2,2],L:[4,4],T:[4,3],Lr:[4,4]};
function addVertex(h){const q=h.q;toPoly(q);const P=shapePoly(q),fk=j=>j>h.i?j+1:j,garder=surPlace();if(q.base)baseRemap(fk,P.length+1);else{numeroterForme(q,sansArrondi(q));remapEdges(q,fk,P.length+1)}P.splice(h.i+1,0,h.pt);setPts(q,P);if(!q.base){coinAjoute(q,h.i+1);NUMEROS.set(q,sansArrondi(q));numeroterForme(q)}garder();PX.sel=q;PX.ms=[q];return h.i+1}
function delVertex(q,k){const P=shapePoly(q),c=P.length;if(c<=3){pxMsg('Une forme doit garder au moins 3 points.',true);return false}toPoly(q);
  const fk=j=>{if(j===k)j=(k-1+c)%c;return j>k?j-1:j},garder=surPlace();if(q.base)baseRemap(fk,c-1);else{numeroterForme(q,sansArrondi(q));remapEdges(q,fk,c-1)}P.splice(k,1);setPts(q,P);if(!q.base){coinRetire(q,k);NUMEROS.set(q,sansArrondi(q));numeroterForme(q)}garder();return true}
/* Pathfinder */
function pxPath(op){if(shLk())return;if(PX.ms.some(q=>q.base))pxMsg('La forme de base est ignorée par le Pathfinder.');const L=PX.ms.filter(q=>!q.base).sort((a,b)=>S.rects.indexOf(a)-S.rects.indexOf(b));if(L.length<2){pxMsg('Pathfinder : sélectionnez au moins 2 formes (Maj + clic).',true);return}
  let res;try{res=MODULES.combiner(op,L.map(shapePoly))}catch(e){pxMsg(e.message==='trou'?'Impossible : le résultat contiendrait un trou fermé (anneau). Gardez des formes séparées, ou faites déborder la forme.':'Pathfinder : opération impossible sur ces formes.',true);return}
  res=res.filter(P=>P&&P.length>=3);if(!res.length){pxMsg('Le résultat est vide : aucune modification.',true);return}
  pxRemove(L);const nw=res.map(P=>newPoly(enPilier(P)));S.rects.push(...nw);PX.ms=nw;PX.sel=nw[nw.length-1];pxApply();pxFill();pxDraw();
  pxMsg('Pathfinder : '+({u:'union',d:'soustraction',i:'intersection',x:'exclusion'}[op])+' effectuée ('+nw.length+' forme'+(nw.length>1?'s':'')+'). Les tableaux des formes fusionnées sont à replacer.')}
/* Alignement : sur la sélection (≥ 2 formes), sur l'ensemble du plan ou sur l'origine ; répartition régulière (≥ 3 formes) */
function pxAlign(m){if(shLk())return;const L=PX.ms.filter(q=>!q.base),A=S.rects.filter(q=>!q.base);if(!L.length)return;let ref=$('pxref').value;if(ref==='sel'&&L.length<2)ref='all';const bs=ref==='sel'?L:A,o=ref==='org',
  x0=o?0:Math.min(...bs.map(q=>q.x)),x1=o?0:Math.max(...bs.map(q=>q.x+q.w)),z0=o?0:Math.min(...bs.map(q=>q.z)),z1=o?0:Math.max(...bs.map(q=>q.z+q.d));
  if(/^d/.test(m)){if(L.length<3){pxMsg('Répartition : sélectionnez au moins 3 formes.',true);return}const hz=m[1]==='h',cn=m[2]==='c',K=[...L].sort((a,b)=>cn?(hz?a.x+a.w/2-b.x-b.w/2:a.z+a.d/2-b.z-b.d/2):(hz?a.x-b.x:a.z-b.z)),la=K[K.length-1];
    if(cn){const c0=hz?K[0].x+K[0].w/2:K[0].z+K[0].d/2,c1=hz?la.x+la.w/2:la.z+la.d/2;K.forEach((q,i)=>{const c=c0+(c1-c0)*i/(K.length-1);if(hz)q.x=c-q.w/2;else q.z=c-q.d/2})}
    else{const a0=hz?K[0].x:K[0].z,a1=hz?la.x+la.w:la.z+la.d,tot=K.reduce((t,q)=>t+(hz?q.w:q.d),0),gap=(a1-a0-tot)/(K.length-1);let p=a0;K.forEach(q=>{if(hz){q.x=p;p+=q.w+gap}else{q.z=p;p+=q.d+gap}})}}
  else L.forEach(q=>{if(m==='l')q.x=x0;else if(m==='r')q.x=x1-q.w;else if(m==='c')q.x=(x0+x1)/2-q.w/2;else if(m==='t')q.z=z1-q.d;else if(m==='b')q.z=z0;else if(m==='m')q.z=(z0+z1)/2-q.d/2});
  L.forEach(q=>{q.x=rd2(q.x);q.z=rd2(q.z)});pxApply();pxFill();pxDraw()}
/* orientation d'une forme : degrés dans le sens des aiguilles d'une montre sur le plan (comme les meubles) ; un quart de tour q.r+1 = −90° */
const pxOri=q=>q.ang!=null?q.ang:(((4-((q.r|0)%4))%4)*90),pxNorm=a=>{a=Math.round(a*10)/10%360;return a<0?a+360:a};
function pxRot(n){if(!PX.ms.length)return;if(orLk(PX.ms)){orMsg();return}PX.ms.forEach(q=>{const a=pxOri(q);for(let k=0;k<n;k++){const cx=q.x+q.w/2,cz=q.z+q.d/2;q.r=((q.r|0)+1)%4;[q.w,q.d]=[q.d,q.w];q.x=rd2(cx-q.w/2);q.z=rd2(cz-q.d/2)}if(n%4)q.ang=pxNorm(a-90*n)});pxApply();pxFill();pxDraw()}
function pxFlip(ax){if(shLk())return;const L=PX.ms.filter(q=>!q.base);if(!L.length){pxMsg('Le miroir ne s’applique pas à la forme de base.',true);return}L.forEach(q=>{if(q.t==='circle')return;
    /* rectangle : seuls ses coins arrondis changent de place */
    if(q.t==='rect'){const P=shapePoly(q),cx=2*q.x+q.w,cz=2*q.z+q.d,de=P.map(([x,z])=>P.findIndex(p=>Math.hypot(p[0]-(ax==='h'?cx-x:x),p[1]-(ax==='h'?z:cz-z))<1e-6));['cr','ck'].forEach(c=>{if(Array.isArray(q[c])&&q[c].length===4&&!de.includes(-1))q[c]=de.map(j=>q[c][j])});return}
    const c=pxN(q);toPoly(q);q.P=q.P.map(([u,v])=>ax==='h'?[1-u,v]:[u,1-v]).reverse();coinsRetournes(q);
    const rm=p=>{const o=S.rects.slice(0,S.rects.indexOf(q)).reduce((t,s)=>t+pxN(s),0);if(p.wall>=o&&p.wall<o+c){p.wall=o+((c-2-(p.wall-o))%c+c)%c;p.a=-p.a}};remapMurs(rm);NUMEROS.set(q,contourForme(q))});pxApply();pxFill();pxDraw()}
function pxRep(n,dx,dz){const L=PX.ms.filter(q=>!q.base);if(!L.length){pxMsg('La forme de base ne peut pas être dupliquée.',true);return}n=Math.max(1,Math.min(50,n|0||1));let last=[];
  for(let k=1;k<=n;k++){last=L.map(q=>{const c=JSON.parse(JSON.stringify(q));c.x=rd2(q.x+dx*k);c.z=rd2(q.z+dz*k);return c});S.rects.push(...last)}
  PX.ms=last;PX.sel=last[last.length-1];pxApply();pxFill();pxDraw();pxMsg(n*L.length+' forme'+(n*L.length>1?'s':'')+' créée'+(n*L.length>1?'s':'')+'.')}
function pxDup(){pxRep(1,.5,-.5)}
function pxFit(){const pts=[];(S.rects||[]).forEach(q=>shapePoly(q).forEach(p=>pts.push(p)));if(S.orig){(S.orig.holes||[]).forEach(h=>h.forEach(p=>pts.push(p)));if(!S.orig.solid)(S.orig.plan||[]).forEach(p=>pts.push(p))}
  if(!pts.length)pts.push([-8,-6],[8,6]);const b=bboxOf(pts),w=Math.max(2,b.x1-b.x0),h=Math.max(2,b.z1-b.z0);
  PX.v={x:(b.x0+b.x1)/2,z:(b.z0+b.z1)/2,ps:Math.max(3,Math.min(400,Math.min((W_()-RUL-60)/w,(H_()-RUL-60)/h)))};pxStatus();pxDraw()}
function zoomAt(f,X,Y){const gx=wx(X),gz=wz(Y);PX.v.ps=Math.max(3,Math.min(400,PX.v.ps*f));PX.v.x=gx-(X-W_()/2)/PX.v.ps;PX.v.z=gz+(Y-H_()/2)/PX.v.ps;pxStatus();pxRedraw()}

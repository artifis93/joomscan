/* ===== Plan 2D (v66+) : éditeur façon Illustrator (outils, règles, repères, calques, alignement, Pathfinder) ===== */
const PT={rect:4,circle:24,L:6,T:8,Lr:22},pxN=q=>q.base?(q.t==='poly'?q.P.length+(GE&&GE.gapI>=0?1:0):PT[q.t||'rect']):(NUMEROS.get(q)||contourForme(q)).P.length;
const wallHolders=()=>[...blocs(),...texts,...(S.crosses||[])];
/* Indices d'arêtes de la forme de base : l'ouverture coupe une arête en deux (A1 / A2) */
const baseK=(j,di,gp)=>!gp||j<di?{k:j,pt:0}:j===di?{k:di,pt:0}:j===di+1?{k:di,pt:1}:{k:j-1,pt:0},baseE=(k,pt,di,gp)=>!gp?k:(k<di?k:k===di?di+pt:k+1);
/* déplacer l'ouverture : murs notés avant (null si la pièce n'a pas de forme de base), puis tout suit */
const doorBegin=()=>S.rects&&S.rects[0]&&S.rects[0].base?aretes().E:null;
function doorEnd(av){if(!av)return;suivreMurs(av,aretes().E);pxApply()}
const doorMut=(f)=>{const sn=doorBegin();f();doorEnd(sn)};
/* l'historique du plan (Annuler / Rétablir) est tenu par _PXH (plus bas) : plus de pile séparée ; pxSnap reste comme point d'appel */
const pxState=()=>JSON.stringify({r:S.rects||[],g:S.guides||[],d:S.door||null,c:S.crosses||null,o:S.off||0,sg:S.slotGap||0,w:works.map(w=>[w.wall,w.a,w.y,w.id,w.pile||null]),t:texts.map(t=>[t.wall,t.a,t.y]),m:chairs.map(({_n,...c})=>c)}),pxSnap=()=>{};
const PX={v:{x:0,z:0,ps:40},sel:null,ms:[],mode:null,st:null,dirty:0,tool:'sel',grid:true,mag:true,rul:true,space:false,mx:0,mz:0,mi:false,open:true,la:'sh',
  lv:{gd:1,sl:1,sh:1,or:1,mb:1},lk:{gd:0,sl:0,sh:0,im:0,or:1,mb:0},hv:null,ss:[],sw:-1},pxc=$('plxc'),pxx=pxc.getContext('2d');
const RUL=22,rd2=v=>Math.round(v*100)/100,fmN=v=>(Math.round(v*100)/100).toString().replace('.',','),
  W_=()=>pxc.clientWidth,H_=()=>pxc.clientHeight,
  sx=x=>W_()/2+(x-PX.v.x)*PX.v.ps,sz=z=>H_()/2-(z-PX.v.z)*PX.v.ps,wx=X=>(X-W_()/2)/PX.v.ps+PX.v.x,wz=Y=>-(Y-H_()/2)/PX.v.ps+PX.v.z;
const pxSize=()=>{const d=Math.min(2,devicePixelRatio||1);pxc.width=Math.round(pxc.clientWidth*d);pxc.height=Math.round(pxc.clientHeight*d)};
const TN={rect:'Rectangle',circle:'Rond',L:'Angle L',T:'Té',Lr:'L arrondi',poly:'Forme libre'},
  shName=q=>q.base?'Pièce (forme de base)':q.t==='rect'&&Math.min(q.w,q.d)<=.31?'Mur droit':TN[q.t||'rect'];
/* Contour (sens horaire) d'une forme dans sa boîte w × d, après rotation de r × 90° : les épaisseurs restent exactes quand on étire ; boîte plus étroite que l'épaisseur : elle est réduite (jamais de côté de longueur nulle) */
function shapeBase(q){const r=(q.r|0)%4,W=r%2?q.d:q.w,D=r%2?q.w:q.d,t=Math.max(.05,Math.min(q.th||.3,Math.min(W,D)-.02));let P;
  if(q.t==='poly')P=q.P.map(([u,v])=>[u*W,v*D]);
  else if(q.t==='circle')P=[...Array(24).keys()].map(i=>{const a=-2*Math.PI*i/24;return [W/2+W/2*Math.cos(a),D/2+D/2*Math.sin(a)]});
  else if(q.t==='L')P=[[0,0],[0,D],[t,D],[t,t],[W,t],[W,0]];
  else if(q.t==='Lr'){const ro=Math.min(Math.max(t+.05,Math.min(Math.max(t*3,.6),W-.02,D-.02)),W-.01,D-.01),ri=Math.max(.005,ro-t),N=8,arc=(cx,cz,r,a0,a1)=>[...Array(N+1).keys()].map(i=>{const a=(a0+(a1-a0)*i/N)*Math.PI/180;return [cx+r*Math.cos(a),cz+r*Math.sin(a)]});
    P=[[W,0],...arc(ro,ro,ro,-90,-180),[0,D],[t,D],...arc(t+ri,t+ri,ri,180,270),[W,t]]}
  else if(q.t==='T')P=[[0,D],[W,D],[W,D-t],[W/2+t/2,D-t],[W/2+t/2,0],[W/2-t/2,0],[W/2-t/2,D-t],[0,D-t]];
  else P=[[0,0],[0,D],[W,D],[W,0]];
  return P.map(([x,z])=>r===1?[D-z,x]:r===2?[W-x,D-z]:r===3?[z,W-x]:[x,z])}
const shapePoly=q=>shapeBase(q).map(([x,z])=>[q.x+x,q.z+z]);
const bboxOf=P=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;P.forEach(([x,z])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)});return {x0,x1,z0,z1}};
/* deux murs d'un même contour se croisent-ils ? */
const murCroise=P=>{const n=P.length,c=(a,b,p)=>Math.sign((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]));
  return P.some((a,i)=>{const b=P[(i+1)%n];for(let j=i+2;j<n;j++){if(!i&&j===n-1)continue;const p=P[j],q=P[(j+1)%n];if(c(a,b,p)*c(a,b,q)<0&&c(p,q,a)*c(p,q,b)<0)return true}return false})};
function setPts(q,P){const b=bboxOf(P);q.t='poly';q.r=0;q.x=b.x0;q.z=b.z0;q.w=Math.max(.01,b.x1-b.x0);q.d=Math.max(.01,b.z1-b.z0);q.P=P.map(([x,z])=>[(x-q.x)/q.w,(z-q.z)/q.d]);return q}
const toPoly=q=>(q.t==='poly'&&!(q.r|0))?q:setPts(q,shapePoly(q));
/* contour d'un pilier, d'une cloison ou d'un volume : sens horaire, pour que ses murs regardent la salle (dans l'autre sens, une œuvre accrochée dessus était cachée à l'intérieur) */
const enPilier=P=>aireP(P)>0?P.slice().reverse():P;
const newPoly=P=>{const q={x:0,z:0,w:1,d:1,t:'poly',th:.3,r:0,P:[]};return setPts(q,P)};
/* Repères et accrochage */
/* position de la souris dans le plan, en pixels */
const pxPt=e=>{const r=pxc.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
const snapV=(v,ax)=>{if(!PX.mag)return rd2(v);const tol=7/PX.v.ps;let b=null,bd=tol;
  if(PX.lv.gd)(S.guides||[]).forEach(g=>{if(g.o===(ax==='x'?'v':'h')){const d=Math.abs(g.v-v);if(d<bd){bd=d;b=g.v}}});return b!==null?b:Math.round(v/.25)*.25};
const snapMove=(b,dx,dz)=>{const f=(ax,d)=>{const lo=ax==='x'?b.x0:b.z0,hi=ax==='x'?b.x1:b.z1,mid=(lo+hi)/2;if(!PX.mag)return d;const tol=7/PX.v.ps;let best=null,bd=tol;
    if(PX.lv.gd)(S.guides||[]).forEach(g=>{if(g.o!==(ax==='x'?'v':'h'))return;[lo,mid,hi].forEach(p=>{const e=g.v-(p+d);if(Math.abs(e)<bd){bd=Math.abs(e);best=d+e}})});
    return best!==null?best:Math.round((lo+d)/.25)*.25-lo};return [f('x',dx),f('z',dz)]};
const selBox=()=>{const L=PX.ms;if(!L.length)return null;return {x0:Math.min(...L.map(q=>q.x)),x1:Math.max(...L.map(q=>q.x+q.w)),z0:Math.min(...L.map(q=>q.z)),z1:Math.max(...L.map(q=>q.z+q.d))}};
function pxHandles(r){const L=sx(r.x),R=sx(r.x+r.w),T=sz(r.z+r.d),B=sz(r.z),mx=(L+R)/2,my=(T+B)/2;
  return [['tl',L,T],['t',mx,T],['tr',R,T],['l',L,my],['r',R,my],['bl',L,B],['b',mx,B],['br',R,B]].map(([id,X,Y])=>({id,X,Y}))}
const inPoly=(p,gx,gz)=>ptIn(gx,gz,p);
const segDist=(gx,gz,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((gx-a[0])*dx+(gz-a[1])*dz)/(dx*dx+dz*dz||1)));return {d:Math.hypot(gx-a[0]-t*dx,gz-a[1]-t*dz),t}};
function pxHit(X,Y){if(!PX.lv.sh||PX.lk.sh)return null;const gx=wx(X),gz=wz(Y),tol=6/PX.v.ps;return [...S.rects].reverse().find(q=>{const p=shapePoly(q);let m=1e9;for(let i=0,j=p.length-1;i<p.length;j=i++)m=Math.min(m,segDist(gx,gz,p[i],p[j]).d);return q.base?m<Math.max(tol,.25):(inPoly(p,gx,gz)||m<tol)})}
function edgeHit(X,Y,tolPx){if(!PX.lv.sh||PX.lk.sh)return null;const gx=wx(X),gz=wz(Y),tol=tolPx/PX.v.ps;let best=null;
  [...S.rects].reverse().forEach(q=>{const p=shapePoly(q),c=p.length;for(let i=0;i<c;i++){const a=p[i],b=p[(i+1)%c],s=segDist(gx,gz,a,b);if(s.d<tol&&(!best||s.d<best.d))best={q,i,t:s.t,d:s.d,pt:[a[0]+(b[0]-a[0])*s.t,a[1]+(b[1]-a[1])*s.t]}}});return best}
function vtxHit(X,Y){for(const q of [...PX.ms].reverse()){const p=shapePoly(q);for(let i=0;i<p.length;i++)if(Math.hypot(sx(p[i][0])-X,sz(p[i][1])-Y)<8)return {q,i}}return null}
function guideHit(X,Y){if(!PX.lv.gd||PX.lk.gd)return null;return (S.guides||[]).find(g=>g.o==='v'?Math.abs(sx(g.v)-X)<4:Math.abs(sz(g.v)-Y)<4)||null}
/* Plan 3D d'origine : photographie de la pièce avant la première modification au plan 2D */
function pxCapOrig(){if(S.rm)return;const g=GE&&GE.gap;let gp=null;if(g&&g.e){const e=g.e,a0=g.a-g.W/2,a1=g.a+g.W/2;gp=[[e.m[0]+e.d[0]*a0,e.m[1]+e.d[1]*a0],[e.m[0]+e.d[0]*a1,e.m[1]+e.d[1]*a1]]}
  S.orig={solid:!!S.solid,plan:PL().map(p=>p.slice()),holes:HL().map(h=>h.map(p=>p.slice())),gap:gp}}
function lyImg(){const L=S.layer;if(!L||!L.src)return null;if(PX.lyS!==L.src){PX.lyS=L.src;PX.lyI=null;const i=new Image();i.onload=()=>{PX.lyI=i;if(!$('plx').hidden)pxDraw()};i.src=L.src}return PX.lyI}
/* ---- Dessin ---- */
function pathP(c,p){c.beginPath();p.forEach(([x,z],i)=>i?c.lineTo(sx(x),sz(z)):c.moveTo(sx(x),sz(z)));c.closePath()}
const MAJ={.05:5,.1:5,.25:5,.5:5,1:10,2:4,5:5,10:5,20:4,50:5};
function rulerSteps(){const ps=PX.v.ps,s=[.05,.1,.25,.5,1,2,5,10,20,50].find(v=>v*ps>=64)||50;return {major:s,minor:s/MAJ[s]}}
function pxRulers(c,W,H){const {major,minor}=rulerSteps();c.save();c.fillStyle='#f0f0f0';c.fillRect(0,0,W,RUL);c.fillRect(0,0,RUL,H);c.fillStyle='#e4e4e4';c.fillRect(0,0,RUL,RUL);
  c.strokeStyle='#b8b8b8';c.lineWidth=1;c.beginPath();c.moveTo(RUL,RUL-.5);c.lineTo(W,RUL-.5);c.moveTo(RUL-.5,RUL);c.lineTo(RUL-.5,H);c.stroke();
  c.fillStyle='#555';c.font='10px system-ui';c.textAlign='left';c.fillText('m',6,14);c.strokeStyle='#888';
  const lab=v=>major<1?v.toFixed(2).replace('.',','):String(Math.round(v));
  c.beginPath();for(let i=Math.floor(wx(RUL)/minor);i*minor<=wx(W)+minor;i++){const x=i*minor,X=Math.round(sx(x))+.5,mj=i%MAJ[major]===0,md=i%(MAJ[major]/2)===0&&MAJ[major]%2===0;c.moveTo(X,RUL);c.lineTo(X,RUL-(mj?14:md?9:5));if(mj)c.fillText(lab(x),X+3,10)}c.stroke();
  c.beginPath();for(let i=Math.floor(wz(H)/minor);i*minor<=wz(RUL)+minor;i++){const z=i*minor,Y=Math.round(sz(z))+.5,mj=i%MAJ[major]===0,md=i%(MAJ[major]/2)===0&&MAJ[major]%2===0;c.moveTo(RUL,Y);c.lineTo(RUL-(mj?14:md?9:5),Y);
    if(mj){c.save();c.translate(10,Y-3);c.rotate(-Math.PI/2);c.fillText(lab(z),0,0);c.restore()}}c.stroke();
  if(PX.mi){c.strokeStyle='#e03131';c.beginPath();c.moveTo(sx(PX.mx)+.5,0);c.lineTo(sx(PX.mx)+.5,RUL);c.moveTo(0,sz(PX.mz)+.5);c.lineTo(RUL,sz(PX.mz)+.5);c.stroke()}c.restore()}
/* ---- Emplacements des tableaux (croix de la 3D) : toujours numérotés ---- */
const slotsNow=()=>{try{return SL()}catch(_){return []}},skm=(s,z)=>z.wall===s.wall&&Math.abs(z.a-s.a)<1e-6&&Math.abs(z.y-s.y)<1e-6,
  /* l'œuvre d'un repère est celle dont il est le repère le plus proche (avant : à moins de 90 cm, un petit tableau comptait aussi pour le repère voisin, et glisser l'un emportait l'autre) */
  loinDe=(z,w)=>Math.abs(z.a-w.a)+Math.abs((z.y||1.5)-(w.y||1.5)),
  slotMatches=s=>({w:blocs().filter(w=>w.wall>=0&&slotMatch(s,w)&&!(S.crosses||slotsNow()).some(z=>z.wall===w.wall&&loinDe(z,w)<loinDe(s,w)-1e-6)).sort((p,q)=>loinDe(s,p)-loinDe(s,q)),t:texts.filter(t=>t.wall===s.wall&&Math.abs(t.a-s.a)<.9)});
function slotPts(s,wd){const e=GE.E[s.wall];if(!e)return null;const h=(wd||100)/200,o=4/PX.v.ps,f=t=>{t=Math.max(-e.len/2,Math.min(e.len/2,t));return [e.m[0]+e.d[0]*t+e.n[0]*o,e.m[1]+e.d[1]*t+e.n[1]*o]};return {e,p0:f(s.a-h),p1:f(s.a+h),c:f(s.a)}}
/* numéro écrit sur le plan : « 3 », ou « 3–5 » pour une pile */
const numeros=w=>{if(!(w instanceof Bloc))return ON(w);const n=w.m.map(ON),t=Math.min(...n)+'–'+Math.max(...n);return t.length<4?t:Math.min(...n)+'+'};
function pxSlots(c){if(!GE||!GE.E)return;const all=slotsNow(),used=new Set(),ln=(g,col,lw,dash)=>{c.lineCap='butt';c.setLineDash(dash||[]);c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(sx(g.p0[0]),sz(g.p0[1]));c.lineTo(sx(g.p1[0]),sz(g.p1[1]));c.stroke();c.setLineDash([])};
  all.forEach(s=>{const m=slotMatches(s),w=m.w[0],t=m.t[0];m.w.forEach(x=>used.add(x));const g=slotPts(s,w?w.w:t?t.w:100);if(!g)return;const sel=PX.ss.some(z=>skm(s,z)),col=w?'#ff6a00':t?'#12a37f':'#7b8499';
    if(sel){ln(g,'#e03131',22);/* v80 : emplacement repéré : contour rouge épais + flèche rouge venant de la salle */
      const cx=sx(g.c[0]),cy=sz(g.c[1]),nx=g.e.n[0],ny=-g.e.n[1],px=-ny,py=nx,t0=34,t1=76,hx=cx+nx*t0,hy=cy+ny*t0;c.save();c.setLineDash([]);c.lineCap='round';
      c.strokeStyle='#fff';c.lineWidth=11;c.beginPath();c.moveTo(cx+nx*t1,cy+ny*t1);c.lineTo(cx+nx*(t0+18),cy+ny*(t0+18));c.stroke();
      c.strokeStyle='#e03131';c.lineWidth=7;c.beginPath();c.moveTo(cx+nx*t1,cy+ny*t1);c.lineTo(cx+nx*(t0+18),cy+ny*(t0+18));c.stroke();
      c.beginPath();c.moveTo(hx,hy);c.lineTo(hx+nx*26+px*15,hy+ny*26+py*15);c.lineTo(hx+nx*26-px*15,hy+ny*26-py*15);c.closePath();c.fillStyle='#e03131';c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();c.restore()}ln(g,'#fff',w||t?9:7);ln(g,col,w||t?6:4,w||t?null:[7,5]);
    const X=sx(g.c[0])+g.e.n[0]*17,Y=sz(g.c[1])-g.e.n[1]*17,st=s.n===1;c.beginPath();c.arc(X,Y,10.5,0,7);c.fillStyle=col;c.fill();c.lineWidth=st?3.2:2;c.strokeStyle=st?'#16a34a':'#fff';c.stroke();
    c.fillStyle='#fff';c.font='bold 11.5px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(w?numeros(w):'',X,Y+.5);c.textBaseline='alphabetic';
    if(st){c.fillStyle='#15803d';c.font='bold 10px system-ui';c.lineWidth=3;c.strokeStyle='#fff';const ly=Y-17;c.strokeText('DÉBUT',X,ly);c.fillText('DÉBUT',X,ly)}});
  works.forEach(w=>{if(w.wall<0||used.has(bloc(w)))return;const g=slotPts({wall:w.wall,a:w.a},w.w);if(g)ln(g,'#ff6a00',6)});
  texts.forEach(t=>{if(t.wall<0||all.some(s=>slotMatches(s).t.includes(t)))return;const g=slotPts({wall:t.wall,a:t.a},t.w);if(g)ln(g,'#12a37f',6)})}
function slotHit(X,Y){let best=null,bd=14;slotsNow().forEach(s=>{const w=slotMatches(s).w[0],g=slotPts(s,w?w.w:100);if(!g)return;const a=[sx(g.p0[0]),sz(g.p0[1])],b=[sx(g.p1[0]),sz(g.p1[1])],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((X-a[0])*dx+(Y-a[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(X-a[0]-t*dx,Y-a[1]-t*dy),
      pc=[sx(g.c[0])+g.e.n[0]*17,sz(g.c[1])-g.e.n[1]*17],dd=Math.min(d,Math.hypot(X-pc[0],Y-pc[1])-5);if(dd<bd){bd=dd;best=s}});return best}
function wallAt(X,Y,maxPx){if(!GE||!GE.E)return null;const gx=wx(X),gz=wz(Y);let best=null;GE.E.forEach((e,i)=>{const t=(gx-e.m[0])*e.d[0]+(gz-e.m[1])*e.d[1],tc=Math.max(-e.len/2,Math.min(e.len/2,t)),d=Math.hypot(gx-e.m[0]-e.d[0]*tc,gz-e.m[1]-e.d[1]*tc);if(d*PX.v.ps<(maxPx||26)&&(!best||d<best.d))best={wall:i,a:t,d}});return best}
/* Anti-chevauchement : sur chaque mur, deux repères de même hauteur ne peuvent pas être plus proches que la largeur des tableaux + 15 cm.
   Les repères trop proches sont écartés (ou répartis également si le mur est trop court) et les tableaux / affiches suivent leur repère. */
const SPR={over:0};
function slotSpread(){SPR.over=SPR.moved=SPR.ote=0;if(!S.crosses||!S.crosses.length)return false;const cs=S.crosses,own=new Map();
  const used=new Set();[...blocs().filter(k=>k.wall>=0),...texts.filter(t=>t.wall>=0)].forEach(o=>{let b=null,bd=9;cs.forEach(c=>{if(!used.has(c)&&slotMatch(c,o)){const d=Math.abs(c.a-o.a)+Math.abs((c.y||1.5)-(o.y||1.5));if(d<bd){bd=d;b=c}}});if(b){own.set(o,b);used.add(b)}});
  /* œuvre d'un repère, demi-largeur et demi-hauteur réelles (cadre, marge et échelle compris) */
  const occ=c=>{for(const [o,v] of own)if(v===c)return o;return null},dim=c=>{const o=occ(c);return !o?{w:.3,h:0}:texts.includes(o)?{w:(+o.w||60)/200,h:(+o.h||20)/200}:hx(o)};let ch=false;
  /* deux tableaux : 5 cm entre les cadres, comme dans la salle, et rien s'ils sont l'un au-dessus de l'autre ; avec un repère vide : de quoi y accrocher un tableau de 60 cm */
  const dm=(a,b)=>{const A=dim(a),B=dim(b);return occ(a)&&occ(b)?(Math.abs(a.y-b.y)>=A.h+B.h?0:A.w+B.w+.05):Math.max(.5,Math.max(.3,A.w)+Math.max(.3,B.w)+.08)};
  const ailleurs=[],poser=(c,a)=>{if(Math.abs(a-c.a)>1e-6){c.a=occ(c)?a:rd2(a)/* arrondir un tableau l'approcherait de son voisin à moins de 5 cm */;ch=true}},oter=c=>{cs.splice(cs.indexOf(c),1);ch=true;SPR.ote++};
  const byW={};cs.forEach(c=>{(byW[c.wall]=byW[c.wall]||[]).push(c)});
  Object.keys(byW).forEach(wk=>{const e=GE.E[wk];if(!e)return;const lim=Math.max(0,e.len/2-.4),lm=c=>occ(c)?Math.max(0,Math.floor(bordMur(+wk,dim(c).w,0)*100+1e-6)/100):lim,rows=[];
    byW[wk].slice().sort((p,q)=>(p.y||1.5)-(q.y||1.5)).forEach(c=>{const r=rows.find(r=>Math.abs(r[0].y-c.y)<.4);r?r.push(c):rows.push([c])});
    rows.forEach(R=>{R.sort((p,q)=>p.a-q.a);const O=R.filter(occ),V=R.filter(c=>!occ(c)),court=L=>L.length>1&&L.reduce((t,c,i)=>t+(i?dm(L[i-1],c):0),0)>lm(L[0])+lm(L[L.length-1])+1e-6,loin=L=>L.reduce((k,c,i)=>Math.abs(c.a)>=Math.abs(L[k].a)?i:k,0);
      /* mur trop court : les tableaux en trop vont sur un repère libre d'un autre mur, sinon là où il reste de la place (avant : tassés sans tenir compte de leur largeur, ils se chevauchaient et dépassaient du mur) */
      while(court(O)){const k=loin(O),oc=O[k],D=dim(oc),E=cs.find(c=>c.wall!=wk&&!occ(c)&&GE.E[c.wall]&&Math.abs(c.a)<=bordMur(c.wall,D.w,0)&&!cs.some(v=>v!==c&&v.wall===c.wall&&occ(v)&&Math.abs(v.a-c.a)<dim(v).w+D.w+.05&&Math.abs(v.y-c.y)<dim(v).h+D.h));O.splice(k,1);if(E)own.set(occ(oc),E);else{const o=occ(oc);own.delete(o);ailleurs.push(o)}cs.splice(cs.indexOf(oc),1);ch=true;SPR.moved++}
      if(!O.length)while(court(V))oter(V.splice(loin(V),1)[0]);
      /* les tableaux d'abord (les repères vides seulement s'il n'y a pas de tableau) : ceux qui ont leur place ne bougent pas */
      const L=O.length?O:V,n=L.length,d=i=>dm(L[i-1],L[i]),A=L.map(c=>Math.max(-lm(c),Math.min(lm(c),c.a)));
      for(let i=1;i<n;i++)if(A[i]-A[i-1]<d(i)-1e-6)A[i]=A[i-1]+d(i);
      if(A[n-1]>lm(L[n-1])){A[n-1]=lm(L[n-1]);for(let i=n-2;i>=0;i--)A[i]=Math.min(A[i],lm(L[i]),A[i+1]-d(i+1))}
      if(n>1&&A[0]<-lm(L[0])-1e-6){for(let i=0;i<n;i++)A[i]=lm(L[i])*(2*i/(n-1)-1);SPR.over++}
      L.forEach((c,i)=>poser(c,A[i]));
      /* puis chaque repère vide dans la place qui reste entre eux ; sans place, il est retiré (avant : il poussait les tableaux) */
      if(O.length){let av=null;V.forEach(c=>{const g=O.filter(o=>o.a<=c.a).pop(),dr=O.find(o=>o.a>c.a);if(!av||(g&&g.a>av.a))av=g;const b0=av?av.a+dm(av,c):-lim,b1=dr?Math.min(lim,dr.a-dm(c,dr)):lim;
        if(b0>b1+1e-6)oter(c);else{poser(c,Math.max(b0,Math.min(b1,c.a)));av=c}})}})});
  own.forEach((c,o)=>{if(o.wall!==c.wall||Math.abs(o.a-c.a)>1e-6||(o.y||1.5)!==c.y){o.wall=c.wall;o.a=c.a;o.y=c.y;if(o instanceof Bloc)c.y=o.y/* une pile garde une hauteur qui tient sur le mur */;ch=true}});
  /* place cherchée une fois tous les autres à leur place finale */ailleurs.forEach(o=>o.wall=-1);ailleurs.forEach(o=>{if(texts.includes(o))reposerTexte(o);else placeFree(o);if(o.wall>=0&&!cs.some(c=>slotMatch(c,o)))cs.push({wall:o.wall,a:o.a,y:o.y||1.5})});return ch}
/* un tableau en touche un autre ou une fenêtre, dépasse du mur ou n'a pas son propre repère ; une pile est toujours revérifiée */
const aRanger=()=>{const {all,orph,ecart}=reperesAFaire();return orph.length||ecart.length||all.some(w=>w instanceof Bloc||hits(w,w.wall,w.a,w.y||1.5)||Math.abs(w.a)>bordMur(w.wall,hx(w).w,0))};
function slotCommit(){S.crossN=GE.E.length;gardeDepart(slotSpread);if(aRanger()){const d=[SPR.moved,SPR.over,SPR.ote];winRelocate();slotAdopt();[SPR.moved,SPR.over,SPR.ote]=d}if(SPR.moved)pxMsg(SPR.moved+' tableau'+(SPR.moved>1?'x':'')+' déplacé'+(SPR.moved>1?'s':'')+' : pas assez de place sur ce mur.');else if(SPR.over)pxMsg('Mur trop court : certains tableaux se touchent. Agrandissez le mur ou déplacez-en un sur un autre mur.',true);else if(SPR.ote)pxMsg(SPR.ote+' emplacement'+(SPR.ote>1?'s':'')+' vide'+(SPR.ote>1?'s':'')+' retiré'+(SPR.ote>1?'s':'')+' : pas assez de place à côté des tableaux.');buildWorks();pxFill();pxDraw()}
function slotAdd(wall,a,y){xmat();const e=GE.E[wall];if(!e)return null;const lim=Math.max(0,e.len/2-.4),c={wall,a:rd2(Math.max(-lim,Math.min(lim,a))),y:y||1.5};S.crosses.push(c);PX.ss=[{...c}];PX.sw=wall;slotCommit();return c}
function slotDel(list){if(!list.length)return;pxSnap();xmat();S.crosses=S.crosses.filter(c=>!list.some(s=>skm(s,c)));PX.ss=[];slotCommit();pxMsg('Emplacement supprimé : les autres sont renumérotés.')}
/* le repère donné (issu de slotsNow) devient le n° 1 */
function slotDepart(z){const N=slotsNow().length;if(!z||!N)return;const off=(((S.off||SL.ao)%N)+N)%N,ir=(z.n-1+off)%N;S.off=ir===0?N:ir}
/* fait un changement sans déplacer le départ de la visite : même repère, ou le plus proche du même mur s'il a disparu */
function gardeDepart(f){const z=S.off&&S.crosses?slotsNow().find(s=>s.n===1):null,c0=z&&S.crosses.find(c=>skm(z,c));f();if(!c0||!S.crosses)return;
  const d=S.crosses.includes(c0)?c0:S.crosses.filter(c=>c.wall===c0.wall).sort((p,q)=>Math.abs(p.a-c0.a)-Math.abs(q.a-c0.a))[0];if(d)slotDepart(slotsNow().find(s=>skm(s,d)))}
function slotStart(s){const all=slotsNow(),N=all.length;if(!N)return;const cur=all.find(z=>skm(s,z));if(!cur){PX.ss=[];pxFill();pxDraw();pxMsg('Cet emplacement n’existe plus : cliquez-en un autre.',true);return}
  pxSnap();slotDepart(cur);PX.ss=[{wall:cur.wall,a:cur.a,y:cur.y}];slotCommit();pxMsg('Le carré de début est maintenant l’emplacement n° 1.')}
const slotG=()=>Math.max(.3,Math.min(10,+(S.slotGap||4)||4));
function slotRows(wl,G){const e=GE.E[wl];if(!e)return [];let c=Math.max(1,Math.min(80,Math.floor(e.len/G)));while(c>1&&(c-1)*G/2+.5>e.len/2)c--;return [...Array(c).keys()].map(k=>rd2((k-(c-1)/2)*G))}
function slotApplyWall(wl,G){const old=slotsNow(),os=old.filter(s=>s.wall===wl).sort((p,q)=>p.n-q.n),ws=os.map(s=>slotMatches(s).w[0]||null),y0=os.length?os[0].y:1.5;xmat();
  S.crosses=S.crosses.filter(c=>c.wall!==wl);slotRows(wl,G).forEach(a=>S.crosses.push({wall:wl,a,y:y0}));S.crossN=GE.E.length;
  const nw=slotsNow().filter(s=>s.wall===wl).sort((p,q)=>p.n-q.n);ws.forEach((w,i)=>{if(w&&nw[i]){w.wall=wl;w.a=nw[i].a;w.y=nw[i].y}})}
function slotApply(all){const G=slotG();pxSnap();S.slotGap=G;if(all)slotReorg();else{if(PX.sw===undefined||PX.sw<0){pxMsg('Cliquez d’abord un emplacement (ou un mur avec l’outil Emplacement).',true);return}slotApplyWall(PX.sw,G);PX.ss=[];slotCommit();pxMsg('Mur '+(PX.sw+1)+' : '+slotsNow().filter(s=>s.wall===PX.sw).length+' emplacements, espacés de '+fmN(G)+' m.')}}
function slotReorg(){const old=slotsNow(),T=blocs().filter(w=>w.wall>=0),loin=(q,w)=>Math.abs(q.a-w.a)+Math.abs(q.y-(w.y||1.5)),pris=new Set(),num=new Map();
  /* un repère par tableau : le plus proche (avant : deux tableaux voisins du même repère se retrouvaient l'un sur l'autre) */
  T.flatMap(w=>old.filter(q=>slotMatch(q,w)).map(q=>[w,q])).sort((p,q)=>loin(p[1],p[0])-loin(q[1],q[0])).forEach(([w,q])=>{if(!num.has(w)&&!pris.has(q.n)){num.set(w,q.n);pris.add(q.n)}});
  S.crosses=null;S.crossN=undefined;const nw=slotsNow(),reste=[];
  T.forEach(w=>{const s=nw.find(q=>q.n===num.get(w)&&!tropEtroit(q.wall,hx(w).w));if(s){w.wall=s.wall;w.a=s.a;w.y=s.y}else{reste.push([w,w.wall,w.a,w.y||1.5]);w.wall=-1}});
  /* tableaux sans repère : un repère libre du même mur, sinon la place libre la plus proche */
  reste.forEach(([w,wall,a,y])=>{const lim=bordMur(wall,hx(w).w),s=nw.filter(q=>q.wall===wall&&!hits(w,wall,q.a,q.y)).sort((p,q)=>Math.abs(p.a-a)-Math.abs(q.a-a))[0],x=s?s.a:lim<0?null:freeA(w,wall,Math.max(-lim,Math.min(lim,a)),y,lim);
    if(x===null)placeFree(w);else{w.a=x;w.y=s?s.y:y;w.wall=wall}});PX.ss=[];
  /* tableau trop grand pour l'espacement ou accroché hors d'un repère : les repères deviennent fixes et s'ajustent aux tableaux */
  if(aRanger())xmat();
  slotCommit();pxMsg('Emplacements réorganisés automatiquement ('+slotsNow().length+', espacement '+fmN(slotG())+' m) ; les tableaux gardent leur numéro.')}
function slotSpaceSel(){const L=PX.ss.slice();if(L.length<2){pxMsg('Sélectionnez au moins 2 emplacements du même mur (Maj + clic).',true);return}const wl=L[0].wall;if(L.some(s=>s.wall!==wl)){pxMsg('Les emplacements doivent être sur le même mur.',true);return}
  const G=slotG();pxSnap();xmat();const cs=L.map(s=>({s,c:S.crosses.find(c=>skm(s,c)),m:slotMatches(s)})).filter(o=>o.c).sort((p,q)=>p.c.a-q.c.a),mean=cs.reduce((t,o)=>t+o.c.a,0)/cs.length,e=GE.E[wl],lim=e.len/2-.4;
  cs.forEach((o,i)=>{const a=Math.max(-lim,Math.min(lim,rd2(mean+(i-(cs.length-1)/2)*G)));o.m.w.forEach(w=>w.a=a);o.m.t.forEach(t=>t.a=a);o.c.a=a});
  PX.ss=cs.map(o=>({wall:o.c.wall,a:o.c.a,y:o.c.y}));slotCommit();pxMsg('Emplacements espacés de '+fmN(G)+' m.')}
const WALLT=.2,lumOf=h=>{if(!h)return 1;const m=/^#?([0-9a-f]{6})$/i.exec(h);if(!m)return 1;const v=parseInt(m[1],16);return (.299*(v>>16&255)+.587*(v>>8&255)+.114*(v&255))/255};
/* Espacement automatique : le même vide à gauche et à droite, de cadre à cadre, jusqu'au voisin (tableau, pile ou fenêtre) ou, s'il n'y en a pas, jusqu'au bout du mur.
   L : [{o, x, y, A}] = œuvre ou null pour un repère vide, position le long du mur wl déroulé, hauteur, demi-dimensions ; rangé de gauche à droite.
   Rend {e : vide en mètres, X : nouvelles positions, bout : un côté va jusqu'au bout du mur}, ou un texte qui dit pourquoi c'est impossible */
const demi=o=>o?hx(o):{w:.3,h:0},
 finMur=(i,s)=>{const L=suiteMur(i);return L.vif[s>0?0:1]?s*Math.max(...L.map(p=>p.o*s+GE.E[p.j].len/2)):null}/* null : mur rond, sans bout */;
function entreVoisins(wl,L){const lo=Math.min(...L.map(q=>q.x-q.A.w)),hi=Math.max(...L.map(q=>q.x+q.A.w)),x0=L[0].x,x1=L[L.length-1].x;
  const V=[...surMemeMur(null,wl).filter(([o])=>!L.some(q=>q.o===o)).map(([o,x])=>({x,y:o.y||1.5,A:hx(o)})),...winR(wl).map(o=>({x:o.a,y:o.y,A:{w:o.hw,h:o.hh},f:1}))]
    /* accroché au-dessus ou au-dessous : ce n'est pas un voisin de gauche ou de droite */.filter(v=>v.x+v.A.w<=lo+1e-3||v.x-v.A.w>=hi-1e-3||L.some(q=>Math.abs(q.y-v.y)<q.A.h+v.A.h));
  if(V.some(v=>v.x>x0&&v.x<x1))return V.some(v=>v.f&&v.x>x0&&v.x<x1)?'Une fenêtre sépare ces tableaux : espacez-les un par un.':'Sélectionnez aussi les tableaux placés entre eux.';
  const G=V.filter(v=>v.x<=x0),D=V.filter(v=>v.x>=x1&&!G.includes(v)),g=G.length?Math.max(...G.map(v=>v.x+v.A.w)):finMur(wl,-1),d=D.length?Math.min(...D.map(v=>v.x-v.A.w)):finMur(wl,1);
  if(g===null||d===null)return 'Il faut un tableau voisin de chaque côté.';
  const e=(d-g-L.reduce((t,q)=>t+2*q.A.w,0))/(L.length+1);if(e<GAP-1e-6)return 'Pas assez de place entre les voisins.';
  let x=g;return {e,bout:!G.length||!D.length,X:L.map(q=>{x+=e+q.A.w;const c=x;x+=q.A.w;return c})}}
function slotEntre(){const wl=PX.ss[0]&&PX.ss[0].wall;if(wl===undefined){pxMsg('Cliquez d’abord un tableau.',true);return}
  const L=PX.ss.map(s=>{const m=slotMatches(s),o=m.w[0]||null;return {s,o,t:m.t,x:surSuite(wl,s.wall,s.a),y:o?o.y||1.5:s.y,A:demi(o)}}).sort((p,q)=>p.x-q.x);
  if(L.some(q=>q.x===null)){pxMsg('Les tableaux doivent être sur le même mur.',true);return}
  const r=entreVoisins(wl,L);if(typeof r==='string'){pxMsg(r,true);return}
  const P=r.X.map(x=>calerSuite(wl,x));if(P.some(p=>!p)){pxMsg('Pas assez de place entre les voisins.',true);return}
  if(P.every((p,i)=>p.wall===L[i].s.wall&&Math.abs(p.a-L[i].s.a)<1e-4)){pxMsg('Déjà fait : '+fmN(r.e)+' m '+(L.length>1?'entre chaque':'de chaque côté')+'.');return}
  pxSnap();xmat();const C=L.map(q=>S.crosses.find(c=>skm(q.s,c)));L.forEach((q,i)=>[C[i],q.o,...q.t].forEach(o=>{if(o){o.wall=P[i].wall;o.a=P[i].a}}));
  PX.ss=C.filter(Boolean).map(c=>({wall:c.wall,a:c.a,y:c.y}));slotCommit();if(!SPR.moved&&!SPR.over)pxMsg((L.length>1?'Tableaux espacés':'Tableau espacé')+' : '+fmN(r.e)+' m '+(L.length>1?'entre chaque':'de chaque côté')+(r.bout?', bout du mur compris':'')+'.'+(SPR.ote?' Emplacements vides retirés : '+SPR.ote+'.':''))}
function doorSeg(q){const P=shapePoly(q),n=P.length,d=S.door;if(!d||n<3)return null;const di=Math.min(d.e|0,n-1),a=P[di],b=P[(di+1)%n],len=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6,u=[(b[0]-a[0])/len,(b[1]-a[1])/len],W0=Math.min(d.w||3.5,len-.6);
  if(W0<=.5)return {closed:true,di,len,u,a,b};const lim=len/2-W0/2-.2,ag=Math.max(-lim,Math.min(lim,d.a||0)),m=[(a[0]+b[0])/2+u[0]*ag,(a[1]+b[1])/2+u[1]*ag];
  return {di,len,u,W:W0,ag,lim,m,p0:[m[0]-u[0]*W0/2,m[1]-u[1]*W0/2],p1:[m[0]+u[0]*W0/2,m[1]+u[1]*W0/2],a,b}}
function pxDoorDraw(c,q){const g=doorSeg(q);if(!g||g.closed)return;const A=[sx(g.p0[0]),sz(g.p0[1])],B=[sx(g.p1[0]),sz(g.p1[1])];c.save();c.lineCap='butt';c.strokeStyle='#fff';c.lineWidth=Math.max(8,2*WALLT*PX.v.ps+3);c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();
  c.strokeStyle='#16a34a';c.lineWidth=4;c.setLineDash([9,5]);c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();c.setLineDash([]);
  c.font='bold 11px system-ui';c.fillStyle='#15803d';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#fff';const lx=(A[0]+B[0])/2,ly=(A[1]+B[1])/2-14;c.strokeText('Ouverture '+fmN(g.W)+' m',lx,ly);c.fillText('Ouverture '+fmN(g.W)+' m',lx,ly);
  if(PX.tool==='door'){[A,B].forEach(p=>{c.fillStyle='#fff';c.strokeStyle='#16a34a';c.lineWidth=2;c.fillRect(p[0]-5,p[1]-5,10,10);c.strokeRect(p[0]-5,p[1]-5,10,10)})}c.restore()}
function pxOrigDraw(c){const O=S.orig;if(!O)return;c.save();
  if(!O.solid&&O.plan&&O.plan.length>2){pathP(c,O.plan);c.fillStyle='rgba(58,109,240,.07)';c.fill();c.lineWidth=2.5;c.strokeStyle='#3a6df0';c.stroke()}
  (O.holes||[]).forEach(h=>{pathP(c,h);c.fillStyle=O.solid?'rgba(58,109,240,.16)':'rgba(120,120,120,.2)';c.fill();c.lineWidth=2;c.strokeStyle='#3a6df0';c.stroke()});
  if(O.gap){const [a,b]=O.gap,A=[sx(a[0]),sz(a[1])],B=[sx(b[0]),sz(b[1])];c.lineCap='butt';c.strokeStyle='#fff';c.lineWidth=8;c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();
    c.strokeStyle='#16a34a';c.lineWidth=5;c.setLineDash([9,5]);c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();c.setLineDash([]);
    c.font='bold 11px system-ui';c.fillStyle='#15803d';c.textAlign='center';c.fillText('Ouverture',(A[0]+B[0])/2,(A[1]+B[1])/2-9)}c.restore()}
/* Plan 2D : chaque fonction centrale fait son travail, puis lance les étapes ajoutées par les outils, dans l'ordre du code.
   avant : remet les fenêtres sur leur mur quand le plan a changé. dessin : par-dessus le plan. fiche : panneau de droite. outil : après un changement d'outil.
   Pour ajouter un outil : PXC.dessin.push(()=>{…}), sans remplacer pxDraw. */
var PXC={avant:[],dessin:[],fiche:[],outil:[],cadre:[]};
function pxEtapes(n,...a){PXC[n].forEach(f=>{try{f(...a)}catch(e){signale('plan 2D, étape « '+n+' »',e)}})}
function pxDraw(){pxEtapes('avant');pxDessin();pxEtapes('dessin')}
function pxDessin(){const c=pxx,W=W_(),H=H_(),ps=PX.v.ps,d=pxc.width/(W||1);if(!W||!H)return;c.setTransform(d,0,0,d,0,0);c.fillStyle='#a6a6a6';c.fillRect(0,0,W,H);
  /* plan de travail blanc (étend la zone de dessin autour de la pièce) */
  {let b={x0:-16,x1:16,z0:-11,z1:11};(S.rects||[]).forEach(q=>{b.x0=Math.min(b.x0,q.x-2);b.x1=Math.max(b.x1,q.x+q.w+2);b.z0=Math.min(b.z0,q.z-2);b.z1=Math.max(b.z1,q.z+q.d+2)});
    c.save();c.shadowColor='#0006';c.shadowBlur=14;c.fillStyle='#fff';c.fillRect(sx(b.x0),sz(b.z1),(b.x1-b.x0)*ps,(b.z1-b.z0)*ps);c.restore();
    if(PX.grid){const st=ps>=14?1:5,sub=ps>=70?.25:0;c.lineWidth=1;
      /* seules les lignes visibles à l'écran sont tracées : leur nombre ne dépend plus de la taille du plan */
      const X0=Math.max(b.x0,wx(0)),X1=Math.min(b.x1,wx(W)),Z0=Math.max(b.z0,wz(H)),Z1=Math.min(b.z1,wz(0)),gl=(step,col)=>{c.strokeStyle=col;c.beginPath();for(let x=Math.ceil(X0/step);x*step<=X1;x++){const X=Math.round(sx(x*step))+.5;c.moveTo(X,sz(b.z1));c.lineTo(X,sz(b.z0))}
        for(let z=Math.ceil(Z0/step);z*step<=Z1;z++){const Y=Math.round(sz(z*step))+.5;c.moveTo(sx(b.x0),Y);c.lineTo(sx(b.x1),Y)}c.stroke()};
      if(sub)gl(sub,'#f0f0ee');gl(st,'#e1e1dd');c.strokeStyle='#b0b0aa';c.beginPath();c.moveTo(Math.round(sx(0))+.5,sz(b.z1));c.lineTo(Math.round(sx(0))+.5,sz(b.z0));c.moveTo(sx(b.x0),Math.round(sz(0))+.5);c.lineTo(sx(b.x1),Math.round(sz(0))+.5);c.stroke()}}
  if(PX.lv.or)pxOrigDraw(c);
  {const L=S.layer,im=lyImg();if(im&&L.vis!==false){const w=L.w,h=w*im.height/im.width;c.save();c.globalAlpha=Math.max(.05,Math.min(1,L.op==null?.45:L.op));c.translate(sx(L.x),sz(L.z));c.rotate(-(L.rot||0)*Math.PI/180);c.drawImage(im,-w*ps/2,-h*ps/2,w*ps,h*ps);c.restore()}}
  if(PX.lv.sh)(S.rects||[]).forEach(q=>{const on=PX.ms.includes(q),p=!q.base&&window.pxRoundPoly?window.pxRoundPoly(q):shapePoly(q);
    if(q.base){c.save();pathP(c,p);c.fillStyle='rgba(255,255,255,.55)';c.fill();c.restore();
      c.save();c.beginPath();c.rect(0,0,W,H);p.forEach(([x,z],i)=>i?c.lineTo(sx(x),sz(z)):c.moveTo(sx(x),sz(z)));c.closePath();c.clip('evenodd');pathP(c,p);c.lineJoin='miter';c.miterLimit=8;c.lineWidth=Math.max(3,2*WALLT*ps);c.strokeStyle=q.fill||'#3b3f46';c.stroke();c.restore();
      pathP(c,p);c.lineWidth=on?2.4:1.2;c.strokeStyle=on?'#2f4fd8':'#111';c.stroke();pxDoorDraw(c,q);return}
    pathP(c,p);c.fillStyle=q.fill||(on?'#dfe6ff':'#d6d6d6');c.fill();if(q.fill&&on){c.fillStyle='rgba(47,79,216,.12)';c.fill()}c.lineWidth=on?2.4:1.6;c.strokeStyle=on?'#2f4fd8':'#1d1d1d';c.lineJoin='miter';c.stroke();
    if(ps>=22&&(PX.ms.length<2||on)){c.fillStyle=lumOf(q.fill)<.5?'#fff':'#444';c.font='11px system-ui';c.textAlign='center';c.fillText(fmN(q.w)+' × '+fmN(q.d)+' m',sx(q.x+q.w/2),sz(q.z+q.d/2)+4)}});
  /* v179 : mobilier en gris (dessiné par pxFurn, sous les emplacements) */try{window.pxFurn&&window.pxFurn(c)}catch(e){signale('mobilier 2D',e)}
  if(PX.lv.sl&&!(PX.mode&&/^(move|size|vtx|seg|draw)$/.test(PX.mode)))pxSlots(c);
  /* repères */
  if(PX.lv.gd){c.strokeStyle='#19b8f0';c.lineWidth=1;c.beginPath();(S.guides||[]).forEach(g=>{if(g.o==='v'){const X=Math.round(sx(g.v))+.5;c.moveTo(X,0);c.lineTo(X,H)}else{const Y=Math.round(sz(g.v))+.5;c.moveTo(0,Y);c.lineTo(W,Y)}});c.stroke()}
  /* sélection : poignées (flèche noire) ou points d'ancrage (flèche blanche / plume) */
  if(PX.tool==='sel'||PX.tool==='zoom'||PX.tool==='hand'){if(PX.sel&&PX.ms.length===1)pxHandles(PX.sel).forEach(q=>{c.fillStyle='#fff';c.strokeStyle='#2f4fd8';c.lineWidth=1;c.fillRect(q.X-4,q.Y-4,8,8);c.strokeRect(q.X-4,q.Y-4,8,8)})}
  else if(PX.tool==='dsel'||PX.tool==='pen')PX.ms.forEach(q=>{shapePoly(q).forEach(([x,z],i)=>{const hv=PX.hv&&PX.hv.q===q&&PX.hv.i===i,vs=PX.st&&PX.st.q===q&&PX.st.i===i;c.fillStyle=hv||vs?'#2f4fd8':'#fff';c.strokeStyle='#2f4fd8';c.lineWidth=1.3;c.fillRect(sx(x)-3.5,sz(z)-3.5,7,7);c.strokeRect(sx(x)-3.5,sz(z)-3.5,7,7)})});
  if(PX.mode==='box'){const s=PX.st;c.save();c.setLineDash([4,3]);c.strokeStyle='#2f4fd8';c.fillStyle='rgba(47,79,216,.08)';c.lineWidth=1;c.fillRect(s.X0,s.Y0,s.X1-s.X0,s.Y1-s.Y0);c.strokeRect(s.X0+.5,s.Y0+.5,s.X1-s.X0,s.Y1-s.Y0);c.restore()}
  if(PX.rul)pxRulers(c,W,H)}
let pxRaf=0;const pxRedraw=()=>{if(pxRaf)return;pxRaf=requestAnimationFrame(()=>{pxRaf=0;pxDraw()})};

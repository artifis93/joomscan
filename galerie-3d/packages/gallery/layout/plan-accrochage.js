/* Plan 2D : aimants, désignation à la souris, plan d’origine et règles (suite de plan.js) */
/* Repères et accrochage */
/* position de la souris dans le plan, en pixels */
const pxPt=e=>{const r=pxc.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
const snapV=(v,ax)=>{if(!PX.mag)return rd2(v);const tol=7/PX.v.ps;let b=null,bd=tol;
  if(PX.lv.gd)(S.guides||[]).forEach(g=>{if(g.o===(ax==='x'?'v':'h')){const d=Math.abs(g.v-v);if(d<bd){bd=d;b=g.v}}});return b!==null?b:Math.round(v/.25)*.25};
/* aimant à angle droit : près de l’aplomb (ou du niveau) d’un point voisin, le point tiré s’y place et le côté devient vertical (ou horizontal) */
function snapDroit(P,i,mx,mz,gx,gz){if(!PX.mag)return [gx,gz];const n=P.length,tol=10/PX.v.ps,voisins=[P[(i+n-1)%n],P[(i+1)%n]],
  axe=(m,g,k)=>{let v=g,d=tol;for(const p of voisins)if(Math.abs(p[k]-m)<d){d=Math.abs(p[k]-m);v=p[k]}return v};return [axe(mx,gx,0),axe(mz,gz,1)]}
const snapMove=(b,dx,dz)=>{const f=(ax,d)=>{const lo=ax==='x'?b.x0:b.z0,hi=ax==='x'?b.x1:b.z1,mid=(lo+hi)/2;if(!PX.mag)return d;const tol=7/PX.v.ps;let best=null,bd=tol;
    if(PX.lv.gd)(S.guides||[]).forEach(g=>{if(g.o!==(ax==='x'?'v':'h'))return;[lo,mid,hi].forEach(p=>{const e=g.v-(p+d);if(Math.abs(e)<bd){bd=Math.abs(e);best=d+e}})});
    return best!==null?best:Math.round((lo+d)/.25)*.25-lo};return [f('x',dx),f('z',dz)]};
const selBox=()=>{const L=PX.ms;if(!L.length)return null;return {x0:Math.min(...L.map(q=>q.x)),x1:Math.max(...L.map(q=>q.x+q.w)),z0:Math.min(...L.map(q=>q.z)),z1:Math.max(...L.map(q=>q.z+q.d))}};
/* bord extérieur des murs de la salle : le contour P écarté de l'épaisseur du mur, un point par coin, dans le même ordre */
function pxDehors(P){const n=P.length,s=aireP(P)<0?-1:1,N=P.map((a,i)=>{const b=P[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return l>1e-6?[(b[1]-a[1])/l*s,-(b[0]-a[0])/l*s]:null});
  return P.map((p,i)=>{const b=N[i]||N[(i+1)%n]||[0,0],a=N[(i+n-1)%n]||b,k=WALLT/Math.max(.125,1+a[0]*b[0]+a[1]*b[1]);return [p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]})}
/* vu de trop loin, le bord intérieur et le bord extérieur se touchent : seuls les points intérieurs restent */
const pxDehorsVu=q=>!!(q&&q.base)&&WALLT*PX.v.ps>=7;
/* poignées de la flèche noire. ext : épaisseur du mur, pour celles du bord extérieur de la salle */
function pxHandles(r){const cadre=ext=>{const L=sx(r.x-ext),R=sx(r.x+r.w+ext),T=sz(r.z+r.d+ext),B=sz(r.z-ext),mx=(L+R)/2,my=(T+B)/2;
  return [['tl',L,T],['t',mx,T],['tr',R,T],['l',L,my],['r',R,my],['bl',L,B],['b',mx,B],['br',R,B]].map(([id,X,Y])=>({id,X,Y,ext}))};return pxDehorsVu(r)?[...cadre(0),...cadre(WALLT)]:cadre(0)}
/* la poignée sous la souris : la plus proche, car celles du dedans et du dehors sont voisines */
function poigneeSous(r,X,Y){let m=null,d=8;pxHandles(r).forEach(q=>{const e=Math.max(Math.abs(q.X-X),Math.abs(q.Y-Y));if(e<d){d=e;m=q}});return m}
function pxHit(X,Y){if(!PX.lv.sh||PX.lk.sh)return null;const gx=wx(X),gz=wz(Y),tol=6/PX.v.ps;return [...S.rects].reverse().find(q=>{const p=shapePoly(q);let m=1e9;for(let i=0,j=p.length-1;i<p.length;j=i++)m=Math.min(m,segDist(gx,gz,p[i],p[j]).d);return q.base?m<Math.max(tol,.25):(ptIn(gx,gz,p)||m<tol)})}
function edgeHit(X,Y,tolPx){if(!PX.lv.sh||PX.lk.sh)return null;const gx=wx(X),gz=wz(Y),tol=tolPx/PX.v.ps;let best=null;
  [...S.rects].reverse().forEach(q=>{const p=shapePoly(q),c=p.length;for(let i=0;i<c;i++){const a=p[i],b=p[(i+1)%c],s=segDist(gx,gz,a,b);if(s.d<tol&&(!best||s.d<best.d))best={q,i,t:s.t,d:s.d,pt:[a[0]+(b[0]-a[0])*s.t,a[1]+(b[1]-a[1])*s.t]}}
    /* bord extérieur : le point ajouté se place en face, sur le bord intérieur du même mur */
    if(pxDehorsVu(q)&&PX.ms.includes(q)){const D=pxDehors(p);for(let i=0;i<c;i++){const s=segDist(gx,gz,D[i],D[(i+1)%c]);if(s.d<tol&&(!best||s.d<best.d)){const a=p[i],b=p[(i+1)%c],l2=(b[0]-a[0])**2+(b[1]-a[1])**2||1,t=Math.max(0,Math.min(1,((gx-a[0])*(b[0]-a[0])+(gz-a[1])*(b[1]-a[1]))/l2));best={q,i,t,d:s.d,pt:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}}}}});return best}
function vtxHit(X,Y){for(const q of [...PX.ms].reverse()){const p=shapePoly(q);let m=null,d=8;const voir=(L,ext)=>L.forEach((a,i)=>{const e=Math.hypot(sx(a[0])-X,sz(a[1])-Y);if(e<d){d=e;m={q,i,ext}}});voir(p,false);if(pxDehorsVu(q))voir(pxDehors(p),true);if(m)return m}return null}
/* point extérieur tiré à la souris : où mettre le coin intérieur pour que le coin extérieur suive la souris (l'épaisseur du mur ne change pas) */
function coinDedans(P,i,mx,mz){const Q=P.map(p=>p.slice());let o=[0,0];for(let k=0;k<6;k++){Q[i]=[mx-o[0],mz-o[1]];const D=pxDehors(Q)[i];o=[D[0]-Q[i][0],D[1]-Q[i][1]]}return [mx-o[0],mz-o[1]]}
function guideHit(X,Y){if(!PX.lv.gd||PX.lk.gd)return null;return (S.guides||[]).find(g=>g.o==='v'?Math.abs(sx(g.v)-X)<4:Math.abs(sz(g.v)-Y)<4)||null}
/* Plan 3D d'origine : photographie de la pièce avant la première modification au plan 2D */
function pxCapOrig(){if(S.rm)return;const g=SALLE.geo&&SALLE.geo.gap;let gp=null;if(g&&g.e){const e=g.e,a0=g.a-g.W/2,a1=g.a+g.W/2;gp=[[e.m[0]+e.d[0]*a0,e.m[1]+e.d[1]*a0],[e.m[0]+e.d[0]*a1,e.m[1]+e.d[1]*a1]]}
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

/* ===== v136 : « Choisir un espace » v2 : aperçus détaillés (épaisseur des murs, ombres, fenêtres, charpente), hauteur des murs, fenêtres et toit appliqués ===== */
{
const R4=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],TK=.4;
const sar=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return a/2};
const sccw=p=>sar(p)>=0?p:p.slice().reverse(),scw=p=>sar(p)<=0?p:p.slice().reverse();
const sngon=(r,n,ph)=>[...Array(n).keys()].map(i=>{const a=ph+i*2*Math.PI/n;return [+(r*Math.cos(a)).toFixed(3),+(r*Math.sin(a)).toFixed(3)]});
const wr=(e,L,n,w,hh,y)=>[...Array(n).keys()].map(i=>[e,+(-L/2+(i+.5)*L/n).toFixed(2),w,hh,y]);
const SPC=[
 {n:'Cube blanc',d:'Salle simple et lumineuse, idéale pour une première exposition.',p:R4(0,0,10,8),h:[],door:0,hh:3.5},
 {n:'Atelier central',d:'Salle carrée autour d’un volume d’accrochage central, éclairée par le haut.',p:R4(0,0,14,14),h:[R4(0,0,4,4)],door:0,hh:4.5,vh:3.2,win:wr(3,14,3,2.4,1.1,3)},
 {n:'Grande halle',d:'Halle industrielle de 6 m sous charpente, verrière et deux cimaises centrales.',p:R4(0,0,22,14),h:[R4(-4,0,6,TK),R4(4.5,0,TK,6)],door:0,hh:6,vh:3.6,beams:3.5,roof:'gablegl',win:wr(3,14,3,2.6,1.6,3.8).concat(wr(1,14,3,2.6,1.6,3.8))},
 {n:'Enfilade',d:'Trois salles en enfilade reliées par de larges passages, fenêtres hautes.',p:R4(0,0,27,8),h:[R4(-4.5,-2.75,TK,2.7),R4(-4.5,2.75,TK,2.7),R4(4.5,-2.75,TK,2.7),R4(4.5,2.75,TK,2.7)],door:3,hh:4,win:wr(0,27,3,2.2,1,2.7).concat(wr(2,27,3,2.2,1,2.7))},
 {n:'Deux salles',d:'Deux salles carrées reliées par un passage central.',p:R4(0,0,22,11),h:[R4(0,-3.5,TK,4.2),R4(0,3.5,TK,4.2)],door:3,hh:3.5},
 {n:'Salle à piliers',d:'Plateau de 5 m rythmé par six piliers carrés accrochables, grandes baies.',p:R4(0,0,18,12),h:[[-5,-2.5],[0,-2.5],[5,-2.5],[-5,2.5],[0,2.5],[5,2.5]].map(([x,z])=>R4(x,z,.7,.7)),door:0,hh:5,win:wr(3,12,2,2.6,2.2,2.2).concat(wr(1,12,2,2.6,2.2,2.2))},
 {n:'Cimaises en quinconce',d:'Grand espace scandé de cimaises décalées, idéal pour une collection.',p:R4(0,0,20,14),h:[R4(-6,-2.5,4,TK),R4(0,2.5,4,TK),R4(6,-2.5,4,TK),R4(-6,4.95,TK,4.2),R4(6,4.95,TK,4.2)],door:0,hh:4.5,vh:3.2},
 {n:'Loft à alcôves',d:'Loft bordé d’alcôves pour des accrochages ciblés, fenêtres en bandeau.',p:R4(0,0,20,12),h:[R4(-6,-4.1,TK,4),R4(-1,-4.1,TK,4),R4(4,-4.1,TK,4),R4(-3.5,4.1,TK,4),R4(1.5,4.1,TK,4),R4(6.5,4.1,TK,4)],door:3,hh:4.5,vh:3.2,win:wr(1,12,2,3,1,3.2)},
 {n:'Galerie en L',d:'Deux ailes en équerre pour un parcours naturel.',p:[[-9,-6],[9,-6],[9,0],[-3,0],[-3,8],[-9,8]],h:[],door:0,hh:4,win:wr(5,14,3,2,1,2.6)},
 {n:'Galerie en U',d:'Trois ailes autour d’une cour centrale.',p:[[-10,-7],[10,-7],[10,7],[4,7],[4,-1],[-4,-1],[-4,7],[-10,7]],h:[],door:0,hh:4},
 {n:'Salle en T',d:'Une nef d’entrée et une grande galerie transversale de 5 m.',p:[[-3,-9],[3,-9],[3,1],[9,1],[9,7],[-9,7],[-9,1],[-3,1]],h:[],door:0,hh:5,win:wr(6,6,1,3,1.6,2.8)},
 {n:'Octogone',d:'Salle octogonale de 6 m sous lanterneau, autour d’un cube central.',p:sngon(7.5,8,Math.PI/8),h:[R4(0,0,2.4,2.4)],door:0,hh:6,vh:3,roof:'lantern'},
 {n:'Long couloir',d:'Galerie étroite pour un accrochage linéaire, fenêtres hautes.',p:R4(0,0,30,5),h:[],door:3,hh:3.5,win:wr(0,30,5,2,.8,2.5)},
 {n:'Grand plateau',d:'Plateau ouvert de 400 m² sous charpente, quatre cimaises libres.',p:R4(0,0,25,16),h:[R4(-6,-3,5,TK),R4(6,-3,5,TK),R4(-6,3,5,TK),R4(6,3,5,TK)],door:0,hh:6,vh:3.6,beams:4,roof:'gablegl',win:wr(3,16,3,3,2,3.4)}];
SPC.forEach((s,i)=>{s.no=i+1;s.p=sccw(s.p);s.h=(s.h||[]).map(scw);const per=q=>q.reduce((t,a,j)=>{const b=q[(j+1)%q.length];return t+Math.hypot(b[0]-a[0],b[1]-a[1])},0);
  s.m2=Math.round(Math.abs(sar(s.p))-s.h.reduce((t,q)=>t+Math.abs(sar(q)),0));s.ml=Math.round(per(s.p)-3+s.h.reduce((t,q)=>t+per(q),0));s.pos=Math.max(4,Math.floor(s.ml/2.6));
  const xs=s.p.map(q=>q[0]),zs=s.p.map(q=>q[1]);s.dim=Math.round(Math.max(...xs)-Math.min(...xs))+' × '+Math.round(Math.max(...zs)-Math.min(...zs))+' m'});
const SWC=['#ffffff','#f4f4f2','#e2e2e2','#cfd2d6','#e6dccb','#d9cdb4','#c9d3c3','#b9c4d0','#d8b9b0','#c7a96b','#8e2b25','#5a1e24','#2f4858','#1f3d2b','#6b6f75','#2b2d31'];
const hx=c=>{const v=parseInt((c||'#eeeeee').slice(1),16);return [v>>16&255,v>>8&255,v&255]};
function spDraw(cv,s,tint){vignette(cv,s,tint);spPhoto(cv,s,tint)}/* dessin immédiat, puis image photoréaliste dès qu'elle est prête */
function vignette(cv,s,tint){const W=cv.width,H=cv.height,x=cv.getContext('2d'),C=Math.cos(Math.PI/6),SN=Math.sin(Math.PI/6),WH=s.hh||3,CUT=Math.min(.9,WH*.18),TW=.3,T3=hx(tint||'#f3f3f1'),U=W/480;
  x.clearRect(0,0,W,H);const pr=(px,pz,py)=>[(px-pz)*C,(px+pz)*SN-py];
  const O=decaleP(s.p,TW);
  const all=[];O.forEach(q=>{all.push(pr(q[0],q[1],0),pr(q[0],q[1],WH))});const X=all.map(q=>q[0]),Y=all.map(q=>q[1]),x0=Math.min(...X),y0=Math.min(...Y),bw=Math.max(...X)-x0,bh=Math.max(...Y)-y0,k=Math.min((W*.88)/bw,(H*.86)/bh),ox=(W-bw*k)/2,oy=(H-bh*k)/2+H*.01;
  const P=(px,pz,py)=>{const q=pr(px,pz,py);return [ox+(q[0]-x0)*k,oy+(q[1]-y0)*k]};
  const rgb=(b,a)=>'rgba('+T3.map(v=>Math.round(Math.max(0,Math.min(255,v*b)))).join(',')+','+(a===undefined?1:a)+')';
  const lam=n=>{const l=[-.62,.78];return .80+.16*(n[0]*l[0]+n[1]*l[1])};
  const path=(pts,c)=>{c=c||x;c.beginPath();pts.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.closePath()};
  const vgrad=(a,b,y0w,y1w,b0,b1)=>{const g=x.createLinearGradient(...P(a,b,y0w),...P(a,b,y1w));g.addColorStop(0,rgb(b0));g.addColorStop(1,rgb(b1));return g};
  const face=(A,B,y0w,y1w,n,dim)=>{const m=[(A[0]+B[0])/2,(A[1]+B[1])/2],L=lam(n)*(dim||1);path([P(A[0],A[1],y0w),P(B[0],B[1],y0w),P(B[0],B[1],y1w),P(A[0],A[1],y1w)]);x.fillStyle=vgrad(m[0],m[1],y0w,y1w,L*.9,Math.min(1.06,L*1.04));x.fill();x.strokeStyle='rgba(0,0,0,.07)';x.lineWidth=.8*U;x.stroke()};
  const soft=(draw,alpha,blur)=>{const o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d');c.fillStyle='#000';c.strokeStyle='#000';draw(c);x.save();path(s.p.map(q=>P(q[0],q[1],0)));x.clip();x.globalAlpha=alpha;x.shadowColor='#000';x.shadowBlur=blur*U;x.shadowOffsetX=W*3;x.drawImage(o,-W*3,0);x.restore()};
  /* ombre portée du bâtiment sur le fond */
  x.save();x.shadowColor='rgba(0,0,0,.22)';x.shadowBlur=26*U;x.shadowOffsetY=10*U;path(O.map(q=>P(q[0],q[1],0)));x.fillStyle='#e6e7ea';x.fill();x.restore();
  /* sol béton */
  {const g=x.createLinearGradient(0,oy,0,oy+bh*k);g.addColorStop(0,'#d9dadd');g.addColorStop(1,'#e7e8ea');path(s.p.map(q=>P(q[0],q[1],0)));x.fillStyle=g;x.fill()}
  const door=(()=>{const a=s.p[s.door||0],b=s.p[((s.door||0)+1)%s.p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);return {e:s.door||0,t0:.5-1.5/L,t1:.5+1.5/L}})();
  const WN=(s.win||[]).map(w=>{const a=s.p[w[0]],b=s.p[(w[0]+1)%s.p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),tc=.5+w[1]/L,hw=w[2]/2/L;return {e:w[0],A:mixP(a,b,tc-hw),B:mixP(a,b,tc+hw),y:w[4],hh:w[3],n:[-(b[1]-a[1])/L,(b[0]-a[0])/L]}}).filter(w=>w.y<WH);
  /* taches de lumière des fenêtres sur le sol */
  WN.forEach(w=>{const dl=Math.min(6,1+w.y*.9+w.hh),sh=[w.n[0]*dl+.35*dl,w.n[1]*dl+.15*dl],q=[w.A,w.B,[w.B[0]+sh[0],w.B[1]+sh[1]],[w.A[0]+sh[0],w.A[1]+sh[1]]];
    x.save();path(s.p.map(q=>P(q[0],q[1],0)));x.clip();x.shadowColor='rgba(255,255,255,.95)';x.shadowBlur=14*U;x.shadowOffsetX=W*3;path(q.map(v=>{const r=P(v[0],v[1],0);return [r[0]-W*3,r[1]]}));x.fillStyle='#fff';x.globalAlpha=.9;x.fill();x.fill();x.restore()});
  /* ombres de contact au pied des murs et ombres portées des volumes */
  const LS=[.42,.62];
  soft(c=>{c.lineWidth=.55*k;c.lineJoin='round';path(s.p.map(q=>P(q[0],q[1],0)),c);c.stroke();s.h.forEach(q=>{path(q.map(v=>P(v[0],v[1],0)),c);c.lineWidth=.35*k;c.stroke()})},.22,10);
  soft(c=>{s.h.forEach(q=>{const hh=Math.min(WH,s.vh||WH),d=[LS[0]*hh*.5,LS[1]*hh*.5];q.forEach((a,i)=>{const b=q[(i+1)%q.length];path([a,b,[b[0]+d[0],b[1]+d[1]],[a[0]+d[0],a[1]+d[1]]].map(v=>P(v[0],v[1],0)),c);c.fill()})})},.16,16);
  /* murs du fond (pleine hauteur) */
  const vis=(a,b)=>(-(b[1]-a[1])+(b[0]-a[0]))>0;
  const segs=i=>i===door.e?[[0,door.t0],[door.t1,1]]:[[0,1]];
  const far=[],near=[];s.p.forEach((a,i)=>{const b=s.p[(i+1)%s.p.length];(vis(a,b)?far:near).push(i)});
  const dep=i=>{const a=s.p[i],b=s.p[(i+1)%s.p.length];return a[0]+a[1]+b[0]+b[1]};
  far.sort((i,j)=>dep(i)-dep(j)).forEach(i=>{const a=s.p[i],b=s.p[(i+1)%s.p.length],oa=O[i],ob=O[(i+1)%O.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];
    face(a,b,0,WH,n);
    if(i===door.e){const A=mixP(a,b,door.t0),B=mixP(a,b,door.t1),dh=Math.min(2.6,WH-.3);path([P(A[0],A[1],0),P(B[0],B[1],0),P(B[0],B[1],dh),P(A[0],A[1],dh)]);x.fillStyle='#f7f8fa';x.fill();
      path([P(A[0],A[1],dh),P(B[0],B[1],dh),P(B[0],B[1],dh-.12),P(A[0],A[1],dh-.12)]);x.fillStyle=rgb(.78);x.fill();path([P(A[0],A[1],0),P(A[0],A[1],dh)]);x.strokeStyle=rgb(.7);x.lineWidth=1.4*U;x.stroke()}
    WN.filter(w=>w.e===i).forEach(w=>{const q=[P(w.A[0],w.A[1],w.y),P(w.B[0],w.B[1],w.y),P(w.B[0],w.B[1],w.y+w.hh),P(w.A[0],w.A[1],w.y+w.hh)],g=x.createLinearGradient(...q[0],...q[3]);g.addColorStop(0,'#c7d3df');g.addColorStop(.55,'#e9f0f6');g.addColorStop(1,'#fbfdff');
      path(q);x.fillStyle=g;x.fill();x.strokeStyle='#3a3e44';x.lineWidth=1.6*U;x.stroke();const nm=Math.max(1,Math.round(Math.hypot(w.B[0]-w.A[0],w.B[1]-w.A[1])/.9));x.lineWidth=1*U;
      for(let j=1;j<nm;j++){const t=j/nm,u=mixP(w.A,w.B,t);x.beginPath();x.moveTo(...P(u[0],u[1],w.y));x.lineTo(...P(u[0],u[1],w.y+w.hh));x.stroke()}
      if(w.hh>1.2){const ym=w.y+w.hh*.62;x.beginPath();x.moveTo(...P(w.A[0],w.A[1],ym));x.lineTo(...P(w.B[0],w.B[1],ym));x.stroke()}});
    path([P(a[0],a[1],WH),P(b[0],b[1],WH),P(ob[0],ob[1],WH),P(oa[0],oa[1],WH)]);x.fillStyle=rgb(1.07);x.fill();x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=.8*U;x.stroke()});
  /* plinthe sombre au pied des murs du fond */
  far.forEach(i=>{const a=s.p[i],b=s.p[(i+1)%s.p.length];segs(i).forEach(([t0,t1])=>{const A=mixP(a,b,t0),B=mixP(a,b,t1);x.beginPath();x.moveTo(...P(A[0],A[1],.02));x.lineTo(...P(B[0],B[1],.02));x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=1.2*U;x.stroke()})});
  /* volumes, cimaises, piliers */
  s.h.map(q=>({q,d:q.reduce((t,v)=>t+v[0]+v[1],0)/q.length})).sort((a,b)=>a.d-b.d).forEach(({q})=>{const hh=Math.min(WH,s.vh||WH);
    q.map((a,i)=>({a,b:q[(i+1)%q.length]})).filter(({a,b})=>vis(a,b)).sort((u,v)=>(u.a[0]+u.a[1]+u.b[0]+u.b[1])-(v.a[0]+v.a[1]+v.b[0]+v.b[1])).forEach(({a,b})=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;face(a,b,0,hh,[-(b[1]-a[1])/L,(b[0]-a[0])/L],.98)});
    path(q.map(v=>P(v[0],v[1],hh)));x.fillStyle=rgb(1.07);x.fill();x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=.8*U;x.stroke()});
  /* poutres de charpente (halles) */
  if(s.beams){const xs=s.p.map(q=>q[0]),zs=s.p.map(q=>q[1]),xa=Math.min(...xs),xb=Math.max(...xs),za=Math.min(...zs),zb=Math.max(...zs),st=s.beams;x.strokeStyle='rgba(40,42,46,.42)';x.lineWidth=1.2*U;
    for(let z=za+st;z<zb-.1;z+=st){x.beginPath();x.moveTo(...P(xa,z,WH+.05));x.lineTo(...P((xa+xb)/2,z,WH+.05+(xb-xa)*.12));x.lineTo(...P(xb,z,WH+.05));x.stroke();
      x.lineWidth=.6*U;for(let t=.125;t<1;t+=.125){const xx=xa+(xb-xa)*t,yy=WH+.05+(xb-xa)*.12*(1-Math.abs(t-.5)*2);x.beginPath();x.moveTo(...P(xx,z,WH+.05));x.lineTo(...P(xx,z,yy));x.stroke()}x.lineWidth=1.2*U}
    x.lineWidth=1*U;x.beginPath();x.moveTo(...P((xa+xb)/2,za,WH+.05+(xb-xa)*.12));x.lineTo(...P((xa+xb)/2,zb,WH+.05+(xb-xa)*.12));x.stroke()}
  /* murs de devant coupés (on voit l'épaisseur) */
  near.sort((i,j)=>dep(i)-dep(j)).forEach(i=>{const a=s.p[i],b=s.p[(i+1)%s.p.length],oa=O[i],ob=O[(i+1)%O.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/L,-(b[0]-a[0])/L];
    segs(i).forEach(([t0,t1])=>{const A=mixP(a,b,t0),B=mixP(a,b,t1),OA=mixP(oa,ob,t0),OB=mixP(oa,ob,t1);face(OA,OB,0,CUT,n,.92);
      path([P(A[0],A[1],CUT),P(B[0],B[1],CUT),P(OB[0],OB[1],CUT),P(OA[0],OA[1],CUT)]);x.fillStyle=rgb(1.08);x.fill();x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=.8*U;x.stroke();
      if(i===door.e){[[A,OA],[B,OB]].forEach(([p1,p2])=>{path([P(p1[0],p1[1],0),P(p2[0],p2[1],0),P(p2[0],p2[1],CUT),P(p1[0],p1[1],CUT)]);x.fillStyle=rgb(.84);x.fill()})}})});
  /* entrée signalée */
  {const a=s.p[door.e],b=s.p[(door.e+1)%s.p.length],m=mixP(a,b,.5),L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/L,(b[0]-a[0])/L],q=P(m[0]+n[0]*.9,m[1]+n[1]*.9,0);x.fillStyle='#1a5fd6';x.beginPath();x.arc(q[0],q[1],3.2*U,0,7);x.fill()}}
const M=document.createElement('div');M.id='spx3';M.setAttribute('role','dialog');M.setAttribute('aria-modal','true');
M.innerHTML='<header><h2>Choisir un espace</h2><div class="bt"><button type="button" class="bc" id="sp3c">Annuler</button><button type="button" class="bo" id="sp3o" disabled>Appliquer</button></div></header>'+
 '<div class="bd"><div class="gl" id="sp3g"></div><aside class="sd"><h3>Votre sélection</h3><div id="sp3s"><p class="em">Cliquez sur un espace pour le voir ici en grand, puis choisissez la couleur des murs.</p></div>'+
 '<div class="lb">Hauteur des murs</div><label class="hw"><input id="sp3h" inputmode="decimal" disabled> m <small>(2,4 à 12 m)</small></label><div class="lb">Couleur des murs</div><div class="sw" id="sp3w"></div><button type="button" class="tl" id="sp3t" aria-haspopup="dialog"><i></i><span>Autre couleur (TSL)…</span></button>'+
 '<label class="kw"><input type="checkbox" id="sp3k" checked> Garder mes œuvres accrochées</label></aside></div>';
document.body.appendChild(M);
let cur=null,col=null;const cards=[];
const card=s=>{const d=document.createElement('div');d.className='cd';d.tabIndex=0;const cv=document.createElement('canvas');cv.width=480;cv.height=300;d.append(cv);
  const i=document.createElement('i');d.append(i);const t=document.createElement('div');t.className='tx';
  t.innerHTML='<div class="no">'+s.no+'</div><b>'+esc(s.n)+'</b><span>'+esc(s.d)+'</span><small>≈ '+s.pos+' emplacements · '+s.m2+' m² · '+s.ml+' m de murs · '+s.dim+' · '+String(s.hh||3).replace('.',',')+' m de haut</small>';d.append(t);
  d.onclick=()=>sp3Pick(s);d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sp3Pick(s)}};d.ondblclick=()=>{sp3Pick(s);sp3Apply()};cards.push({d,cv,s});return d};
SPC.forEach(s=>$('sp3g').append(card(s)));
const redraw=()=>{VIGNETTES.oublier(j=>(j.tint||null)===col);cards.forEach(c=>spDraw(c.cv,c.s,col));const v=$('sp3v');if(v&&cur)spDraw(v,cur,col)};
function sp3Pick(s){choisir(s);maquette(s)}
function choisir(s){cur=s;cards.forEach(c=>c.d.classList.toggle('on',c.s===s));$('sp3o').disabled=false;const hi=$('sp3h');hi.disabled=false;hi.value=String(s.hh||3).replace('.',',');
  $('sp3s').innerHTML='<canvas id="sp3v" width="660" height="412"></canvas><div class="tx"><b>'+esc(s.n)+'</b><span>'+esc(s.d)+'</span><small>≈ '+s.pos+' emplacements pour vos œuvres<br>'+s.m2+' m² au sol · '+s.ml+' m de murs · '+s.dim+'<br>'+(s.win&&s.win.length?s.win.length+' fenêtre(s) · ':'')+(s.roof?'toit '+(s.roof==='lantern'?'à lanterneau':'en verrière')+' · ':'')+'entrée : point bleu</small></div>';spDraw($('sp3v'),s,col)}
const sw=$('sp3w');{const k=document.createElement('span');k.className='kp on';k.textContent='actuel';k.title='Garder la couleur actuelle des murs';k.onclick=()=>choixCouleur(null,k);sw.append(k)}
SWC.slice(0,15).forEach(c=>{const k=document.createElement('span');k.style.background=c;k.title=c;k.onclick=()=>choixCouleur(c,k);sw.append(k)});
const choixCouleur=(c,b)=>{col=c;[...sw.children,$('sp3t')].forEach(x=>x.classList.toggle('on',x===b));redraw()};
/* couleur libre : le sélecteur TSL du plan 2D. Pendant le réglage, seul le dessin de l'espace choisi suit ; les images sont calculées au OK */
{const b=$('sp3t'),t=b.querySelector('i');let perso=null;b.onclick=()=>{/* écran étroit : l'espace choisi reste visible au-dessus du sélecteur */const v=$('sp3v');if(v&&innerWidth<=820)v.scrollIntoView({block:'start'});pxTSL(perso||col||sf(0).c,{title:'Couleur des murs',at:b,
  live:c=>{t.style.background=c;const v=$('sp3v');if(v&&cur){v.__k='';v.classList.remove('ld');vignette(v,cur,c)}},
  ok:c=>{perso=c;t.style.background=c;choixCouleur(c,b)},
  cancel:()=>{t.style.background=perso||'';const v=$('sp3v');if(v&&cur)spDraw(v,cur,col)}})}}
const fermerTsl=id=>{const b=document.querySelector('#pxtsl #'+id);if(b)b.click()};
function sp3Apply(){/* sélecteur resté ouvert : la couleur réglée est prise */fermerTsl('tslok');const s=cur;poserEspace();if(s)etapes('espace',s,SPC.indexOf(s))}
function poserEspace(){const s=cur;if(!s)return;const keep=$('sp3k').checked,xs=s.p.map(q=>q[0]);
  S.plan=s.p.map(q=>q.slice());S.holes=s.h.length?s.h.map(q=>q.map(v=>v.slice())):null;S.planW=Math.max(...xs)-Math.min(...xs);S.solid=false;S.rm=false;S.rects=null;
  /* le plan 2D, s'il est resté ouvert derrière, dessine des formes qui n'existent plus : il se ferme, et les recrée à sa prochaine ouverture */$('plx').hidden=true;
  S.door=Object.assign({c:'#d2d5da'},S.door||{},{e:s.door||0,a:0,w:3});S.wh=s.hh||3;S.win=(s.win||[]).filter(w=>w[4]+w[3]<S.wh-.15).map(w=>({e:w[0],a:w[1],w:w[2],hh:w[3],y:w[4],c:'#2a2c30',f:5,li:60}));
  if(!keep)EXPO.tableaux.forEach(w=>w.wall=-1);else EXPO.tableaux.forEach(w=>{if(w.wall>=0)w.wall=0});
  try{planChanged()}catch(e){signale('salle',e)}
  if(keep)try{blocs().forEach(k=>{if(k.wall<0)return;try{placeFree(k)}catch(e){signale('placement',e)}});buildWorks()}catch(e){signale('salle',e)}
  try{const ph=$('pwh');if(ph)ph.value=String(S.wh).replace('.',',')}catch(e){signale('hauteur des murs',e)}
  if(col)try{SALLE.geo.E.forEach((_,k)=>{const q=sf(k);q.c=col;applySurf(k)});if(typeof loadSurf==='function')loadSurf()}catch(e){signale('salle',e)}
  sp3Close();if(typeof notify==='function')notify('Espace « '+s.n+' » appliqué : vous pouvez le modifier dans Plan 2D.')}
function sp3Open(){M.classList.add('on');redraw();setTimeout(()=>{const c=M.querySelector('.cd.on')||M.querySelector('.cd');if(c)c.focus()},50)}
function sp3Close(){fermerTsl('tslc');M.classList.remove('on');VIGNETTES.oublier(()=>false);VIGNETTES.fermer()}
$('sp3h').addEventListener('input',e=>{const v=parseFloat(String(e.target.value).replace(',','.'));if(!cur||!(v>=2.4&&v<=12))return;cur.hh=v;const c=cards.find(c=>c.s===cur);if(c)spDraw(c.cv,cur,col);const pv=$('sp3v');if(pv)spDraw(pv,cur,col)});
$('sp3c').onclick=sp3Close;$('sp3o').onclick=sp3Apply;
M.addEventListener('keydown',e=>{if(e.key==='Escape')sp3Close();e.stopPropagation()});M.addEventListener('keyup',e=>e.stopPropagation());
window.spOpen=sp3Open;
const old2=$('spm');if(old2)new MutationObserver(()=>{if(old2.classList.contains('on')){old2.classList.remove('on');sp3Open()}}).observe(old2,{attributes:true,attributeFilter:['class']});
/* pose l'image photoréaliste sur le canevas dès qu'elle est prête (le dessin 2D reste affiché en attendant) */
/* v138 : images calculées par raytracing (Blender Cycles) pour les espaces prédéfinis à leur hauteur d'origine et couleur actuelle ; sinon rendu 3D en direct */
let sansImages=0;/* images sp/ absentes : les vignettes sont calculées */
VIGNETTES.garder(()=>M.classList.contains('on'));
SPC.forEach(s=>{if(s.hh0===undefined)s.hh0=s.hh||3});
function spPhoto(cv,s,tint){if(!cv)return;{const ix=SPC.indexOf(s);if(ix>=0&&!tint&&(s.hh||3)===s.hh0&&!sansImages){const k2='img|'+ix;cv.__k=k2;const im=new Image();im.onload=()=>{if(cv.__k===k2)cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height)};im.onerror=()=>{sansImages=1;if(cv.__k===k2)spPhoto(cv,s,tint)};im.src='sp/sp'+ix+'.jpg';return}}if(typeof BABYLON==='undefined')return;const key=s.n+'|'+(s.hh||3)+'|'+(tint||'');cv.__k=key;cv.classList.add('ld');
  VIGNETTES.image(s,tint,cv.width>500).then(url=>{if(!url||cv.__k!==key)return;const im=new Image();im.onload=()=>{if(cv.__k!==key)return;const x=cv.getContext('2d');x.drawImage(im,0,0,cv.width,cv.height);cv.classList.remove('ld')};im.src=url})}
/* v138 : maquette 3D raytracée dans « Votre sélection » */
function maquette(s){const ix=SPC.indexOf(s),tx=document.querySelector('#sp3s .tx');if(ix<0||!tx||sansImages||s.neutral)return;const im=document.createElement('img');im.alt='Maquette de '+s.n;im.style.cssText='display:block;width:100%;border-radius:6px;margin:10px 0 0;background:#eee';im.onerror=()=>im.remove();im.src='sp/iso'+ix+'.jpg';tx.before(im)}
/* v146 : espace neutre (sans toit) et toit détaillé assorti à chaque espace du catalogue */
{const s={n:'Espace neutre',d:'Salle rectangulaire à ciel ouvert, sans toit ni charpente : des murs blancs seuls, pour composer librement.',p:R4(0,0,12,9),h:[],door:0,hh:3.5,neutral:1};
  s.p=sccw(s.p);s.no=SPC.length+1;s.m2=Math.round(Math.abs(sar(s.p)));const per=s.p.reduce((t,a,j)=>{const b=s.p[(j+1)%s.p.length];return t+Math.hypot(b[0]-a[0],b[1]-a[1])},0);s.ml=Math.round(per-3);s.pos=Math.max(4,Math.floor(s.ml/2.6));s.dim='12 × 9 m';s.hh0=-1;
  SPC.push(s);$('sp3g').append(card(s));
  APRES.espace.push((s2,ix)=>{if(window.rzSpaceApply)window.rzSpaceApply(s2,ix)});
  cards.forEach(c=>{c.d.ondblclick=()=>{sp3Pick(c.s);sp3Apply()}})}
/* v136 : hauteur des murs réglable dans Salle › Forme de la salle */
{const ph=$('pwh');if(ph){ph.value=String(S.wh||3).replace('.',',');ph.addEventListener('change',()=>{const v=parseFloat(String(ph.value).replace(',','.'));const fr=x=>String(x).replace('.',','),min=hauteurMini();if(!(v>=Math.min(min.m,S.wh||3)&&v<=12)){ph.value=fr(S.wh||3);notify(min.quoi&&v>=2.4&&v<min.m?'Murs trop bas : '+min.quoi+' monte à '+fr(min.m)+' m. La hauteur reste à '+fr(S.wh||3)+' m.':'Hauteur des murs : entre 2,4 et 12 m.');return}S.wh=Math.round(v*100)/100;try{rebuildAll(true);syncPanel()}catch(e){signale('salle',e)}})}}
}

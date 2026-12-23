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
const css=document.createElement('style');css.textContent=
 '#spx3{position:fixed;inset:0;z-index:60;background:#f3f4f6;display:none;flex-direction:column;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#1b1f27;color-scheme:light}#spx3.on{display:flex}'+
 '#spx3 header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 24px;border-bottom:1px solid #e3e5ea;background:#f3f4f6}'+
 '#spx3 h2{margin:0;font-size:26px;letter-spacing:.06em;font-weight:800;text-transform:uppercase}'+
 '#spx3 .bt{display:flex;gap:12px}#spx3 .bt button{min-width:130px;padding:11px 22px;border-radius:999px;font:700 13px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;cursor:pointer}'+
 '#spx3 .bc{background:#fff;color:#1a5fd6;border:1.5px solid #1a5fd6}#spx3 .bo{background:#1a5fd6;color:#fff;border:1.5px solid #1a5fd6}#spx3 .bo:disabled{opacity:.4;cursor:default}'+
 '#spx3 .bd{flex:1;display:flex;gap:26px;min-height:0;padding:22px 24px 0}'+
 '#spx3 .gl{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:24px;align-content:start;padding:4px 8px 36px}'+
 '#spx3 .cd{background:#fff;box-shadow:0 2px 12px #00000014;cursor:pointer;position:relative;transition:box-shadow .15s,transform .15s;outline:2px solid transparent;outline-offset:0}'+
 '#spx3 .cd:hover{box-shadow:0 10px 26px #00000024;transform:translateY(-2px)}#spx3 .cd.on{outline-color:#1a5fd6}'+
 '#spx3 canvas{display:block;width:100%;aspect-ratio:16/10;background:radial-gradient(ellipse at 50% 42%,#ffffff 0%,#f1f2f4 55%,#dfe1e5 100%)}'+
 '#spx3 .cd i{position:absolute;left:14px;top:14px;width:17px;height:17px;border-radius:50%;border:1.5px solid #5b6070;background:#fff;box-sizing:border-box}#spx3 .cd.on i{border:5px solid #111}'+
 '#spx3 .tx{padding:10px 18px 18px;font-size:14.5px;line-height:1.45}#spx3 .no{text-align:right;color:#9aa0aa;font-size:14px}'+
 '#spx3 .tx b{display:block;font-size:16px;margin-bottom:3px}#spx3 .tx span{display:block;color:#3e4350}#spx3 .tx small{display:block;color:#7a8090;margin-top:6px;font-size:13px}'+
 '#spx3 .sd{width:330px;flex:none;align-self:start;background:#fff;box-shadow:0 2px 12px #00000014;padding:20px}'+
 '#spx3 .sd h3{margin:0 0 14px;font-size:20px;letter-spacing:.06em;text-transform:uppercase;font-weight:800}#spx3 .sd .tx{padding:12px 0 0}'+
 '#spx3 .sd .lb{margin:16px 0 8px;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#7a8090;font-weight:700}'+
 '#spx3 .sw{display:grid;grid-template-columns:repeat(8,1fr);gap:6px}#spx3 .sw span{aspect-ratio:1;border:1px solid #d5d8de;cursor:pointer;box-sizing:border-box}#spx3 .sw span.on{outline:2px solid #1a5fd6;outline-offset:2px}'+
 '#spx3 .sw span.kp{display:grid;place-items:center;font-size:10px;color:#5b6070;background:repeating-linear-gradient(45deg,#fff 0 4px,#f0f1f4 4px 8px)}'+
 '#spx3 .kw{display:flex;gap:8px;align-items:center;margin-top:16px;font-size:14px;color:#3e4350}'+
 '#spx3 .hw{display:flex;align-items:center;gap:8px;font-size:14px;color:#3e4350}#spx3 .hw input{width:70px;padding:7px 9px;border:1px solid #cfd3da;border-radius:8px;font:600 15px system-ui,sans-serif;background:#fff;color:#1b1f27}#spx3 .hw small{color:#7a8090}'+
 '#spx3 .em{color:#7a8090;font-size:14px;line-height:1.5}'+
 '@media(max-width:820px){#spx3 header{padding:10px 14px}#spx3 h2{font-size:17px}#spx3 .bt button{min-width:0;padding:9px 14px}#spx3 .bd{flex-direction:column-reverse;overflow:auto;padding:14px}#spx3 .gl{overflow:visible;padding:0 0 30px}#spx3 .sd{width:auto;align-self:stretch}}';
document.head.appendChild(css);
const M=document.createElement('div');M.id='spx3';M.setAttribute('role','dialog');M.setAttribute('aria-modal','true');
M.innerHTML='<header><h2>Choisir un espace</h2><div class="bt"><button type="button" class="bc" id="sp3c">Annuler</button><button type="button" class="bo" id="sp3o" disabled>Appliquer</button></div></header>'+
 '<div class="bd"><div class="gl" id="sp3g"></div><aside class="sd"><h3>Votre sélection</h3><div id="sp3s"><p class="em">Cliquez sur un espace pour le voir ici en grand, puis choisissez la couleur des murs.</p></div>'+
 '<div class="lb">Hauteur des murs</div><label class="hw"><input id="sp3h" inputmode="decimal" disabled> m <small>(2,4 à 12 m)</small></label><div class="lb">Couleur des murs</div><div class="sw" id="sp3w"></div>'+
 '<label class="kw"><input type="checkbox" id="sp3k" checked> Garder mes œuvres accrochées</label></aside></div>';
document.body.appendChild(M);
let cur=null,col=null;const cards=[];
const card=s=>{const d=document.createElement('div');d.className='cd';d.tabIndex=0;const cv=document.createElement('canvas');cv.width=480;cv.height=300;d.append(cv);
  const i=document.createElement('i');d.append(i);const t=document.createElement('div');t.className='tx';
  t.innerHTML='<div class="no">'+s.no+'</div><b>'+esc(s.n)+'</b><span>'+esc(s.d)+'</span><small>≈ '+s.pos+' emplacements · '+s.m2+' m² · '+s.ml+' m de murs · '+s.dim+' · '+String(s.hh||3).replace('.',',')+' m de haut</small>';d.append(t);
  d.onclick=()=>sp3Pick(s);d.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sp3Pick(s)}};d.ondblclick=()=>{sp3Pick(s);sp3Apply()};cards.push({d,cv,s});return d};
SPC.forEach(s=>$('sp3g').append(card(s)));
const redraw=()=>{cards.forEach(c=>spDraw(c.cv,c.s,col));const v=$('sp3v');if(v&&cur)spDraw(v,cur,col)};
function sp3Pick(s){choisir(s);maquette(s)}
function choisir(s){cur=s;cards.forEach(c=>c.d.classList.toggle('on',c.s===s));$('sp3o').disabled=false;const hi=$('sp3h');hi.disabled=false;hi.value=String(s.hh||3).replace('.',',');
  $('sp3s').innerHTML='<canvas id="sp3v" width="660" height="412"></canvas><div class="tx"><b>'+esc(s.n)+'</b><span>'+esc(s.d)+'</span><small>≈ '+s.pos+' emplacements pour vos œuvres<br>'+s.m2+' m² au sol · '+s.ml+' m de murs · '+s.dim+'<br>'+(s.win&&s.win.length?s.win.length+' fenêtre(s) · ':'')+(s.roof?'toit '+(s.roof==='lantern'?'à lanterneau':'en verrière')+' · ':'')+'entrée : point bleu</small></div>';spDraw($('sp3v'),s,col)}
const sw=$('sp3w');{const k=document.createElement('span');k.className='kp on';k.textContent='actuel';k.title='Garder la couleur actuelle des murs';k.onclick=()=>{col=null;[...sw.children].forEach(x=>x.classList.toggle('on',x===k));redraw()};sw.append(k)}
SWC.slice(0,15).forEach(c=>{const k=document.createElement('span');k.style.background=c;k.title=c;k.onclick=()=>{col=c;[...sw.children].forEach(x=>x.classList.toggle('on',x===k));redraw()};sw.append(k)});
function sp3Apply(){const s=cur;poserEspace();if(s)etapes('espace',s,SPC.indexOf(s))}
function poserEspace(){const s=cur;if(!s)return;const keep=$('sp3k').checked,xs=s.p.map(q=>q[0]);
  S.plan=s.p.map(q=>q.slice());S.holes=s.h.length?s.h.map(q=>q.map(v=>v.slice())):null;S.planW=Math.max(...xs)-Math.min(...xs);S.solid=false;S.rm=false;S.rects=null;
  S.door=Object.assign({c:'#d2d5da'},S.door||{},{e:s.door||0,a:0,w:3});S.wh=s.hh||3;S.win=(s.win||[]).filter(w=>w[4]+w[3]<S.wh-.15).map(w=>({e:w[0],a:w[1],w:w[2],hh:w[3],y:w[4],c:'#2a2c30',f:5,li:60}));
  if(!keep)works.forEach(w=>w.wall=-1);else works.forEach(w=>{if(w.wall>=0)w.wall=0});
  try{planChanged()}catch(e){console.warn('[Galerie3D]',e)}
  if(keep)try{works.forEach(k=>{if(k.wall<0)return;try{placeFree(k)}catch(e){signale('placement',e)}});buildWorks()}catch(e){console.warn('[Galerie3D]',e)}
  if(s.roof)try{const r=$('rft');if(r&&[...r.options].some(o=>o.value===s.roof)){r.value=s.roof;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))}}catch(e){console.warn('[Galerie3D]',e)}
  try{const ph=$('pwh');if(ph)ph.value=String(S.wh).replace('.',',')}catch(e){signale('hauteur des murs',e)}
  if(col)try{GE.E.forEach((_,k)=>{const q=sf(k);q.c=col;applySurf(k)});if(typeof loadSurf==='function')loadSurf()}catch(e){console.warn('[Galerie3D]',e)}
  sp3Close();if(typeof notify==='function')notify('Espace « '+s.n+' » appliqué : vous pouvez le modifier dans Plan 2D.')}
function sp3Open(){M.classList.add('on');redraw();setTimeout(()=>{const c=M.querySelector('.cd.on')||M.querySelector('.cd');if(c)c.focus()},50)}
function sp3Close(){M.classList.remove('on')}
$('sp3h').addEventListener('input',e=>{const v=parseFloat(String(e.target.value).replace(',','.'));if(!cur||!(v>=2.4&&v<=12))return;cur.hh=v;const c=cards.find(c=>c.s===cur);if(c)spDraw(c.cv,cur,col);const pv=$('sp3v');if(pv)spDraw(pv,cur,col)});
$('sp3c').onclick=sp3Close;$('sp3o').onclick=sp3Apply;
M.addEventListener('keydown',e=>{if(e.key==='Escape')sp3Close();e.stopPropagation()});M.addEventListener('keyup',e=>e.stopPropagation());
window.spOpen=sp3Open;
const old2=$('spm');if(old2)new MutationObserver(()=>{if(old2.classList.contains('on')){old2.classList.remove('on');sp3Open()}}).observe(old2,{attributes:true,attributeFilter:['class']});
/* v137 : vignettes photoréalistes calculées par le moteur 3D (ombres douces, occlusion ambiante, lumière du jour par les fenêtres) */
const SPR={eng:null,cv:null,q:[],busy:false,cache:{},pend:{}};const SPRmain=(typeof scene!=='undefined')?scene:null;
function sprEngine(){if(SPR.eng)return SPR.eng;const c=document.createElement('canvas');c.width=960;c.height=600;c.style.cssText='position:fixed;left:-9999px;top:0;width:960px;height:600px';document.body.appendChild(c);SPR.cv=c;
  SPR.eng=new BABYLON.Engine(c,true,{preserveDrawingBuffer:true,stencil:true,antialias:true});SPR.eng.setHardwareScalingLevel(1);
  /* v139 : le moteur des vignettes ne doit jamais devenir le moteur « courant » de la galerie */try{const I=BABYLON.EngineStore.Instances,j=I.indexOf(SPR.eng);if(j>0){I.splice(j,1);I.unshift(SPR.eng)}}catch(e){signale('aperçu 3D',e)}return SPR.eng}
function sprTex(scene,kind){const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');
  if(kind==='floor'){x.fillStyle='#cfcfcc';x.fillRect(0,0,N,N);const id=x.getImageData(0,0,N,N),d=id.data;let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
    const lo=[];for(let i=0;i<64;i++)lo.push(R());for(let y=0;y<N;y++)for(let X=0;X<N;X++){const i=(y*N+X)*4,a=lo[((y>>6)*8+(X>>6))&63],b=lo[(((y+32)>>6)*8+((X+32)>>6))&63],n=(R()-.5)*9+(a+b-1)*5;d[i]+=n;d[i+1]+=n;d[i+2]+=n-1}x.putImageData(id,0,0);
    x.strokeStyle='rgba(60,60,60,.18)';x.lineWidth=1.2;x.beginPath();x.moveTo(0,.5);x.lineTo(N,.5);x.moveTo(.5,0);x.lineTo(.5,N);x.stroke()}
  else{x.fillStyle='#f4f3f0';x.fillRect(0,0,N,N);const id=x.getImageData(0,0,N,N),d=id.data;let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<d.length;i+=4){const n=(R()-.5)*7;d[i]+=n;d[i+1]+=n;d[i+2]+=n}x.putImageData(id,0,0)}
  const t=new BABYLON.DynamicTexture('t'+kind,c,scene,true);t.update();t.wrapU=t.wrapV=1;return t}
function sprEar(P){const idx=P.map((_,i)=>i),tri=[],ar=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),inT=(p,a,b,c)=>ar(a,b,p)>=0&&ar(b,c,p)>=0&&ar(c,a,p)>=0;let g=0;
  while(idx.length>3&&g++<500){let ok=false;for(let i=0;i<idx.length;i++){const ia=idx[(i+idx.length-1)%idx.length],ib=idx[i],ic=idx[(i+1)%idx.length],a=P[ia],b=P[ib],c=P[ic];if(ar(a,b,c)<=1e-9)continue;
      if(idx.some(j=>j!==ia&&j!==ib&&j!==ic&&inT(P[j],a,b,c)))continue;tri.push([ia,ib,ic]);idx.splice(i,1);ok=true;break}if(!ok)break}if(idx.length===3)tri.push(idx.slice());return tri}
function sprMesh(scene,name,quads,mat,uvS){const pos=[],ind=[],nor=[],uv=[];quads.forEach(([Q,N])=>{const o=pos.length/3;Q.forEach(p=>{pos.push(p[0],p[1],p[2]);nor.push(N[0],N[1],N[2]);
    const u=Math.abs(N[1])>.5?[p[0],p[2]]:Math.abs(N[0])>Math.abs(N[2])?[p[2],p[1]]:[p[0],p[1]];uv.push(u[0]*(uvS||1),u[1]*(uvS||1))});
    for(let k=1;k<Q.length-1;k++){const e1=[Q[k][0]-Q[0][0],Q[k][1]-Q[0][1],Q[k][2]-Q[0][2]],e2=[Q[k+1][0]-Q[0][0],Q[k+1][1]-Q[0][1],Q[k+1][2]-Q[0][2]],cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],dt=cr[0]*N[0]+cr[1]*N[1]+cr[2]*N[2];ind.push(...(dt<0?[o,o+k,o+k+1]:[o,o+k+1,o+k]))}});
  const m=new BABYLON.Mesh(name,scene),vd=new BABYLON.VertexData();vd.positions=pos;vd.indices=ind;vd.normals=nor;vd.uvs=uv;vd.applyToMesh(m);m.material=mat;return m}
/* prisme vertical sur une base convexe (x,z), de y0 à y1 */
function sprPrism(B,y0,y1){const Q=[],c=B.reduce((t,p)=>[t[0]+p[0]/B.length,t[1]+p[1]/B.length],[0,0]);
  B.forEach((a,i)=>{const b=B[(i+1)%B.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<1e-6)return;let n=[dz/L,0,-dx/L];const m=[(a[0]+b[0])/2-c[0],(a[1]+b[1])/2-c[1]];if(n[0]*m[0]+n[2]*m[1]<0)n=[-n[0],0,-n[2]];
    Q.push([[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],n])});
  Q.push([B.map(p=>[p[0],y1,p[1]]),[0,1,0]]);Q.push([B.map(p=>[p[0],y0,p[1]]),[0,-1,0]]);return Q}
function sprBuild(scene,s,tint){const WH=s.hh||3,T=.28,CUT=Math.min(1.1,WH*.22),P=s.p,n=P.length;
  const wc=BABYLON.Color3.FromHexString(tint||'#f3f2ef');
  const mW=new BABYLON.PBRMaterial('mw',scene);mW.albedoColor=wc;mW.roughness=.92;mW.metallic=0;mW.albedoTexture=sprTex(scene,'wall');mW.albedoTexture.uScale=mW.albedoTexture.vScale=.5;
  const mC=new BABYLON.PBRMaterial('mc',scene);mC.albedoColor=wc.scale(.97);mC.roughness=.95;mC.metallic=0;
  const mF=new BABYLON.PBRMaterial('mf',scene);mF.albedoTexture=sprTex(scene,'floor');mF.albedoTexture.uScale=mF.albedoTexture.vScale=.3;mF.roughness=.32;mF.metallic=0;mF.albedoColor=new BABYLON.Color3(1,1,1);
  const mG=new BABYLON.PBRMaterial('mg',scene);mG.albedoColor=new BABYLON.Color3(.96,.96,.96);mG.roughness=1;mG.metallic=0;
  const mS=new BABYLON.PBRMaterial('ms',scene);mS.albedoColor=BABYLON.Color3.FromHexString('#2b2e33');mS.roughness=.5;mS.metallic=.6;
  const mGl=new BABYLON.PBRMaterial('mgl',scene);mGl.albedoColor=new BABYLON.Color3(.82,.88,.93);mGl.emissiveColor=new BABYLON.Color3(.78,.84,.9);mGl.roughness=.1;mGl.metallic=0;
  const casters=[],add=(m,cast)=>{m.receiveShadows=true;if(cast!==false)casters.push(m);return m};
  /* sol extérieur et sol intérieur */
  add(BABYLON.MeshBuilder.CreateGround('gr',{width:400,height:400},scene),false).material=mG;
  {const tr=sprEar(P),Q=tr.map(t=>[t.map(i=>[P[i][0],.004,P[i][1]]),[0,1,0]]);const fl=add(sprMesh(scene,'fl',Q,mF),false);
    try{const mr=new BABYLON.MirrorTexture('mr',512,scene,true);mr.mirrorPlane=new BABYLON.Plane(0,-1,0,.004);mr.adaptiveBlurKernel=24;mr.level=.18;scene.onNewMeshAddedObservable.add(m=>{if(m!==fl&&mr.renderList)mr.renderList.push(m)});mF.reflectionTexture=mr;SPR.mr=mr}catch(e){signale('reflet de l’aperçu',e)}}
  /* contour extérieur des murs (onglets) */
  const O=decaleP(P,T),CAM=[1,1];
  const door={e:s.door||0};{const a=P[door.e],b=P[(door.e+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);door.t0=.5-1.5/L;door.t1=.5+1.5/L}
  const wins=(s.win||[]).filter(w=>w[4]+w[3]<WH-.1);
  P.forEach((a,i)=>{const b=P[(i+1)%n],oa=O[i],ob=O[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nin=[-(b[1]-a[1])/L,(b[0]-a[0])/L],near=nin[0]*CAM[0]+nin[1]*CAM[1]<0,top=near?CUT:WH;
    /* découpe : porte et fenêtres */
    const cuts=[];if(i===door.e)cuts.push({t0:door.t0,t1:door.t1,y0:0,y1:Math.min(2.7,top)});
    wins.filter(w=>w[0]===i).forEach(w=>{const tc=.5+w[1]/L,hw=w[2]/2/L;if(w[4]<top)cuts.push({t0:tc-hw,t1:tc+hw,y0:w[4],y1:Math.min(top,w[4]+w[3]),win:1})});
    const ts=[0,1,...cuts.flatMap(c=>[c.t0,c.t1])].sort((u,v)=>u-v);
    for(let k=0;k<ts.length-1;k++){const t0=ts[k],t1=ts[k+1];if(t1-t0<1e-4)continue;const tm=(t0+t1)/2,c=cuts.find(c=>tm>c.t0&&tm<c.t1);
      const base=[mixP(a,b,t0),mixP(a,b,t1),mixP(oa,ob,t1),mixP(oa,ob,t0)];const ranges=c?[[0,c.y0],[c.y1,top]]:[[0,top]];
      ranges.forEach(([y0,y1])=>{if(y1-y0>.005)add(sprMesh(scene,'w',sprPrism(base,y0,y1),mW))});
      if(c&&c.win){/* vitrage et menuiseries */const A=mixP(a,b,t0),B=mixP(a,b,t1),off=T*.5,ox=-nin[0]*off,oz=-nin[1]*off,len=L*(t1-t0),cx=(A[0]+B[0])/2+ox,cz=(A[1]+B[1])/2+oz,ang=Math.atan2(-(B[1]-A[1]),B[0]-A[0]),hh=c.y1-c.y0;
        const gl=BABYLON.MeshBuilder.CreatePlane('gl',{width:len,height:hh,sideOrientation:2},scene);gl.position.set(cx,c.y0+hh/2,cz);gl.rotation.y=ang;gl.material=mGl;
        const bar=(w,h2,x,y)=>{const m=BABYLON.MeshBuilder.CreateBox('fr',{width:w,height:h2,depth:.07},scene);m.rotation.y=ang;const ux=Math.cos(-ang),uz=Math.sin(-ang);m.position.set(cx+ux*x,y,cz+uz*x);m.material=mS;add(m)};
        bar(len,.06,0,c.y0+.03);bar(len,.06,0,c.y1-.03);bar(.06,hh,-len/2+.03,c.y0+hh/2);bar(.06,hh,len/2-.03,c.y0+hh/2);
        const nm=Math.max(1,Math.round(len/.8));for(let j=1;j<nm;j++)bar(.035,hh,-len/2+len*j/nm,c.y0+hh/2);if(hh>1.3)bar(len,.035,0,c.y0+hh*.62)}}});
  /* cimaises, volumes, piliers */
  (s.h||[]).forEach(q=>add(sprMesh(scene,'h',sprPrism(q,0,Math.min(WH,s.vh||WH)),mC)));
  /* charpente métallique (halles) */
  if(s.beams){const xs=P.map(q=>q[0]),zs=P.map(q=>q[1]),xa=Math.min(...xs)-T,xb=Math.max(...xs)+T,za=Math.min(...zs),zb=Math.max(...zs),rise=(xb-xa)*.14,beam=(x0,y0,x1,y1,z,t)=>{const L=Math.hypot(x1-x0,y1-y0),m=BABYLON.MeshBuilder.CreateBox('tr',{width:L,height:t,depth:t},scene);m.position.set((x0+x1)/2,(y0+y1)/2,z);m.rotation.z=Math.atan2(y1-y0,x1-x0);m.material=mS;add(m)};
    for(let z=za+s.beams;z<zb-.2;z+=s.beams){const xm=(xa+xb)/2;beam(xa,WH,xm,WH+rise,z,.14);beam(xm,WH+rise,xb,WH,z,.14);beam(xa,WH,xb,WH,z,.08);
      for(let t=1;t<8;t++){const xx=xa+(xb-xa)*t/8,yy=WH+rise*(1-Math.abs(t/8-.5)*2);beam(xx,WH,xx,yy,z,.05);if(t<7){const x2=xa+(xb-xa)*(t+1)/8,y2=WH+rise*(1-Math.abs((t+1)/8-.5)*2);beam(xx,t<4?yy:WH,x2,t<4?WH:y2,z,.04)}}}
    for(const f of [0,.5,1]){const xx=xa+(xb-xa)*f,yy=WH+rise*(1-Math.abs(f-.5)*2);const m=BABYLON.MeshBuilder.CreateBox('pu',{width:.1,height:.1,depth:zb-za},scene);m.position.set(xx,yy,(za+zb)/2);m.material=mS;add(m)}}
  if(SPR.mr){scene.meshes.forEach(m=>{if(m.name!=='fl'&&m.name!=='gr'&&SPR.mr.renderList.indexOf(m)<0)SPR.mr.renderList.push(m)});SPR.mr=null}
  return {casters,WH,O}}
function sprRender(s,tint,first){const key=s.n+'|'+(s.hh||3)+'|'+(tint||'');if(SPR.cache[key])return Promise.resolve(SPR.cache[key]);if(SPR.pend[key]){const i=SPR.q.findIndex(j=>j.key===key);if(first&&i>0)SPR.q.unshift(SPR.q.splice(i,1)[0]);return SPR.pend[key]}
  let res;const p=new Promise(r=>res=r);SPR.pend[key]=p;SPR.q[first?'unshift':'push']({s:Object.assign({},s),tint,key,res});sprPump();return p}
function sprPump(){if(SPR.busy||!SPR.q.length)return;SPR.busy=true;const job=SPR.q.shift();setTimeout(async()=>{let url=null;try{url=await sprOne(job.s,job.tint)}catch(e){console.warn('[Galerie3D] vignette',e)}if(url)SPR.cache[job.key]=url;delete SPR.pend[job.key];job.res(url);SPR.busy=false;sprPump()},16)}
async function sprOne(s,tint){const eng=sprEngine(),scene=new BABYLON.Scene(eng);scene.clearColor=new BABYLON.Color4(.955,.958,.965,1);scene.ambientColor=new BABYLON.Color3(1,1,1);
  const G=sprBuild(scene,s,tint),xs=G.O.map(q=>q[0]),zs=G.O.map(q=>q[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2,R=Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...zs)-Math.min(...zs))/2;
  const cam=new BABYLON.ArcRotateCamera('c',Math.PI/4,0.86,10,new BABYLON.Vector3(cx,G.WH*.18,cz),scene);cam.fov=.42;cam.minZ=.5;cam.maxZ=500;cam.radius=(R+G.WH*.2)/Math.sin(cam.fov/2)*.8;
  const hemi=new BABYLON.HemisphericLight('h',new BABYLON.Vector3(.2,1,.1),scene);hemi.intensity=.7;hemi.groundColor=new BABYLON.Color3(.72,.72,.72);hemi.specular=BABYLON.Color3.Black();
  const sun=new BABYLON.DirectionalLight('s',new BABYLON.Vector3(.62,-.72,.3).normalize(),scene);sun.position=new BABYLON.Vector3(cx-30,40,cz-30);sun.intensity=2.8;sun.diffuse=new BABYLON.Color3(1,.97,.92);
  sun.shadowMinZ=1;sun.shadowMaxZ=120;
  const sg=new BABYLON.ShadowGenerator(2048,sun);sg.usePercentageCloserFiltering=true;sg.filteringQuality=BABYLON.ShadowGenerator.QUALITY_HIGH;sg.bias=.0008;sg.normalBias=.02;sg.setDarkness(0);G.casters.forEach(m=>sg.addShadowCaster(m));
  try{const ss=new BABYLON.SSAO2RenderingPipeline('ao',scene,{ssaoRatio:.75,blurRatio:1},[cam]);ss.radius=Math.max(1,R*.08);ss.totalStrength=1.3;ss.expensiveBlur=true;ss.samples=24;ss.maxZ=400;ss.minZAspect=.3}catch(e){signale('effets d’image',e)}
  try{const pp=new BABYLON.DefaultRenderingPipeline('pp',true,scene,[cam]);pp.samples=4;pp.fxaaEnabled=true;pp.imageProcessingEnabled=true;const ip=pp.imageProcessing;ip.toneMappingEnabled=true;ip.toneMappingType=1;ip.exposure=1.18;ip.contrast=1.4;
    pp.bloomEnabled=true;pp.bloomThreshold=.9;pp.bloomWeight=.25;pp.bloomKernel=48;ip.vignetteEnabled=true;ip.vignetteWeight=1.2;ip.vignetteColor=new BABYLON.Color4(0,0,0,0);ip.vignetteStretch=.5}catch(e){signale('effets d’image',e)}
  try{await scene.whenReadyAsync()}catch(e){signale('aperçu 3D',e)}for(let i=0;i<6;i++){scene.render();await new Promise(r=>setTimeout(r,0))}const url=SPR.cv.toDataURL('image/jpeg',.9);scene.dispose();try{if(SPRmain&&!SPRmain.isDisposed)BABYLON.EngineStore._LastCreatedScene=SPRmain}catch(e){signale('aperçu 3D',e)}return url}

/* pose l'image photoréaliste sur le canevas dès qu'elle est prête (le dessin 2D reste affiché en attendant) */
/* v138 : images calculées par raytracing (Blender Cycles) pour les espaces prédéfinis à leur hauteur d'origine et couleur actuelle ; sinon rendu 3D en direct */
SPC.forEach(s=>{if(s.hh0===undefined)s.hh0=s.hh||3});
function spPhoto(cv,s,tint){if(!cv)return;{const ix=SPC.indexOf(s);if(ix>=0&&!tint&&(s.hh||3)===s.hh0&&!SPR.bad){const k2='img|'+ix;cv.__k=k2;const im=new Image();im.onload=()=>{if(cv.__k===k2)cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height)};im.onerror=()=>{SPR.bad=1;if(cv.__k===k2)spPhoto(cv,s,tint)};im.src='sp/sp'+ix+'.jpg';return}}if(typeof BABYLON==='undefined')return;const key=s.n+'|'+(s.hh||3)+'|'+(tint||'');cv.__k=key;cv.classList.add('ld');
  sprRender(s,tint,cv.width>500).then(url=>{if(!url||cv.__k!==key)return;const im=new Image();im.onload=()=>{if(cv.__k!==key)return;const x=cv.getContext('2d');x.drawImage(im,0,0,cv.width,cv.height);cv.classList.remove('ld')};im.src=url})}
/* v139 : bouton Retour = se placer face au tableau n° 1 (même déplacement que les flèches) ; sans tableau, retour au centre de la salle */
{const c0=$('ctr');if(c0)c0.onclick=()=>{try{tour(0)}catch(e){signale('arrêt de la visite',e)}let L=[];try{L=works.filter(k=>k.wall>=0)}catch(e){signale('œuvres',e)}if(L.length){try{toWork(L[0]);return}catch(e){console.warn('[Galerie3D] retour',e)}}try{c0.__v134&&c0.__v134()}catch(e){console.warn('[Galerie3D] retour',e)}}}
/* v138 : maquette 3D raytracée dans « Votre sélection » */
function maquette(s){const ix=SPC.indexOf(s),tx=document.querySelector('#sp3s .tx');if(ix<0||!tx||SPR.bad||s.neutral)return;const im=document.createElement('img');im.alt='Maquette de '+s.n;im.style.cssText='display:block;width:100%;border-radius:6px;margin:10px 0 0;background:#eee';im.onerror=()=>im.remove();im.src='sp/iso'+ix+'.jpg';tx.before(im)}
/* v146 : espace neutre (sans toit) et toit détaillé assorti à chaque espace du catalogue */
{const s={n:'Espace neutre',d:'Salle rectangulaire à ciel ouvert, sans toit ni charpente : des murs blancs seuls, pour composer librement.',p:R4(0,0,12,9),h:[],door:0,hh:3.5,neutral:1};
  s.p=sccw(s.p);s.no=SPC.length+1;s.m2=Math.round(Math.abs(sar(s.p)));const per=s.p.reduce((t,a,j)=>{const b=s.p[(j+1)%s.p.length];return t+Math.hypot(b[0]-a[0],b[1]-a[1])},0);s.ml=Math.round(per-3);s.pos=Math.max(4,Math.floor(s.ml/2.6));s.dim='12 × 9 m';s.hh0=-1;
  SPC.push(s);$('sp3g').append(card(s));
  APRES.espace.push((s2,ix)=>{if(window.rzSpaceApply)window.rzSpaceApply(s2,ix)});
  cards.forEach(c=>{c.d.ondblclick=()=>{sp3Pick(c.s);sp3Apply()}})}
/* v136 : hauteur des murs réglable dans Salle › Forme de la salle */
{const ph=$('pwh');if(ph){ph.value=String(S.wh||3).replace('.',',');ph.addEventListener('change',()=>{const v=parseFloat(String(ph.value).replace(',','.'));if(!(v>=2.4&&v<=12)){ph.value=String(S.wh||3).replace('.',',');if(typeof notify==='function')notify('Hauteur des murs : entre 2,4 et 12 m.');return}S.wh=Math.round(v*100)/100;try{rebuildAll(true);syncPanel()}catch(e){console.warn('[Galerie3D]',e)}})}}
}

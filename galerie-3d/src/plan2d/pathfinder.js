/* ===== Pathfinder : opérations booléennes sur polygones simples (plan x,z ; z vers le haut) ===== */
const PF=(()=>{
const reg=[];
const canon=p=>{for(const q of reg)if(Math.abs(q[0]-p[0])<2e-6&&Math.abs(q[1]-p[1])<2e-6)return q;const n=[p[0],p[1]];reg.push(n);return n};
const area=aireP;
const clean=P=>{let Q=P.filter((p,i)=>{const q=P[(i+1)%P.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-7}),ch=true;
  while(ch&&Q.length>3){ch=false;for(let i=0;i<Q.length;i++){const a=Q[(i+Q.length-1)%Q.length],b=Q[i],c=Q[(i+1)%Q.length],
    cr=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]),dt=(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]);
    if(Math.abs(cr)<1e-9&&dt>0){Q.splice(i,1);ch=true;break}}}return Q};
const inside=(m,P)=>ptIn(m[0],m[1],P);
const orient=P=>{const Q=clean(P);return area(Q)<0?Q.slice().reverse():Q};
const splitPoly=(P,Q)=>{const out=[];
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz,ts=[0,1];
    for(let j=0;j<Q.length;j++){const c=Q[j],d=Q[(j+1)%Q.length],ex=d[0]-c[0],ez=d[1]-c[1],den=dx*ez-dz*ex,fx=c[0]-a[0],fz=c[1]-a[1];
      if(Math.abs(den)>1e-12){const t=(fx*ez-fz*ex)/den,u=(fx*dz-fz*dx)/den;if(t>-1e-9&&t<1+1e-9&&u>-1e-9&&u<1+1e-9)ts.push(Math.max(0,Math.min(1,t)))}
      else if(Math.abs(fx*dz-fz*dx)<1e-9*Math.sqrt(L2)+1e-12){[c,d].forEach(p=>{const t=((p[0]-a[0])*dx+(p[1]-a[1])*dz)/L2;if(t>0&&t<1)ts.push(t)})}}
    ts.sort((x,y)=>x-y);
    for(let k=0;k<ts.length-1;k++){if(ts[k+1]-ts[k]<1e-9)continue;const p=canon([a[0]+dx*ts[k],a[1]+dz*ts[k]]),q=canon([a[0]+dx*ts[k+1],a[1]+dz*ts[k+1]]);if(p!==q)out.push([p,q])}}
  return out};
const cls=(s,Q)=>{const m=[(s[0][0]+s[1][0])/2,(s[0][1]+s[1][1])/2];
  for(let j=0;j<Q.length;j++){const c=Q[j],d=Q[(j+1)%Q.length],ex=d[0]-c[0],ez=d[1]-c[1],L2=ex*ex+ez*ez||1e-18,t=Math.max(0,Math.min(1,((m[0]-c[0])*ex+(m[1]-c[1])*ez)/L2)),px=c[0]+t*ex-m[0],pz=c[1]+t*ez-m[1];
    if(px*px+pz*pz<1e-12){const dot=(s[1][0]-s[0][0])*ex+(s[1][1]-s[0][1])*ez;return dot>0?'same':'opp'}}
  return inside(m,Q)?'in':'out'};
const chain=S0=>{const map=new Map(),used=new Set(),kk=p=>reg.indexOf(p);
  S0.forEach((s,i)=>{const k=kk(s[0]);if(!map.has(k))map.set(k,[]);map.get(k).push(i)});
  const loops=[];
  S0.forEach((s,i)=>{if(used.has(i))return;const L=[s[0]];let cur=i,ok=false;used.add(i);
    for(let g=0;g<20000;g++){const e=S0[cur][1];if(e===S0[i][0]){ok=true;break}L.push(e);const c=(map.get(kk(e))||[]).filter(j=>!used.has(j));if(!c.length)break;cur=c[0];used.add(cur)}
    if(ok&&L.length>=3)loops.push(L)});
  return loops.map(clean).filter(L=>L.length>=3&&Math.abs(area(L))>1e-6)};
/* A op B : 'u' union, 'i' intersection, 'd' A moins B. Résultat : o = contours extérieurs (antihoraires), h = trous */
const bool=(A,B,op)=>{reg.length=0;A=orient(A);B=orient(B);const sa=splitPoly(A,B),sb=splitPoly(B,A),sel=[];
  sa.forEach(s=>{const c=cls(s,B);if(op==='u'){if(c==='out'||c==='same')sel.push(s)}else if(op==='i'){if(c==='in'||c==='same')sel.push(s)}else{if(c==='out'||c==='opp')sel.push(s)}});
  sb.forEach(s=>{const c=cls(s,A);if(op==='u'){if(c==='out')sel.push(s)}else if(op==='i'){if(c==='in')sel.push(s)}else{if(c==='in')sel.push([s[1],s[0]])}});
  const L=chain(sel);return {o:L.filter(P=>area(P)>0),h:L.filter(P=>area(P)<0)}};
const need=r=>{if(r.h.length)throw new Error('trou');return r.o};
const subtractSet=(set,B)=>set.flatMap(P=>need(bool(P,B,'d')));
const uniteSet=(set,B)=>{let cur=orient(B),rest=set.map(orient),ch=true;
  while(ch){ch=false;const nx=[];for(const P of rest){const r=bool(P,cur,'u');if(r.h.length)throw new Error('trou');if(r.o.length===1){cur=r.o[0];ch=true}else nx.push(P)}rest=nx}
  return [...rest,cur]};
const run=(op,P)=>{let res=[P[0]];
  for(let k=1;k<P.length;k++){const B=P[k];
    if(op==='u')res=uniteSet(res,B);
    else if(op==='d')res=subtractSet(res,B);
    else if(op==='i')res=res.flatMap(R=>need(bool(R,B,'i')));
    else{const a=subtractSet(res,B);let b=[orient(B)];res.forEach(R=>{b=subtractSet(b,R)});res=[...a,...b]}}
  return res};
return {area,bool,run,orient}})();


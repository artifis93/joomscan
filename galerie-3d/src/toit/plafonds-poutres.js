/* Plafonds à structure apparente : poutres en béton coffré sur planches, ou charpente blanche à treillis sous une dalle en béton.
   Les poutres franchissent la petite portée et sont découpées au contour du plan. */
/* matière béton teintée ; les joints des planches de coffrage sont dans la texture */
function ctBeton(teinte,planches){return ctMat('bet'+teinte+planches,()=>{const c=cnv(512,512),x=c.getContext('2d'),q=PC.concrete||(PC.concrete=PRE.concrete());x.drawImage(q[0],0,0,512,512);
  if(planches){for(let j=0;j<512;j+=43){x.fillStyle='rgba(60,45,25,.22)';x.fillRect(0,j,512,2);x.fillStyle='rgba(80,60,30,'+(.04+(j%5)*.025)+')';x.fillRect(0,j+2,512,41);for(let k=0;k<26;k++){x.fillStyle='rgba(70,50,25,.09)';x.fillRect((k*97+j)%512,j+4+(k*13)%36,60+(k*31)%120,1)}}}
  const m=pbr(teinte,.86,0);m.albedoTexture=TT(c,1,1);m.albedoColor=col(teinte);m.emissiveColor=col(teinte).scale(.1);m.maxSimultaneousLights=12;m.backFaceCulling=false;m.twoSidedLighting=true;return m})}
/* prisme droit entre a et b (dessous à y0, dessus à y1), texture à l'échelle du monde */
function ctPoutre(a,b,larg,y0,y1,mat){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.05)return null;const nx=-dz/L*larg/2,nz=dx/L*larg/2,
    q=[[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]],N=[[nx,nz],[dx,dz],[-nx,-nz],[-dx,-dz]],
    F=[{P:q.map(p=>[p[0],y0,p[1]]),T:[0,1,2,0,2,3],N:[0,-1,0]}];
  q.forEach((p,i)=>{const s=q[(i+1)%4],l=Math.hypot(...N[i])||1;F.push({P:[[p[0],y0,p[1]],[s[0],y0,s[1]],[s[0],y1,s[1]],[p[0],y1,p[1]]],T:[0,1,2,0,2,3],N:[N[i][0]/l,0,N[i][1]/l]})});
  return ctMesh('poutre',F,mat,.6)}
function ctPoutres(mode,R,add){const P=GE.pts,y=h,xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),lx=(x1-x0)>=(z1-z0),
    /* u : le long de la salle ; v : en travers */
    Pu=P.map(p=>lx?p:[p[1],p[0]]),W=(u,v)=>lx?[u,v]:[v,u],u0=lx?x0:z0,u1=lx?x1:z1,treillis=mode==='treillis',pas=treillis?2.3:3.2,n=Math.max(1,Math.round((u1-u0)/pas)),
    teinte=/^#[0-9a-f]{6}$/i.test(R.sc||'')?R.sc:treillis?'#f0efec':'#b7a582';
  const dalle=ctSlab(ctOff(P,.26),HL(),y,y+.4,treillis?ctBeton('#e2e0db',false):ctPlaster());[].concat(dalle).forEach(m=>{m.receiveShadows=true;add(m)});
  const pieces=[];let mat;
  if(!treillis){mat=ctBeton(teinte,true);
    for(let i=0;i<n;i++){const u=u0+(u1-u0)*(i+.5)/n;coupeP(Pu,u).forEach(([a,b])=>{const m=ctPoutre(W(u,a),W(u,b),.26,y-.34,y+.01,mat);m&&pieces.push(m)})}}
  else{mat=ctMat('trb'+teinte,()=>{const q=pbr(teinte,.5,.15);q.emissiveColor=col(teinte).scale(.2);q.maxSimultaneousLights=12;return q});
    const tube=(p,q,d)=>{const m=ctBeam(p,q,d,d,mat);m&&pieces.push(m)},pt=(u,v,yy)=>{const w=W(u,v);return V(w[0],yy,w[1])};
    for(let i=0;i<n;i++){const u=u0+(u1-u0)*(i+.5)/n;coupeP(Pu,u).forEach(([a,b])=>{const haut=y-.03,bas=y-.45,k=Math.max(2,Math.round((b-a)/.6)),s=(b-a)/k;
      tube(pt(u,a,haut),pt(u,b,haut),.055);tube(pt(u,a+s/2,bas),pt(u,b-s/2,bas),.05);
      for(let j=0;j<k;j++){const v=a+s*j;tube(pt(u,v,haut),pt(u,v+s/2,bas),.024);tube(pt(u,v+s/2,bas),pt(u,v+s,haut),.024)}})}
    /* lisses qui relient les fermes, et une gaine claire sous la dalle */
    const Pv=Pu.map(p=>[p[1],p[0]]),vs=Pv.map(p=>p[0]),v0=Math.min(...vs),v1=Math.max(...vs);for(const f of [.2,.4,.6,.8]){const v=v0+(v1-v0)*f;coupeP(Pv,v).forEach(([a,b])=>tube(pt(a,v,y-.05),pt(b,v,y-.05),.028))}}
  const f=pieces.length&&BABYLON.Mesh.MergeMeshes(pieces,true,true);if(f){f.material=mat;f.receiveShadows=true;f._poutres=1;add(f)}
  /* éclairage : sous les fermes, les rails sont abaissés ; entre les poutres béton, ils restent au plafond */
  ctLights(P,treillis?y-.47:y,add,{},()=>y,null)}

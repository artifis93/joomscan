/* formes retirées du menu (pyramide, dôme, voûte nervurée) : un ancien projet prend leur équivalent */
{const OLD={pyr:'gable',dome:'vault',vaultp:'vault'};TOIT.ancienneForme=()=>{const R=S.roof;if(R&&OLD[R.t])S.roof=Object.assign({},R,{t:OLD[R.t]},ROOFPRE[OLD[R.t]]||{})}}

/* ===== 22. v165 : toits plus réalistes — bac acier nervuré, tirants et platines boulonnées, gorges d'ombre, caissons à lèvres, voûte à tirants ===== */
{/* texture « bac acier nervuré » (sous-face des couvertures industrielles) */
  PRE.bac=()=>{const S=256,a=cnv(S,S),x=a.getContext('2d'),hm=cnv(S,S),y=hm.getContext('2d');for(let i=0;i<S;i++){const p=(i%32)/32,rib=p<.22?Math.sin(p/.22*Math.PI):0,v=Math.round(226+rib*22-(p>.22&&p<.26?14:0));x.fillStyle='rgb('+v+','+v+','+(v+2)+')';x.fillRect(i,0,1,S);const hv=Math.round(rib*255);y.fillStyle='rgb('+hv+','+hv+','+hv+')';y.fillRect(i,0,1,S)}
    for(let k=0;k<900;k++){x.fillStyle='rgba(0,0,0,'+(Math.random()*.03)+')';x.fillRect(Math.random()*S,Math.random()*S,1,4+Math.random()*10)}return [a,hm]};
  ROOFPRE.gable=Object.assign({},ROOFPRE.gable,{tx:'bac'});ROOFPRE.shed=Object.assign({},ROOFPRE.shed,{tx:'bac'});
  const DET=['flat','light','glass','gable','shed','truss','gablegl','vault','coffer','lantern'];
  TOIT.details=()=>roofDetails();
  let MC={};const mat=(k,f)=>MC[k]||(MC[k]=f());
  function roofDetails(){MC={};const R=Object.assign({t:'none',r:1.5,st:'none',bd:0,by:2.6,bw:11,pm:'solid',rg:0},S.roof||{});if(!SALLE.geo||!DET.includes(R.t))return;
    const {pts,x0,x1,z0,z1,rise,band,y0,along,W,Pu,Pv,umin,umax,vmin,vmax,vc,T,Yg,Ys,bay,ub,bw}=repereToit(R);
    const inP=(x,z)=>ptIn(x,z,pts);
    const P3=(u,v,y)=>{const w=W(u,v);return V(w[0],y,w[1])},add=m=>{m.isPickable=false;roofN.push(m);return m};
    const stC=R.sc||MODULES.couleurStructure(R),blk=mat('dblk',()=>{const q=pbr(teinteToit(R.fc,FERRURE),.45,R.fc?.3:.8);q.maxSimultaneousLights=12;return q}),steel=blk;
    const rod=(a,b,r,m)=>{const L=BABYLON.Vector3.Distance(a,b);if(L<.03)return;const c=BABYLON.MeshBuilder.CreateCylinder('rdet',{height:L,diameter:r*2,tessellation:10},scene);c.position=a.add(b).scale(.5);const d=b.subtract(a).normalize(),ax=BABYLON.Vector3.Cross(V(0,1,0),d),an=Math.acos(Math.max(-1,Math.min(1,d.y)));if(ax.length()>1e-6)c.rotationQuaternion=BABYLON.Quaternion.RotationAxis(ax.normalize(),an);c.material=m||blk;add(c)};
    const box=(p,sx,sy,sz,m,ry)=>{const b=BABYLON.MeshBuilder.CreateBox('rdet',{width:sx,height:sy,depth:sz},scene);b.position=p;if(ry)b.rotation.y=ry;b.material=m||blk;add(b);return b};
    /* platine boulonnée vue des deux côtés d'une ferme (plan de la ferme : axe u constant) */
    const bolts=(c,s)=>{const d=bw*.5+.02;[-1,1].forEach(k=>[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const w=W(k*d,a*s*.3),p=V(c.x+w[0],c.y+b*s*.3,c.z+w[1]),q=W(k*(d+.015),a*s*.3),p2=V(c.x+q[0],c.y+b*s*.3,c.z+q[1]);rod(p,p2,.011,steel)}))};
    /* 1. bac acier : relief des nervures, orienté dans le sens de la pente */
    if(R.tx==='bac')roofN.forEach(m=>{if(m.name!=='roof'||!m.material)return;const mt=m.material;try{const t=mt.albedoTexture||mt.diffuseTexture;if(t&&!t._bac){t._bac=1;t.uScale=t.vScale=1;if(!along)t.wAng=Math.PI/2}
      if(!mt.bumpTexture&&PRE.bac){const q=PC.bac||(PC.bac=PRE.bac());const n=TT(nrm(q[1],2.2));n.level=.9;if(!along)n.wAng=Math.PI/2;mt.bumpTexture=n}}catch(e){signale('relief de la couverture',e)}});
    /* 2. deux pentes : tirants d'acier entre les pieds de ferme + suspente au faîtage + platines boulonnées au faîtage et aux appuis */
    /* gousset : deux flasques de part et d'autre de la poutre, dans son épaisseur ; contour donné en [v, y] */
    const flasques=(u,Q)=>{const e=bw*1.15/2+.006,cv=Q.reduce((s,q)=>s+q[0],0)/Q.length;[-1,1].forEach(k=>{const n=W(k,0),P=Q.map(([v,y])=>{const p=P3(u+k*e,v,y);return [p.x,p.y,p.z]}),m=ctMesh('rdet',[{P,T:earcut(Q.flat(),null,2),N:[n[0],0,n[1]]}],blk);add(m);
      Q.forEach(([v,y],i)=>{const q=Q[(i+1)%Q.length],V0=(v+q[0])/2,yq=(y+q[1])/2,vb=V0+(cv-V0)*.3;rod(P3(u+k*e,vb,yq-(yq-Q.reduce((s,r)=>s+r[1],0)/Q.length)*.45),P3(u+k*(e+.013),vb,yq-(yq-Q.reduce((s,r)=>s+r[1],0)/Q.length)*.45),.011,blk)})})},
      dh=bw*.9*.72,
      /* appui d'une poutre sur le mur : platine boulonnée, corbeau et raidisseur */
      appui=(u,m,e,Y)=>{if(band>0)return;const yb=Math.min(Y(m+e*.005),Y(m+e*.17))-.08-bw*.95,b=(w,hh,l,dv,yy)=>{const p=P3(u,m+e*dv,yy);box(p,along?w:l,hh,along?l:w,blk)};
        b(bw+.13,.3,.012,.007,yb-.02);b(bw+.05,.014,.17,.092,yb-.006);b(.014,.11,.13,.075,yb-.066);
        [-1,1].forEach(k=>[-.13,.06].forEach(dy=>rod(P3(u+k*(bw/2+.035),m+e*.012,yb+dy),P3(u+k*(bw/2+.035),m+e*.028,yb+dy),.012,blk)))};
    if((R.t==='gable'||R.t==='gablegl')&&R.st!=='none'){for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{if(!(a<vc&&b>vc)){appui(u,a,1,Yg);appui(u,b,-1,Yg);return}const ax=v=>Yg(v)-.08,yF=ax(vc);
        /* faîtage : goussets qui suivent les deux pentes */const l=.24;flasques(u,[[vc-l,ax(vc-l)+dh],[vc,yF+dh],[vc+l,ax(vc+l)+dh],[vc+l,ax(vc+l)-dh],[vc,yF-dh],[vc-l,ax(vc-l)-dh]]);
        appui(u,a,1,Yg);appui(u,b,-1,Yg);
        /* tirant pris dans les deux arbalétriers, avec chapes, ridoir et suspente */
        const dv=Math.min(vc-a,b-vc)-.45;if(dv<.6)return;const yt=ax(vc-dv),fin=yF-bw*.9;rod(P3(u,vc-dv,yt),P3(u,vc+dv,yt),.011);
        [-1,1].forEach(e=>{flasques(u,[[vc+e*(dv+.1),ax(vc+dv+.1)+dh*.8],[vc+e*(dv-.1),ax(vc+dv-.1)+dh*.8],[vc+e*(dv-.1),yt-dh*1.05],[vc+e*(dv+.1),yt-dh*1.05]]);rod(P3(u,vc+e*(dv-.06),yt),P3(u,vc+e*(dv-.2),yt),.02)});
        rod(P3(u,vc+dv*.45-.11,yt),P3(u,vc+dv*.45+.11,yt),.02);rod(P3(u,vc,yt),P3(u,vc,fin),.008);rod(P3(u,vc,yt-.03),P3(u,vc,yt+.05),.022);rod(P3(u,vc,fin-.07),P3(u,vc,fin+.01),.018)})}
    if(R.t==='shed'&&R.st!=='none'){for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{appui(u,a,1,Ys);appui(u,b,-1,Ys)})}
    /* 3. fermes bois blanches : platines d'acier noir boulonnées à chaque nœud (faîtage, entrait, pieds) */
    if(R.t==='truss'){const yt=.42,ty=y0+rise*yt-.1;for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{if(!(a<vc&&b>vc))return;const t1=Math.max(a,vc-T*(1-yt)),t2=Math.min(b,vc+T*(1-yt));
        [[vc,Yg(vc)-.16,.36],[vc,ty,.3],[t1+.06,ty,.28],[t2-.06,ty,.28],[a+.1,Yg(a+.1)-.1,.3],[b-.1,Yg(b-.1)-.1,.3]].forEach(([v,y,s])=>{const c=P3(u,v,y),a=s*.55,clair=mat('dtr'+stC,()=>{const q=pbr(stC,.55,.1);q.maxSimultaneousLights=12;return q});box(c,along?bw+.014:a,a,along?a:bw+.014,clair);bolts(c,a)})})}
    /* 4. voûte : appuis au mur, tirants pris dans les arcs (goussets, chapes, ridoir), sablière le long des murs qui portent les arcs */
    if(R.t==='vault'&&R.st!=='none'){const Yv=v=>y0+rise*Math.sqrt(Math.max(0,1-((v-vc)/T)**2)),ax=v=>Yv(v)-.06,sabliere=mat('dsab',()=>{const q=pbr(stC,.6,.1);q.maxSimultaneousLights=12;return q});
      for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{appui(u,a,1,Yv);appui(u,b,-1,Yv);if(!(a<vc&&b>vc))return;const dv=Math.min(vc-a,b-vc)-.4;if(dv<.6)return;const yt=ax(vc-dv);rod(P3(u,vc-dv,yt),P3(u,vc+dv,yt),.011);
        [-1,1].forEach(e=>{flasques(u,[[vc+e*(dv+.1),ax(vc+dv+.1)+dh*.7],[vc+e*(dv-.1),ax(vc+dv-.1)+dh*.7],[vc+e*(dv-.1),yt-dh*1.1],[vc+e*(dv+.1),yt-dh*1.1]]);rod(P3(u,vc+e*(dv-.06),yt),P3(u,vc+e*(dv-.2),yt),.02)});rod(P3(u,vc-.11,yt),P3(u,vc+.11,yt),.02)});
      const sg=aireP(Pu)>0?1:-1;Pu.forEach((p,i)=>{const q=Pu[(i+1)%Pu.length],L=Math.abs(q[0]-p[0]);if(L<.3||Math.abs(q[1]-p[1])>.02)return;const v=p[1]+(q[0]>p[0]?sg:-sg)*.045;box(P3((p[0]+q[0])/2,v,Yv(p[1])-.05),along?L:.09,.1,along?.09:L,sabliere)})}
    /* 6. caissons : lèvre biseautée autour de chaque puits de lumière et diffuseur dépoli */
    if(R.t==='coffer'){const {cs,rb,dp,centres}=caissonsToit({R,rise,bw,umin,umax,vmin,vmax,W,inP}),yt=y0+dp,
        lip=mat('dlip',()=>{const q=pbr('#bfc2bd',.85,0);q.maxSimultaneousLights=12;return q});
      for(const [cu,cv] of centres){const ht=(cs/2-rb/2)*.55;
        [[0,-ht],[0,ht]].forEach(([du,dv])=>box(P3(cu+du,cv+dv,yt-.03),along?ht*2+.08:.05,.06,along?.05:ht*2+.08,lip));[[-ht,0],[ht,0]].forEach(([du,dv])=>box(P3(cu+du,cv+dv,yt-.03),along?.05:ht*2+.08,.06,along?ht*2+.08:.05,lip))}}
    try{sunList()}catch(e){signale('ombres',e)}}
  setTimeout(()=>{try{buildRoof()}catch(e){signale('toit',e)}},0)}

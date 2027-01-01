/* ===== Formes de toit : chaque fonction construit une forme ou un élément de charpente ; toitDeBase (toit.js) les appelle ===== */
/* v97 : ombres douces du plafond, dans les angles avec les murs et le long des poutres */
function ombresPlafond({P3,Pu,R,band,inP,pts,ub,y0}){/* v98 : dégradé très doux (courbe progressive, 10 % d'ombre au maximum le long du mur, 6 % le long des poutres) */
        const gc=cnv(4,64),gx=gc.getContext('2d');for(let y=0;y<64;y++){gx.fillStyle='rgba(0,0,0,'+Math.pow(y/63,2.4).toFixed(3)+')';gx.fillRect(0,y,4,1)}
        const gT=new BABYLON.Texture(gc.toDataURL(),scene,false,true,BABYLON.Texture.BILINEAR_SAMPLINGMODE);gT.hasAlpha=true;gT.wrapV=gT.wrapU=BABYLON.Texture.CLAMP_ADDRESSMODE;
        const aoM=(k)=>{const m=new BABYLON.StandardMaterial('rao',scene);m.diffuseTexture=gT;m.useAlphaFromDiffuseTexture=true;m.diffuseColor=new BABYLON.Color3(0,0,0);m.emissiveColor=new BABYLON.Color3(0,0,0);m.specularColor=new BABYLON.Color3(0,0,0);m.disableLighting=true;m.alpha=k;m.backFaceCulling=false;m.disableDepthWrite=true;return m},mW1=aoM(band>0?.06:.1),mB1=aoM(.06);
        const quad=(A,B,C,D,mt)=>{const vd=new BABYLON.VertexData(),m=new BABYLON.Mesh('rao',scene);vd.positions=[...A,...B,...C,...D];vd.indices=[0,1,2,0,2,3];vd.uvs=[.5,0,.5,0,.5,1,.5,1];vd.normals=[0,-1,0,0,-1,0,0,-1,0,0,-1,0];vd.applyToMesh(m);m.material=mt;m.isPickable=false;roofN.push(m)};
        const yA=y0-.008,n=pts.length,wA=1.1;
        for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.05)continue;const dx=(q[0]-p[0])/L,dz=(q[1]-p[1])/L;let nx=-dz,nz=dx;if(!inP((p[0]+q[0])/2+nx*.2,(p[1]+q[1])/2+nz*.2)){nx=-nx;nz=-nz}
          quad([p[0],yA,p[1]],[q[0],yA,q[1]],[q[0]+nx*wA,yA,q[1]+nz*wA],[p[0]+nx*wA,yA,p[1]+nz*wA],mW1)}
        if(R.st!=='none')for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>[-1,1].forEach(s=>quad(P3(u+s*.12,a,yA),P3(u+s*.12,b,yA),P3(u+s*.55,b,yA),P3(u+s*.55,a,yA),mB1)))}
/* v93 : lucarnes des plafonds plats : vitrage dépoli lumineux entre les poutres, encadré d'une gorge blanche */
function lucarnesPlates({occupe,R,T,W,add,bay,frost,inP,matS,ub,umax,vc,vmax,vmin,y0}){const fm2=matS(R.c,1.2),sl=verreDepoli(frost);
        const rows=(vmax-vmin)>6?[vc-T*.5,vc+T*.5]:[vc],du=Math.min(1.3,bay*.5),dv=Math.min(2,T*.8),fr=.1;
        for(const u of ub){const um=u+bay/2;if(um>umax-.4)continue;rows.forEach(v=>{const w=W(um,v),sz=W(du,dv),ax=Math.abs(sz[0]),az=Math.abs(sz[1]);if(!inP(w[0],w[1])||!inP(w[0]-ax/2,w[1]-az/2)||!inP(w[0]+ax/2,w[1]+az/2))return;
          occupe.push([w[0]-ax/2-.2,w[0]+ax/2+.2,w[1]-az/2-.2,w[1]+az/2+.2]);const p=BABYLON.MeshBuilder.CreatePlane('rsk',{width:ax,height:az},scene);p.rotation.x=Math.PI/2;p.position.set(w[0],y0-.01,w[1]);p.material=sl;add(p);
          [[0,1],[0,-1]].forEach(([a,s])=>{const b=Box({width:ax+2*fr,height:.07,depth:fr});b.position.set(w[0],y0-.045,w[1]+s*(az/2+fr/2));b.material=fm2;add(b)});
          [[1,0],[-1,0]].forEach(([s])=>{const b=Box({width:fr,height:.07,depth:az});b.position.set(w[0]+s*(ax/2+fr/2),y0-.045,w[1]);b.material=fm2;add(b)})})}}
/* plafond plat, plafond lumineux ou verrière plate */
function toitPlat({arba,lignes,occupe,P3,Pu,Pv,R,T,W,add,along,band,bay,beam,frost,inP,mL,mPn,mS,matS,pts,ub,umax,umin,vc,vmax,vmin,y0}){roofPoly(pts,()=>y0,R.t==='glass'?(()=>{const g=VERRES.toit('verriere');return frost(g,true)})():mPn);
    if(R.t==='glass'){/* meneaux fins, répartis à intervalles égaux ; un cadre de rive longe les murs et reçoit leurs extrémités */
      const pas=(a,b,L,f)=>{const n=Math.max(1,Math.round((b-a)/1.2));for(let k=1;k<n;k++){const q=a+(b-a)*k/n;L.push(q);f(q)}};
      pas(umin,umax,lignes.u,u=>coupeP(Pu,u).forEach(([a,b])=>beam(P3(u,a,y0-.03),P3(u,b,y0-.03),.035,.05,mS)));pas(vmin,vmax,lignes.v,v=>coupeP(Pv,v).forEach(([a,b])=>beam(P3(a,v,y0-.028),P3(b,v,y0-.028),.035,.046,mS)));
      cadreRive(pts,0,.1,y0-.07,y0-.001,mS,add)}
    else{if(R.st!=='none')for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>arba(P3(u,a,y0-.125),P3(u,b,y0-.125),.24,.24,mS));
      if(R.lu){const lw=along?[1.3,.03,.14]:[.14,.03,1.3];for(let v=vmin+1.4;v<vmax;v+=2.8)for(let u=umin+1.2;u<umax;u+=2.4){const w=W(u,v);if(!inP(w[0],w[1]))continue;const b=Box({width:lw[0],height:lw[1],depth:lw[2]});b.position.set(w[0],y0-.02,w[1]);b.material=mL;add(b);occupe.push([w[0]-lw[0]/2-.2,w[0]+lw[0]/2+.2,w[1]-lw[2]/2-.2,w[1]+lw[2]/2+.2])}}
      /* v93 : lucarnes aussi sur les plafonds plats : vitrage dépoli lumineux entre les poutres, encadré d'une gorge blanche */
      if(R.sk){lucarnesPlates({occupe,R,T,W,add,bay,frost,inP,matS,ub,umax,vc,vmax,vmin,y0})}
      /* v97 : ombres douces du plafond : assombrissement progressif dans les angles plafond/murs et de part et d'autre des poutres (occlusion ambiante) */
      {ombresPlafond({P3,Pu,R,band,inP,pts,ub,y0})}}}
/* charpente à fermes : arbalétriers, entrait, poinçon et contrefiches */
function fermes({P3,Pu,Pv,T,Y,beam,bw,mS,rise,ub,vc,y0}){const yt=.42;for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{if(!(a<vc&&b>vc))return;const Yr=Y(vc),rf=(p,q)=>beam(P3(u,p,Y(p)-.09),P3(u,q,Y(q)-.09),bw,bw*1.8,mS);rf(a,vc);rf(vc,b);
        const t1=Math.max(a,vc-T*(1-yt)),t2=Math.min(b,vc+T*(1-yt)),ty=y0+rise*yt-.1;beam(P3(u,t1,ty),P3(u,t2,ty),bw*1.1,bw*1.8,mS);
        beam(P3(u,vc,ty),P3(u,vc,Yr-.12),bw*.9,bw*.9,mS);
        [-1,1].forEach(sg=>{const vv=vc+sg*Math.min(T*.3,(sg<0?vc-a:b-vc));beam(P3(u,vc,ty+.12),P3(u,vv,Y(vv)-.12),bw*.7,bw*.9,mS)});
        [-1,1].forEach(sg=>{const vv=vc+sg*Math.min(T*.58,(sg<0?vc-a:b-vc));beam(P3(u,vv,ty+bw*.9),P3(u,vv,Y(vv)-.12),bw*.5,bw*.5,mS)})});
      [-.45,.45].forEach(o=>coupeP(Pv,vc+T*o).forEach(([a,b])=>beam(P3(a,vc+T*o,Y(vc+T*o)-.06),P3(b,vc+T*o,Y(vc+T*o)-.06),bw*.55,bw*.9,mS)));
      coupeP(Pv,vc).forEach(([a,b])=>beam(P3(a,vc,Y(vc)-.09),P3(b,vc,Y(vc)-.09),bw*1.2,bw*1.8,mS))}
/* toit à deux pentes (avec ou sans verrière au faîte), charpente à fermes, ou toit à une pente */
function toitPentes({arba,lignes,P3,Pu,Pv,R,T,W,Yg,Ys,add,along,bay,beam,bw,cx,cz,frost,inP,isG,mL,mPn,mS,pts,rise,ub,umax,umin,vc,vmax,vmin,y0}){const Y=isG?Yg:Ys,gb=isG;
    if(gb){const f=p=>(along?p[1]:p[0])-(along?cz:cx),rg=Math.max(0,+R.rg||0)/2,YY=(x,z)=>Y(along?z:x);[clipHP(pts,p=>f(p)-rg),clipHP(pts,p=>-f(p)-rg)].forEach(q=>{if(q.length>=3)roofPoly(q,YY,mPn)});
      if(rg>0){const gm=VERRES.toit('lucarne');frost(gm);
        [clipHP(clipHP(pts,p=>f(p)+rg),p=>-f(p)),clipHP(clipHP(pts,p=>f(p)),p=>rg-f(p))].forEach(q=>{if(q.length>=3)roofPoly(q,YY,gm)});
        for(const o of [-rg,rg])coupeP(Pv,vc+o).forEach(([a,b])=>beam(P3(a,vc+o,Y(vc+o)-.03),P3(b,vc+o,Y(vc+o)-.03),bw*.6,bw*.9,mS));
        for(let u=umin+.4;u<umax;u+=.9)coupeP(Pu,u).forEach(([a,b])=>{const a2=Math.max(a,vc-rg),b2=Math.min(b,vc+rg);if(b2>a2){beam(P3(u,a2,Y(a2)-.02),P3(u,vc,Y(vc)-.02),.035,.05,mS);beam(P3(u,vc,Y(vc)-.02),P3(u,b2,Y(b2)-.02),.035,.05,mS)}})}}
    else roofPoly(pts,(x,z)=>Y(along?z:x),mPn);
    if(R.st!=='none'&&R.t!=='truss'){for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{const seg=(gb&&a<vc&&b>vc)?[[a,vc],[vc,b]]:[[a,b]];seg.forEach(([p,q])=>arba(P3(u,p,Y(p)-.08),P3(u,q,Y(q)-.08),bw,bw*1.8,mS))});
      const vl=gb?[vc-T*.75,vc-T*.5,vc-T*.25,vc+T*.25,vc+T*.5,vc+T*.75]:[1,2,3,4].map(j=>vmin+(vmax-vmin)*j/5);lignes.v.push(...vl);vl.forEach(v=>coupeP(Pv,v).forEach(([a,b])=>beam(P3(a,v,Y(v)-.05),P3(b,v,Y(v)-.05),.06,.1,mS)));
      if(gb)coupeP(Pv,vc).forEach(([a,b])=>beam(P3(a,vc,y0+rise-.06),P3(b,vc,y0+rise-.06),.16,.24,mS))}
    if(R.t==='truss'){lignes.v.push(vc-T*.45,vc+T*.45);lignes.sousArba=.09+bw*.9;lignes.sousPanne=.06+bw*.45;fermes({P3,Pu,Pv,T,Y,beam,bw,mS,rise,ub,vc,y0})}
    if(R.sk)for(const u of ub){const um=u+bay/2;(gb?[-1,1]:[1]).forEach(sg=>{const v=gb?vc+sg*T*.5:vmin+(vmax-vmin)*.5,w=W(um,v);if(um>umax||!inP(w[0],w[1]))return;const dv=gb?sg:1,dy=gb?-rise/T:rise/((vmax-vmin)||1),dd=along?V(0,dy,dv):V(dv,dy,0),b=Box({width:1.0,height:.04,depth:1.7});
      b.position.set(w[0],Y(v)-.03,w[1]);b.lookAt(b.position.add(dd));b.material=mL;add(b)})}}
/* voûte en berceau */
function toitVoute({lignes,P3,Pu,Pv,R,T,W,add,beam,bw,inP,mPn,mS,rise,ub,umax,umin,vc,vmax,vmin,y0}){const Yv=v=>y0+rise*Math.sqrt(Math.max(0,1-((v-vc)/T)**2)),ds=.5,ps=[],ix=[],uv=[],nm=[];let c=0;
    for(let u=umin;u<umax-1e-6;u+=ds)for(let v=vmin;v<vmax-1e-6;v+=ds){const w=W(u+ds/2,v+ds/2);if(!inP(w[0],w[1]))continue;[[u,v],[u+ds,v],[u+ds,v+ds],[u,v+ds]].forEach(([a,b])=>{const q=W(a,b);ps.push(q[0],Yv(b),q[1]);uv.push(a/2.4,b/2.4)});ix.push(c,c+1,c+2,c,c+2,c+3);c+=4}
    if(c){BABYLON.VertexData.ComputeNormals(ps,ix,nm);const vd=new BABYLON.VertexData(),mm=new BABYLON.Mesh('roof',scene);vd.positions=ps;vd.indices=ix;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(mm);mm.material=mPn;add(mm)}
    if(R.st!=='none'){lignes.sousArba=.06+bw*.85;lignes.sousPanne=.03+bw*.3;const ar=Math.max(8,Math.round(T*2/.45));for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{let pv=a;for(let k=1;k<=ar;k++){const v=a+(b-a)*k/ar;beam(P3(u,pv,Yv(pv)-.06),P3(u,v,Yv(v)-.06),bw,bw*1.7,mS);pv=v}});
      const m=Math.max(3,Math.round(T*2/1.0));for(let j=1;j<m;j++){const v=vmin+(vmax-vmin)*j/m;lignes.v.push(v);coupeP(Pv,v).forEach(([a,b])=>beam(P3(a,v,Yv(v)-.03),P3(b,v,Yv(v)-.03),bw*.4,bw*.6,mS))}}}
/* plafond à caissons */
function toitCaissons({P3,Pu,Pv,R,W,add,beam,bw,inP,mP,mSky,pts,rise,umax,umin,vmax,vmin,y0}){const {cs,rb,dp,nU,nV,uA,vA,centres}=caissonsToit({R,rise,bw,umin,umax,vmin,vmax,W,inP}),yb=y0,yt=y0+dp;
    roofPoly(pts,()=>yt+.05,mP);const ps=[],ix=[],nm=[],uvs=[];let c=0;const quad=(A,B,C,D)=>{[A,B,C,D].forEach(p=>{ps.push(p[0],p[1],p[2]);uvs.push(p[0]/2.4,p[2]/2.4)});ix.push(c,c+1,c+2,c,c+2,c+3);c+=4};
    for(const [cu,cv] of centres){const hi=cs/2-rb/2,ht=hi*.55,P=(du,dv,y)=>P3(cu+du,cv+dv,y);
      quad(P(-hi,-hi,yb),P(hi,-hi,yb),P(ht,-ht,yt),P(-ht,-ht,yt));quad(P(hi,-hi,yb),P(hi,hi,yb),P(ht,ht,yt),P(ht,-ht,yt));quad(P(hi,hi,yb),P(-hi,hi,yb),P(-ht,ht,yt),P(ht,ht,yt));quad(P(-hi,hi,yb),P(-hi,-hi,yb),P(-ht,-ht,yt),P(-ht,ht,yt));
      const q=[[-ht,-ht],[ht,-ht],[ht,ht],[-ht,ht]].map(([a,b])=>P(a,b,yt-.01)),pp=[],vd=new BABYLON.VertexData(),m=new BABYLON.Mesh('rcl',scene);q.forEach(p=>pp.push(p[0],p[1],p[2]));vd.positions=pp;vd.indices=[0,1,2,0,2,3];vd.normals=[0,-1,0,0,-1,0,0,-1,0,0,-1,0];vd.applyToMesh(m);m.material=mSky;add(m)}
    if(c){BABYLON.VertexData.ComputeNormals(ps,ix,nm);const vd=new BABYLON.VertexData(),mm=new BABYLON.Mesh('roof',scene);vd.positions=ps;vd.indices=ix;vd.normals=nm;vd.uvs=uvs;vd.applyToMesh(mm);mm.material=mP;add(mm)}
    for(let i=0;i<=nU;i++){const u=uA+i*cs;coupeP(Pu,u).forEach(([a,b])=>beam(P3(u,a,yb+.2),P3(u,b,yb+.2),rb,.4,mP))}
    for(let j=0;j<=nV;j++){const v=vA+j*cs;coupeP(Pv,v).forEach(([a,b])=>beam(P3(a,v,yb+.2),P3(b,v,yb+.2),rb,.4,mP))}}
/* plafond à lanterne : partie centrale surélevée et vitrée */
/* Ouverture du lanterneau : sur un plan presque rectangulaire (petits décrochements) c'est un rectangle net,
   sinon le plan réduit de moitié. */
function ouvertureLanterne(pts){const {x0,x1,z0,z1}=bboxOf(pts),cx=(x0+x1)/2,cz=(z0+z1)/2,f=.5;
    const aire=Math.abs(pts.reduce((s,p,i)=>{const q=pts[(i+1)%pts.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2,base=aire>(x1-x0)*(z1-z0)*.88?[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]:pts;
    return base.map(p=>[cx+(p[0]-cx)*f,cz+(p[1]-cz)*f])}
/* surface horizontale percée d'une ouverture : triangles à plat, sans pli ni ombre parasite */
function planPerce(pts,trou,y,mat){const flat=[],ps=[],uv=[],nm=[];pts.concat(trou).forEach(p=>{flat.push(p[0],p[1]);ps.push(p[0],y,p[1]);uv.push(p[0]/2.4,p[1]/2.4)});
    const vd=new BABYLON.VertexData(),m=new BABYLON.Mesh('roof',scene);const ix=earcut(flat,[pts.length],2);BABYLON.VertexData.ComputeNormals(ps,ix,nm);/* normales selon le sens des triangles, sinon l'éclairage s'inverse */vd.positions=ps;vd.indices=ix;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);m.material=mat;return m}
function toitLanterne({add,glaze,mP,mS,pts,rise,y0}){const inner=ouvertureLanterne(pts),haut=Math.max(.3,rise),yl=y0+haut,cost=Math.min(.22,haut*.28);
    add(planPerce(pts,inner,y0,mP));
    /* relevé plein au bord du trou, puis le vitrage dans son cadre, puis le toit du lanterneau bordé d'une corniche */
    const F=inner.map((p,i)=>{const q=inner[(i+1)%inner.length],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,s=aireP(inner)>0?1:-1;return {P:[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y0+cost,q[1]],[p[0],y0+cost,p[1]]],T:[0,1,2,0,2,3],N:[-s*(q[1]-p[1])/L,0,s*(q[0]-p[0])/L]}});add(ctMesh('roof',F,mP,.42));
    glaze(inner,y0+cost,yl,1.2);roofPoly(inner,()=>yl,mP);cadreRive(inner,.02,.07,yl-.09,yl-.05,mP,add)}
/* pyramide ou dôme */
function toitPointe({R,add,beam,cx,cz,mP,mS,pts,rise,y0}){const N=R.t==='dome'?8:1,rings=[];for(let k=0;k<=N;k++){const a=k/N*Math.PI/2,f=R.t==='dome'?Math.cos(a):1-k/N,y=R.t==='dome'?y0+rise*Math.sin(a):y0+rise*k/N;rings.push(pts.map(p=>[cx+(p[0]-cx)*f,y,cz+(p[1]-cz)*f]))}
    const ps=[],ix=[],nm=[],uv=[],n=pts.length;rings.forEach(r=>r.forEach(p=>{ps.push(p[0],p[1],p[2]);uv.push(p[0]/2.4,p[2]/2.4)}));
    for(let k=0;k<N;k++)for(let i=0;i<n;i++){const j=(i+1)%n,a=k*n+i,b=k*n+j,c=(k+1)*n+i,d=(k+1)*n+j;ix.push(a,b,c,b,d,c)}
    BABYLON.VertexData.ComputeNormals(ps,ix,nm);const vd=new BABYLON.VertexData(),mm=new BABYLON.Mesh('roof',scene);vd.positions=ps;vd.indices=ix;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(mm);mm.material=mP;add(mm);
    if(R.st!=='none'){const step=Math.max(1,Math.round(n/16));for(let i=0;i<n;i+=step)for(let k=0;k<N;k++){const A=rings[k][i],B=rings[k+1][i];beam([A[0],A[1]-.06,A[2]],[B[0],B[1]-.06,B[2]],.1,.14,mS)}}}
/* v99 : épaisseur du toit, posée sur l'épaisseur des murs : dessous, chant extérieur, dessus */
function dalleToit({R,add,inP,matS,pts,th,y0}){const yb=y0+.006,out=.2,n=pts.length,Nn=[];
    for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1;let nx=(q[1]-p[1])/L,nz=-(q[0]-p[0])/L;if(inP((p[0]+q[0])/2+nx*.05,(p[1]+q[1])/2+nz*.05)){nx=-nx;nz=-nz}Nn.push([nx,nz])}
    const O=pts.map((p,i)=>{const a=Nn[(i+n-1)%n],b=Nn[i],d=1+a[0]*b[0]+a[1]*b[1],k=d>.2?out/d:out;return[p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]});
    const mE=matS(R.c,1.2);mE.backFaceCulling=false;mE.twoSidedLighting=true;const ps=[],ix=[];let c=0;const q4=(A,B,C,D)=>{ps.push(...A,...B,...C,...D);ix.push(c,c+1,c+2,c,c+2,c+3);c+=4};
    for(let i=0;i<n;i++){const j=(i+1)%n,a=pts[i],b=pts[j],A=O[i],B=O[j];q4([a[0],yb,a[1]],[b[0],yb,b[1]],[B[0],yb,B[1]],[A[0],yb,A[1]]);q4([A[0],yb,A[1]],[B[0],yb,B[1]],[B[0],yb+th,B[1]],[A[0],yb+th,A[1]])}
    /* le dessus de la dalle laisse le lanterneau ouvert */
    const nm=[];BABYLON.VertexData.ComputeNormals(ps,ix,nm);const vd=new BABYLON.VertexData(),m=new BABYLON.Mesh('roof',scene);vd.positions=ps;vd.indices=ix;vd.normals=nm;vd.applyToMesh(m);m.material=mE;add(m);
    if(R.t==='lantern')add(planPerce(O,ouvertureLanterne(pts),yb+th,mE));else roofPoly(O,()=>yb+th,mE)}
/* où accrocher un luminaire, selon la forme du toit : aux poutres, aux pannes ou aux meneaux s'il y en a, sinon au plafond (voir luminaires) */
function supportsToit({R,T,Y,along,bw,lignes,occupe,pts,rb,ub,uA,vA,cs,y0,yl}){const pres=(L,v,l)=>L.some(q=>Math.abs(q-v)<l),uv=f=>(x,z)=>along?f(x,z):f(z,x),pris=(x,z)=>occupe.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d);
  if(R.t==='glass'){const y=y0-.055;return {porteur:uv((u,v)=>pres(lignes.u,u,.02)||pres(lignes.v,v,.02)?y:null),niv:y,nivN:y-.22}}
  if(R.t==='lantern'){const O=ouvertureLanterne(pts),dehors=ctOff(O,.15),dedans=ctOff(O,-.3);return {plein:1,encastre:1,niv:y0,nivN:y0-.25,yl:y0,porteur:(x,z)=>ptIn(x,z,dehors)?null:y0,porteurSpot:(x,z)=>ptIn(x,z,dedans)?yl:ptIn(x,z,dehors)?null:y0}}
  if(R.t==='coffer')return {encastre:1,niv:y0,yl:y0,porteur:uv((u,v)=>{const m=(a,o)=>Math.abs(a-o-Math.round((a-o)/cs)*cs)<rb/2-.01;return m(u,uA)||m(v,vA)?y0:null})};
  const poutres=R.st!=='none';
  if(!Y){/* plafond plat, avec ou sans poutres apparentes */const b=y0-.245;return {plein:1,encastre:1,niv:poutres?b:y0,nivN:y0-.3,yl:y0,porteur:uv((u,v)=>{const w=along?[u,v]:[v,u];return pris(w[0],w[1])?null:poutres&&pres(ub,u,.13)?b:y0}),porteurSpot:uv((u,v)=>{const w=along?[u,v]:[v,u];return pris(w[0],w[1])||poutres&&pres(ub,u,.2)?null:y0})}}
  /* toits en pente et voûtes : luminaires suspendus, tous à la même hauteur */
  const W=(u,v)=>along?[u,v]:[v,u],panne=v=>lignes.v.find(q=>Math.abs(q-v)<.022),barres=poutres||R.t==='truss',niv=Math.min(y0-.1,SALLE.hauteur+.3);
  return {niv,yl:y0,porteur:uv((u,v)=>{if(!barres)return Y(v)-.01;if(pres(ub,u,bw*.35))return Y(v)-lignes.sousArba;const p=panne(v);return p==null?null:Y(p)-lignes.sousPanne}),centre:uv((u,v)=>{const p=barres&&!pres(ub,u,bw*.35)?panne(v):null;return p==null?W(u,v):W(u,p)})}}

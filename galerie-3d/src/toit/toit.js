/* ===== Bibliothèque de toits (optionnelle) : plafond, verrière, deux pentes, monopente, pyramide, dôme ===== */
let roofN=[];
function roofPoly(pts,Y,mat){let ar=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];ar+=p[0]*q[1]-q[0]*p[1]});if(ar<0)pts=pts.slice().reverse();const T=tri(pts),ps=[],uv=[],nm=[];pts.forEach(p=>{ps.push(p[0],Y(p[0],p[1]),p[1]);uv.push(p[0]/2.4,p[1]/2.4)});BABYLON.VertexData.ComputeNormals(ps,T,nm);
  const vd=new BABYLON.VertexData(),m=new BABYLON.Mesh('roof',scene);vd.positions=ps;vd.indices=T;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);m.material=mat;m.isPickable=false;roofN.push(m);return m}
function clipHP(p,f){const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],fa=f(a),fb=f(b);if(fa>=0)o.push(a);if((fa>=0)!==(fb>=0)){const t=fa/(fa-fb);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o.filter((p,i)=>{const q=o[(i+1)%o.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-6})}
const ROOFPRE={flat:{r:1.5,c:'#f2f2f0',st:'none',sk:0,lu:0,bd:0},light:{r:1.5,c:'#f4f4f2',st:'white',sk:0,lu:1,bd:0},glass:{r:1.5,c:'#e8e8e6',st:'steel',sk:0,lu:0,bd:0,sx:'metal'},
  gable:{r:1.8,c:'#e5e6e3',st:'steel',sk:1,lu:0,bd:1.2,sx:'metal'},shed:{r:1.2,c:'#e5e6e3',st:'steel',sk:1,lu:0,bd:.8,sx:'metal'},pyr:{r:2.2,c:'#eeeeec',st:'white',sk:0,lu:0,bd:0},dome:{r:2.5,c:'#f0f0ee',st:'none',sk:0,lu:0,bd:0},
  truss:{r:2.4,c:'#f5f5f3',st:'white',sk:0,lu:0,bd:0,by:3,bw:12,rg:1.4,lt:'rail',lc:'#fff0d6'},gablegl:{r:2,c:'#f2f2f0',st:'white',sk:0,lu:0,bd:0,by:2.6,bw:10,pm:'glass'},
  vault:{r:2.6,c:'#e8e8e6',st:'wood',sc:'#b8893f',by:2.4,bw:10,pm:'glass'},vaultp:{r:2.6,c:'#f0ece4',st:'steel',tx:'wood',by:1.6,bw:9},
  coffer:{r:.6,c:'#c6c9c4',st:'none',tx:'concrete',by:2.4,bw:11,bd:.3,lt:'rail',lc:'#fff0d6'},lantern:{r:2.2,c:'#f6f6f4',st:'white',by:2.6,bw:10}};
const defStC=R=>R.st==='wood'?'#8a6a49':R.st==='white'?R.c:'#1b1d20';
/* Raccord mur / toit réglable (S.roof.jt, S.roof.jc). Sans réglage, il suit la forme du toit :
   joint d'ombre gris sous un plafond plat, cornière de la couleur de la structure sous un toit en pente.
   jt : 'ombre' (joint de 1,5 cm et ombre douce), 'corniere' (4 cm et ombre douce), 'fin' (trait de 6 mm, sans ombre), 'aucun'. */
const RJT={ombre:{g:.015,o:-.006,ombre:1},corniere:{g:.04,o:-.04,ombre:1},fin:{g:.006,o:-.003,ombre:0},aucun:{g:0,o:0,ombre:0}};
function raccordDefaut(R){R=R||{};const hall=R.t==='cathall',pente=hall||['gable','truss','gablegl','shed','vault'].includes(R.t),
    stC=hall?(R.hc||'#2a2d31'):R.sc||defStC(R),jt=RJT[R.jt]?R.jt:pente?'corniere':'ombre',jc=/^#[0-9a-f]{6}$/i.test(R.jc||'')?R.jc:pente?stC:'#4a4a4c';
  return {jt,jc}}
/* Toit : une seule fonction, toujours appelée par ce nom ; ses étapes sont ci-dessous, dans l'ordre.
   Chaque section du logiciel fournit la sienne (TOIT.x = …). Une étape absente est sautée ; une étape en panne est signalée et n'arrête pas les suivantes. */
var TOIT;
function buildRoof(){const T=TOIT||{},avant=new Set(scene.materials),etape=(n,...a)=>{try{return T[n]&&T[n](...a)}catch(e){signale('toit, étape « '+n+' »',e)}};
  etape('ancienneForme');            /* formes retirées du menu → leur équivalent */
  if(!etape('detaille'))toitDeBase();/* modèles détaillés (cat*), sinon formes simples */
  etape('reglagesHalle');            /* panneau : réglages de la halle */
  etape('reglages');                 /* panneau : réglages utiles à la forme choisie */
  etape('jour');                     /* lumière des verrières */
  etape('details');                  /* boulons, tirants, caissons */
  etape('matieres',avant);           /* libère les matières créées pour rien */
  etape('finitions')}                /* toits proposés, raccord des murs, linteau, positions figées */
/* réglages du toit affichés dans le panneau ; v96 : le champ en cours de saisie n'est pas réécrit */
function champsToit({R}){const _ae=document.activeElement,$=id=>{const e=document.getElementById(id);return e&&e===_ae?{}:e};$('rft').value=R.t;$('rfr').value=R.r;$('rfc').value=R.c;$('rfs').value=R.st;$('rfk').checked=!!R.sk;$('rfl').checked=!!R.lu;$('rfb').value=R.bd;$('rfsc').value=R.sc||defStC(R);$('rtx').value=R.tx;$('rsx').value=R.sx;$('rlt').value=R.lt;$('rlc').value=R.lc;$('rby').value=R.by;$('rbw').value=R.bw;$('rpm').value=R.pm;$('rrg').value=R.rg;if($('rlo'))$('rlo').checked=R.lt!=='none';if($('rrc'))$('rrc').value=R.rc||'#1c1d20';if($('rep'))$('rep').value=R.ep??.3}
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
function lucarnesPlates({R,T,W,add,bay,frost,inP,matS,ub,umax,vc,vmax,vmin,y0}){const fm2=matS(R.c,1.2),sl=frost(new BABYLON.StandardMaterial('rsk',scene));sl.emissiveColor=new BABYLON.Color3(.3,.32,.35);sl.backFaceCulling=false;
        const rows=(vmax-vmin)>6?[vc-T*.5,vc+T*.5]:[vc],du=Math.min(1.3,bay*.5),dv=Math.min(2,T*.8),fr=.1;
        for(const u of ub){const um=u+bay/2;if(um>umax-.4)continue;rows.forEach(v=>{const w=W(um,v),sz=W(du,dv),ax=Math.abs(sz[0]),az=Math.abs(sz[1]);if(!inP(w[0],w[1])||!inP(w[0]-ax/2,w[1]-az/2)||!inP(w[0]+ax/2,w[1]+az/2))return;
          const p=BABYLON.MeshBuilder.CreatePlane('rsk',{width:ax,height:az},scene);p.rotation.x=Math.PI/2;p.position.set(w[0],y0-.01,w[1]);p.material=sl;add(p);
          [[0,1],[0,-1]].forEach(([a,s])=>{const b=Box({width:ax+2*fr,height:.07,depth:fr});b.position.set(w[0],y0-.045,w[1]+s*(az/2+fr/2));b.material=fm2;add(b)});
          [[1,0],[-1,0]].forEach(([s])=>{const b=Box({width:fr,height:.07,depth:az});b.position.set(w[0]+s*(ax/2+fr/2),y0-.045,w[1]);b.material=fm2;add(b)})})}}
/* plafond plat, plafond lumineux ou verrière plate */
function toitPlat({P3,Pu,Pv,R,T,W,add,along,band,bay,beam,frost,inP,mL,mPn,mS,matS,pts,ub,umax,umin,vc,vmax,vmin,y0}){roofPoly(pts,()=>y0,R.t==='glass'?(()=>{const g=new BABYLON.StandardMaterial('roofg',scene);g.diffuseColor=new BABYLON.Color3(.8,.9,1);g.specularColor=new BABYLON.Color3(1,1,1);g.alpha=.16;g.backFaceCulling=false;g.emissiveColor=new BABYLON.Color3(.7,.75,.8);return frost(g,true)})():mPn);
    if(R.t==='glass'){/* meneaux fins, répartis à intervalles égaux ; un cadre de rive longe les murs et reçoit leurs extrémités */
      const pas=(a,b,f)=>{const n=Math.max(1,Math.round((b-a)/1.2));for(let k=1;k<n;k++)f(a+(b-a)*k/n)};
      pas(umin,umax,u=>coupeP(Pu,u).forEach(([a,b])=>beam(P3(u,a,y0-.03),P3(u,b,y0-.03),.035,.05,mS)));pas(vmin,vmax,v=>coupeP(Pv,v).forEach(([a,b])=>beam(P3(a,v,y0-.028),P3(b,v,y0-.028),.035,.046,mS)));
      pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.05)return;let nx=-(q[1]-p[1])/L,nz=(q[0]-p[0])/L;if(!inP((p[0]+q[0])/2+nx*.1,(p[1]+q[1])/2+nz*.1)){nx=-nx;nz=-nz}
        beam([p[0]+nx*.05,y0-.035,p[1]+nz*.05],[q[0]+nx*.05,y0-.035,q[1]+nz*.05],.1,.07,mS)})}
    else{if(R.st!=='none')for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>beam(P3(u,a,y0-.125),P3(u,b,y0-.125),.24,.24,mS));
      if(R.lu){const lw=along?[1.3,.03,.14]:[.14,.03,1.3];for(let v=vmin+1.4;v<vmax;v+=2.8)for(let u=umin+1.2;u<umax;u+=2.4){const w=W(u,v);if(!inP(w[0],w[1]))continue;const b=Box({width:lw[0],height:lw[1],depth:lw[2]});b.position.set(w[0],y0-.02,w[1]);b.material=mL;add(b)}}
      /* v93 : lucarnes aussi sur les plafonds plats : vitrage dépoli lumineux entre les poutres, encadré d'une gorge blanche */
      if(R.sk){lucarnesPlates({R,T,W,add,bay,frost,inP,matS,ub,umax,vc,vmax,vmin,y0})}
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
function toitPentes({P3,Pu,Pv,R,T,W,Yg,Ys,add,along,bay,beam,bw,cx,cz,frost,inP,isG,mL,mPn,mS,pts,rise,ub,umax,umin,vc,vmax,vmin,y0}){const Y=isG?Yg:Ys,gb=isG;
    if(gb){const f=p=>(along?p[1]:p[0])-(along?cz:cx),rg=Math.max(0,+R.rg||0)/2,YY=(x,z)=>Y(along?z:x);[clipHP(pts,p=>f(p)-rg),clipHP(pts,p=>-f(p)-rg)].forEach(q=>{if(q.length>=3)roofPoly(q,YY,mPn)});
      if(rg>0){const gm=new BABYLON.StandardMaterial('rrg',scene);gm.diffuseColor=new BABYLON.Color3(.85,.93,1);gm.specularColor=new BABYLON.Color3(1,1,1);gm.alpha=.5;gm.backFaceCulling=false;gm.emissiveColor=new BABYLON.Color3(.8,.86,.95);frost(gm);
        [clipHP(clipHP(pts,p=>f(p)+rg),p=>-f(p)),clipHP(clipHP(pts,p=>f(p)),p=>rg-f(p))].forEach(q=>{if(q.length>=3)roofPoly(q,YY,gm)});
        for(const o of [-rg,rg])coupeP(Pv,vc+o).forEach(([a,b])=>beam(P3(a,vc+o,Y(vc+o)-.03),P3(b,vc+o,Y(vc+o)-.03),bw*.6,bw*.9,mS));
        for(let u=umin+.4;u<umax;u+=.9)coupeP(Pu,u).forEach(([a,b])=>{const a2=Math.max(a,vc-rg),b2=Math.min(b,vc+rg);if(b2>a2){beam(P3(u,a2,Y(a2)-.02),P3(u,vc,Y(vc)-.02),.035,.05,mS);beam(P3(u,vc,Y(vc)-.02),P3(u,b2,Y(b2)-.02),.035,.05,mS)}})}}
    else roofPoly(pts,(x,z)=>Y(along?z:x),mPn);
    if(R.st!=='none'&&R.t!=='truss'){for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{const seg=(gb&&a<vc&&b>vc)?[[a,vc],[vc,b]]:[[a,b]];seg.forEach(([p,q])=>beam(P3(u,p,Y(p)-.08),P3(u,q,Y(q)-.08),bw,bw*1.8,mS))});
      const vl=gb?[vc-T*.75,vc-T*.5,vc-T*.25,vc+T*.25,vc+T*.5,vc+T*.75]:[1,2,3,4].map(j=>vmin+(vmax-vmin)*j/5);vl.forEach(v=>coupeP(Pv,v).forEach(([a,b])=>beam(P3(a,v,Y(v)-.05),P3(b,v,Y(v)-.05),.06,.1,mS)));
      if(gb)coupeP(Pv,vc).forEach(([a,b])=>beam(P3(a,vc,y0+rise-.06),P3(b,vc,y0+rise-.06),.16,.24,mS))}
    if(R.t==='truss'){fermes({P3,Pu,Pv,T,Y,beam,bw,mS,rise,ub,vc,y0})}
    if(R.sk)for(const u of ub){const um=u+bay/2;(gb?[-1,1]:[1]).forEach(sg=>{const v=gb?vc+sg*T*.5:vmin+(vmax-vmin)*.5,w=W(um,v);if(um>umax||!inP(w[0],w[1]))return;const dv=gb?sg:1,dy=gb?-rise/T:rise/((vmax-vmin)||1),dd=along?V(0,dy,dv):V(dv,dy,0),b=Box({width:1.0,height:.04,depth:1.7});
      b.position.set(w[0],Y(v)-.03,w[1]);b.lookAt(b.position.add(dd));b.material=mL;add(b)})}}
/* voûte en berceau */
function toitVoute({P3,Pu,Pv,R,T,W,add,beam,bw,inP,mPn,mS,rise,ub,umax,umin,vc,vmax,vmin,y0}){const Yv=v=>y0+rise*Math.sqrt(Math.max(0,1-((v-vc)/T)**2)),ds=.5,ps=[],ix=[],uv=[],nm=[];let c=0;
    for(let u=umin;u<umax-1e-6;u+=ds)for(let v=vmin;v<vmax-1e-6;v+=ds){const w=W(u+ds/2,v+ds/2);if(!inP(w[0],w[1]))continue;[[u,v],[u+ds,v],[u+ds,v+ds],[u,v+ds]].forEach(([a,b])=>{const q=W(a,b);ps.push(q[0],Yv(b),q[1]);uv.push(a/2.4,b/2.4)});ix.push(c,c+1,c+2,c,c+2,c+3);c+=4}
    if(c){BABYLON.VertexData.ComputeNormals(ps,ix,nm);const vd=new BABYLON.VertexData(),mm=new BABYLON.Mesh('roof',scene);vd.positions=ps;vd.indices=ix;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(mm);mm.material=mPn;add(mm)}
    if(R.st!=='none'){const ar=Math.max(8,Math.round(T*2/.45));for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{let pv=a;for(let k=1;k<=ar;k++){const v=a+(b-a)*k/ar;beam(P3(u,pv,Yv(pv)-.06),P3(u,v,Yv(v)-.06),bw,bw*1.7,mS);pv=v}});
      const m=Math.max(3,Math.round(T*2/1.0));for(let j=1;j<m;j++){const v=vmin+(vmax-vmin)*j/m;coupeP(Pv,v).forEach(([a,b])=>beam(P3(a,v,Yv(v)-.03),P3(b,v,Yv(v)-.03),bw*.4,bw*.6,mS))}}}
/* plafond à caissons */
function toitCaissons({P3,Pu,Pv,R,W,add,beam,bw,inP,mP,mSky,pts,rise,umax,umin,vmax,vmin,y0}){const cs=Math.max(1.2,+R.by||2.4),rb=Math.max(.2,bw*3),dp=Math.max(.25,rise),yb=y0,yt=y0+dp,nU=Math.ceil((umax-umin)/cs),nV=Math.ceil((vmax-vmin)/cs),uA=umin+((umax-umin)-nU*cs)/2,vA=vmin+((vmax-vmin)-nV*cs)/2;
    roofPoly(pts,()=>yt+.05,mP);const ps=[],ix=[],nm=[],uvs=[];let c=0;const quad=(A,B,C,D)=>{[A,B,C,D].forEach(p=>{ps.push(p[0],p[1],p[2]);uvs.push(p[0]/2.4,p[2]/2.4)});ix.push(c,c+1,c+2,c,c+2,c+3);c+=4};
    for(let i=0;i<nU;i++)for(let j=0;j<nV;j++){const cu=uA+(i+.5)*cs,cv=vA+(j+.5)*cs,w=W(cu,cv);if(!inP(w[0],w[1]))continue;const hi=cs/2-rb/2,ht=hi*.55,P=(du,dv,y)=>P3(cu+du,cv+dv,y);
      quad(P(-hi,-hi,yb),P(hi,-hi,yb),P(ht,-ht,yt),P(-ht,-ht,yt));quad(P(hi,-hi,yb),P(hi,hi,yb),P(ht,ht,yt),P(ht,-ht,yt));quad(P(hi,hi,yb),P(-hi,hi,yb),P(-ht,ht,yt),P(ht,ht,yt));quad(P(-hi,hi,yb),P(-hi,-hi,yb),P(-ht,-ht,yt),P(-ht,ht,yt));
      const q=[[-ht,-ht],[ht,-ht],[ht,ht],[-ht,ht]].map(([a,b])=>P(a,b,yt-.01)),pp=[],vd=new BABYLON.VertexData(),m=new BABYLON.Mesh('rcl',scene);q.forEach(p=>pp.push(p[0],p[1],p[2]));vd.positions=pp;vd.indices=[0,1,2,0,2,3];vd.normals=[0,-1,0,0,-1,0,0,-1,0,0,-1,0];vd.applyToMesh(m);m.material=mSky;add(m)}
    if(c){BABYLON.VertexData.ComputeNormals(ps,ix,nm);const vd=new BABYLON.VertexData(),mm=new BABYLON.Mesh('roof',scene);vd.positions=ps;vd.indices=ix;vd.normals=nm;vd.uvs=uvs;vd.applyToMesh(mm);mm.material=mP;add(mm)}
    for(let i=0;i<=nU;i++){const u=uA+i*cs;coupeP(Pu,u).forEach(([a,b])=>beam(P3(u,a,yb+.2),P3(u,b,yb+.2),rb,.4,mP))}
    for(let j=0;j<=nV;j++){const v=vA+j*cs;coupeP(Pv,v).forEach(([a,b])=>beam(P3(a,v,yb+.2),P3(b,v,yb+.2),rb,.4,mP))}}
/* plafond à lanterne : partie centrale surélevée et vitrée */
/* Ouverture du lanterneau : sur un plan presque rectangulaire (petits décrochements) c'est un rectangle net,
   sinon le plan réduit de moitié. */
function ouvertureLanterne(pts){const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),cx=(x0+x1)/2,cz=(z0+z1)/2,f=.5;
    const aire=Math.abs(pts.reduce((s,p,i)=>{const q=pts[(i+1)%pts.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2,base=aire>(x1-x0)*(z1-z0)*.88?[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]:pts;
    return base.map(p=>[cx+(p[0]-cx)*f,cz+(p[1]-cz)*f])}
/* surface horizontale percée d'une ouverture : triangles à plat, sans pli ni ombre parasite */
function planPerce(pts,trou,y,mat){const flat=[],ps=[],uv=[],nm=[];pts.concat(trou).forEach(p=>{flat.push(p[0],p[1]);ps.push(p[0],y,p[1]);uv.push(p[0]/2.4,p[1]/2.4)});
    const vd=new BABYLON.VertexData(),m=new BABYLON.Mesh('roof',scene);const ix=earcut(flat,[pts.length],2);BABYLON.VertexData.ComputeNormals(ps,ix,nm);/* normales selon le sens des triangles, sinon l'éclairage s'inverse */vd.positions=ps;vd.indices=ix;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);m.material=mat;return m}
function toitLanterne({add,glaze,mP,pts,rise,y0}){const inner=ouvertureLanterne(pts),yl=y0+Math.max(.6,rise);
    add(planPerce(pts,inner,y0,mP));
    glaze(inner,y0,yl,1.6);roofPoly(inner,()=>yl,mP)}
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
/* éclairage du toit : néons, spots encastrés, rails de spots (émissifs + halo lumineux) */
function luminairesToit({C3,R,T,W,Yg,Ys,add,along,beam,cx,cz,inP,isG,isV,mS,matS,pts,rise,umax,umin,vc,vmax,vmin,x0,x1,y0,z0,z1}){const lc=C3(R.lc||'#f4f8ff'),mC=new BABYLON.StandardMaterial('rc',scene);mC.disableLighting=true;mC.emissiveColor=lc.scale(1);mC.backFaceCulling=false;
    const hc=cnv(128,128),hx=hc.getContext('2d'),gr=hx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.25,'rgba(255,255,255,.32)');gr.addColorStop(1,'rgba(255,255,255,0)');hx.fillStyle=gr;hx.fillRect(0,0,128,128);
    const ht=new BABYLON.Texture(hc.toDataURL(),scene);ht.hasAlpha=true;const hm=new BABYLON.StandardMaterial('rh',scene);hm.diffuseTexture=ht;hm.useAlphaFromDiffuseTexture=true;hm.emissiveColor=lc.scale(.55);hm.disableLighting=true;hm.alphaMode=BABYLON.Engine.ALPHA_ADD;hm.backFaceCulling=false;hm.disableDepthWrite=true;
    const glow=(x,y,z,sz)=>{const p=BABYLON.MeshBuilder.CreatePlane('rg',{size:sz},scene);p.position.set(x,y,z);p.billboardMode=BABYLON.Mesh.BILLBOARDMODE_ALL;p.material=hm;add(p)};
    const roofY=(x,z)=>{const v=along?z:x;if(isG)return Yg(v);if(isV)return y0+rise*Math.sqrt(Math.max(0,1-((v-vc)/T)**2));if(R.t==='shed')return Ys(v);if(R.t==='pyr'||R.t==='dome'){const q=Math.min(1,Math.max(Math.abs(x-cx)/((x1-x0)/2||1),Math.abs(z-cz)/((z1-z0)/2||1)));return R.t==='dome'?y0+rise*Math.sqrt(1-q*q):y0+rise*(1-q)}return y0};
    let N=0;const MAX=260,okp=(w)=>inP(w[0],w[1]);
    if(R.lt==='neon'){const rs=Math.max(2.6,(vmax-vmin)/Math.max(1,Math.floor((vmax-vmin)/2.6)));for(let v=vmin+rs/2;v<vmax&&N<MAX;v+=rs)for(let u=umin+1;u<umax-.6&&N<MAX;u+=1.5){const w=W(u,v),w1=W(u-.6,v),w2=W(u+.6,v);if(!okp(w)||!okp(w1)||!okp(w2))continue;const y=roofY(w[0],w[1])-.3;
        const t=BABYLON.MeshBuilder.CreateCylinder('rn',{diameter:.04,height:1.2,tessellation:10},scene);t.position.set(w[0],y,w[1]);if(along)t.rotation.z=Math.PI/2;else t.rotation.x=Math.PI/2;t.material=mC;add(t);
        [-.5,.5].forEach(o=>{const ww=W(u+o,v),b=Box({width:.022,height:.29,depth:.022});b.position.set(ww[0],y+.145,ww[1]);b.material=mS;add(b)});{const up=BABYLON.MeshBuilder.CreatePlane('ru',{size:2.6},scene);up.rotation.x=Math.PI/2;up.position.set(w[0],roofY(w[0],w[1])-.012,w[1]);up.material=hm;add(up)}/* v97 : le néon éclaire le plafond au-dessus de lui */glow(w[0],y-.05,w[1],1.7);N++}}
    /* v90 : spots encastrés comme en galerie : petite collerette blanche affleurante, point lumineux net, halo discret */
    const mW=matS(R.c,1.2),down=sp=>{for(let v=vmin+sp/2;v<vmax&&N<MAX;v+=sp)for(let u=umin+sp/2;u<umax&&N<MAX;u+=sp){const w=W(u,v);if(!okp(w))continue;const y=roofY(w[0],w[1])-.016;
        const c=BABYLON.MeshBuilder.CreateCylinder('rs',{diameter:.12,height:.02,tessellation:20},scene);c.position.set(w[0],y,w[1]);c.material=mW;add(c);
        const d=BABYLON.MeshBuilder.CreateDisc('rd',{radius:.04,tessellation:16},scene);d.rotation.x=Math.PI/2;d.position.set(w[0],y-.012,w[1]);d.material=mC;add(d);glow(w[0],y-.04,w[1],.45);N++}};
    if(R.lt==='spot')down(2.2);
    /* v90 : rails noirs fixés au plafond le long des murs (≈55 cm du mur), projecteurs orientés vers les cimaises, avec une tache de lumière sur le mur sous chaque projecteur */
    else if(R.lt==='rail'||R.lt==='galerie'){const rm=matS(R.rc||'#1c1d20',.3),ins=.55,sp=1.25,n=pts.length;
      const pc=cnv(64,128),px=pc.getContext('2d'),pg=px.createRadialGradient(32,34,0,32,40,66);pg.addColorStop(0,'rgba(255,255,255,.9)');pg.addColorStop(.4,'rgba(255,255,255,.32)');pg.addColorStop(1,'rgba(255,255,255,0)');px.fillStyle=pg;px.fillRect(0,0,64,128);
      const pT=new BABYLON.Texture(pc.toDataURL(),scene);pT.hasAlpha=true;const pm=new BABYLON.StandardMaterial('rpool',scene);pm.diffuseTexture=pT;pm.useAlphaFromDiffuseTexture=true;pm.emissiveColor=lc.scale(.3);pm.disableLighting=true;pm.alphaMode=BABYLON.Engine.ALPHA_ADD;pm.backFaceCulling=false;pm.disableDepthWrite=true;
      for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<1.4)continue;const dx=(q[0]-p[0])/L,dz=(q[1]-p[1])/L;let nx=-dz,nz=dx;if(!inP((p[0]+q[0])/2+nx*.2,(p[1]+q[1])/2+nz*.2)){nx=-nx;nz=-nz}
        /* v106 : le rail s'interrompt au droit de l'ouverture de la pièce (25 cm de marge de chaque côté) */
        let sg=[[ins,L-ins]];const G=!S.solid&&GE&&GE.gap;if(G&&G.e&&Math.hypot((p[0]+q[0])/2-G.e.m[0],(p[1]+q[1])/2-G.e.m[1])<.05&&Math.abs(L-G.e.len)<.05){const s=(G.e.d[0]*dx+G.e.d[1]*dz)>=0?1:-1,tc=L/2+G.a*s,g0=tc-G.W/2-.25,g1=tc+G.W/2+.25;sg=sg.flatMap(([a,b])=>[[a,Math.min(b,g0)],[Math.max(a,g1),b]])}
        sg.filter(([a,b])=>b-a>=.5).forEach(([t0,t1])=>{
        const A=[p[0]+dx*t0+nx*ins,p[1]+dz*t0+nz*ins],B=[p[0]+dx*t1+nx*ins,p[1]+dz*t1+nz*ins],Yr=Math.min(roofY(A[0],A[1]),roofY(B[0],B[1]))-.05;
        beam([A[0],Yr,A[1]],[B[0],Yr,B[1]],.045,.035,rm);
        const k=Math.max(1,Math.floor((t1-t0)/sp)),st=(t1-t0)/k;
        for(let j=0;j<k&&N<MAX;j++){const t=t0+st*(j+.5),x=p[0]+dx*t+nx*ins,z=p[1]+dz*t+nz*ins,y=Yr-.02,dir=V(-nx*.75,-.66,-nz*.75).normalize();
          const sm=Box({width:.012,height:.08,depth:.012});sm.position.set(x,y-.03,z);sm.material=rm;add(sm);
          const hb=BABYLON.MeshBuilder.CreateCylinder('rh',{diameterTop:.07,diameterBottom:.06,height:.17,tessellation:14},scene);hb.rotationQuaternion=new BABYLON.Quaternion();BABYLON.Quaternion.FromUnitVectorsToRef(V(0,-1,0),dir,hb.rotationQuaternion);hb.position=V(x,y-.07,z).add(dir.scale(.06));hb.material=rm;add(hb);
          const fp=hb.position.add(dir.scale(.09));glow(fp.x,fp.y,fp.z,.35);
          if(!S.solid){const pl=BABYLON.MeshBuilder.CreatePlane('rpl',{width:1.5,height:2.6},scene);pl.position.set(x-nx*(ins-.025),Math.max(1.3,h-1.7),z-nz*(ins-.025));pl.rotation.y=Math.atan2(nx,nz);pl.material=pm;add(pl)}N++}})}
      if(R.lt==='galerie')down(2.6)}
  }
function toitDeBase(){roofN.forEach(m=>m.dispose(false,true));roofN=[];const R=Object.assign({t:'none',r:1.5,c:'#e8e8e6',st:'none',sk:0,lu:0,bd:0,tx:'plaster',sx:'none',lt:'none',lc:'#f4f8ff',by:2.6,bw:11,pm:'solid',rg:0},S.roof||{});
  /* v96 : le champ en cours de saisie n'est plus réécrit pendant qu'on tape (taper « 0, » effaçait la virgule avant le « 1 ») */
  if($('rft')){champsToit({R})}
  if(!GE||R.t==='none')return;
  let pts=GE.pts;if(S.solid&&GE.H){const a=[].concat(...GE.H),xs=a.map(p=>p[0]),zs=a.map(p=>p[1]);pts=[[Math.min(...xs),Math.min(...zs)],[Math.max(...xs),Math.min(...zs)],[Math.max(...xs),Math.max(...zs)],[Math.min(...xs),Math.max(...zs)]]}
  const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),cx=(x0+x1)/2,cz=(z0+z1)/2,rise=Math.max(.2,+R.r||1.5),band=Math.max(0,+R.bd||0),y0=h+band;
  const add=m=>{m.isPickable=false;/* v89 : seules les grandes surfaces reçoivent l'ombre (les poutres fines en « dents de scie » scintillaient) */m.receiveShadows=m.name==='roof';roofN.push(m);return m},C3=c=>BABYLON.Color3.FromHexString(c);
  /* v88 : matières de toit physiques (PBR) : le blanc est ramené à celui d'une vraie peinture (~84 %), le noir à un acier laqué gris anthracite ; très peu d'auto-éclairage, pour que poutres et panneaux prennent la lumière et l'ombre */
  const matS=(c,e)=>{const C=C3(c),L=.2126*C.r+.7152*C.g+.0722*C.b,k=L>.84?.84/L:1,f=v=>Math.min(1,Math.max(.15,v*k)),hx=new BABYLON.Color3(f(C.r),f(C.g),f(C.b)).toHexString(),q=pbr(hx,L<.3?.7:.8,0);
    q.emissiveColor=C3(hx).scale(e*.22);/* v89 : opaque forcé, plus de lumières prises en compte, anti-crénelage des reflets (scintillement des fines pièces) */q.maxSimultaneousLights=12;q.transparencyMode=0;q.alpha=1;q.enableSpecularAntiAliasing=true;
    Object.defineProperty(q,'diffuseTexture',{get(){return q.albedoTexture},set(v){q.albedoTexture=v},configurable:true});Object.defineProperty(q,'diffuseColor',{get(){return q.albedoColor},set(v){q.albedoColor=v},configurable:true});return q};
  const texFor=(k,img)=>{if(k==='img'&&img)return new BABYLON.Texture(img,scene);if(k==='murblanc')return new BABYLON.Texture(MURB,scene);if(PRE[k]){const q=PC[k]||(PC[k]=PRE[k]());return TT(q[0])}return null};
  const stC=R.sc||defStC(R),mS=matS(stC,R.st==='steel'?.25:.45),mP=matS(R.c,/* plafond plat : blanc de galerie, pas gris */(R.t==='flat'||R.t==='light'||R.t==='lantern')?2.35:(R.lt&&R.lt!=='none')?1.8:1.5);/* v89 : le plafond garde une lumière propre (renvoyée par la salle et par les luminaires), il ne se confond plus avec le ciel *//* v88 : sous une verrière ou des lucarnes, la structure projette son ombre dans la salle */mS._cs=R.pm==='glass'||!!R.sk||['glass','gablegl','vault','lantern'].includes(R.t);setTimeout(()=>{try{sunList()}catch(_){signale('toit',_)}},0);mP.backFaceCulling=false;mP.twoSidedLighting=true;
  {const tp=texFor(R.tx,R.ti),ts=texFor(R.sx,R.si);if(tp)mP.diffuseTexture=tp;if(ts)mS.diffuseTexture=ts}
  const mL=new BABYLON.StandardMaterial('rl',scene);mL.disableLighting=true;mL.emissiveColor=new BABYLON.Color3(1,1,1);mL.backFaceCulling=false;
  /* v90 : verre dépoli à petits carreaux (comme les verrières des photos) : vitrage laiteux lumineux, meneaux de la couleur de la structure */
  let GT=null;const frost=(m,uni)=>{const cle=uni?'uni':'carreaux';GT=GT||{};if(!GT[cle]){const c=cnv(256,256),g=c.getContext('2d'),gr=g.createLinearGradient(0,0,256,256);gr.addColorStop(0,'#ffffff');gr.addColorStop(.5,'#eef5fd');gr.addColorStop(1,'#dbe9f8');g.fillStyle=gr;g.fillRect(0,0,256,256);if(!uni){g.fillStyle=C3(stC).toHexString();for(let k=0;k<=4;k++)g.fillRect(k*64-1,0,2,256);for(let k=0;k<=2;k++)g.fillRect(0,k*128-2,256,4);}GT[cle]=c.toDataURL()}
    /* une texture par matière : partagée, elle était détruite avec la matière inutilisée et la verrière restait grise */
    const tv=new BABYLON.Texture(GT[uni?'uni':'carreaux'],scene);tv.anisotropicFilteringLevel=8;
    /* le vitrage est lumineux par lui-même : éclairé par la salle, il virait au gris et se tachait de noir */
    m.disableLighting=true;m.emissiveTexture=tv;m.diffuseTexture=null;m.alpha=1;m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveColor=new BABYLON.Color3(.02,.02,.03);return m};
  const mG=new BABYLON.StandardMaterial('rpg',scene);mG.diffuseColor=new BABYLON.Color3(.85,.93,1);mG.specularColor=new BABYLON.Color3(1,1,1);mG.alpha=.22;mG.backFaceCulling=false;mG.emissiveColor=new BABYLON.Color3(.72,.78,.84);frost(mG);const mPn=R.pm==='glass'?mG:mP;
  const inP=(x,z)=>ptIn(x,z,pts);
  const beam=(A,B,w,hh,mat)=>{const a=V(A[0],A[1],A[2]),b=V(B[0],B[1],B[2]),len=BABYLON.Vector3.Distance(a,b);if(len<.05)return;const bx=Box({width:w,height:hh,depth:len});bx.position=a.add(b).scale(.5);bx.lookAt(b);bx.material=mat;add(bx)};
  const along=(x1-x0)>=(z1-z0),W=(u,v)=>along?[u,v]:[v,u],Pu=pts.map(p=>along?[p[0],p[1]]:[p[1],p[0]]),Pv=Pu.map(p=>[p[1],p[0]]),us=Pu.map(p=>p[0]),vs=Pu.map(p=>p[1]),
    umin=Math.min(...us),umax=Math.max(...us),vmin=Math.min(...vs),vmax=Math.max(...vs),vc=(vmin+vmax)/2,T=(vmax-vmin)/2||1;
  const Yg=v=>y0+rise*(1-Math.abs(v-vc)/T),Ys=v=>y0+rise*(v-vmin)/(vmax-vmin||1),bay=Math.max(.6,+R.by||2.6),u0=umin+(((umax-umin)%bay)||bay)/2,ub=[];for(let u=u0;u<umax-.2;u+=bay)ub.push(u);
  const P3=(u,v,y)=>{const w=W(u,v);return [w[0],y,w[1]]};
  const bw=Math.max(.03,(+R.bw||11)/100),isG=['gable','truss','gablegl'].includes(R.t),isV=R.t==='vault'||R.t==='vaultp';
  /* bandeau vitré périphérique (lumière blanche, meneaux) */
  const mSky=new BABYLON.StandardMaterial('rgl',scene);mSky.disableLighting=true;mSky.emissiveColor=new BABYLON.Color3(.97,.98,1);mSky.backFaceCulling=false;
  const glaze=(Pl,ya,yb,sp)=>{const hb=yb-ya;Pl.forEach((p,i)=>{const q=Pl[(i+1)%Pl.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.05)return;const ps=[p[0],ya,p[1],q[0],ya,q[1],q[0],yb,q[1],p[0],yb,p[1]],vd=new BABYLON.VertexData(),m=new BABYLON.Mesh('rgb',scene);vd.positions=ps;vd.indices=[0,1,2,0,2,3];vd.normals=[0,1,0,0,1,0,0,1,0,0,1,0];vd.applyToMesh(m);m.material=mSky;add(m);
      const n=Math.max(1,Math.round(L/sp));for(let k=0;k<=n;k++){const t=k/n,x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t,b=Box({width:.035,height:hb,depth:.035});b.position.set(x,ya+hb/2,z);b.material=mS;add(b)}
      [ya+.02,yb-.02].forEach(y=>beam([p[0],y,p[1]],[q[0],y,q[1]],.04,.04,mS))})};
  if(band>0)glaze(pts,h,y0,1.4);
  const flatT=R.t==='flat'||R.t==='light'||R.t==='glass';
  const ctx={C3,P3,Pu,Pv,R,T,W,Yg,Ys,add,along,band,bay,beam,bw,cx,cz,frost,glaze,inP,isG,isV,mL,mP,mPn,mS,mSky,matS,pts,rise,ub,umax,umin,vc,vmax,vmin,x0,x1,y0,z0,z1};
  if(flatT){toitPlat(ctx)}
  else if(isG||R.t==='shed'){toitPentes(ctx)}
  else if(isV){toitVoute(ctx)}
  else if(R.t==='coffer'){toitCaissons(ctx)}
  else if(R.t==='lantern'){toitLanterne(ctx)}
  else if(R.t==='pyr'||R.t==='dome'){toitPointe(ctx)}
  /* v99 : le toit a une épaisseur (dalle) qui vient se poser sur l'épaisseur des murs : dessous sur le haut des murs, chant extérieur, dessus */
  {const th=Math.max(0,+(R.ep??.3));if(th>0&&(flatT||R.t==='coffer'||R.t==='lantern')){dalleToit({R,add,inP,matS,pts,th,y0})}}
  /* ===== Éclairage : néons, spots encastrés, rails de spots (émissifs + halo lumineux) ===== */
  if(R.lt==='gorge'||R.lt==='lignes'){lumiereLineaire(R.lt,pts,y0,add,R.lc)}
  else if(R.lt&&R.lt!=='none'){luminairesToit(ctx)}
}

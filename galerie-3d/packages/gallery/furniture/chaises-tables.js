function plate(w,d,t,r){const o=[],N=6;[[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([sx,sz],q)=>{for(let i=0;i<=N;i++){const a=(q+i/N)*Math.PI/2;o.push([sx*(w/2-r)+r*Math.cos(a),sz*(d/2-r)+r*Math.sin(a)])}});
  const n=o.length,ps=[],idx=[],nm=[],uv=[];o.forEach(([x,z])=>{ps.push(x,t,z);uv.push(x/w+.5,z/d+.5)});o.forEach(([x,z])=>{ps.push(x,0,z);uv.push(x/w+.5,z/d+.5)});ps.push(0,t,0,0,0,0);uv.push(.5,.5,.5,.5);
  const ct=2*n,cb=ct+1;for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(ct,i,j,cb,n+j,n+i,i,n+i,n+j,i,n+j,j)}
  const m=new BABYLON.Mesh('pl',scene),vd=new BABYLON.VertexData();BABYLON.VertexData.ComputeNormals(ps,idx,nm);vd.positions=ps;vd.indices=idx;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);return m}
function tube(r,c,a,b,dA,dB){const d=b.subtract(a),len=d.length(),u=d.normalize(),ax=BABYLON.Vector3.Cross(V(0,1,0),u),
  m=BABYLON.MeshBuilder.CreateCylinder('t',{height:len,diameterTop:dB,diameterBottom:dA,tessellation:12},scene);
  m.parent=r;m.position=a.add(b).scale(.5);m.rotationQuaternion=ax.length()<1e-6?BABYLON.Quaternion.Identity():BABYLON.Quaternion.RotationAxis(ax.normalize(),Math.acos(Math.max(-1,Math.min(1,u.y))));m.material=chM;m.metadata={chair:c}}
const placeChair=c=>{c._n.position.set(c.x,0,c.z);c._n.rotation.y=c.ry};
/* Fauteuil lounge années 50 : ossature chêne (pieds effilés, accoudoirs plats, planches d'appui, chevilles, dossier incliné) + coussins cuir noir gonflés avec plis et surpiqûre */
let FWC;const faW=pbr('#ffffff',.52),faL=pbr('#ffffff',.42,0);
faW.backFaceCulling=false;faW.twoSidedLighting=true;faL.backFaceCulling=false;faL.twoSidedLighting=true;
{const c=cnv(512,256),x=c.getContext('2d');x.fillStyle='#7d5334';x.fillRect(0,0,512,256);
  for(let i=0;i<46;i++){const y=Math.random()*256,h=4+Math.random()*16;x.fillStyle=`rgba(${Math.random()<.5?'255,226,180':'120,70,30'},${.04+Math.random()*.09})`;x.fillRect(0,y,512,h)}
  for(let i=0;i<260;i++){const dk=Math.random()<.7;x.strokeStyle=dk?`rgba(${85+Math.random()*40|0},${45+Math.random()*25|0},15,${.12+Math.random()*.3})`:`rgba(235,190,140,${.08+Math.random()*.15})`;x.lineWidth=.6+Math.random()*2.2;x.beginPath();
    const y=Math.random()*256,A=Math.random()*5,ph=Math.random()*6;x.moveTo(0,y);for(let k=1;k<=16;k++)x.lineTo(k*32,y+Math.sin(k*.55+ph)*A);x.stroke()}
  for(let i=0;i<3;i++){const cx=Math.random()*512,cy=40+Math.random()*176;for(let k=5;k>0;k--){x.strokeStyle=`rgba(80,40,15,${.14})`;x.lineWidth=1.3;x.beginPath();x.ellipse(cx,cy,k*9,k*3.2,0,0,6.3);x.stroke()}}
  faW.albedoTexture=TT(c,1,1);FWC=c}
{const c=cnv(256,256),x=c.getContext('2d');x.fillStyle='#1b1b1e';x.fillRect(0,0,256,256);
  for(let i=0;i<90;i++){const px=Math.random()*256,py=Math.random()*256,r=14+Math.random()*50,g=x.createRadialGradient(px,py,0,px,py,r),lt=Math.random()<.55;g.addColorStop(0,lt?'rgba(80,80,88,.20)':'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)}
  for(let i=0;i<500;i++){x.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'0,0,0'},${Math.random()*.05})`;x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1+Math.random()*2)}
  faL.albedoTexture=TT(c,1,1)}
faL.clearCoat.isEnabled=true;faL.clearCoat.intensity=.35;faL.clearCoat.roughness=.28;
const faTint=()=>{const d=col('#8a5a45'),t=col(S.chW),k=(a,b)=>Math.max(.15,Math.min(2.2,a/Math.max(.001,b)));faW.albedoColor=new BABYLON.Color3(k(t.r,d.r),k(t.g,d.g),k(t.b,d.b))};faTint();
/* Coussin de cuir gonflé : superellipsoïde (bords arrondis), couture à l'équateur, affaissement central et plis ; épaisseur selon Y local */
function pillow(w,d,t,seed,sag,o){o=o||{};const NH=16,NO=64,K=240,a=w/2,b=d/2,cc=t/2,sp=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e),e1=o.e1||.42,e2=o.e2||.62,wk=o.wk==null?1:o.wk,sm=o.sm==null?.03:o.sm,ps=[],uv=[],ix=[],nm=[],pr=[],cum=[];
  let L=0,pv=null;for(let k=0;k<=K;k++){const th=Math.PI/2*k/K,rho=sp(Math.cos(th),e2),yn=sp(Math.sin(th),e2);if(pv)L+=Math.hypot((rho-pv[0])*Math.max(a,b),(yn-pv[1])*cc);cum.push(L);pr.push([rho,yn,th]);pv=[rho,yn]}
  const R=[];for(let j=0;j<=NH;j++){const tg=L*j/NH;let k=0;while(k<K-1&&cum[k+1]<tg)k++;const f=cum[k+1]>cum[k]?(tg-cum[k])/(cum[k+1]-cum[k]):0;R.push([0,1,2].map(i=>pr[k][i]+(pr[k+1][i]-pr[k][i])*Math.max(0,Math.min(1,f))))}
  const rings=[];for(let j=NH;j>=1;j--)rings.push([R[j],-1]);rings.push([R[0],1]);for(let j=1;j<=NH;j++)rings.push([R[j],1]);
  rings.forEach(([[rho,yn,th],sg])=>{const seam=1-sm*Math.exp(-Math.pow(th/.09,2));for(let j=0;j<=NO;j++){const ph=2*Math.PI*j/NO,x=a*rho*sp(Math.cos(ph),e1)*seam,z=b*rho*sp(Math.sin(ph),e1)*seam,rr=Math.min(1,x*x/(a*a)+z*z/(b*b)),wt=Math.pow(Math.sin(th),1.5);
    const wr=wk*((Math.sin(x*26+z*9+seed)*.5+Math.sin(z*33-x*13+seed*2)*.35+Math.sin((x+z)*51+seed*3)*.15)*.0045+Math.sin(x*9+seed)*Math.sin(z*7+seed*1.7)*.006);
    ps.push(x,sg*cc*yn+sg*wt*(wr-(sag||0)*(1-rr)*(sg>0?1:.3)),z);uv.push(x/w+.5,z/d+.5)}});
  const NR=rings.length;for(let i=0;i<NR-1;i++)for(let j=0;j<NO;j++){const p=i*(NO+1)+j,q=p+NO+1;ix.push(p,q,p+1,p+1,q,q+1)}
  const m=new BABYLON.Mesh('pw',scene),vd=new BABYLON.VertexData();BABYLON.VertexData.ComputeNormals(ps,ix,nm);vd.positions=ps;vd.indices=ix;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);return m}
/* Fauteuil tapissé : assise et dossier en tissu (ou cuir…) + cadre bois à section ronde (boucle d'accoudoir aux angles arrondis), couleurs et textures réglables */
const FC={};
function fabCv(k){if(FC[k])return FC[k];const c=cnv(128,128),x=c.getContext('2d');
  if(k==='fabric'){x.fillStyle='#e9e9e9';x.fillRect(0,0,128,128);
    for(let i=0;i<22;i++){const px=Math.random()*128,py=Math.random()*128,r=18+Math.random()*40,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,Math.random()<.5?'rgba(255,255,255,.10)':'rgba(0,0,0,.07)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)}
    for(let i=0;i<2600;i++){const px=Math.random()*128,py=Math.random()*128,l=3+Math.random()*9,h=Math.random()<.5,dk=Math.random()<.55;x.fillStyle=`rgba(${dk?'0,0,0':'255,255,255'},${.05+Math.random()*.09})`;h?x.fillRect(px,py,l,1):x.fillRect(px,py,1,l)}}
  else{x.fillStyle='#d4d4d4';x.fillRect(0,0,128,128);for(let i=0;i<40;i++){const px=Math.random()*128,py=Math.random()*128,r=10+Math.random()*30,g=x.createRadialGradient(px,py,0,px,py,r),lt=Math.random()<.55;g.addColorStop(0,lt?'rgba(255,255,255,.22)':'rgba(0,0,0,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)}
    for(let i=0;i<300;i++){x.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'0,0,0'},${Math.random()*.06})`;x.fillRect(Math.random()*128,Math.random()*128,1+Math.random()*2,1+Math.random()*2)}}
  return FC[k]=c}
const FAB_A='{{images/tissu-couleur.jpg}}',FAB_N='{{images/tissu-relief.jpg}}',IMGI=new Map(),tex=(u,k)=>{const x=new BABYLON.Texture(u,scene);x.uScale=x.vScale=k;return x};
/* v110 : textures du fauteuil rendues neutres (gris clair, grain conservé) pour que la couleur choisie s'applique fidèlement au lieu de se mélanger au brun du bois ou au ton du tissu */
const NEU=new Map(),NEUU=new Map();
function neutCv(cv){if(!cv||!cv.getContext)return cv;let r=NEU.get(cv);if(r)return r;try{const w=cv.width,h=cv.height,o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d');x.drawImage(cv,0,0);const id=x.getImageData(0,0,w,h),d=id.data;let s=0;for(let i=0;i<d.length;i+=4)s+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];const mean=s/(d.length/4)||1;
  for(let i=0;i<d.length;i+=4){const l=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2],v=Math.max(0,Math.min(255,255*(.94+.5*(l/mean-1))));d[i]=d[i+1]=d[i+2]=v}x.putImageData(id,0,0);NEU.set(cv,o);return o}catch(_){return cv}}
function neutUrl(u,cb){const r=NEUU.get(u);if(typeof r==='string'){cb(r);return}if(r){r.push(cb);return}const L=[cb];NEUU.set(u,L);const done=s=>{NEUU.set(u,s);L.forEach(f=>f(s))},im=new Image();
  im.onload=()=>{try{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);done(neutCv(c).toDataURL())}catch(_){done(u)}};im.onerror=()=>done(u);im.src=u}
/* répétition du motif quand rien n'est réglé */
const REPET=t=>t==='fabric'?6:t==='leather'?2.5:2;
/* feuille : matière découpée d'origine ; la nouvelle matière garde la forme des feuilles */
function fmMat(col,t,tube,img,sc,feuille){const key='f|'+col+'|'+t+(tube?'|t':'')+'|'+(t==='img'&&img?(IMGI.get(img)||(IMGI.set(img,IMGI.size+1),IMGI.size)):'')+'|'+(sc||'')+(feuille?'|'+feuille.uniqueId:'');let m=TBM.get(key);if(m)return m;
  if(t==='fabric'||t==='leather'||t==='wood'||(t==='img'&&img)){m=pbr(col,t==='leather'?.4:t==='fabric'?.95:t==='img'?.85:.5,0);m.backFaceCulling=false;m.twoSidedLighting=true;
    if(t==='fabric'){const k6=sc||6;m.albedoTexture=tex(FAB_A,k6);neutUrl(FAB_A,s=>{if(s===FAB_A)return;const o=m.albedoTexture;m.albedoTexture=tex(s,k6);if(o&&o!==m.albedoTexture)o.dispose()});m.bumpTexture=tex(FAB_N,sc||6);m.bumpTexture.level=1.1}
    else if(t==='img')m.albedoTexture=tex(img,sc||2);
    else{const tx=t==='wood'?TT(neutCv(FWC||fabCv('leather')),sc||2,sc||2):TT(neutCv(fabCv('leather')),sc||2.5,sc||2.5);if(t==='wood'&&tube)tx.wAng=Math.PI/2;m.albedoTexture=tx}
    try{if(t==='fabric'){m.sheen.isEnabled=true;m.sheen.intensity=.5}else if(t==='leather'){m.clearCoat.isEnabled=true;m.clearCoat.intensity=.3;m.clearCoat.roughness=.3}}catch(_){signale('mobilier',_)}}
  else m=tbMat(col,t==='img'?'none':t,sc);
  if(feuille){m=m.clone('feuille');m.opacityTexture=feuille.albedoTexture.clone();m.opacityTexture.hasAlpha=true;m.transparencyMode=feuille.transparencyMode;m.alphaCutOff=feuille.alphaCutOff;m.maxSimultaneousLights=feuille.maxSimultaneousLights}
  TBM.set(key,m);return m}
function wtube(r,c,a,b,d,mat,d2){const dv=b.subtract(a),L=dv.length();if(L<1e-4)return;const u=dv.normalize(),m=BABYLON.MeshBuilder.CreateCylinder('wt',{height:L,diameterBottom:d,diameterTop:d2||d,tessellation:14},scene),ax=BABYLON.Vector3.Cross(V(0,1,0),u);
  m.parent=r;m.material=mat;m.metadata={chair:c};m.position=a.add(b).scale(.5);m.rotationQuaternion=ax.length()<1e-6?(u.y<0?BABYLON.Quaternion.RotationAxis(V(1,0,0),Math.PI):BABYLON.Quaternion.Identity()):BABYLON.Quaternion.RotationAxis(ax.normalize(),Math.acos(Math.max(-1,Math.min(1,u.y))));return m}
function wball(r,c,p,d,mat){const m=BABYLON.MeshBuilder.CreateSphere('wb',{diameter:d,segments:10},scene);m.parent=r;m.material=mat;m.metadata={chair:c};m.position=p;return m}
const FD=c=>{const ut=c.ut||'fabric';return {uc:c.uc||'#c7b8a9',ut,us:c.us||(ut==='img'?2:ut==='leather'?2.5:6),wc:c.wc||'#ffffff',wt:c.wt||'wood',ws:c.ws||2}};
function fauteuil(r,c){const X=V(1,0,0),F=FD(c),UM=fmMat(F.uc,F.ut,false,c.ui,F.us),WM=fmMat(F.wc,F.wt,true,c.wi,F.ws),add=(m,mat,x,y,z)=>{m.parent=r;m.material=mat;m.metadata={chair:c};m.position.set(x,y,z);return m};
  const rho=.065,N=5,dd=.044,arc=(y0,z0,f)=>[...Array(N+1).keys()].map(i=>f(i/N*Math.PI/2));
  const path=[[.006,-.30],[.60-rho,-.30],...arc(.60-rho,-.30+rho,t=>[.60-rho+rho*Math.sin(t),-.30+rho-rho*Math.cos(t)]),[.60,.20-rho],...arc(.60-rho,.20-rho,t=>[.60-rho+rho*Math.cos(t),.20-rho+rho*Math.sin(t)]),[.30+rho,.20],...arc(.30+rho,.20-rho,t=>[.30+rho-rho*Math.sin(t),.20-rho+rho*Math.cos(t)]),[.30,-.30]];
  const pts=path.filter((p,i)=>i===0||Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1])>1e-5);
  [-1,1].forEach(sx=>{const x=sx*.31,P=pts.map(([y,z])=>V(x,y,z));for(let i=0;i<P.length-1;i++)wtube(r,c,P[i],P[i+1],dd,WM);for(let i=1;i<P.length-1;i++)wball(r,c,P[i],dd,WM);wball(r,c,P[P.length-1],dd,WM);
    wtube(r,c,V(x,.32,.20),V(x,.006,.30),dd,WM,.032);wball(r,c,V(x,.32,.20),dd,WM)});
  wtube(r,c,V(-.31,.30,-.30),V(.31,.30,-.30),.036,WM);wtube(r,c,V(-.31,.30,.20),V(.31,.30,.20),.036,WM);
  const st=pillow(.57,.47,.15,.6,0,{e1:.16,e2:.3,wk:.1,sm:.012});add(st,UM,0,.355,-.065);
  const u=V(0,.44,.05).normalize(),f=BABYLON.Vector3.Cross(u,X).normalize(),q=BABYLON.Quaternion.RotationQuaternionFromAxis(X,f,u),bk=pillow(.57,.40,.13,1.3,0,{e1:.16,e2:.3,wk:.1,sm:.012});
  bk.rotationQuaternion=q;bk.position=V(0,.66,.275);bk.parent=r;bk.material=UM;bk.metadata={chair:c}}
/* Table : plateau rond ou rectangulaire, pied central « tulipe » (tour) ou 4 pieds ; couleur et texture (bois, métal, marbre…) séparées pour le plateau et le pied */
const TBM=new Map();
function tbMat(col,t,sc){sc=sc||2;const key=col+'|'+t+'|'+sc;let m=TBM.get(key);if(m)return m;
  m=pbr(col,t==='none'?.3:t==='metal'?.38:t==='wood'?.55:t==='marble'?.2:.7,t==='metal'?.85:0);m.backFaceCulling=false;m.twoSidedLighting=true;
  if(t!=='none'&&PRE[t]){try{const q=PC[t]||(PC[t]=PRE[t]());if(q[0])m.albedoTexture=TT(q[0],sc,sc);if(q[1]){m.bumpTexture=TT(PC[t+'_n']||(PC[t+'_n']=nrm(cp(q[1]),1.6)),sc,sc);m.bumpTexture.level=.2}}catch(_){signale('mobilier',_)}}
  TBM.set(key,m);return m}
function table(r,c){const rd=c.sh==='round',W=c.tw,D=rd?c.tw:c.td,H=c.th,T=.035,tM=fmMat(c.tc,c.tt,false,c.tim,c.trs),bM=fmMat(c.bc,c.bt,false,c.bim,c.brs),MB=BABYLON.MeshBuilder,
  put=(m,mat,x,y,z)=>{m.parent=r;m.material=mat;m.metadata={chair:c};m.position.set(x,y,z);return m};
  put(rd?MB.CreateCylinder('tp',{diameterTop:W,diameterBottom:W*.965,height:T,tessellation:72},scene):Box({width:W,height:T,depth:D}),tM,0,H-T/2,0);
  if(c.bs==='leg'){const hl=H-T,L=(x,z)=>put(MB.CreateCylinder('tl',{diameterTop:.055,diameterBottom:.034,height:hl,tessellation:16},scene),bM,x,hl/2,z);
    if(rd)[0,1,2,3].forEach(k=>{const a=Math.PI/4+k*Math.PI/2;L(Math.cos(a)*W*.32,Math.sin(a)*W*.32)});else[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>L(a*(W/2-.09),b*(D/2-.09)))}
  else{const R=Math.max(.16,Math.min(.32,Math.min(W,D)*.27)),hc=H-T,P=[[0,0],[R,0],[R,.008],[R*.98,.016],[R*.84,.028],[R*.6,.045],[R*.38,.075],[.14,.13],[.065,.21],[.047,.32],[.045,Math.max(.4,hc*.6)],[.045,hc],[0,hc]].map(([x,y])=>V(x,y,0));
    put(MB.CreateLathe('tb',{shape:P,tessellation:56},scene),bM,0,0,0)}}
function buildChairs(){meubles();etapes('meubles')}
let chN=[];
function meubles(){chN.forEach(n=>n.dispose());chN=[];
  EXPO.meubles.forEach(c=>{const r=new BABYLON.TransformNode('ch',scene);c._n=r;chN.push(r);const sg0=BABYLON.MeshBuilder.CreateGround('cs',{width:1.3,height:1.3},scene);sg0.parent=r;sg0.position.y=.004;sg0.isPickable=false;sg0.material=chSh2;if(c.k==='t')sg0.scaling.set((c.tw+.6)/1.3,1,((c.sh==='round'?c.tw:c.td)+.6)/1.3);
    const add=(m,mat,x,y,z)=>{m.parent=r;m.material=mat;m.metadata={chair:c};m.position.set(x,y,z);return m};
    if(RZK&&RZK[c.k])RZK[c.k](r,c);else if(c.k==='t')table(r,c);else if(c.k==='f')fauteuil(r,c);else{add(plate(.44,.40,.025,.08),chW,0,.43,0);const b=add(plate(.38,.22,.016,.05),chW,0,0,0);{const p0=V(0,.4,.215),p1=V(0,.8,.255),u=p1.subtract(p0).normalize(),f=BABYLON.Vector3.Cross(u,V(1,0,0));b.rotationQuaternion=BABYLON.Quaternion.RotationQuaternionFromAxis(V(1,0,0),f,u);b.position=p0.add(p1.subtract(p0).scale(.8)).add(f.scale(.013))}
    [-1,1].forEach(sx=>{const x=sx*.19;tube(r,c,V(x,.43,.05),V(sx*.21,0,-.3),.03,.016);tube(r,c,V(x,.43,-.05),V(sx*.21,0,.3),.03,.016);tube(r,c,V(sx*.17,.4,.215),V(sx*.17,.8,.255),.026,.018);tube(r,c,V(sx*.17,.4,.215),V(sx*.19,.4,0),.022,.022)});
    tube(r,c,V(-.19,.36,0),V(.19,.36,0),.014,.014)}
    const _rz=RZK&&RZK[c.k]?RZD(c):null;if(_rz)sg0.scaling.set((_rz[0]+.5)/1.3,1,(_rz[1]+.5)/1.3);const cl=Box(_rz?{width:_rz[0],height:_rz[2],depth:_rz[1]}:c.k==='t'?{width:c.tw,height:c.th,depth:c.sh==='round'?c.tw:c.td}:{width:c.k==='f'?.72:.5,height:.9,depth:c.k==='f'?.8:.5});cl.parent=r;cl.position.y=_rz?_rz[2]/2:c.k==='t'?c.th/2:.45;cl.isVisible=false;cl.checkCollisions=true;placeChair(c)});sunList()}
/* Meubles posés par le logiciel (chaises de départ, banc d'un espace) : identifiant → état. Tant qu'aucun n'a été touché, ils sont refaits pour la nouvelle salle ;
   tout le reste est le mobilier de l'utilisateur : gardé quand la salle change (avant : effacé et remplacé par trois chaises) */
let POSES=null;const oublierPoses=()=>{POSES=null},etatMeuble=({_n,...c})=>JSON.stringify(c),noterPoses=L=>L.forEach(c=>(POSES||(POSES=new Map())).set(c.id,etatMeuble(c)));
function meublesNouvelleSalle(){if(!POSES||![...POSES].every(([id,t])=>EXPO.meubles.some(c=>c.id===id&&etatMeuble(c)===t)))return;
  const siens=EXPO.meubles.filter(c=>!POSES.has(c.id));defChairs();ramenerDansLaSalle(EXPO.meubles);/* une chaise de départ peut tomber dans une cloison */EXPO.remplacer({meubles:[...siens,...EXPO.meubles.filter(c=>siens.every(o=>Math.hypot(o.x-c.x,o.z-c.z)>rayonAuSol(o)+.4))]});POSES=new Map;noterPoses(EXPO.meubles.filter(c=>!siens.includes(c)))}
/* un meuble ou un cube qui était dans la salle et ne l'est plus revient à la place libre la plus proche ; renvoie leur nombre */
const rayonAuSol=o=>{if(EXPO.cubes.includes(o))return Math.hypot(o.w,o.d)/200;const [w,d]=o.k==='t'?[o.tw,o.sh==='round'?o.tw:o.td]:RZD(o);return o.sh==='round'?w/2:Math.hypot(w,d)/2};
function ramenerDansLaSalle(etaientDedans){const perdus=etaientDedans.filter(o=>(EXPO.meubles.includes(o)||EXPO.cubes.includes(o))&&!inRoom(o.x,o.z));if(!perdus.length)return 0;
  const {x0,x1,z0,z1}=bboxOf(SALLE.geo.pts),C=[];for(let x=x0+.3;x<x1;x+=.3)for(let z=z0+.3;z<z1;z+=.3)if(inRoom(x,z))C.push([x,z]);
  perdus.forEach(o=>{const r=rayonAuSol(o),autres=[...EXPO.meubles,...EXPO.cubes].filter(q=>q!==o&&(!perdus.includes(q)||q._ok)),L=C.map(([x,z])=>[Math.hypot(x-o.x,z-o.z),x,z]).sort((a,b)=>a[0]-b[0]),
      tient=([,x,z])=>[[r,0],[-r,0],[0,r],[0,-r]].every(([u,v])=>inRoom(x+u,z+v)),libre=([,x,z])=>autres.every(q=>Math.hypot(q.x-x,q.z-z)>=r+rayonAuSol(q)),
      q=L.find(c=>tient(c)&&libre(c))||L.find(tient)||L[0];if(q){o.x=q[1];o.z=q[2]}o._ok=1});
  perdus.forEach(o=>delete o._ok);return perdus.length}
/* Forme de la salle changée dans le plan 2D. À appeler avant ; rend la fonction à appeler une fois la salle refaite :
   salle entière déplacée : son mobilier la suit (sauf celui que la souris a déjà déplacé avec elle) ; mur, avancée ou pilier posé sur un objet : il revient à la place libre la plus proche. Un objet déjà dehors n'est pas touché */
function meublesEtSalle(){const P0=SALLE.geo.pts.map(p=>[...p]),L=[...EXPO.meubles,...EXPO.cubes],etat=()=>{const T=HL();return L.map(o=>inRoom(o.x,o.z)?2:auSol(o.x,o.z,T)?1:0)},av=etat(),solide=!!S.solid;
  return ()=>{const F=window._PXF,suivis=F&&F.suivis||new Set;if(F)F.suivis=null;
    const P=SALLE.geo.pts,d=[P[0][0]-P0[0][0],P[0][1]-P0[0][1]];
    if(!solide&&!S.solid&&P.length===P0.length&&Math.hypot(...d)>.001&&P.every((p,i)=>Math.hypot(p[0]-P0[i][0]-d[0],p[1]-P0[i][1]-d[1])<1e-6))L.forEach((o,i)=>{if(av[i]&&!suivis.has(o)){o.x=rd2(o.x+d[0]);o.z=rd2(o.z+d[1])}});
    const ap=etat(),n=ramenerDansLaSalle(L.filter((o,i)=>ap[i]<av[i]));
    if(n)notify(n>1?n+' meubles se trouvaient dans un mur ou hors de la salle : ils ont été déplacés à côté.':'Un meuble se trouvait dans un mur ou hors de la salle : il a été déplacé à côté.')}}
/* Ajouter ou dupliquer un objet : toujours par ici. Près d'un mur, dans une salle étroite ou devant une colonne, il tombait dehors, invisible : il se pose alors à la place libre la plus proche */
function poserMeuble(c){EXPO.meubles.push(c);ramenerDansLaSalle([c]);buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}}
function poserCube(b){EXPO.cubes.push(b);ramenerDansLaSalle([b]);selBlock(b)}
function dupliquerCube(b,d){const {_n,_s,...o}=b;poserCube({...structuredClone(o),id:'b'+Date.now(),x:+b.x+d,z:+b.z+d})}
function dupliquerMeuble(c,d){const {_n,...o}=c,n=structuredClone(o);n.id='c'+Date.now();n.x=+c.x+d;n.z=+c.z+d;poserMeuble(n)}
function defChairs(){if(S.solid){EXPO.remplacer({meubles:[]});return}const E=SALLE.geo.E,e=E.reduce((a,b)=>b.len>=a.len?b:a),f=(e,a)=>({id:'c'+Math.random(),x:e.m[0]+e.d[0]*a+e.n[0]*.4,z:e.m[1]+e.d[1]*a+e.n[1]*.4,ry:Math.atan2(-e.n[0],-e.n[1])});
  EXPO.remplacer({meubles:[f(e,-2.2),f(e,2.2)]});const e2=E.filter(x=>x!==e&&x.len>3).sort((a,b)=>b.len-a.len)[0];if(e2)EXPO.meubles.push(f(e2,0))}
const fillUI=()=>{$('dw').value=S.door.w||3.5;$('dwe').value=S.door.e+1;$('dwa').value=S.door.a;$('fcg').value=S.fc;$('ccw').value=S.chW;$('ccm').value=S.chM;$('pw').value=S.planW;$('pt').value=S.title||'';$('pa').value=S.about||'';$('pbc').value=(S.pb&&S.pb.c)||'#d2d2d2';$('pbh').value=Math.round(SKH()*100);$('pbt').value=S.pb?(S.pb.img?'':S.pb.t||'none'):'none';$('pn').value=S.artist||'';$('py').value=S.year||'';$('pe').value=contact();updTitle();
  doorM.albedoColor=col(sf('d').c);chW.albedoColor=col(S.chW);faTint();chM.albedoColor=col(S.chM)};
buildRoom();defChairs();POSES=new Map;noterPoses(EXPO.meubles);buildChairs();spawn();fillUI();


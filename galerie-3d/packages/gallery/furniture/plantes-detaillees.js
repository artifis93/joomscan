
/* ===== v146 : plantes d'intérieur détaillées (6 espèces), taille réglable, 10 pots design ===== */
/* accumulateur de géométrie : un seul maillage par matériau et par plante */
function pgAcc(){return {P:[],I:[],U:[]}}
function pgMesh(A,r,c,mat){if(!A.I.length)return null;const m=new BABYLON.Mesh('rzb',scene),vd=new BABYLON.VertexData(),N=[];BABYLON.VertexData.ComputeNormals(A.P,A.I,N);vd.positions=A.P;vd.indices=A.I;vd.normals=N;vd.uvs=A.U;vd.applyToMesh(m);m.parent=r;m.material=mat;m.metadata={chair:c};return m}
/* feuille : profil w(t), retombée, pli central, ondulation ; repère local : longueur +Z, largeur X, haut Y */
function pgBlade(A,M,L,W,wf,o){o=o||{};const nu=o.nu||6,nv=o.nv||14,dr=o.droop||0,fo=o.fold||0,wa=o.wave||0,cu=o.curl||0,base=A.P.length/3,tmp=BABYLON.Vector3.Zero();
  for(let j=0;j<=nv;j++){const t=j/nv,w=wf(t)*W/2;for(let i=0;i<=nu;i++){const u=i/nu*2-1,x=u*w,y=-dr*t*t*L+fo*Math.abs(u)*w-cu*u*u*w*.5+wa*Math.sin(t*18+u*2)*w*.08*Math.abs(u),z=t*L;
    BABYLON.Vector3.TransformCoordinatesFromFloatsToRef(x,y,z,M,tmp);A.P.push(tmp.x,tmp.y,tmp.z);A.U.push(u*.5+.5,t)}}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=base+j*(nu+1)+i,b=a+1,c2=a+nu+1,d=c2+1;A.I.push(a,c2,b,b,c2,d)}}
/* tube à rayon variable le long d'un chemin, section éventuellement côtelée f(θ,t) */
function pgTube(A,path,rf,seg,sf,vs){seg=seg||8;const n=path.length,base=A.P.length/3;let nrm0=null;
  for(let i=0;i<n;i++){const t=i/(n-1),p=path[i],tg=path[Math.min(n-1,i+1)].subtract(path[Math.max(0,i-1)]).normalize();
    if(!nrm0){nrm0=Math.abs(tg.y)<.9?BABYLON.Vector3.Cross(tg,V(0,1,0)).normalize():BABYLON.Vector3.Cross(tg,V(1,0,0)).normalize()}else{const b=BABYLON.Vector3.Cross(tg,nrm0);nrm0=BABYLON.Vector3.Cross(b,tg).normalize()}
    const bn=BABYLON.Vector3.Cross(tg,nrm0).normalize(),r=rf(t);for(let k=0;k<=seg;k++){const th=k/seg*6.2832,rr=r*(sf?sf(th,t):1),q=p.add(nrm0.scale(Math.cos(th)*rr)).add(bn.scale(Math.sin(th)*rr));A.P.push(q.x,q.y,q.z);A.U.push(k/seg,t*(vs||1))}}
  for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const a=base+i*(seg+1)+k,b=a+1,c2=a+seg+1,d=c2+1;A.I.push(a,b,c2,b,d,c2)}
  if(rf(1)>.002){const e=path[n-1],ci=A.P.length/3;A.P.push(e.x,e.y,e.z);A.U.push(.5,vs||1);const last=base+(n-1)*(seg+1);for(let k=0;k<seg;k++)A.I.push(last+k,last+k+1,ci)}}
/* tour (pot) : profil [[r,y],...] avec modulation angulaire */
function pgLathe(A,prof,seg,af,y0){const base=A.P.length/3;let acc=0;const vl=[0];for(let i=1;i<prof.length;i++){acc+=Math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1]);vl.push(acc)}
  prof.forEach((q,i)=>{for(let k=0;k<=seg;k++){const th=k/seg*6.2832,r=q[0]*(af?af(th,q[1]):1);A.P.push(Math.cos(th)*r,(y0||0)+q[1],Math.sin(th)*r);A.U.push(k/seg*3,vl[i])}});
  for(let i=0;i<prof.length-1;i++)for(let k=0;k<seg;k++){const a=base+i*(seg+1)+k,b=a+1,c2=a+seg+1,d=c2+1;A.I.push(a,c2,b,b,c2,d)}}
const pgM=(t,y,yaw,pitch,roll)=>BABYLON.Matrix.RotationYawPitchRoll(yaw||0,pitch||0,roll||0).multiply(BABYLON.Matrix.Translation(t.x,t.y,t.z));
/* textures de feuilles (nervures, brillance, bords) */
function pgLeafTex(k){return rzMat('pgl'+k,()=>{const W=256,H=512,c=cnv(W,H),x=c.getContext('2d'),D={
    lyrata:['#2c5a23','#3f7430','#b9d08f',.32],elastica:['#1f0a10','#3a1420','#8c2f35',.22],strelitzia:['#3a6838','#4f8048','#d8dca0',.45],kentia:['#3b6a2c','#4d7d36','#9ab86e',.5],sansev:['#3f5a3c','#6e8a62','#c4cfa8',.5],euph:['#4f6a45','#6d8a5c','#a9b98c',.55]}[k];
    const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,D[0]);g.addColorStop(1,D[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
    const R=rzRand(k.length*977);for(let i=0;i<5000;i++){x.fillStyle=`rgba(${R()<.5?'255,255,230':'0,20,0'},${R()*.05})`;x.fillRect(R()*W,R()*H,2+R()*5,2+R()*5)}
    if(k==='sansev'){for(let y=0;y<H;y+=4+R()*10){x.fillStyle=`rgba(${R()<.5?'210,220,190':'20,40,25'},${.12+R()*.2})`;x.fillRect(0,y,W,1+R()*4)}for(let i=0;i<12;i++){x.strokeStyle='rgba(30,50,30,.35)';x.lineWidth=2;x.beginPath();x.moveTo(i*W/12,0);x.lineTo(i*W/12,H);x.stroke()}
      const tg=x.createLinearGradient(0,H*.93,0,H);tg.addColorStop(0,'rgba(0,0,0,0)');tg.addColorStop(1,'#8a6d45');x.fillStyle=tg;x.fillRect(0,H*.93,W,H*.07)}
    else if(k==='euph'){for(let y=0;y<H;y+=10+R()*24){x.fillStyle=`rgba(230,236,200,${.08+R()*.14})`;x.beginPath();x.ellipse(W/2,y,W*.6,3+R()*7,0,0,7);x.fill()}}
    else{/* nervure centrale + secondaires */x.strokeStyle=D[2];x.lineWidth=k==='lyrata'?7:k==='elastica'?6:4;x.beginPath();x.moveTo(W/2,0);x.lineTo(W/2,H);x.stroke();
      const n=k==='lyrata'?9:k==='strelitzia'?46:k==='kentia'?0:18;x.lineWidth=k==='lyrata'?3:1.3;x.globalAlpha=k==='elastica'?.35:k==='strelitzia'?.22:.7;for(let i=1;i<=n;i++){const y=H*i/(n+1),dy=k==='strelitzia'?H*.04:k==='lyrata'?H*.12:H*.06;[-1,1].forEach(s=>{x.beginPath();x.moveTo(W/2,y);x.quadraticCurveTo(W/2+s*W*.25,y+dy*.5,W/2+s*W*.5,y+dy);x.stroke()})}
      if(k==='lyrata'){x.lineWidth=1;x.globalAlpha=.25;for(let i=0;i<90;i++){x.beginPath();const a=R()*W,b=R()*H;x.moveTo(a,b);x.lineTo(a+(R()-.5)*30,b+(R()-.5)*30);x.stroke()}}x.globalAlpha=1;
      const e=x.createLinearGradient(0,0,W,0);e.addColorStop(0,'rgba(0,0,0,.25)');e.addColorStop(.15,'rgba(0,0,0,0)');e.addColorStop(.85,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=e;x.fillRect(0,0,W,H)}
    if(k==='strelitzia'){/* déchirures typiques du strelitzia : fentes depuis les bords (alpha) */x.globalCompositeOperation='destination-out';for(let i=0;i<8;i++){const y=H*(.25+R()*.7),s=R()<.5?-1:1,len=W*(.18+R()*.3);x.lineWidth=2+R()*2;x.beginPath();x.moveTo(W/2+s*W*.5,y);x.lineTo(W/2+s*(W*.5-len),y-len*.35);x.stroke()}x.globalCompositeOperation='source-over'}
    const m=new BABYLON.PBRMaterial('pgl',scene);m.albedoTexture=TT(c);m.bumpTexture=TT(nrm(gry(256,rzN(256,3,24),0,255),.6),2,4);m.bumpTexture.level=.35;m.roughness=D[3];m.metallic=0;m.backFaceCulling=false;m.twoSidedLighting=true;m.environmentIntensity=.85;m.maxSimultaneousLights=12;
    if(k==='strelitzia'){m.albedoTexture.hasAlpha=true;m.useAlphaFromAlbedoTexture=true;m.transparencyMode=BABYLON.PBRMaterial.PBRMATERIAL_ALPHATEST;m.alphaCutOff=.5}
    m.subSurface.isTranslucencyEnabled=k!=='elastica'&&k!=='euph';m.subSurface.translucencyIntensity=.35;m.subSurface.tintColor=col('#6c9a3a');return m})}
const pgStemM=k=>rzMat('pgs'+k,()=>{const q=rzP(k==='kentia'?'#6b7a3e':k==='strelitzia'?'#6f7d55':k==='elastica'?'#5a3a2c':'#7b6a55',.7,0);const B=rzN(256,4,3,1,10);q.bumpTexture=TT(nrm(gry(256,B,0,255),1.6),1,3);q.bumpTexture.level=.5;q.maxSimultaneousLights=12;return q});
/* ----- espèces ----- */
const PGS={
  strelitzia:{n:'Oiseau de paradis',l:'Strelitzia nicolai',sz:2.6,pot:'cyl',w:.55},
  lyrata:{n:'Figuier lyre',l:'Ficus lyrata',sz:1.9,pot:'cannele',w:.5},
  sansevieria:{n:'Sansevière',l:'Sansevieria cylindrica',sz:1.1,pot:'cube',w:.32},
  elastica:{n:'Caoutchouc',l:'Ficus elastica Burgundy',sz:1.6,pot:'bol',w:.45},
  kentia:{n:'Palmier',l:'Kentia Howea forsteriana',sz:2.2,pot:'rotin',w:.6},
  euphorbia:{n:'Cactus',l:'Euphorbia ingens',sz:2.0,pot:'colonne',w:.4},
  olivier:{n:'Olivier',sz:2.3,pot:'beton0',w:.5},ficus:{n:'Ficus',sz:2.3,pot:'beton0',w:.5}};
function pgPlant(r,c,top,rIn,H){const R=rzRand(c.seed||(c.seed=(Math.random()*1e9)|0)),k=c.v,L=pgAcc(),S=pgAcc(),EX=pgAcc(),s=H/2;
  const up=V(0,1,0),O=V(0,top,0);
  if(k==='strelitzia'){/* touffes de pétioles en éventail, grandes feuilles-pagaies déchirées */const cl=3;for(let q=0;q<cl;q++){const a0=q/cl*6.283+R(),cx=Math.cos(a0)*rIn*.35,cz=Math.sin(a0)*rIn*.35,fan=a0+1.57+R()*.6,nl=4+((R()*3)|0);
      EX.P.length;const st=[V(cx,top-.02,cz),V(cx,top+.12*s,cz)];pgTube(EX,st,t=>.05*s*(1-.3*t),10,(th,t)=>1+.06*Math.sin(th*9),1);
      for(let i=0;i<nl;i++){const sp=(i/(nl-1||1)-.5)*1.5+(R()-.5)*.2,el=1.25-Math.abs(sp)*.45+(R()-.5)*.1,len=(.48+R()*.18)*H*(1-Math.abs(sp)*.25),d=V(Math.cos(fan)*Math.sin(sp)*Math.cos(el),Math.sin(el),Math.sin(fan)*Math.sin(sp)*Math.cos(el)).normalize(),b0=V(cx,top+.1*s,cz),pts=[];
        for(let j=0;j<=10;j++){const t=j/10;pts.push(b0.add(d.scale(len*t)).add(V(0,-.04*t*t*len,0)))}pgTube(S,pts,t=>.022*s*(1-.45*t),7);
        const tip=pts[10],dir=pts[10].subtract(pts[8]).normalize(),yaw=Math.atan2(dir.x,dir.z),pit=-Math.asin(Math.max(-1,Math.min(1,dir.y)));pgBlade(L,pgM(tip,0,yaw,pit,(R()-.5)*.8),(.5+R()*.25)*H*.55,.36*s*(.8+R()*.3),t=>Math.pow(Math.sin(Math.PI*Math.min(1,t*1.02)),.55)*(t<.06?t/.06*.6+.4:1),{droop:.12+R()*.15,fold:.25,wave:1,nv:16,nu:8})}}
    /* fleur bleu et blanc en bec d'oiseau, au cœur d'une touffe */const fb=V(0,top+H*.42,0);pgTube(EX,[fb,fb.add(V(.05,.03,0)),fb.add(V(.16*s,.05*s,0))],t=>.03*s*(1-t*.85),8)}
  else if(k==='lyrata'||k==='elastica'){/* tiges dressées, feuilles alternes en spirale */const ns=k==='lyrata'?3:2,LY=k==='lyrata';
    for(let q=0;q<ns;q++){const a0=q/ns*6.283+R()*.5,off=V(Math.cos(a0)*rIn*.25,0,Math.sin(a0)*rIn*.25),hh=H*(q?.72+R()*.2:.98),lean=V(Math.cos(a0)*.12,1,Math.sin(a0)*.12).normalize(),pts=[];for(let j=0;j<=12;j++){const t=j/12;pts.push(O.add(off).add(lean.scale(hh*t)).add(V((R()-.5)*.02,0,(R()-.5)*.02)))}
      pgTube(S,pts,t=>(LY?.03:.022)*s*(1-.6*t)+.006,8);const nl=LY?Math.round(12+hh*7):Math.round(12+hh*8),st0=LY?.18:.12;
      for(let i=0;i<nl;i++){const t=st0+(1-st0)*i/(nl-1),p=pts[Math.min(12,Math.round(t*12))],yaw=i*2.4+a0+(R()-.5)*.5,young=t>.9,len=(LY?.42:.34)*(young?.6:1)*(.85+R()*.3)*Math.min(1.25,Math.max(.85,Math.sqrt(s))),pit=young?-.9:-.25-R()*.4+(1-t)*.3;
        const pet=p.add(V(Math.sin(yaw)*.05,.02,Math.cos(yaw)*.05));pgTube(S,[p,pet],()=>.006,5);
        pgBlade(L,pgM(pet,0,yaw,pit,(R()-.5)*1.1),len,len*(LY?.8:.56),LY?(t=>{const w=t<.72?.28+.72*Math.pow(Math.sin(t/.72*1.5708),.8):Math.sqrt(Math.max(0,1-Math.pow((t-.72)/.28,2)));return w*(1-.12*Math.exp(-Math.pow((t-.42)/.1,2)))}):(t=>Math.pow(Math.sin(Math.PI*t),.75)*(t>.92?1-(t-.92)*4:1)),{droop:LY?.18:.1,fold:LY?.1:.18,wave:LY?2:0,curl:LY?.25:0,nu:8,nv:12})}
      if(!LY){const tp=pts[12];pgTube(EX,[tp,tp.add(lean.scale(.1*s))],t=>.012*(1-t*.9),8)}}}
  else if(k==='sansevieria'){/* tiges cylindriques en éventail, pointues et cerclées */const n=14+((R()*6)|0);for(let i=0;i<n;i++){const fan=(i%2?1.2:0)+R()*.3;const sp=(i/(n-1)-.5)*1.3+(R()-.5)*.15,len=H*(.55+R()*.45)*(1-Math.abs(sp)*.3),d=V(Math.cos(fan)*Math.sin(sp)*.5,1,Math.sin(fan)*Math.sin(sp)*.5).normalize(),b=O.add(V(Math.cos(fan)*sp*rIn*.5,0,Math.sin(fan)*sp*rIn*.5)),bend=V((R()-.5)*.1,0,(R()-.5)*.1),pts=[];
      for(let j=0;j<=14;j++){const t=j/14;pts.push(b.add(d.scale(len*t)).add(bend.scale(t*t*len)))}pgTube(L,pts,t=>Math.max(.0015,.024*Math.min(1.3,Math.max(.9,s))*(t<.85?1-.15*t:(1-t)/.15*.87)),10,null,1)}}
  else if(k==='kentia'){/* stipes fins, palmes arquées à folioles retombantes */const nf=9+((R()*4)|0);for(let i=0;i<nf;i++){const yaw=i*2.4+R()*.4,el=1.38-R()*.4,len=H*(.8+R()*.25),o2=V(Math.cos(yaw)*rIn*.15,0,Math.sin(yaw)*rIn*.15),hd=V(Math.sin(yaw),0,Math.cos(yaw)),pts=[];
      for(let j=0;j<=16;j++){const t=j/16;pts.push(O.add(o2).add(hd.scale(Math.cos(el)*len*t+.08*len*t*t)).add(V(0,Math.sin(el)*len*t-.55*len*t*t*Math.cos(el)*1.6,0)))}pgTube(S,pts,t=>.011*Math.min(1.4,s)*(1-.7*t)+.002,6);
      for(let j=6;j<16;j++)for(let h2=0;h2<3;h2++){const t=(j+h2/3)/16,p=BABYLON.Vector3.Lerp(pts[j],pts[j+1],h2/3),tg=pts[j+1].subtract(pts[j]).normalize(),sd=BABYLON.Vector3.Cross(tg,up).normalize(),ll=len*.28*Math.sin(Math.PI*Math.min(1,(t-.3)/.72))+.04;
        [-1,1].forEach(sg=>{const dir=sd.scale(sg).add(tg.scale(.55)).add(V(0,-.35-t*.5,0)).normalize(),yaw2=Math.atan2(dir.x,dir.z),pit2=-Math.asin(dir.y);pgBlade(L,pgM(p,0,yaw2,pit2,sg*.6),ll,.03*Math.min(1.3,s),t=>Math.pow(Math.sin(Math.PI*t),.6),{droop:.25,fold:.6,nu:2,nv:6})})}}}
  else if(k==='euphorbia'){/* tronc court et bras en candélabre, côtes ondulées, épines */const tr=[];for(let j=0;j<=6;j++)tr.push(O.add(V(0,H*.32*j/6,0)));pgTube(EX,tr,t=>.11*Math.max(.9,s)*(1-.2*t),14,(th,t)=>1+.04*Math.sin(th*7),2);
    const ribs=4,sf=(th,t)=>(.6+.4*Math.pow(Math.abs(Math.cos(th*ribs/2)),.5))*(1+.06*Math.sin(t*46)),sp=[],nb=7+((R()*4)|0);
    for(let i=0;i<nb;i++){const a=i/nb*6.283+R()*.4,hd=V(Math.cos(a),0,Math.sin(a)),y0=H*(.22+R()*.12),p0=O.add(V(0,y0,0)),out=.18*s+R()*.16*s,hv=H*(.98-y0/H)-R()*H*.4,pts=[];
      for(let j=0;j<=18;j++){const t=j/18,u=Math.min(1,t*3.2),bx=out*Math.sin(u*1.5708),by=t<.3?out*.7*(1-Math.cos(u*1.5708)):out*.7+(hv-out*.7)*(t-.3)/.7;pts.push(p0.add(hd.scale(bx)).add(V(0,by,0)))}
      const rad=.06*Math.max(.9,s)*(.85+R()*.3);pgTube(L,pts,t=>rad*(t>.93?Math.sqrt(Math.max(.05,(1-t)/.07)):1)*(t<.08?1.2:1),ribs*6,sf,3);
      for(let j=4;j<18;j+=1)for(let rb=0;rb<ribs;rb++){const p=pts[j],tg=pts[j+1].subtract(p).normalize(),n0=Math.abs(tg.y)<.9?BABYLON.Vector3.Cross(tg,up).normalize():V(1,0,0),bn=BABYLON.Vector3.Cross(tg,n0),th=rb/ribs*6.2832,dir=n0.scale(Math.cos(th)).add(bn.scale(Math.sin(th)));sp.push([p.add(dir.scale(rad*1.02)),dir])}}
    const spine=BABYLON.MeshBuilder.CreateCylinder('rzb',{diameterTop:0,diameterBottom:.006,height:.018,tessellation:4},scene);spine.parent=r;spine.material=rzMat('spine',()=>rzP('#3b2a1e',.6,0));spine.metadata={chair:c};const M=[],q=new BABYLON.Quaternion();
    sp.forEach(([p,d])=>{[-.4,.4].forEach(a=>{const dd=d.add(V(0,a,0)).normalize();BABYLON.Quaternion.FromUnitVectorsToRef(up,dd,q);M.push(...BABYLON.Matrix.Compose(V(1,1,1),q,p.add(dd.scale(.009))).m)})});if(M.length)spine.thinInstanceSetBuffer('matrix',new Float32Array(M),16)}
  const lk=k==='sansevieria'?'sansev':k==='euphorbia'?'euph':k;pgMesh(L,r,c,pgLeafTex(lk));pgMesh(S,r,c,pgStemM(k));
  pgMesh(EX,r,c,k==='euphorbia'?pgLeafTex('euph'):k==='elastica'?rzMat('sheath',()=>rzP('#b0303a',.35,0,{subSurface:undefined})):k==='strelitzia'&&EX.P.length?rzMat('strf',()=>{const m=rzP('#6f7d55',.7,0);return m}):pgStemM(k));
  if(k==='strelitzia'){/* fleur : spathe gris-bleu et pétales orangés */const fb=V(.16*s,top+H*.42+.05*s,0),sp=BABYLON.MeshBuilder.CreateCylinder('rzb',{diameterTop:0,diameterBottom:.05*s,height:.22*s,tessellation:10},scene);sp.parent=r;sp.position=fb.add(V(.08*s,0,0));sp.rotation.z=-1.35;sp.material=rzMat('spath',()=>rzP('#4a4f6b',.5,0));sp.metadata={chair:c};
    for(let i=0;i<4;i++){const pe=BABYLON.MeshBuilder.CreateCylinder('rzb',{diameterTop:0,diameterBottom:.02*s,height:.14*s,tessellation:6},scene);pe.parent=r;pe.position=fb.add(V(.05*s+i*.02*s,.05*s,(i-1.5)*.015));pe.rotation.z=-.4+i*.1;pe.rotation.x=(i-1.5)*.2;pe.material=rzMat(i%2?'petw':'peto',()=>rzP(i%2?'#ecebe6':'#e6eef5',.5,0));pe.metadata={chair:c}}}}
/* ----- 10 pots design ----- */
const PGP={cyl:'Cylindre béton ciré',cone:'Cône terrazzo',bol:'Coupe grès noir',cube:'Cube blanc laqué',cannele:'Vase cannelé sable',oeuf:'Œuf céramique céladon',colonne:'Colonne anthracite',tripode:'Vasque sur trépied chêne',corten:'Bac acier Corten',rotin:'Panier tressé naturel'};
const pgPotM=k=>rzMat('pot_'+k,()=>{let m;switch(k){
  case 'cyl':{m=rzP('#c7c4bf',.55,0);const t=PC.polished||(PC.polished=PRE.polished());m.albedoTexture=TT(t[0],.5,.5);m.albedoColor=col('#d0ccc6');m.bumpTexture=TT(nrm(cp(t[1]),1),.5,.5);m.bumpTexture.level=.3;break}
  case 'cone':{m=rzP('#e8e3da',.3,0);const t=PC.terrazzo||(PC.terrazzo=PRE.terrazzo());m.albedoTexture=TT(t[0],.6,.6);break}
  case 'bol':{m=rzP('#1c1b1a',.75,0);m.albedoTexture=TT(grain('#1e1d1b',2600,.35,1.4),2,1);m.bumpTexture=TT(nrm(gry(256,rzN(256,3,30),0,255),1.2),2,1);m.bumpTexture.level=.4;break}
  case 'cube':{m=rzP('#f4f3ef',.12,0);m.clearCoat.isEnabled=true;m.clearCoat.intensity=.8;break}
  case 'cannele':{m=rzP('#e2d6c4',.8,0);m.albedoTexture=TT(grain('#e3d7c5',2200,.18,1),2,1);break}
  case 'oeuf':{m=rzP('#a9b9a3',.18,0);m.clearCoat.isEnabled=true;m.clearCoat.intensity=1;m.albedoTexture=TT(grain('#a8b8a2',900,.12,2),1,1);break}
  case 'colonne':{m=rzP('#3a3b3d',.7,0);const t=PC.concrete||(PC.concrete=PRE.concrete());m.albedoTexture=TT(t[0],.6,.6);m.albedoColor=col('#55575a');break}
  case 'tripode':{m=rzP('#e9e6df',.4,0);break}
  case 'corten':{const S2=256,A=rzN(S2,5,4),B=rzN(S2,3,22),c2=toC(S2,i=>{const v=A[i],w=B[i];return [rzClamp(140+v*80+w*25),rzClamp(70+v*45),rzClamp(35+v*20)]});m=rzP('#e2c9bb',.85,.15);m.albedoTexture=TT(c2,1,1);m.bumpTexture=TT(nrm(gry(S2,B,0,255),1.5),1,1);m.bumpTexture.level=.5;break}
  case 'rotin':{const W2=256,c2=cnv(W2,W2),x=c2.getContext('2d');x.fillStyle='#d9c09a';x.fillRect(0,0,W2,W2);for(let y=0;y<W2;y+=16)for(let xx=0;xx<W2;xx+=16){const o=((y/16+xx/16)%2);const g=x.createLinearGradient(xx,y,o?xx+16:xx,o?y:y+16);g.addColorStop(0,'#b0905f');g.addColorStop(.5,'#efdcb8');g.addColorStop(1,'#b0905f');x.fillStyle=g;x.fillRect(xx+1,y+1,14,14)}
    m=rzP('#e6d3b0',.8,0);m.albedoTexture=TT(c2,6,6);m.bumpTexture=TT(nrm(cp(c2),2.5),6,6);m.bumpTexture.level=.8;break}
  default:{m=rzP('#9d9a94',.85,0);const t=PC.concrete||(PC.concrete=PRE.concrete());m.albedoTexture=TT(t[0],.5,.5);m.albedoColor=col('#b4b0a9')}}
  m.maxSimultaneousLights=12;return m});
function pgPot(r,c,k,ps){const A=pgAcc(),B=pgAcc(),add=(acc,mat)=>{const m=pgMesh(acc,r,c,mat);if(m)m.receiveShadows=true;return m};let top,ri,H;const wood=()=>rzMat('oakleg',()=>{const q=rzP('#b08a5a',.55,0);const t=PC.wood||(PC.wood=PRE.wood&&PRE.wood());if(t&&t[0])q.albedoTexture=TT(t[0],.3,1);return q});
  const lip=(R0,H0,th)=>[[R0,H0],[R0-th*.3,H0+.004],[R0-th,H0],[R0-th,H0-.05]];
  switch(k){case 'cyl':H=.55*ps;{const R0=.27*ps;pgLathe(A,[[0,.012],[R0-.012,.012],[R0-.02,0],[R0-.006,.006],[R0,.03],[R0,H],...lip(R0,H,.025)],56)}top=H-.05;ri=.25*ps;break;
    case 'cone':H=.6*ps;{const R0=.32*ps;pgLathe(A,[[0,0],[.17*ps,0],[.175*ps,.02],[R0,H],...lip(R0,H,.02)],56)}top=H-.05;ri=.29*ps;break;
    case 'bol':H=.36*ps;{const R0=.4*ps,p=[[0,0],[.14*ps,0]];for(let i=1;i<=10;i++){const t=i/10;p.push([.14*ps+(R0-.14*ps)*Math.sin(t*1.5708),H*(1-Math.cos(t*1.5708))])}pgLathe(A,[...p,...lip(R0,H,.022)],64)}top=H-.05;ri=.37*ps;break;
    case 'cube':H=.5*ps;{const w=.46*ps,t=.016;[[0,w/2-t/2,w,t],[0,-w/2+t/2,w,t],[w/2-t/2,0,t,w],[-w/2+t/2,0,t,w]].forEach(([x,z,a,b])=>{const m=Box({width:a,height:H,depth:b},'rzb');m.parent=r;m.position.set(x,H/2,z);m.material=pgPotM(k);m.metadata={chair:c}});const bt=Box({width:w-.03,height:.02,depth:w-.03},'rzb');bt.parent=r;bt.position.y=.012;bt.material=rzMat('potsh',()=>rzP('#0e0e0e',1,0));bt.metadata={chair:c};top=H-.04;ri=w/2-.02}break;
    case 'cannele':H=.62*ps;{const R0=.27*ps;pgLathe(A,[[0,0],[.2*ps,0],[.21*ps,.03],[R0,H*.55],[R0*.96,H],...lip(R0*.96,H,.02)],96,(th,y)=>y<H-.01?1-.045*(.5+.5*Math.cos(th*28)):1)}top=H-.05;ri=.24*ps;break;
    case 'oeuf':H=.62*ps;{const p=[];for(let i=0;i<=16;i++){const t=i/16,a=t*Math.PI*.82,rr=.3*ps*Math.sin(a)*(1-.12*t),y=H*(1-Math.cos(a))/(1-Math.cos(Math.PI*.82));p.push([Math.max(0,rr),y])}const RT=p[p.length-1][0];pgLathe(A,[...p,...lip(RT,H,.02)],64)}top=H-.05;ri=.18*ps;break;
    case 'colonne':H=.95*ps;{const R0=.19*ps;pgLathe(A,[[0,0],[R0,0],[R0,.04],[R0*.96,.05],[R0*.96,H-.03],[R0,H-.02],[R0,H],...lip(R0,H,.02)],48)}top=H-.05;ri=.17*ps;break;
    case 'tripode':{const lh=.32*ps,R0=.34*ps,bh=.26*ps;H=lh+bh;const p=[[0,lh],[.12*ps,lh]];for(let i=1;i<=8;i++){const t=i/8;p.push([.12*ps+(R0-.12*ps)*Math.sin(t*1.5708),lh+bh*(1-Math.cos(t*1.5708))])}pgLathe(A,[...p,...lip(R0,H,.02)],64);
      const lg=pgAcc();for(let i=0;i<3;i++){const a=i*2.094,u=V(Math.cos(a),0,Math.sin(a));pgTube(lg,[u.scale(.3*ps),u.scale(.2*ps).add(V(0,lh*.6,0)),u.scale(.14*ps).add(V(0,lh+.06,0))],t=>.018*ps*(1-.3*t),10)}pgMesh(lg,r,c,wood());top=H-.05;ri=.31*ps}break;
    case 'corten':H=.62*ps;{const w=.42*ps,t=.008;[[0,w/2-t/2,w,t],[0,-w/2+t/2,w,t],[w/2-t/2,0,t,w],[-w/2+t/2,0,t,w]].forEach(([x,z,a,b])=>{const m=Box({width:a,height:H,depth:b},'rzb');m.parent=r;m.position.set(x,H/2,z);m.material=pgPotM(k);m.metadata={chair:c}});top=H-.05;ri=w/2-.01}break;
    case 'rotin':H=.5*ps;{const R0=.3*ps;pgLathe(A,[[0,0],[.24*ps,0],[.26*ps,.03],[R0,H],[R0-.025,H],[R0-.025,H-.05]],64);pgTube(B,[...Array(49).keys()].map(i=>V(Math.cos(i/48*6.2832)*(R0-.012),H,Math.sin(i/48*6.2832)*(R0-.012))),()=>.016*ps,8);add(B,pgPotM('rotin'))}top=H-.05;ri=.27*ps;break;
    default:H=.62;pgLathe(A,[[0,0],[.24,0],[.31,H],...lip(.31,H,.02)],48);top=.58;ri=.28}
  /* faces orientées vers l'extérieur (sinon la paroi avant est masquée et l'on voit l'intérieur du pot) */for(let i=0;i<A.I.length;i+=3){const t=A.I[i+1];A.I[i+1]=A.I[i+2];A.I[i+2]=t}
  add(A,pgPotM(k));
  /* terreau et paillage de galets */const so=BABYLON.MeshBuilder.CreateDisc('rzb',{radius:ri*(k==='cube'||k==='corten'?1.4:1),tessellation:k==='cube'||k==='corten'?4:36},scene);so.parent=r;so.rotation.x=Math.PI/2;if(k==='cube'||k==='corten')so.rotation.y=Math.PI/4;so.position.y=top;so.material=rzMat('soil',()=>{const q=rzP('#3a2d22',1,0);q.albedoTexture=TT(grain('#3b2e24',3000,.5,1),3,3);return q});so.metadata={chair:c};
  const pb=BABYLON.MeshBuilder.CreateSphere('rzb',{diameter:.022,segments:5},scene);pb.parent=r;pb.material=rzMat('pebble',()=>rzP('#9c968c',.65,0));pb.metadata={chair:c};const R=rzRand((c.seed||1)+7),M=[],q=new BABYLON.Quaternion();
  for(let i=0;i<Math.round(ri*ri*900);i++){const a=R()*6.283,rr=Math.sqrt(R())*ri*.95,x=Math.cos(a)*rr,z=Math.sin(a)*rr;if(k==='cube'||k==='corten'){if(Math.abs(x)>ri||Math.abs(z)>ri)continue}const s=.6+R()*.9;BABYLON.Quaternion.FromEulerAnglesToRef(R()*3,R()*3,R()*3,q);M.push(...BABYLON.Matrix.Compose(V(s*1.3,s*.6,s),q,V(x,top+.006,z)).m)}
  pb.thinInstanceSetBuffer('matrix',new Float32Array(M),16);return {top,ri,H}}
/* olivier et ficus : arbre détaillé (pgArbre) ; les autres : pgPlant. Un ancien fichier sans modèle garde l'olivier d'origine (rzTree). */
function rzPlant(r,c){if(c.v==='olivier'||c.v==='ficus')return pgArbre(r,c);const sp=PGS[c.v]?c.v:'olivier',P=PGS[sp],sz=Math.max(.4,Math.min(4.5,c.sz||P.sz)),pk=c.pot||P.pot;
  if(sp==='olivier'||sp==='ficus'){const t=new BABYLON.TransformNode('pg',scene);t.parent=r;const f=sz/P.sz;t.scaling.set(f,f,f);rzTree(t,c);if(pk!=='beton0'){t.getChildMeshes().slice(0,2).forEach(m=>m.dispose());const pot=new BABYLON.TransformNode('pg',scene);pot.parent=r;const q=pgPot(pot,c,pk,1);pot.scaling.y=.58*f/q.top}t.getChildMeshes().forEach(m=>m.metadata={chair:c});return}
  const ps=Math.max(.7,Math.min(1.35,.55+sz*.2)),q=pgPot(r,c,pk,ps),H=Math.max(.3,sz-q.top);pgPlant(r,c,q.top,q.ri,H)}
RZC.tr.vs=Object.fromEntries(Object.entries(PGS).map(([k,v])=>[k,[k==='elastica'?'#3a1420':'#4f7d44',v.n]]));RZC.tr.v='strelitzia';RZK.tr=rzPlant;
RZT.tr=c=>{const P=PGS[c.v]||PGS.olivier,sz=c.sz||P.sz,w=Math.max(.6,P.w*sz*(c.v==='strelitzia'||c.v==='kentia'?1:.9));return [w,w,sz]};
/* réglages : pot et taille de la plante sélectionnée */
{const s=document.getElementById('rzop');if(s&&!document.getElementById('pgpot')){const w=document.createElement('span');w.id='pgop';w.style.cssText='display:contents';
  w.innerHTML='<label id="pgpl">Pot<select id="pgpot">'+Object.entries(PGP).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')+'</select></label><label id="pgsl">Hauteur (m)<input id="pgsz" type="range" min="0.5" max="4" step="0.05" style="width:7em"><output id="pgso" style="min-width:3em"></output></label>';s.appendChild(w);
  const g=$,rb=buildChairs;
  g('pgpot').onchange=e=>{if(CHOIX.meuble&&CHOIX.meuble.k==='tr'){CHOIX.meuble.pot=e.target.value;rb()}};g('pgsz').oninput=e=>{g('pgso').textContent=(+e.target.value).toFixed(2).replace('.',',')+' m'};g('pgsz').onchange=e=>{if(CHOIX.meuble&&CHOIX.meuble.k==='tr'){CHOIX.meuble.sz=+e.target.value;rb()}};
  g('rzv').addEventListener('change',()=>{if(CHOIX.meuble&&CHOIX.meuble.k==='tr'){const P=PGS[CHOIX.meuble.v];if(P){CHOIX.meuble.sz=P.sz;CHOIX.meuble.pot=P.pot;rb();rzSel()}}})}}
RZF.push(c=>{const t=c&&c.k==='tr',g=$;if(!g('pgpl'))return;g('pgpl').hidden=!t;g('pgsl').hidden=!t;if(t){const P=PGS[c.v]||PGS.olivier;g('pgpot').value=c.pot||P.pot;g('pgsz').value=c.sz||P.sz;g('pgso').textContent=(+(c.sz||P.sz)).toFixed(2).replace('.',',')+' m';
  [...g('pgpot').options].forEach(o=>o.hidden=false);const b=g('pgpot').querySelector('option[value="beton0"]');if(!b&&PGS[c.v]&&PGS[c.v].pot==='beton0'){const o=document.createElement('option');o.value='beton0';o.textContent='Pot béton d\'origine';g('pgpot').prepend(o);g('pgpot').value=c.pot||'beton0'}}});
/* onglet Mobilier : une tuile par plante */
{const tl=document.querySelector('section.tp[data-t="mobilier"] .tiles');if(tl&&!document.getElementById('pgtl')){const ico='<path d="M8 21h8l1-6H7zM12 15V5M12 9q-4-1-5-5M12 7q4-1 5-4M12 11q3 0 5-3"/>';
  const hd=document.createElement('div');hd.id='pgtl';hd.style.cssText='grid-column:1/-1;font-size:12px;opacity:.75;margin:8px 0 2px';hd.textContent='Plantes d\'intérieur';tl.appendChild(hd);
  ['strelitzia','lyrata','sansevieria','elastica','kentia','euphorbia'].forEach(k=>{const b=document.createElement('button');b.className='tile';b.type='button';const nm=PGS[k].n;b.title=nm+' — hauteur et pot réglables';b.dataset.kw='plante '+PGS[k].l/* le nom savant reste trouvé par la recherche */;
    b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+ico+'</svg><span>'+nm+'</span>';
    b.onclick=()=>{try{const VT=viewTarget(),e=VT.e,a=VT.a;let x=e.m[0]+e.d[0]*a+e.n[0]*1.1,z=e.m[1]+e.d[1]*a+e.n[1]*1.1;if(!rzFree(x,z,.7)){const C=rzCenter();for(let i=0;i<40;i++){const X=C.cx+(Math.random()-.5)*6,Z=C.cz+(Math.random()-.5)*6;if(rzFree(X,Z,.8)){x=X;z=Z;break}}}const c={id:'c'+Date.now(),k:'tr',v:k,sz:PGS[k].sz,pot:PGS[k].pot,x,z,ry:Math.random()*6.28};poserMeuble(c);notify(PGS[k].n+' ajouté : réglez sa hauteur et son pot dans la barre de l\'objet.')}catch(e){signale('plante',e)}};tl.appendChild(b)})}}

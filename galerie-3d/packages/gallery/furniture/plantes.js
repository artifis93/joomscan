
/* ===== v147 : arbres feuillus réalistes (feuilles attachées aux rameaux), chaises, ombres, canapé, formes 3D importées sur socle ===== */
/* -- 1. Olivier et ficus : tronc, charpentières, rameaux, feuilles portées par les rameaux -- */
function pgTreeLeafMesh(r,c,k){const A=pgAcc(),O=k==='olivier';pgBlade(A,BABYLON.Matrix.Identity(),1,1,O?(t=>Math.pow(Math.sin(Math.PI*t),.65)*(t<.08?.6+t*5:1)):(t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.78)),.85)),{nu:O?2:4,nv:O?5:7,droop:O?.05:.12,fold:O?.25:.18});
  const m=pgMesh(A,r,c,rzMat('tleaf'+k,()=>{const W=64,H=128,cv=cnv(W,H),x=cv.getContext('2d'),g=x.createLinearGradient(0,0,W,0);
    if(O){g.addColorStop(0,'#7d8a68');g.addColorStop(.5,'#94a07e');g.addColorStop(1,'#6f7c5c')}else{g.addColorStop(0,'#2f5a26');g.addColorStop(.5,'#3f7232');g.addColorStop(1,'#2b5223')}x.fillStyle=g;x.fillRect(0,0,W,H);x.strokeStyle=O?'rgba(220,226,200,.55)':'rgba(170,200,120,.6)';x.lineWidth=2;x.beginPath();x.moveTo(W/2,0);x.lineTo(W/2,H);x.stroke();
    const q=new BABYLON.PBRMaterial('tl',scene);q.albedoTexture=TT(cv);q.roughness=O?.62:.3;q.metallic=0;q.backFaceCulling=false;q.twoSidedLighting=true;q.environmentIntensity=.85;q.maxSimultaneousLights=12;q.subSurface.isTranslucencyEnabled=true;q.subSurface.translucencyIntensity=.3;q.subSurface.tintColor=col(O?'#a8b088':'#6c9a3a');return q}));
  return m}
function pgTree(r,c,top,rIn,H){const R=rzRand(c.seed||(c.seed=(Math.random()*1e9)|0)),O=c.v==='olivier',S=pgAcc(),TW=pgAcc(),s=H/2,up=V(0,1,0),M=[],COL=[];
  const LL=O?.075:.085,LW=O?.014:.042;
  const leaf=(p,d,sc,tint)=>{const u=Math.abs(d.y)>.95?V(1,0,0):up;const q=BABYLON.Quaternion.FromLookDirectionLH(d,u);const rl=BABYLON.Quaternion.RotationAxis(V(0,0,1),(R()-.5)*1.6);const qq=q.multiply(rl);M.push(...BABYLON.Matrix.Compose(V(LW*sc,LW*sc,LL*sc),qq,p).m);COL.push(...tint,1)};
  const twig=(p,d)=>{const len=(O?.16:.22)+R()*.12,pts=[p];let pp=p.clone(),dd=d.clone();for(let i=1;i<=4;i++){dd=dd.add(V((R()-.5)*.25,O?(R()-.45)*.15:-.12-R()*.12,(R()-.5)*.25)).normalize();pp=pp.add(dd.scale(len/4));pts.push(pp.clone())}pgTube(TW,pts,t=>.0045*(1-.6*t),4);
    const n=O?9:7;for(let i=0;i<n;i++){const t=.15+.85*i/(n-1),a=Math.min(3,Math.floor(t*4)),f=t*4-a,pos=BABYLON.Vector3.Lerp(pts[a],pts[a+1],f),td=pts[a+1].subtract(pts[a]).normalize(),side=BABYLON.Vector3.Cross(td,up).normalize();
      const pair=O?[-1,1]:[i%2?1:-1];pair.forEach(sg=>{const ld=td.scale(O?.6:.4).add(side.scale(sg*(O?.7:.8))).add(V(0,O?.05:-.55,0)).add(V((R()-.5)*.7,(R()-.5)*.7,(R()-.5)*.7)).normalize(),sc=(.8+R()*.4)*(i===n-1?.75:1);
        const tint=O?(R()<.4?[1.12,1.14,1.1]:[.92,.95,.9]):(R()<.3?[1.15,1.2,1.05]:[.9+R()*.15,.95+R()*.1,.9]);leaf(pos.add(ld.scale(.004)),ld,sc,tint)})}
    if(!O||R()<.5)leaf(pp,dd,.8,O?[1,1,1]:[1.2,1.25,1.05])};
  const branch=(a,dir,len,rad,dep,maxd)=>{const pts=[a];let p0=a.clone(),d=dir.clone();const n=8;for(let i=1;i<=n;i++){d=d.add(V((R()-.5)*(O?.5:.25),(R()-.3)*.12-(O?dep*.015:dep*.03),(R()-.5)*(O?.5:.25))).normalize();p0=p0.add(d.scale(len/n));pts.push(p0.clone())}
    pgTube(S,pts,t=>rad*(1-.5*t),O&&dep===0?12:8,O&&dep===0?((th,t)=>1+.12*Math.sin(th*3+t*9)+.06*Math.sin(th*7)):null,len*2);
    if(dep<maxd){const k=dep===0?(O?4:4):3+((R()*2)|0);for(let j=0;j<k;j++){const st=pts[Math.round(n*(.4+R()*.55))],aa=R()*6.283,nd=d.scale(.8).add(V(Math.cos(aa)*(O?.75:.9),(O?.7:.45)+R()*.35-.1*dep,Math.sin(aa)*(O?.75:.9))).normalize();branch(st,nd,len*(.62+R()*.15),rad*.58,dep+1,maxd)}}
    if(dep>=maxd-1){const nt=dep===maxd?(O?8:9):4;for(let j=0;j<nt;j++){const t=.35+.65*j/(nt-1||1),i0=Math.min(n-1,Math.floor(t*n)),pp=BABYLON.Vector3.Lerp(pts[i0],pts[i0+1],t*n-i0),td=pts[i0+1].subtract(pts[i0]).normalize();
      twig(pp,td.scale(.5).add(V((R()-.5)*2,(O?.1:-.15)+(R()-.5)*.9,(R()-.5)*2)).normalize())}}};
  if(O){const nt=2+((R()*2)|0);for(let i=0;i<nt;i++){const a=i/nt*6.283+R(),d=V(Math.cos(a)*.22,1,Math.sin(a)*.22).normalize();branch(V(Math.cos(a)*.03,top-.02,Math.sin(a)*.03),d,H*.48,.05*Math.max(.8,s)*(i?.8:1),0,3)}}
  else{/* ficus : tiges tressées puis couronne retombante */const tr=[];for(let j=0;j<=10;j++){const t=j/10;tr.push(V(Math.cos(t*9)*.015,top-.02+H*.45*t,Math.sin(t*9)*.015))}pgTube(S,tr,t=>.03*Math.max(.8,s)*(1-.3*t),8,null,2);
    const tp=tr[10];for(let i=0;i<7;i++){const a=i/7*6.283+R()*.5;branch(tp,V(Math.cos(a)*.6,.8+R()*.3,Math.sin(a)*.6).normalize(),H*.34,.017,1,3)}}
  pgMesh(S,r,c,rzMat(O?'oBark':'fBark',()=>{const q=rzP(O?'#8a8072':'#9a8d7a',.92,0);const B=rzN(256,5,4,1,O?10:30);q.albedoTexture=TT(gry(256,B,O?95:140,O?205:215),1,1);q.albedoColor=col(O?'#b8ad9c':'#c2b8a6');q.bumpTexture=TT(nrm(gry(256,B,0,255),O?3:1.2),1,1);q.bumpTexture.level=O?1:.5;q.maxSimultaneousLights=12;return q}));
  pgMesh(TW,r,c,rzMat(O?'oTwig':'fTwig',()=>rzP(O?'#6f6a5a':'#6e6a50',.8,0)));
  const lm=pgTreeLeafMesh(r,c,O?'olivier':'ficus');if(lm&&M.length){lm.thinInstanceSetBuffer('matrix',new Float32Array(M),16);lm.thinInstanceSetBuffer('color',new Float32Array(COL),4);lm.thinInstanceRefreshBoundingInfo&&lm.thinInstanceRefreshBoundingInfo()}}
function pgArbre(r,c){const P=PGS[c.v],sz=Math.max(.6,Math.min(4.5,c.sz||P.sz)),pk=c.pot||P.pot,ps=Math.max(.7,Math.min(1.35,.55+sz*.2)),q=pgPot(r,c,pk,ps);pgTree(r,c,q.top,q.ri,Math.max(.4,sz-q.top))}

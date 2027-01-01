/* v137 : vignettes photoréalistes calculées par le moteur 3D (ombres douces, occlusion ambiante, lumière du jour par les fenêtres) */
const VIGNETTES=(()=>{
const SPR={eng:null,cv:null,q:[],busy:false,cache:{},pend:{},garder:()=>false};const SPRmain=(typeof scene!=='undefined')?scene:null;
function sprEngine(){if(SPR.eng)return SPR.eng;const c=document.createElement('canvas');c.width=960;c.height=600;c.style.cssText='position:fixed;left:-9999px;top:0;width:960px;height:600px';document.body.appendChild(c);SPR.cv=c;
  SPR.eng=new BABYLON.Engine(c,true,{preserveDrawingBuffer:true,stencil:true,antialias:true});SPR.eng.setHardwareScalingLevel(1);
  /* v139 : le moteur des vignettes ne doit jamais devenir le moteur « courant » de la galerie */try{const I=BABYLON.EngineStore.Instances,j=I.indexOf(SPR.eng);if(j>0){I.splice(j,1);I.unshift(SPR.eng)}}catch(e){signale('aperçu 3D',e)}return SPR.eng}
/* fenêtre fermée et vignettes finies : le second moteur 3D est arrêté et sa mémoire graphique rendue (les vignettes faites restent dans SPR.cache) ; il est recréé au besoin */
const sprFermer=()=>{if(!SPR.eng||SPR.busy||SPR.q.length||SPR.garder())return;const cv=SPR.cv,gl=cv.getContext('webgl2')||cv.getContext('webgl');SPR.eng.dispose();SPR.eng=SPR.cv=null;cv.remove();
  try{const x=gl&&gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();if(SPRmain&&!SPRmain.isDisposed)BABYLON.EngineStore._LastCreatedScene=SPRmain}catch(e){signale('aperçu 3D',e)}};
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
    for(let k=1;k<Q.length-1;k++)ind.push(...(sensTriangle(Q[0],Q[k],Q[k+1],N)<0?[o,o+k,o+k+1]:[o,o+k+1,o+k]))});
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
function sprPump(){if(SPR.busy||!SPR.q.length)return;SPR.busy=true;const job=SPR.q.shift();setTimeout(async()=>{let url=null;try{url=await sprOne(job.s,job.tint)}catch(e){signale('vignette',e)}if(url)SPR.cache[job.key]=url;delete SPR.pend[job.key];job.res(url);SPR.busy=false;sprPump();sprFermer()},16)}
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
/* vignettes en attente devenues inutiles : autre couleur choisie, fenêtre fermée */
const oublierVignettes=utile=>{SPR.q=SPR.q.filter(j=>utile(j)||(delete SPR.pend[j.key],j.res(null),false))};
/* garder(f) : f dit si le moteur des vignettes doit rester prêt (fenêtre ouverte) */
return {image:sprRender,oublier:oublierVignettes,fermer:sprFermer,garder:f=>{SPR.garder=f}}})();

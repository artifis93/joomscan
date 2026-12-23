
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
/* -- 2. Chaises : contreplaqué de chêne naturel (veinage marqué, cernes, finition mate satinée) -- */
{try{const S2=1024,G=rzN(S2,5,2,1,30),N=rzN(S2,3,10),F=rzN(S2,2,3,1,4),cv=toC(S2,i=>{const x=i%S2,ring=.5+.5*Math.sin((x/S2)*90+G[i]*22+F[i]*10),f=.8+.22*G[i]+.06*N[i]-.1*Math.pow(ring,6);return [rzClamp(206*f),rzClamp(170*f),rzClamp(124*f)]});
  chW.albedoTexture=TT(cv,1,1);chW.bumpTexture=TT(nrm(toC(S2,i=>{const x=i%S2,v=128+60*Math.sin((x/S2)*90+G[i]*22+F[i]*10)+30*N[i];return [v,v,v]}),.8),1,1);chW.bumpTexture.level=.25;chW.roughness=.58;chW.metallic=0;chW.environmentIntensity=.6;chW.clearCoat.isEnabled=false;chW.specularIntensity=.6;
  if(!S.chW||S.chW==='#8a5a45')S.chW='#ffffff';chW.albedoColor=col(S.chW);chM.roughness=.35;chM.albedoColor=col('#141416')}catch(e){console.warn('[Galerie3D] chaise',e)}}
/* sélection d'un meuble : liseré bleu au sol au lieu du contour 3D (qui produisait des ellipses et des étoiles sous les pots) */
{const OFF=m=>{try{if(!m._noOL){Object.defineProperty(m,'renderOutline',{get:()=>false,set:()=>{},configurable:true});m._noOL=1}}catch(e){signale('contour',e)}};
  const SR={c:undefined,m:null};APRES.meubles.push(()=>{SR.c=undefined;chN.forEach(n=>n.getChildMeshes().forEach(OFF))});const ringM=()=>rzMat('selring',()=>{const m=new BABYLON.StandardMaterial('sr',scene);m.disableLighting=true;m.emissiveColor=new BABYLON.Color3(.2,.45,1);m.alpha=.9;return m});
  scene.onBeforeRenderObservable.add(()=>{const c=(typeof selC!=='undefined')?selC:null;if(c===SR.c&&(!SR.m||!SR.m.isDisposed()))return;SR.c=c;if(SR.m){SR.m.dispose();SR.m=null}if(!c||!c._n||c._n.isDisposed())return;
    let w=.55,d=.55;try{if(RZK&&RZK[c.k]){const D=RZD(c);w=D[0];d=D[1]}else if(c.k==='t'){w=c.tw;d=c.sh==='round'?c.tw:c.td}else if(c.k==='f'){w=.72;d=.8}}catch(e){signale('taille du meuble',e)}w+=.14;d+=.14;const t=.025,P=[];
    [[0,-d/2,w,t],[0,d/2,w,t],[-w/2,0,t,d],[w/2,0,t,d]].forEach(([x,z,a,b])=>{const k=Box({width:a,height:.004,depth:b},'selr');k.position.set(x,.006,z);P.push(k)});const m=BABYLON.Mesh.MergeMeshes(P,true,true);m.parent=c._n;m.material=ringM();m.isPickable=false;SR.m=m})}
/* -- 3. Ombres portées plus marquées en mode photo (le « soleil » zénithal pèse plus, l'ambiance un peu moins) -- */
function rzShadows(){try{const hl=scene.getLightByName('h');if(RZ.on){sun.intensity=.5;if(hl)hl.intensity=.62;sunSG.setDarkness(.12);sunSG.contactHardeningLightSizeUVRatio=.08}else{sun.intensity=.22;if(hl)hl.intensity=.8;sunSG.setDarkness(.65)}}catch(e){signale('lumière',e)}}
rzShadows();{const o=document.getElementById('rzon');if(o)o.addEventListener('change',()=>setTimeout(rzShadows,0))}
/* -- 4. Canapé (cuir, tissu ou velours ; pieds ; longueur ; couleur libre) -- */
function rbox(A,M,w,hh,d,r,bul){const hx=w/2,hy=hh/2,hz=d/2,ix=hx-r,iy=hy-r,iz=hz-r,n=7,tmp=V(0,0,0),F=[[0,1,2,1],[0,1,2,-1],[1,0,2,1],[1,0,2,-1],[2,0,1,1],[2,0,1,-1]],H=[hx,hy,hz],I=[ix,iy,iz];
  const cvv=ctConv();F.forEach(([ax,u1,u2,sg])=>{const base=A.P.length/3,o3=[0,0,0],e1=[0,0,0],e2=[0,0,0];e1[u1]=1;e2[u2]=1;const cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],fw=cvv*cr[ax]*sg>=0;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=i/n*2-1,b=j/n*2-1,p=[0,0,0];p[ax]=sg*H[ax];p[u1]=a*H[u1];p[u2]=b*H[u2];const qn=p.map((v,k)=>Math.max(-I[k],Math.min(I[k],v)));let dv=[p[0]-qn[0],p[1]-qn[1],p[2]-qn[2]],L=Math.hypot(...dv);if(L<1e-6){dv=[0,0,0];dv[ax]=sg;L=1}
      const bb=(bul||0)*(1-a*a)*(1-b*b),x=qn[0]+dv[0]/L*r+(ax===0?sg*bb:0),y=qn[1]+dv[1]/L*r+(ax===1?sg*bb:0),z=qn[2]+dv[2]/L*r+(ax===2?sg*bb:0);BABYLON.Vector3.TransformCoordinatesFromFloatsToRef(x,y,z,M,tmp);A.P.push(tmp.x,tmp.y,tmp.z);A.U.push((a*.5+.5)*H[u1]*2,(b*.5+.5)*H[u2]*2)}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=base+j*(n+1)+i,b=a+1,c2=a+n+1,d2=c2+1;if(fw)A.I.push(a,b,c2,b,d2,c2);else A.I.push(a,c2,b,b,c2,d2)}})}
RZC.sf={v:'noir',vs:{noir:['#2a2a2d','Cuir noir'],cognac:['#7a4325','Cuir cognac'],blanc:['#e6e1d8','Cuir blanc cassé'],gris:['#8d8c88','Tissu gris chiné'],beige:['#cdbfa8','Tissu lin beige'],vert:['#2f4a3a','Velours vert forêt'],bleu:['#22304f','Velours bleu nuit'],rouille:['#9a4a2a','Velours rouille']},fr:{chrome:'Pieds chrome',noir:'Pieds acier noir',laiton:'Pieds laiton',chene:'Pieds chêne'},L:2.2};
function sfMat(c){const v=c.v||'noir',hx=c.cc||(RZC.sf.vs[v]||RZC.sf.vs.noir)[0],kind=['noir','cognac','blanc'].includes(v)?'cuir':['vert','bleu','rouille'].includes(v)?'velours':'tissu';
  return rzMat('sf'+kind+hx,()=>{const q=rzP(hx,kind==='cuir'?.56:kind==='velours'?.75:.95,0);q.maxSimultaneousLights=12;
    if(kind==='cuir'){q.bumpTexture=rzLeatherN().clone();q.bumpTexture.uScale=q.bumpTexture.vScale=5;q.bumpTexture.level=.08;q.environmentIntensity=.55}
    else{const W=128,cv=cnv(W,W),x=cv.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,W,W);for(let y=0;y<W;y+=2){x.fillStyle=`rgba(${y%4?255:0},${y%4?255:0},${y%4?255:0},.25)`;x.fillRect(0,y,W,1)}for(let i=0;i<W;i+=2){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(i,0,1,W)}
      q.bumpTexture=TT(nrm(cv,kind==='velours'?.6:1.8),14,14);q.bumpTexture.level=kind==='velours'?.3:.6;q.sheen.isEnabled=true;q.sheen.intensity=kind==='velours'?1:.45;q.sheen.color=col(hx).scale(kind==='velours'?2.2:1.4);q.sheen.roughness=kind==='velours'?.35:.6}return q})}
function rzSofa(r,c){const L=Math.max(1.3,Math.min(3.6,c.L||RZC.sf.L)),D=.88,AW=.15,leg=.15,AT=.62,mt=sfMat(c),f=c.f||'chrome',A=pgAcc(),W=pgAcc(),add=(m)=>{if(m){m.receiveShadows=true}return m},T=(x,y,z,rx)=>BABYLON.Matrix.RotationX(rx||0).multiply(BABYLON.Matrix.Translation(x,y,z)),wl=(a,b)=>pgTube(W,[a,b],()=>.0055,5);
  /* caisse : socle d'assise (dessous apparent, comme sur la photo) + dossier fixe */
  const BH=.15,IW=L-2*AW;rbox(A,T(0,leg+BH/2,0),IW+.01,BH,D-.01,.018,0);rbox(A,T(0,(leg+AT+.02)/2,D/2-.075),IW+.01,AT+.02-leg,.15,.025,.004);
  /* accoudoirs « boîte » à angles vifs, passepoil sur les arêtes du dessus et de la face avant */
  [-1,1].forEach(s=>{const x=s*(L/2-AW/2),hh=AT-leg;rbox(A,T(x,leg+hh/2,0),AW,hh,D,.022,.003);const xa=x-AW/2+.008,xb=x+AW/2-.008,yt=AT-.008,zf=-D/2+.008,zb=D/2-.008,yb=leg+.01;
    wl(V(xa,yt,zf),V(xa,yt,zb));wl(V(xb,yt,zf),V(xb,yt,zb));wl(V(xa,yt,zf),V(xb,yt,zf));wl(V(xa,yb,zf),V(xa,yt,zf));wl(V(xb,yb,zf),V(xb,yt,zf))});
  /* coussins d'assise et de dossier, gonflés, passepoilés */
  const n=L>2.6?3:L>1.6?2:1,wi=IW/n,SH=.14,sy=leg+BH+SH/2,sd=D-.15,sz=-D/2+sd/2-.005;
  for(let i=0;i<n;i++){const x=-L/2+AW+wi*(i+.5),cw=wi-.008;rbox(A,T(x,sy,sz),cw,SH,sd,.04,.01);
    const hx=cw/2-.035,zf=sz-sd/2+.006;wl(V(x-hx,sy+SH/2-.012,zf),V(x+hx,sy+SH/2-.012,zf));wl(V(x-hx,sy-SH/2+.014,zf),V(x+hx,sy-SH/2+.014,zf));
    const bh=.36,bt=.19,by=leg+BH+SH+bh/2-.03,bz=D/2-.15-bt/2+.03,ra=-.13;rbox(A,T(x,by,bz,ra),cw,bh,bt,.05,.014);
    const ct=Math.cos(ra),st=Math.sin(ra),pt=(yy,zz)=>V(0,by+yy*ct-zz*st,bz+yy*st+zz*ct);const p1=pt(bh/2-.03,-bt/2+.01);wl(V(x-hx,p1.y,p1.z),V(x+hx,p1.y,p1.z))}
  add(pgMesh(A,r,c,mt));add(pgMesh(W,r,c,mt));
  /* pieds fins en fuseau, légèrement inclinés, sous les accoudoirs */
  const fm=f==='chene'?rzMat('sfoak',()=>{const q=rzP('#b08a5a',.55,0);const t=PC.wood||(PC.wood=PRE.wood());q.albedoTexture=TT(t[0],.3,1);return q}):rzFrame(f==='laiton'?'laiton':f==='noir'?'noir':'chrome'),LG=pgAcc(),lx=L/2-.075,lz=D/2-.09,xs=n===3?[-lx,0,lx]:[-lx,lx];
  xs.forEach(x=>[-lz,lz].forEach(z=>{const sg=Math.sign(x)||0;pgTube(LG,[V(x,leg+.004,z),V(x+sg*.014,.004,z+Math.sign(z)*.012)],t=>(f==='chene'?.02:.011)*(1-.4*t),12)}));add(pgMesh(LG,r,c,fm))}
RZK.sf=rzSofa;
/* tuile Mobilier + réglages (couleur libre) */
{const tl=document.querySelector('section.tp[data-t="mobilier"] .tiles'),ref=document.getElementById('pgtl');if(tl&&!document.getElementById('sfab')){const b=document.createElement('button');b.className='tile';b.type='button';b.id='sfab';b.title='Ajouter : Canapé (cuir, tissu, velours, longueur réglable)';
  b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 11h3v4h12v-4h3v6H3zM5 17v2M19 17v2"/></svg><span>Canapé</span>';
  b.onclick=()=>{try{const VT=viewTarget(),e=VT.e,a=VT.a,c={id:'c'+Date.now(),k:'sf',v:'noir',f:'chrome',L:2.2,x:e.m[0]+e.d[0]*a+e.n[0]*2.4,z:e.m[1]+e.d[1]*a+e.n[1]*2.4,ry:Math.atan2(-e.n[0],-e.n[1])};chairs.push(c);buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}}catch(e){console.warn('[Galerie3D] canapé',e)}};if(ref)tl.insertBefore(b,ref);else tl.appendChild(b)}}
{const s=document.getElementById('rzop');if(s&&!document.getElementById('sfcl')){const w=document.createElement('label');w.id='sfcl';w.innerHTML='Couleur<input id="sfcc" type="color" style="width:2.4em;height:1.6em;padding:0">';s.appendChild(w);
  document.getElementById('sfcc').onchange=e=>{if(selC&&selC.k==='sf'){selC.cc=e.target.value;buildChairs()}};document.getElementById('rzv').addEventListener('change',()=>{if(selC&&selC.k==='sf'){delete selC.cc;buildChairs();rzSel()}})}}
RZF.push(c=>{const g=$;if(!g('sfcl'))return;const t=c&&c.k==='sf';g('sfcl').hidden=!t;if(t){g('rzll').hidden=false;g('rzl').value=c.L||RZC.sf.L;g('sfcc').value=c.cc||(RZC.sf.vs[c.v||'noir']||RZC.sf.vs.noir)[0];if(!c.f)g('rzf').value='chrome'}});
/* -- 5. Socle + forme 3D importée (3DS, GLB, glTF, OBJ, STL, PLY, OFF, .babylon — format reconnu automatiquement) -- */
RZC.pl.vs.import=['#cfcfcf','Forme 3D importée'];
const M3={},M3L={p:null};
function m3Loaders(){if(BABYLON.SceneLoader&&BABYLON.SceneLoader.IsPluginForExtensionAvailable&&BABYLON.SceneLoader.IsPluginForExtensionAvailable('.glb'))return Promise.resolve();if(M3L.p)return M3L.p;
  const urls=['https://cdnjs.cloudflare.com/ajax/libs/babylonjs/6.49.0/loaders/babylonjs.loaders.min.js','https://cdn.jsdelivr.net/npm/babylonjs-loaders@6.49.0/babylonjs.loaders.min.js','https://cdn.babylonjs.com/v6.49.0/loaders/babylonjs.loaders.min.js'];
  return M3L.p=new Promise((ok,ko)=>{let i=0;const nx=()=>{if(BABYLON.SceneLoader.IsPluginForExtensionAvailable('.glb'))return ok();if(i>=urls.length){M3L.p=null;return ko(new Error('chargeur glTF indisponible'))}const s=document.createElement('script');s.src=urls[i++];s.onload=nx;s.onerror=nx;document.head.appendChild(s)};nx()})}
const m3B64=u=>{const b=atob(u.slice(u.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
function m3Parse(ext,buf){if(ext==='3ds'){const g=m3Parse3ds(buf);if(!g)throw new Error('fichier .3ds illisible');return g}
  const P=[],I=[];const txt=()=>new TextDecoder().decode(new Uint8Array(buf));
  if(ext==='stl'){const dv=new DataView(buf),n=buf.byteLength>84?dv.getUint32(80,true):0;if(n&&84+n*50===buf.byteLength){for(let i=0;i<n;i++){const o=84+i*50+12;for(let k=0;k<3;k++){P.push(dv.getFloat32(o+k*12,true),dv.getFloat32(o+k*12+4,true),dv.getFloat32(o+k*12+8,true));I.push(P.length/3-1)}}}
    else{const re=/vertex\s+([-+\d.eE]+)\s+([-+\d.eE]+)\s+([-+\d.eE]+)/g;let m;while((m=re.exec(txt()))){P.push(+m[1],+m[2],+m[3]);I.push(P.length/3-1)}}return {P,I,zup:1}}
  if(ext==='obj'){const V2=[];txt().split('\n').forEach(l=>{const t=l.trim().split(/\s+/);if(t[0]==='v')V2.push([+t[1],+t[2],+t[3]]);else if(t[0]==='f'){const ix=t.slice(1).map(x=>{let k=parseInt(x);return k<0?V2.length+k:k-1});for(let j=1;j+1<ix.length;j++)[ix[0],ix[j],ix[j+1]].forEach(k=>{const v=V2[k];if(v){P.push(...v);I.push(P.length/3-1)}})}});return {P,I}}
  if(ext==='off'){const t=txt().replace(/#.*$/gm,'').trim().split(/\s+/);let k=t[0].toUpperCase().endsWith('OFF')?1:0;const nv=+t[k++],nf=+t[k++];k++;const V2=[];for(let i=0;i<nv;i++){V2.push([+t[k],+t[k+1],+t[k+2]]);k+=3}for(let i=0;i<nf;i++){const c=+t[k++],ix=t.slice(k,k+c).map(Number);k+=c;for(let j=1;j+1<c;j++)[ix[0],ix[j],ix[j+1]].forEach(q=>{P.push(...V2[q]);I.push(P.length/3-1)})}return {P,I}}
  if(ext==='ply'){const u8=new Uint8Array(buf);let he=0;const hs=new TextDecoder().decode(u8.slice(0,Math.min(u8.length,4096)));he=hs.indexOf('end_header');const hl=hs.slice(0,he).split('\n').map(s=>s.trim());let pos=hs.slice(0,he).length+'end_header'.length;while(u8[pos]!==10)pos++;pos++;
    const fmt=(hl.find(l=>l.startsWith('format'))||'').split(' ')[1],els=[];hl.forEach(l=>{const t=l.split(/\s+/);if(t[0]==='element')els.push({n:t[1],c:+t[2],p:[]});else if(t[0]==='property'&&els.length)els[els.length-1].p.push(t.slice(1))});
    const SZ={char:1,uchar:1,int8:1,uint8:1,short:2,ushort:2,int16:2,uint16:2,int:4,uint:4,int32:4,uint32:4,float:4,float32:4,double:8,float64:8},V2=[];
    if(fmt==='ascii'){const t=new TextDecoder().decode(u8.slice(pos)).trim().split(/\s+/).map(Number);let k=0;els.forEach(e=>{for(let i=0;i<e.c;i++){if(e.n==='vertex'){const o={};e.p.forEach(p=>{if(p[0]==='list'){const c=t[k++];k+=c}else o[p[1]]=t[k++]});V2.push([o.x,o.y,o.z])}else if(e.n==='face'){e.p.forEach(p=>{if(p[0]==='list'){const c=t[k++],ix=t.slice(k,k+c);k+=c;for(let j=1;j+1<c;j++)[ix[0],ix[j],ix[j+1]].forEach(q=>{P.push(...V2[q]);I.push(P.length/3-1)})}else k++})}else e.p.forEach(p=>{if(p[0]==='list'){const c=t[k++];k+=c}else k++})}})}
    else{const dv=new DataView(buf),le=fmt!=='binary_big_endian',rd=(ty)=>{const s=SZ[ty];let v;switch(ty){case 'char':case 'int8':v=dv.getInt8(pos);break;case 'uchar':case 'uint8':v=dv.getUint8(pos);break;case 'short':case 'int16':v=dv.getInt16(pos,le);break;case 'ushort':case 'uint16':v=dv.getUint16(pos,le);break;case 'int':case 'int32':v=dv.getInt32(pos,le);break;case 'uint':case 'uint32':v=dv.getUint32(pos,le);break;case 'double':case 'float64':v=dv.getFloat64(pos,le);break;default:v=dv.getFloat32(pos,le)}pos+=s;return v};
      els.forEach(e=>{for(let i=0;i<e.c;i++){const o={};let lst=null;e.p.forEach(p=>{if(p[0]==='list'){const c=rd(p[1]),a=[];for(let j=0;j<c;j++)a.push(rd(p[2]));lst=a}else o[p[1]]=rd(p[0])});if(e.n==='vertex')V2.push([o.x,o.y,o.z]);else if(e.n==='face'&&lst)for(let j=1;j+1<lst.length;j++)[lst[0],lst[j],lst[j+1]].forEach(q=>{P.push(...V2[q]);I.push(P.length/3-1)})}})}
    if(!I.length&&V2.length)V2.forEach(v=>{P.push(...v)});return {P,I,pts:!I.length,zup:1}}
  return null}
function m3Load(c){const key=c.mx+':'+c.mdl.length+':'+c.mdl.slice(-80);if(M3[key])return M3[key];
  const ext=c.mx;M3[key]=(async()=>{if(['glb','gltf','babylon'].includes(ext)){if(ext!=='babylon')await m3Loaders();const ct=await BABYLON.SceneLoader.LoadAssetContainerAsync('',c.mdl,scene,null,'.'+ext);
      return p=>{const e=ct.instantiateModelsToScene(n=>n,false);e.rootNodes.forEach(n=>n.parent=p);return p.getChildMeshes(false)}}
    const g=m3Parse(ext,m3B64(c.mdl));if(!g||!g.P.length)throw new Error('fichier vide ou non reconnu');
    return p=>{const m=new BABYLON.Mesh('m3',scene),vd=new BABYLON.VertexData(),N=[];vd.positions=g.P.slice();if(g.I.length){vd.indices=g.I.slice();BABYLON.VertexData.ComputeNormals(vd.positions,vd.indices,N);vd.normals=N}if(g.C)vd.colors=g.C.slice();vd.applyToMesh(m);if(g.pts){m.material=new BABYLON.StandardMaterial('pt',scene);m.material.pointsCloud=true;m.material.pointSize=2}m.parent=p;m.material=m.material||rzMat('m3def',()=>{const q=rzP('#d8d4cc',.6,0);q.backFaceCulling=false;q.twoSidedLighting=true;return q});return [m]}})();
  M3[key].catch(()=>{delete M3[key]});return M3[key]}
const M3MAT={orig:'Matières d\'origine',bronze:'Bronze patiné',marbre:'Marbre blanc',platre:'Plâtre blanc',inox:'Inox poli',noir:'Noir mat',or:'Or brossé',ceram:'Céramique émaillée'};
const m3Mat=k=>rzMat('m3'+k,()=>{switch(k){case 'bronze':return rzP('#8c6239',.32,1);case 'marbre':{const q=rzP('#f2f0ec',.22,0);const t=PC.marblep||(PC.marblep=PRE.marblep());q.albedoTexture=TT(t[0],.6,.6);return q}case 'platre':return rzP('#efede8',.9,0);case 'inox':return rzP('#dfe2e6',.08,1);case 'noir':return rzP('#18181a',.7,0);case 'or':return rzP('#d4af62',.3,1);default:{const q=rzP('#f1efe9',.15,0);q.clearCoat.isEnabled=true;q.clearCoat.intensity=.8;return q}}});
/* socle : le meuble de base, puis le modèle importé à la place de la sculpture, puis la forme du socle */
RZK.pl=(r,c)=>{rzPlinth(r,c);plModele(r,c);plForme(r,c)};
function plModele(r,c){if(c.v!=='import')return;r.getChildMeshes().filter(m=>m.name==='rzs').forEach(m=>m.dispose());const ph=c.ph||1;
  if(!c.mdl){const k=BABYLON.MeshBuilder.CreateBox('rzs',{size:.22},scene);k.parent=r;k.position.y=ph+.11;k.rotation.y=.6;k.material=rzMat('m3ph',()=>{const q=rzP('#cfd3da',.5,0);q.alpha=.55;return q});k.metadata={chair:c};return}
  const hold=new BABYLON.TransformNode('m3h',scene);hold.parent=r;
  m3Load(c).then(mk=>{if(c._n!==r||r.isDisposed())return;const inner=new BABYLON.TransformNode('m3i',scene);inner.parent=hold;inner.rotation.x=-(c.mrx||0)*Math.PI/2;const ms=mk(inner);
    hold.computeWorldMatrix(true);ms.forEach(m=>{m.metadata={chair:c};m.isPickable=true;m.receiveShadows=true;if(c.mm&&c.mm!=='orig'){m.useVertexColors=false;m.material=m3Mat(c.mm);if(!['glb','gltf','babylon'].includes(c.mx)){m.material.backFaceCulling=false;m.material.twoSidedLighting=true}}});
    r.computeWorldMatrix(true);const inv=BABYLON.Matrix.Invert(r.getWorldMatrix());let mn=V(1e9,1e9,1e9),mx=V(-1e9,-1e9,-1e9);ms.forEach(m=>{m.computeWorldMatrix(true);const bi=m.getBoundingInfo();bi.update(m.getWorldMatrix());bi.boundingBox.vectorsWorld.forEach(w=>{const v=BABYLON.Vector3.TransformCoordinates(w,inv);mn=BABYLON.Vector3.Minimize(mn,v);mx=BABYLON.Vector3.Maximize(mx,v)})});
    const sz=mx.subtract(mn);if(!(sz.y>0))return;const H=c.mh||.6,sc=Math.min(H/sz.y,1.2/Math.max(sz.x,sz.z,1e-6));hold.scaling.setAll(sc);hold.position.set(-(mn.x+mx.x)/2*sc,ph-mn.y*sc,-(mn.z+mx.z)/2*sc);try{sunList()}catch(e){signale('ombres',e)}})
  .catch(e=>{console.warn('[Galerie3D] forme 3D',e);notify('Impossible de lire la forme 3D : '+(e&&e.message||e))})}
async function m3Import(files){const c=selC;if(!c||c.k!=='pl')return;files=[...files];const rd=async f=>{const u=await lireFic(f);if(!u)throw new Error('« '+f.name+' » n’a pas pu être lu.');return u},ex=f=>(f.name.split('.').pop()||'').toLowerCase(),OK=['glb','gltf','obj','stl','ply','off','babylon','3ds'];
  let main=files.find(f=>['glb','gltf','babylon'].includes(ex(f)))||files.find(f=>OK.includes(ex(f)));
  if(!main){/* format reconnu par la signature du fichier */const f=files[0],b=new Uint8Array(await f.slice(0,84).arrayBuffer()),h=new TextDecoder().decode(b);const e=b[0]===0x4D&&b[1]===0x4D&&b.length>6&&(b[6]===0x02||b[6]===0x3D)?'3ds':h.startsWith('glTF')?'glb':/^ply/.test(h)?'ply':/^\s*solid/.test(h)?'stl':/^OFF/.test(h)?'off':/^\s*\{/.test(h)?'gltf':/^(v |#|o |mtllib)/m.test(h)?'obj':f.size>84?'stl':null;if(!e){notify('Format non reconnu. Formats acceptés : 3DS (3ds Max), GLB, glTF, OBJ, STL, PLY, OFF, .babylon.');return}main=f;main._ext=e}
  const e=main._ext||ex(main);if(main.size>40e6){notify('Fichier trop lourd ('+(main.size/1e6).toFixed(0)+' Mo) : 40 Mo maximum. Réduisez le modèle (GLB compressé conseillé).');return}
  notify('Lecture de « '+main.name+' »…');let url=await rd(main);
  if(e==='gltf'&&files.length>1){/* glTF avec fichiers séparés (.bin, textures) : tout est intégré */try{const j=JSON.parse(decodeURIComponent(escape(atob(url.slice(url.indexOf(',')+1)))));const fx={};for(const f of files)if(f!==main)fx[f.name]=await rd(f);(j.buffers||[]).concat(j.images||[]).forEach(b=>{if(b.uri&&fx[decodeURIComponent(b.uri.split('/').pop())])b.uri=fx[decodeURIComponent(b.uri.split('/').pop())]});url='data:model/gltf+json;base64,'+btoa(unescape(encodeURIComponent(JSON.stringify(j))))}catch(err){console.warn(err)}}
  c.v='import';c.mdl=url;c.mx=e;c.mn=main.name;c.mrx=['stl','ply','off','3ds'].includes(e)?1:0;c.mm=c.mm||'orig';c.mh=c.mh||.6;buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}notify('Forme 3D « '+main.name+' » posée sur le socle.')}
{const s=document.getElementById('rzop');if(s&&!document.getElementById('m3op')){const w=document.createElement('span');w.id='m3op';w.style.cssText='display:contents';
  w.innerHTML='<label id="m3bl"><button type="button" id="m3b" title="3DS (3ds Max), GLB, glTF (+ .bin et textures), OBJ, STL, PLY, OFF, .babylon : le format est reconnu automatiquement">Importer une forme 3D…</button><input id="m3f" type="file" multiple accept=".3ds,.glb,.gltf,.bin,.png,.jpg,.jpeg,.obj,.stl,.ply,.off,.babylon" hidden></label>'+
   '<label id="m3ml">Matière<select id="m3m">'+Object.entries(M3MAT).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')+'</select></label><label id="m3hl">Hauteur de la forme (m)<input id="m3h" type="number" min="0.1" max="3" step="0.05" style="width:4.5em"></label><label id="m3rl"><button type="button" id="m3r" title="Pivoter la forme de 90° (si elle arrive couchée)">Redresser ⟳</button></label>';s.appendChild(w);
  const g=$;g('m3b').onclick=()=>g('m3f').click();g('m3f').onchange=e=>{const f=e.target.files;if(f&&f.length)m3Import(f).catch(err=>notify('Import impossible : '+err.message));e.target.value=''};
  g('m3m').onchange=e=>{if(selC){selC.mm=e.target.value;buildChairs()}};g('m3h').onchange=e=>{if(selC){selC.mh=Math.max(.1,Math.min(3,+String(e.target.value).replace(',','.')||.6));buildChairs()}};g('m3r').onclick=()=>{if(selC){selC.mrx=((selC.mrx||0)+1)%4;buildChairs()}}}}
RZF.push(c=>{const g=$;if(!g('m3bl'))return;const t=c&&c.k==='pl',im=t&&c.v==='import'&&c.mdl;g('m3bl').hidden=!t;['m3ml','m3hl','m3rl'].forEach(i=>g(i).hidden=!im);if(im){g('m3m').value=c.mm||'orig';g('m3h').value=c.mh||.6}});
/* -- 6. Format .3ds (3ds Max / 3D Studio) : objets, couleurs des matières, groupes de lissage -- */
function m3Parse3ds(buf){const dv=new DataView(buf),N=buf.byteLength,mats={},objs=[];if(N<6||dv.getUint16(0,true)!==0x4D4D)return null;
  const str=o=>{let s='';while(o<N&&dv.getUint8(o)){s+=String.fromCharCode(dv.getUint8(o));o++}return [s,o+1]};
  const col=(o,e)=>{let c=null;while(o+6<=e){const id=dv.getUint16(o,true),ln=dv.getUint32(o+2,true);if(ln<6)break;if(id===0x0010||id===0x0013)c=[dv.getFloat32(o+6,true),dv.getFloat32(o+10,true),dv.getFloat32(o+14,true)];else if((id===0x0011||id===0x0012)&&!c)c=[dv.getUint8(o+6)/255,dv.getUint8(o+7)/255,dv.getUint8(o+8)/255];o+=ln}return c};
  const walk=(o,e,fn)=>{while(o+6<=e){const id=dv.getUint16(o,true),ln=dv.getUint32(o+2,true);if(ln<6||o+ln>e)break;fn(id,o+6,o+ln);o+=ln}};
  let cur=null;
  const mesh=(id,o,e)=>{if(id===0x4110){const n=dv.getUint16(o,true);cur.v=new Float32Array(n*3);for(let i=0;i<n*3;i++)cur.v[i]=dv.getFloat32(o+2+i*4,true)}
    else if(id===0x4120){const n=dv.getUint16(o,true);cur.f=new Uint16Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)cur.f[i*3+k]=dv.getUint16(o+2+i*8+k*2,true);
      walk(o+2+n*8,e,(id2,o2,e2)=>{if(id2===0x4130){const [nm,p]=str(o2),m=dv.getUint16(p,true),fl=[];for(let i=0;i<m;i++)fl.push(dv.getUint16(p+2+i*2,true));cur.g.push([nm,fl])}else if(id2===0x4150){const n2=Math.min(n,(e2-o2)>>2);cur.sm=new Uint32Array(n2);for(let i=0;i<n2;i++)cur.sm[i]=dv.getUint32(o2+i*4,true)}})}};
  walk(0,N,(id,o,e)=>{if(id!==0x4D4D)return;walk(o,e,(id1,o1,e1)=>{if(id1!==0x3D3D)return;walk(o1,e1,(id2,o2,e2)=>{
    if(id2===0xAFFF){let nm='',c=null;walk(o2,e2,(i3,o3,e3)=>{if(i3===0xA000)nm=str(o3)[0];else if(i3===0xA020)c=col(o3,e3)});mats[nm]=c||[.8,.8,.8]}
    else if(id2===0x4000){const [nm,p]=str(o2);walk(p,e2,(i3,o3,e3)=>{if(i3===0x4100){cur={n:nm,v:null,f:null,g:[],sm:null};walk(o3,e3,mesh);if(cur.v&&cur.f)objs.push(cur)}})}})})});
  if(!objs.length)return null;const P=[],I=[],C=[];let colored=false;
  objs.forEach(ob=>{const nf=ob.f.length/3,fc=new Array(nf).fill(null);ob.g.forEach(([nm,fl])=>{const c=mats[nm];if(c){colored=true;fl.forEach(i=>{if(i<nf)fc[i]=c})}});const map=new Map();
    for(let i=0;i<nf;i++){const sg=ob.sm?ob.sm[i]:0,c=fc[i]||[.82,.8,.77];for(let k=0;k<3;k++){const vi=ob.f[i*3+k];/* un sommet n'est partagé qu'entre faces du même groupe de lissage et de la même matière */const key=sg?vi+'|'+sg+'|'+c.join():'f'+i+'|'+k;let ix=map.get(key);
      if(ix===undefined){ix=P.length/3;map.set(key,ix);P.push(ob.v[vi*3],ob.v[vi*3+1],ob.v[vi*3+2]);C.push(c[0],c[1],c[2],1)}I.push(ix)}}});
  return {P,I,C:colored?C:null,zup:1}}
/* -- 7. Forme du socle : cube ou cylindre (diamètre réglable) -- */
const PLF={cube:'Cube',cyl:'Cylindre',cylf:'Colonne fine',cyll:'Cylindre large'};
function plForme(r,c){const f=c.pf||'cube';if(f==='cube')return;const ph=c.ph||1,d=f==='cylf'?.34:f==='cyll'?.66:.5;
  let mat=null;r.getChildMeshes(true).filter(m=>m.name==='rzb').forEach(m=>{if(!mat&&m.position.y>.05)mat=m.material;m.dispose()});
  const b=BABYLON.MeshBuilder.CreateCylinder('rzb',{diameter:d,height:ph-.02,tessellation:72},scene);b.parent=r;b.position.y=.02+(ph-.02)/2;b.material=mat||rzMat('plw',()=>rzP('#efeeeb',.85,0));b.metadata={chair:c};b.receiveShadows=true;
  /* joint creux en pied, comme sur le cube */const g=BABYLON.MeshBuilder.CreateCylinder('rzb',{diameter:d-.03,height:.02,tessellation:72},scene);g.parent=r;g.position.y=.01;g.material=rzMat('gap',()=>rzP('#2a2a2c',.8,0));g.metadata={chair:c};
  try{sunList()}catch(e){signale('ombres',e)}}
{const h=document.getElementById('rzhl');if(h&&!document.getElementById('plfl')){const l=document.createElement('label');l.id='plfl';l.hidden=true;l.innerHTML='Forme du socle<select id="plf">'+Object.entries(PLF).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')+'</select>';h.after(l);
  document.getElementById('plf').onchange=e=>{if(selC&&selC.k==='pl'){selC.pf=e.target.value;buildChairs();try{selChair(selC)}catch(e){signale('fiche du meuble',e)}}}}}
RZF.push(c=>{const l=$('plfl');if(!l)return;const t=c&&c.k==='pl';l.hidden=!t;if(t)$('plf').value=c.pf||'cube'});
/* -- 8. Grande halle : structure métallique paramétrable (profilés, portiques, pannes, goussets, bandeau vitré, couleur) -- */
{const sel=document.getElementById('rft'),lb=sel&&sel.closest('label');if(lb&&!document.getElementById('hlop')){const d=document.createElement('div');d.id='hlop';d.hidden=true;d.style.cssText='display:flex;flex-wrap:wrap;gap:6px 12px;margin:6px 0;padding:8px;border:1px solid rgba(0,0,0,.1);border-radius:8px';
  d.innerHTML='<b style="width:100%;font-size:12px">Structure de la halle</b>'+
   '<label title="Section des poteaux, poutres et pannes">Profilés<select id="hlw"><option value="tf">Très fins</option><option value="f">Fins</option><option value="m">Moyens</option><option value="l">Lourds</option></select></label>'+
   '<label title="Distance entre deux portiques">Espacement des portiques (m)<input id="hlbs" type="number" min="2" max="12" step="0.5" style="width:4.5em"></label>'+
   '<label title="Nombre de pannes par versant (0 = aucune)">Pannes par versant<input id="hlnp" type="number" min="0" max="8" step="1" style="width:3.5em"></label>'+
   '<label title="Hauteur de la bande vitrée au-dessus des murs (0 = aucune)">Bandeau vitré (m)<input id="hlcl" type="number" min="0" max="3" step="0.1" style="width:4em"></label>'+
   '<label title="Pente du toit en % de la portée">Pente du toit (%)<input id="hlhr" type="number" min="0" max="40" step="1" style="width:3.5em"></label>'+
   '<label>Couleur<input id="hlc" type="color"></label>'+
   '<label title="Petites jambes de force entre poteaux et arbalétriers"><input id="hlhj" type="checkbox"> Jambes de force</label>'+
   '<label title="Tirant fin qui relie les pieds de la ferme"><input id="hlti" type="checkbox"> Tirants</label>';
  lb.parentNode.insertBefore(d,lb.nextSibling);const g=$,num=(v,a,b,df)=>{const n=+String(v).replace(',','.');return isFinite(n)&&String(v).trim()!==''?Math.max(a,Math.min(b,n)):df};
  const sync=()=>{const R=S.roof||{},on=R.t==='cathall';d.hidden=!on;if(!on)return;g('hlw').value=R.hw||'f';g('hlbs').value=R.bs||4.5;g('hlnp').value=R.np==null?2:R.np;g('hlcl').value=R.cl==null?1.2:R.cl;g('hlhr').value=Math.round((R.hr==null?.12:R.hr)*100);g('hlc').value=R.hc||'#2a2d31';g('hlhj').checked=!!R.hj;g('hlti').checked=!!R.ti};
  const set=(k,v)=>{S.roof=Object.assign({},S.roof,{[k]:v});buildRoof();};
  g('hlw').onchange=e=>set('hw',e.target.value);g('hlbs').onchange=e=>set('bs',num(e.target.value,2,12,4.5));g('hlnp').onchange=e=>set('np',Math.round(num(e.target.value,0,8,2)));g('hlcl').onchange=e=>set('cl',num(e.target.value,0,3,1.2));
  g('hlhr').onchange=e=>set('hr',num(e.target.value,0,40,12)/100);g('hlc').onchange=e=>set('hc',e.target.value);g('hlhj').onchange=e=>set('hj',e.target.checked);g('hlti').onchange=e=>set('ti',e.target.checked);
  TOIT.reglagesHalle=sync;sync()}}
/* -- 9. Fiche d'une œuvre ouverte : la barre de boutons (menu ☰ et ses icônes) disparaît, elle revient à la fermeture de la fiche -- */
{const cd=document.getElementById('card');if(cd){const st=document.createElement('style');st.textContent='body.cardon #vm,body.cardon #vui,body.cardon #vl,body.cardon #hp{display:none!important}';document.head.appendChild(st);
  const sync=()=>{const on=!cd.hidden&&getComputedStyle(cd).display!=='none';document.body.classList.toggle('cardon',on);if(on){const vm=document.getElementById('vm');if(vm&&!vm.hidden)vm.hidden=true}};
  new MutationObserver(sync).observe(cd,{attributes:true,attributeFilter:['hidden','class','style']});sync()}}
/* -- 10. Flèches de déplacement et boutons œuvre précédente / suivante calés en bas de l'écran, contre le bord -- */
{const st=document.createElement('style');st.textContent='#pad{bottom:max(10px,env(safe-area-inset-bottom));right:10px}body.edit #pad{left:10px;right:auto}'+
  'body:not(.dev-phone) #wnav{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 108px);right:10px}body.dev-tablet:not(.edit) #wnav{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 136px)}';document.head.appendChild(st)}
/* -- 11. Ancien code d'intégration : le lien « Plein écran ↗ » posé sur la page du site est remplacé par l'icône ⤢ (seulement si la page et la galerie sont sur le même site) -- */
{const FSI='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';
  const fix=()=>{let pd=null;try{if(window.self===window.top)return;pd=window.parent.document;void pd.body}catch(_){return}
    const me=location.href.split('#')[0].split('?')[0];
    pd.querySelectorAll('a[href]').forEach(a=>{if(a.dataset.g3dIco)return;let h='';try{h=new URL(a.getAttribute('href'),pd.baseURI).href.split('#')[0].split('?')[0]}catch(_){return}
      const t=(a.textContent||'').trim();if(h!==me||!/plein\s*[ée]cran|fullscreen|vollbild|pantalla/i.test(t))return;
      a.dataset.g3dIco='1';a.innerHTML=FSI;a.title=a.title||'Plein écran';a.setAttribute('aria-label','Plein écran');
      Object.assign(a.style,{display:'inline-flex',alignItems:'center',justifyContent:'center',width:'40px',height:'40px',padding:'0',borderRadius:'50%',color:'#111',textDecoration:'none',lineHeight:'0'});
      if(a.classList.contains('g3d-open'))Object.assign(a.style,{background:'rgba(255,255,255,.92)',boxShadow:'0 2px 10px rgba(0,0,0,.15)'})})};
  fix();setTimeout(fix,1500)}
/* -- 12. Visite guidée : le bouton ▷ devient ■ (cliquer arrête la visite) ; pendant la visite, flèches, boutons œuvre précédente / suivante, recentrage et plan disparaissent -- */
{const st=document.createElement('style');st.textContent='body.touron #pad,body.touron #wnav,body.touron #pnav,body.touron #mmw,body.touron #ctr,body.touron #rcb{display:none!important}#vm [data-a=tour].on i{color:#c0392b}';document.head.appendChild(st);
  const PLAY='<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>',STOP='<svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="1.8" style="fill:currentColor"/></svg>';
  const sync=()=>{const on=!!tourT;document.body.classList.toggle('touron',on);const b=document.querySelector('#vm [data-a=tour]');if(b){const i=b.querySelector('i');if(i&&i.dataset.s!==String(on)){i.innerHTML=on?STOP:PLAY;i.dataset.s=String(on)}b.classList.toggle('on',on);b.setAttribute('aria-label',tr(on?'stop':'tour'));b.title=tr(on?'stop':'tour')}};
  APRES.visite.push(sync);setInterval(sync,500);sync()}
/* -- 13. Positions de caméra interverties : « Retour » (menu) ⇄ bouton de centrage du plan -- */
{let done=false;const swap=()=>{const c=document.getElementById('ctr');if(!c||typeof c.onclick!=='function'||done&&c.onclick.__sw)return;
  const ctrFn=c.__orig||c.onclick,backFn=menuAct.__orig||menuAct.back;c.__orig=ctrFn;menuAct.__orig=backFn;
  menuAct.back=()=>ctrFn.call(c);const f=()=>{/* v186 : la cible place la caméra au centre de la pièce (décalée si un objet gêne) */if(window.g3dCenter){try{g3dCenter();return}catch(e){console.warn('[Galerie3D] centre',e)}}backFn()};f.__sw=1;c.onclick=f;done=true};
  setTimeout(swap,0);setTimeout(swap,2500);setTimeout(swap,8000)}
/* -- 14. Présentation de l'exposition : icône ⓘ à côté du titre + mini traitement de texte (grande fenêtre) dans l'édition -- */
function rtClean(html){const d=new DOMParser().parseFromString(String(html||''),'text/html'),OK={P:1,BR:1,B:1,STRONG:1,I:1,EM:1,U:1,H3:1,H4:1,UL:1,OL:1,LI:1,BLOCKQUOTE:1,A:1,SPAN:1,DIV:1,FONT:1,HR:1};
  const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3)return;if(c.nodeType!==1){c.remove();return}walk(c);
    if(/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|NOSCRIPT|SVG|MATH)$/i.test(c.tagName)){c.remove();return}if(!OK[c.tagName]){while(c.firstChild)c.parentNode.insertBefore(c.firstChild,c);c.remove();return}
    const ff=((c.style&&c.style.fontFamily)||c.getAttribute('face')||'').trim(),fz=(c.style&&c.style.fontSize)||'',al=(c.style&&c.style.textAlign)||c.getAttribute('align')||'',co=(c.style&&c.style.color)||c.getAttribute('color')||'',hr=c.tagName==='A'?c.getAttribute('href')||'':'';
    [...c.attributes].forEach(a=>c.removeAttribute(a.name));
    if(/^(left|right|center|justify)$/.test(al))c.style.textAlign=al;if(co&&/^(#[0-9a-f]{3,8}|rgb\([\d,\s.]+\))$/i.test(co))c.style.color=co;if(ff&&/^[\w\s"',-]{1,80}$/.test(ff))c.style.fontFamily=ff;{const m=/^(\d+(?:\.\d+)?)px$/.exec(fz);if(m)c.style.fontSize=Math.max(8,Math.min(72,+m[1]))+'px'}
    if(c.tagName==='A'){if(/^(https?:|mailto:)/i.test(hr)){c.setAttribute('href',hr);c.setAttribute('target','_blank');c.setAttribute('rel','noopener noreferrer')}else{while(c.firstChild)c.parentNode.insertBefore(c.firstChild,c);c.remove()}}})};
  walk(d.body);return d.body.innerHTML.trim()}
const rtText=h=>{const d=new DOMParser().parseFromString(String(h||''),'text/html').body;d.querySelectorAll('p,div,h3,h4,li,br,blockquote').forEach(e=>e.insertAdjacentText(e.tagName==='BR'?'afterend':'beforeend','\n'));return d.textContent.replace(/\n{3,}/g,'\n\n').trim()};
const aboutHTML=()=>S.aboutH?rtClean(S.aboutH):esc(S.about||'').replace(/\n/g,'<br>');
{const st=document.createElement('style');st.textContent=
  '#ttl .tti{display:inline-flex;vertical-align:middle;align-items:center;justify-content:center;width:26px;height:26px;margin-left:8px;padding:0;border:0;border-radius:50%;background:transparent;color:#1b1f27;cursor:pointer}#ttl .tti:hover{background:#eef2ff;color:#1a5fd6}#ttl .tti svg{width:20px;height:20px}'+
  '#ab2>div{max-width:min(720px,92vw);max-height:86vh;overflow:auto;line-height:1.55}#ab2p h3{font-size:1.2em;margin:.9em 0 .35em}#ab2p h4{font-size:1.05em;margin:.8em 0 .3em}#ab2p p{margin:0 0 .7em}#ab2p blockquote{margin:.6em 0;padding:.2em 0 .2em 14px;border-left:3px solid #ccc;color:#444}#ab2p ul,#ab2p ol{margin:.3em 0 .8em 1.3em;padding:0}#ab2p a{color:#1a5fd6}'+
  '#rte{position:fixed;inset:0;background:#0008;display:grid;place-items:center;z-index:30}#rte[hidden]{display:none}#rte>div{background:#fff;border-radius:14px;width:min(920px,95vw);height:min(86vh,900px);display:flex;flex-direction:column;box-shadow:0 20px 60px #0005;overflow:hidden;font-family:system-ui,sans-serif}'+
  '#rte header{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid #e6e6ea}#rte header b{font-size:16px}'+
  '#rte .tb{display:flex;flex-wrap:wrap;gap:4px;padding:8px 12px;border-bottom:1px solid #e6e6ea;background:#f7f7f9}#rte .tb button,#rte .tb select{height:32px;min-width:32px;padding:0 8px;border:1px solid transparent;border-radius:7px;background:transparent;cursor:pointer;font:14px system-ui;color:#1b1f27}#rte .tb button:hover{background:#e8ecf7}#rte .tb button.on{background:#dbe5ff;border-color:#9db6f5}#rte .tb .sep{width:1px;background:#dcdce2;margin:4px 4px}#rte .tb select{border-color:#dcdce2;background:#fff}#rte .tb input[type=color]{width:32px;height:32px;padding:2px;border:1px solid #dcdce2;border-radius:7px;background:#fff}'+
  '#rte .ed{flex:1;overflow:auto;padding:22px 28px;outline:none;font:16px/1.6 Georgia,serif;color:#1b1f27}#rte .ed:empty:before{content:attr(data-ph);color:#999}#rte .ed h3{font:600 1.3em system-ui;margin:.9em 0 .35em}#rte .ed h4{font:600 1.1em system-ui;margin:.8em 0 .3em}#rte .ed p{margin:0 0 .7em}#rte .ed blockquote{margin:.6em 0;padding:.2em 0 .2em 14px;border-left:3px solid #ccc;color:#444}'+
  '#rte.tmode .po{display:none!important}#rte.tmode .ed p,#rte.tmode .ed div{margin:0;line-height:1.25}#rte.tmode .ed h3{font:inherit;font-weight:700;font-size:1.5em;margin:0;line-height:1.25}#rte.tmode .ed h4{font:inherit;font-weight:700;font-size:1.2em;margin:0;line-height:1.25}#rte .ed .pg{max-width:100%;margin:0 auto;padding:24px;min-height:100%;box-sizing:border-box;box-shadow:0 2px 12px #0002;outline:none}#rte footer{display:flex;align-items:center;gap:10px;padding:12px 18px;border-top:1px solid #e6e6ea}#rte footer small{flex:1;color:#777}#rte footer button{height:36px;padding:0 16px;border-radius:8px;border:1px solid #cfd3dc;background:#fff;cursor:pointer;font:14px system-ui}#rte footer .ok{background:#1a5fd6;border-color:#1a5fd6;color:#fff}'+
  '#paw{display:flex;gap:6px;align-items:center}#paw #pa{flex:1;min-width:0;cursor:pointer}#pae{height:34px;padding:0 10px;border-radius:8px;border:1px solid #cfd3dc;background:#fff;cursor:pointer;white-space:nowrap}';document.head.appendChild(st)}
/* icône ⓘ à côté du titre : ouvre la présentation */
{const IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>';
  APRES.titre.push(()=>{const b=document.querySelector('#ttl b');if(b&&(S.about||S.aboutH)&&!b.querySelector('.tti')){const x=document.createElement('button');x.type='button';x.className='tti';x.title=tr('about');x.setAttribute('aria-label',tr('about'));x.innerHTML=IC;x.onclick=e=>{e.stopPropagation();menuAct.about()};b.appendChild(x)}});
  const _a=menuAct.about;menuAct.about=function(){_a.apply(this,arguments);const p=document.getElementById('ab2p');if(p)p.innerHTML=(S.artist?'<b>'+esc(S.artist)+'</b>'+(S.year?' · '+esc(S.year):'')+'<br>':'')+'<div style="margin-top:.6em">'+aboutHTML()+'</div><small style="color:#777">'+works.filter(k=>k.wall>=0).length+' '+tr('works')+'</small>'};
  try{updTitle()}catch(e){signale('titre',e)}}
/* mini traitement de texte */
{const pa=document.getElementById('pa');if(pa&&!document.getElementById('rte')){const w=document.createElement('div');w.id='paw';pa.parentNode.insertBefore(w,pa);w.appendChild(pa);pa.readOnly=true;pa.placeholder='Cliquez pour écrire la présentation…';
  const eb=document.createElement('button');eb.type='button';eb.id='pae';eb.textContent='✎ Éditer';eb.title='Ouvrir l’éditeur de présentation (mise en page)';w.appendChild(eb);
  const m=document.createElement('div');m.id='rte';m.hidden=true;m.innerHTML='<div role="dialog" aria-modal="true" aria-label="Présentation de l’exposition"><header><b>Présentation de l’exposition</b><button type="button" data-c="x" aria-label="Fermer" style="border:0;background:none;font-size:20px;cursor:pointer">✕</button></header>'+
   '<div class="tb"><select data-c="blk" title="Style du paragraphe"><option value="p">Paragraphe</option><option value="h3">Titre</option><option value="h4">Sous-titre</option><option value="blockquote" class="po">Citation</option></select><select data-c="fnt" title="Police" style="max-width:150px"><option value="">Police…</option>'+FONTS.map(f=>'<option style="font-family:\''+f+'\'">'+f+'</option>').join('')+'</select><input type="number" data-c="sz" min="1" max="200" step=".5" title="Taille" style="width:64px;height:32px;border:1px solid #dcdce2;border-radius:7px;padding:0 6px"><span data-c="szu" style="align-self:center;color:#666;font-size:13px">px</span><span class="sep"></span>'+
   '<button data-x="bold" title="Gras (Ctrl+B)"><b>G</b></button><button data-x="italic" title="Italique (Ctrl+I)"><i>I</i></button><button class="po" data-x="underline" title="Souligné (Ctrl+U)"><u>S</u></button><input type="color" data-c="col" value="#1b1f27" title="Couleur du texte"><span class="sep"></span>'+
   '<button class="po" data-x="insertUnorderedList" title="Liste à puces">• ≡</button><button class="po" data-x="insertOrderedList" title="Liste numérotée">1. ≡</button><span class="sep"></span>'+
   '<button data-x="justifyLeft" title="Aligner à gauche">⯇≡</button><button data-x="justifyCenter" title="Centrer">≡</button><button data-x="justifyRight" title="Aligner à droite">≡⯈</button><button data-x="justifyFull" title="Justifier">☰</button><span class="sep"></span>'+
   '<button class="po" data-c="link" title="Insérer un lien">🔗</button><button class="po" data-x="unlink" title="Retirer le lien">⛓̸</button><button class="po" data-x="insertHorizontalRule" title="Ligne de séparation">―</button><button data-x="removeFormat" title="Effacer la mise en forme">⌫ Tx</button><span class="sep"></span><button data-x="undo" title="Annuler (Ctrl+Z)">↶</button><button data-x="redo" title="Rétablir (Ctrl+Y)">↷</button></div>'+
   '<div class="ed" contenteditable="true" spellcheck="true" data-ph="Écrivez ici la présentation de l’exposition : le propos, l’artiste, la démarche…"></div>'+
   '<footer><small data-c="cnt"></small><button type="button" data-c="cancel">Annuler</button><button type="button" class="ok" data-c="save">Enregistrer</button></footer></div>';document.body.appendChild(m);
  const ed=m.querySelector('.ed'),q=s=>m.querySelector(s),cnt=()=>{const t=ed.innerText.trim();q('[data-c=cnt]').textContent=(t?t.split(/\s+/).length:0)+' mots · '+t.length+' caractères'};
  const st=()=>{m.querySelectorAll('[data-x]').forEach(b=>{let on=false;try{on=['bold','italic','underline','insertUnorderedList','insertOrderedList','justifyLeft','justifyCenter','justifyRight','justifyFull'].includes(b.dataset.x)&&document.queryCommandState(b.dataset.x)}catch(_){/* normal : commande inconnue de ce navigateur */}b.classList.toggle('on',on)});
    let v='p';try{v=(document.queryCommandValue('formatBlock')||'p').toLowerCase().replace(/[<>]/g,'')}catch(_){/* normal : commande inconnue de ce navigateur */}q('[data-c=blk]').value=['h3','h4','blockquote'].includes(v)?v:'p';try{const s=getSelection();let n=s.anchorNode;if(n&&ed.contains(n)){if(n.nodeType===3)n=n.parentElement;const cs=getComputedStyle(n),f=cs.fontFamily.split(',')[0].replace(/["']/g,'').trim(),F=q('[data-c=fnt]');F.value=[...F.options].some(o=>o.value===f)?f:'';const px=parseFloat(cs.fontSize);q('[data-c=sz]').value=m.classList.contains('tmode')?Math.round(px/RT.K*2)/2:Math.round(px)}}catch(e){signale('barre de texte',e)}};
  /* v163 : un seul éditeur pour la présentation ET les textes / affiches des murs */
  const RT={K:3,mode:'pres',t:null,bk:null,lt:0},hdr=m.querySelector('header b'),dlg=m.querySelector('[role=dialog]');
  const hx=c=>{const v=(c||'').match(/\d+(\.\d+)?/g);return v&&v.length>=3?'#'+v.slice(0,3).map(n=>(+n|0).toString(16).padStart(2,'0')).join(''):(c||'')};
  const fam=f=>(f||'').split(',')[0].replace(/["']/g,'').trim();
  const lineHTML=(t,l)=>{const s=[];if(l.font)s.push("font-family:'"+l.font+"'");if(l.size)s.push('font-size:'+l.size*RT.K+'px');if(l.color)s.push('color:'+l.color);if(l.al)s.push('text-align:'+l.al);if(l.bo!==undefined)s.push('font-weight:'+(l.bo?700:400));if(l.it!==undefined)s.push('font-style:'+(l.it?'italic':'normal'));return '<p'+(s.length?' style="'+esc(s.join(';'))+'"':'')+'>'+(l.s?esc(l.s):'<br>')+'</p>'};
  const parseLines=t=>{const out=[],A0=t.al||'center';
    const blk=b=>{const segs=[{s:'',n:null}];const w=n=>{n.childNodes.forEach(c=>{if(c.nodeType===3){const g=segs[segs.length-1];g.s+=c.nodeValue;if(!g.n&&c.nodeValue.trim())g.n=c.parentElement}else if(c.nodeType===1){if(c.tagName==='BR')segs.push({s:'',n:null});else if(/^(P|DIV|H3|H4|LI|BLOCKQUOTE|UL|OL)$/.test(c.tagName)){blk(c)}else w(c)}})};
      if(/^(UL|OL)$/.test(b.tagName)){[...b.children].forEach(blk);return}w(b);if(segs.length>1&&!segs[segs.length-1].s.trim()&&!segs[segs.length-1].n)segs.pop();
      const ba=getComputedStyle(b).textAlign;segs.forEach(g=>{const e=g.n||b,cs=getComputedStyle(e),l={s:g.s.replace(/\s+/g,' ').trim()};
        const f=fam(cs.fontFamily);if(f&&f.toLowerCase()!==(t.font||'').toLowerCase())l.font=f;
        const z=Math.round(parseFloat(cs.fontSize)/RT.K*2)/2;if(Math.abs(z-t.size)>.01)l.size=z;
        const bo=(+cs.fontWeight||400)>=600;if(bo!==!!t.bo)l.bo=bo;const it=cs.fontStyle==='italic';if(it!==!!t.it)l.it=it;
        const c=hx(cs.color);if(c&&c.toLowerCase()!==(t.color||'').toLowerCase())l.color=c;
        const a=(ba==='start'?'left':ba==='end'?'right':ba);if(/^(left|right|center|justify)$/.test(a)&&a!==A0)l.al=a;out.push(l)})};
    ed.childNodes.forEach(c=>{if(c.nodeType===3){if(c.nodeValue.trim())out.push({s:c.nodeValue.trim()})}else if(c.nodeType===1){if(c.tagName==='BR')out.push({s:''});else blk(c)}});
    while(out.length>1&&!out[out.length-1].s)out.pop();return out.length?out:[{s:''}]};
  const live=()=>{if(RT.mode!=='text'||!RT.t)return;clearTimeout(RT.lt);RT.lt=setTimeout(()=>{const t=RT.t;t.lines=parseLines(t);t.text=t.lines.map(l=>l.s).join('\n');try{buildTexts()}catch(e){signale('textes',e)}},200)};
  const open=()=>{RT.mode='pres';RT.t=null;m.classList.remove('tmode');hdr.textContent='Présentation de l’exposition';dlg.setAttribute('aria-label',hdr.textContent);ed.removeAttribute('style');q('[data-c=szu]').textContent='px';ed.dataset.ph='Écrivez ici la présentation de l’exposition : le propos, l’artiste, la démarche…';
    ed.innerHTML=aboutHTML();m.hidden=false;cnt();setTimeout(()=>{ed.focus();try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(_){/* normal : commande inconnue de ce navigateur */}st()},30)};
  window.rtOpenText=t=>{if(!t)return;RT.mode='text';RT.t=t;RT.bk={lines:JSON.parse(JSON.stringify(t.lines||(t.text||'').split('\n').map(s=>({s})))),text:t.text};
    m.classList.add('tmode');hdr.textContent=t.kind==='poster'||t.img?'Texte de l’affiche':'Texte mural';dlg.setAttribute('aria-label',hdr.textContent);q('[data-c=szu]').textContent='cm';ed.dataset.ph='Écrivez le texte à afficher sur le mur…';
    const bg=(t.kind==='poster'||t.img)&&!t.nb?t.bg:'#e9e7e2';ed.style.cssText="font-family:'"+t.font+"',sans-serif;font-size:"+t.size*RT.K+'px;color:'+t.color+';text-align:'+(t.al||'center')+';font-weight:'+(t.bo?700:400)+';font-style:'+(t.it?'italic':'normal')+';background:'+bg+';line-height:1.25';
    ed.innerHTML=RT.bk.lines.map(l=>lineHTML(t,l)).join('');m.hidden=false;cnt();setTimeout(()=>{ed.focus();try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(_){/* normal : commande inconnue de ce navigateur */}st()},30)};
  const close=(ok)=>{if(RT.mode==='text'&&RT.t&&!ok){clearTimeout(RT.lt);RT.t.lines=RT.bk.lines;RT.t.text=RT.bk.text;try{buildTexts();fillText()}catch(e){signale('textes',e)}}m.hidden=true;RT.t=null};
  pa.onclick=open;eb.onclick=open;pa.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};
  m.querySelectorAll('[data-x]').forEach(b=>{b.type='button';b.onmousedown=e=>e.preventDefault();b.onclick=()=>{document.execCommand(b.dataset.x,false,null);ed.focus();st();cnt();live()}});
  q('[data-c=blk]').onchange=e=>{ed.focus();document.execCommand('formatBlock',false,'<'+e.target.value+'>');st();live()};
  q('[data-c=col]').oninput=e=>{ed.focus();document.execCommand('foreColor',false,e.target.value);live()};
  /* police et taille : sur la sélection, ou sur toute la ligne si rien n'est sélectionné */
  const selLine=()=>{const s=getSelection();if(!s.rangeCount||!s.isCollapsed)return;let n=s.anchorNode;while(n&&n.parentNode!==ed)n=n.parentNode;if(n&&n!==ed){const r=document.createRange();r.selectNodeContents(n);s.removeAllRanges();s.addRange(r)}};
  const keepSel=()=>{const s=getSelection();RT.rg=s.rangeCount&&ed.contains(s.anchorNode)?s.getRangeAt(0).cloneRange():null};const putSel=()=>{ed.focus();if(RT.rg){const s=getSelection();s.removeAllRanges();s.addRange(RT.rg)}};
  ['fnt','sz'].forEach(k=>q('[data-c='+k+']').addEventListener('mousedown',keepSel));q('[data-c=sz]').addEventListener('focus',keepSel);
  q('[data-c=fnt]').onchange=e=>{const f=e.target.value;if(!f)return;putSel();selLine();try{document.execCommand('styleWithCSS',false,true)}catch(_){/* normal : commande inconnue de ce navigateur */}document.execCommand('fontName',false,f);try{document.execCommand('styleWithCSS',false,false)}catch(_){/* normal : commande inconnue de ce navigateur */}st();live()};
  q('[data-c=sz]').onchange=e=>{const v=+String(e.target.value).replace(',','.');if(!(v>0))return;const px=RT.mode==='text'?v*RT.K:Math.max(8,Math.min(72,v));putSel();selLine();try{document.execCommand('styleWithCSS',false,false)}catch(_){/* normal : commande inconnue de ce navigateur */}document.execCommand('fontSize',false,'7');
    ed.querySelectorAll('font[size="7"]').forEach(f=>{const sp=document.createElement('span');sp.style.fontSize=px+'px';if(f.getAttribute('face'))sp.style.fontFamily=f.getAttribute('face');if(f.getAttribute('color'))sp.style.color=f.getAttribute('color');while(f.firstChild)sp.appendChild(f.firstChild);f.replaceWith(sp)});
    ed.querySelectorAll('[style*="xxx-large"]').forEach(x=>x.style.fontSize=px+'px');st();live()};
  q('[data-c=link]').onmousedown=e=>e.preventDefault();q('[data-c=link]').onclick=()=>{let u=prompt('Adresse du lien (https://…)','https://');if(!u)return;if(!/^(https?:|mailto:)/i.test(u))u='https://'+u;ed.focus();document.execCommand('createLink',false,u)};
  ed.addEventListener('input',()=>{cnt();live()});ed.addEventListener('keyup',st);ed.addEventListener('mouseup',st);
  ed.addEventListener('paste',e=>{const h=e.clipboardData&&e.clipboardData.getData('text/html'),t=e.clipboardData&&e.clipboardData.getData('text/plain');e.preventDefault();if(h)document.execCommand('insertHTML',false,rtClean(h));else if(t)document.execCommand('insertText',false,t);live()});
  q('[data-c=x]').onclick=()=>close();q('[data-c=cancel]').onclick=()=>close();m.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  q('[data-c=save]').onclick=()=>{if(RT.mode==='text'&&RT.t){clearTimeout(RT.lt);const t=RT.t;t.lines=parseLines(t);t.text=t.lines.map(l=>l.s).join('\n');try{buildTexts();fillText()}catch(e){signale('textes',e)}close(1);return}
    const h=rtClean(ed.innerHTML),t=rtText(h);S.aboutH=t?h:'';S.about=t;pa.value=t.replace(/\s+/g,' ');close(1);try{updTitle()}catch(e){signale('titre',e)}};
  window._RT=RT;
  const sync=()=>{if(document.activeElement!==pa)pa.value=(S.about||'').replace(/\s+/g,' ')};setInterval(sync,1500);sync()}}

/* ===== 15. v163 : le panneau « Texte / affiche » utilise le même éditeur que la présentation ===== */
{const st=document.createElement('style');st.textContent='#etl .pv{border:1px solid #dcdce2;border-radius:10px;padding:10px;max-height:180px;overflow:auto;cursor:pointer;line-height:1.25;background:#fafafa}#etl .pv:hover{border-color:#1a5fd6}#etl .pv p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}#etl .pv i.e{color:#999}';document.head.appendChild(st);
  const PEN='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg>';
  const ab=$('etl_add');if(ab){ab.innerHTML=PEN+'Éditer le texte (mise en page)';ab.title='Ouvrir l’éditeur de texte : police, taille, gras, couleur, alignement… par ligne';ab.onclick=()=>{if(selT)rtOpenText(selT)}}
  renderLines=function(){const t=selT,box=$('etl');if(!box)return;box.innerHTML='';if(!t)return;t.lines=t.lines||(t.text||'').split('\n').map(s=>({s}));
    const pv=document.createElement('div');pv.className='pv';pv.title='Cliquer pour éditer le texte';pv.style.background=(t.kind==='poster'||t.img)&&!t.nb?t.bg:'#fafafa';
    const mx=Math.max(...t.lines.map(l=>l.size||t.size)),k=Math.min(2.2,22/mx);
    pv.innerHTML=t.lines.map(l=>{const s=["font-family:'"+(l.font||t.font)+"',sans-serif",'font-size:'+Math.max(9,(l.size||t.size)*k)+'px','color:'+(l.color||t.color),'text-align:'+(l.al||t.al||'center'),'font-weight:'+((l.bo!==undefined?l.bo:t.bo)?700:400),'font-style:'+((l.it!==undefined?l.it:t.it)?'italic':'normal')];return '<p style="'+esc(s.join(';'))+'">'+(l.s?esc(l.s):'&nbsp;')+'</p>'}).join('')||'<i class="e">(vide)</i>';
    pv.onclick=()=>rtOpenText(t);box.append(pv)};
  /* double-clic sur un texte du mur en mode édition : ouvre l'éditeur */
  try{$('c').addEventListener('dblclick',()=>{if(mode!=='edit')return;const p=scene.pick(scene.pointerX,scene.pointerY,m=>m.metadata&&m.metadata.text);if(p&&p.hit){const t=p.pickedMesh.metadata.text;if(selT!==t)selText(t);rtOpenText(t)}})}catch(e){signale('textes',e)}
  try{if(selT)fillText()}catch(e){signale('textes',e)}}

/* ===== 16. v163 : galerie intégrée dans une page du site (iframe) en mode présentation : pas de bandeau du haut ===== */
{let inF=false;try{inF=window.self!==window.top}catch(_){inF=true}
  const st=document.createElement('style');st.textContent='body.pub.embed #bar,body.pub.embed #sub{display:none!important}body.pub.embed #c{top:0!important;height:100%!important}body.pub.embed #skg{top:0!important}body.pub.embed #hp{top:12px!important}';document.head.appendChild(st);
  if(inF)document.body.classList.add('embed')}

/* ===== 17. v164 : taille de l'affiche dans l'éditeur — saisie en cm ou poignées à la souris ===== */
{const m=document.getElementById('rte'),ed=m&&m.querySelector('.ed'),RT=window._RT;if(m&&ed&&RT&&!m.querySelector('.stage')){
  const st=document.createElement('style');st.textContent='#rte .stage{flex:1;display:flex;min-height:0;overflow:hidden}#rte .pgw{display:contents}#rte .pgh,#rte .pgl{display:none}'+
   '#rte.tmode .stage{display:block;overflow:auto;background:#d6d7db;padding:26px 40px 44px}#rte.tmode .pgw{display:block;position:relative;margin:0 auto;width:max-content}'+
   '#rte.tmode .ed{flex:none;box-sizing:border-box;overflow:visible;box-shadow:0 3px 16px #0003}#rte.tmode .ed.pst{display:flex;flex-direction:column;justify-content:center}#rte.tmode .ed.pim{justify-content:flex-end}'+
   '#rte.tmode .pgh{display:block;position:absolute;z-index:2;background:#1a5fd6;border:2px solid #fff;box-shadow:0 1px 4px #0005;touch-action:none}#rte.tmode .pgh.r{right:-7px;top:50%;width:10px;height:38px;margin-top:-19px;border-radius:6px;cursor:ew-resize}'+
   '#rte.tmode .pgh.b{bottom:-7px;left:50%;height:10px;width:38px;margin-left:-19px;border-radius:6px;cursor:ns-resize}#rte.tmode .pgh.c{right:-9px;bottom:-9px;width:16px;height:16px;border-radius:50%;cursor:nwse-resize}#rte.tmode .pgw.txt .pgh.b,#rte.tmode .pgw.txt .pgh.c{display:none}'+
   '#rte.tmode .pgl{display:block;position:absolute;right:0;bottom:-30px;font:12px system-ui;color:#333;background:#fff;border-radius:6px;padding:3px 8px;box-shadow:0 1px 4px #0002;white-space:nowrap}'+
   '#rte .tmo{display:none;align-items:center;gap:4px;font:13px system-ui;color:#444}#rte.tmode .tmo{display:inline-flex}#rte .tmo input{width:58px;height:32px;border:1px solid #dcdce2;border-radius:7px;padding:0 6px}#rte .tmo.txt .hh{display:none}';document.head.appendChild(st);
  const sg=document.createElement('div');sg.className='stage';const pw=document.createElement('div');pw.className='pgw';ed.parentNode.insertBefore(sg,ed);sg.appendChild(pw);pw.appendChild(ed);
  pw.insertAdjacentHTML('beforeend','<i class="pgh r" title="Largeur de l’affiche (glisser)"></i><i class="pgh b" title="Hauteur de l’affiche (glisser)"></i><i class="pgh c" title="Taille de l’affiche (glisser : garde les proportions ; Maj : libre)"></i><span class="pgl"></span>');
  const tb=m.querySelector('.tb');tb.insertAdjacentHTML('afterbegin','<span class="tmo" title="Taille de l’affiche sur le mur">Taille <input data-c="pw" type="number" min="10" max="2000" step="1" title="Largeur (cm)"><span class="hh">×</span><input class="hh" data-c="ph" type="number" min="10" max="2000" step="1" title="Hauteur (cm)"> cm</span><span class="sep tmo"></span>');
  const iw=tb.querySelector('[data-c=pw]'),ih=tb.querySelector('[data-c=ph]'),lb=pw.querySelector('.pgl'),isP=t=>t.kind==='poster'||!!t.img;let bk=null,rb=0;
  const lay=()=>{const t=RT.t;if(!t)return;const K=RT.K,P=isP(t);ed.classList.toggle('pst',P);ed.classList.toggle('pim',!!t.img);pw.classList.toggle('txt',!P);tb.querySelector('.tmo').classList.toggle('txt',!P);
    ed.style.width=t.w*K+'px';ed.style.padding=(12/5.12*K).toFixed(1)+'px '+(24/5.12*K).toFixed(1)+'px';ed.style.height=P?t.h*K+'px':'';ed.style.minHeight=P?'':Math.max(40,2*t.size*K)+'px';
    if(document.activeElement!==iw)iw.value=Math.round(t.w);if(document.activeElement!==ih)ih.value=Math.round(t.h);lb.textContent=P?Math.round(t.w)+' × '+Math.round(t.h)+' cm':'Largeur '+Math.round(t.w)+' cm'};
  const reb=()=>{clearTimeout(rb);rb=setTimeout(()=>{try{buildTexts()}catch(e){signale('textes',e)}},60)};
  const _o=window.rtOpenText;window.rtOpenText=function(t){if(!t)return;const P=isP(t);m.classList.add('tmode');m.hidden=false;const aw=Math.max(300,sg.clientWidth-90),ah=Math.max(220,sg.clientHeight-80);RT.K=Math.max(1.5,Math.min(10,Math.min(aw/t.w,P?ah/t.h:12)));_o.apply(this,arguments);bk={w:t.w,h:t.h,ar:t._ar};lay()};
  const restore=()=>{if(RT.mode==='text'&&RT.t&&bk){RT.t.w=bk.w;RT.t.h=bk.h}};
  m.addEventListener('click',e=>{if(e.target.closest('[data-c=cancel],[data-c=x]'))restore()},true);m.addEventListener('keydown',e=>{if(e.key==='Escape')restore()},true);
  m.addEventListener('click',e=>{if(e.target.closest('[data-c=save]'))setTimeout(()=>{try{fillText()}catch(e){signale('textes',e)}},0)},false);
  const setW=(w,keep)=>{const t=RT.t;if(!t)return;w=Math.max(10,Math.min(2000,w));if(keep&&isP(t)&&t.w>0)t.h=Math.max(10,t.h*w/t.w);t.w=w;t._ar=1;lay();reb()};
  const setH=h=>{const t=RT.t;if(!t||!isP(t))return;t.h=Math.max(10,Math.min(2000,h));t._ar=1;lay();reb()};
  iw.oninput=()=>{const v=+String(iw.value).replace(',','.');if(v>=10)setW(v,false)};ih.oninput=()=>{const v=+String(ih.value).replace(',','.');if(v>=10)setH(v)};
  pw.querySelectorAll('.pgh').forEach(h=>h.addEventListener('pointerdown',e=>{const t=RT.t;if(!t)return;e.preventDefault();h.setPointerCapture(e.pointerId);const x0=e.clientX,y0=e.clientY,w0=t.w,h0=t.h,K=RT.K,k=h.classList[1];
    const mv=ev=>{const dw=(ev.clientX-x0)/K,dh=(ev.clientY-y0)/K;if(k==='r')setW(Math.round(w0+dw),false);else if(k==='b')setH(Math.round(h0+dh));else if(ev.shiftKey){setW(Math.round(w0+dw),false);setH(Math.round(h0+dh))}else{const f=Math.max((w0+dw)/w0,(h0+dh)/h0);t.w=Math.max(10,Math.round(w0*f));t.h=Math.max(10,Math.round(h0*f));t._ar=1;lay();reb()}};
    const up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);try{buildTexts()}catch(e){signale('textes',e)}};h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)}))}}

/* ===== 18. v164 : canapés design — 6 styles (box cuir, lounge bas, scandinave, modulaire, angle avec méridienne, cube & tube) ===== */
{const SFS={box:'Box — accoudoirs carrés',lounge:'Lounge bas',scandi:'Scandinave',modu:'Modulaire',angle:'Angle + méridienne',cube:'Cube & tube chromé'};
  const SFD={box:[.88,.82],lounge:[1.02,.66],scandi:[.86,.82],modu:[1.04,.72],angle:[1.62,.8],cube:[.78,.7]};
  window.SFS=SFS;
  const TY=(x,y,z,ry,rx,rz)=>BABYLON.Matrix.RotationYawPitchRoll(ry||0,rx||0,rz||0).multiply(BABYLON.Matrix.Translation(x,y,z));
  const sL=c=>Math.max(1.3,Math.min(3.6,c.L||RZC.sf.L));
  const fMat=f=>f==='chene'?rzMat('sfoak',()=>{const q=rzP('#b08a5a',.55,0);const t=PC.wood||(PC.wood=PRE.wood());q.albedoTexture=TT(t[0],.3,1);return q}):rzFrame(f==='laiton'?'laiton':f==='noir'?'noir':'chrome');
  const fin=(r,c,A,mt)=>{const m=pgMesh(A,r,c,mt);if(m)m.receiveShadows=true;return m};
  const nSeat=w=>w>2.2?3:w>1.25?2:1;
  /* coussin d'assise + coussin de dossier passepoilés, répétés */
  const cushions=(A,W,x0,x1,n,sy,SH,sz,sd,by,bh,bt,bz,ra,cr,bul)=>{const wi=(x1-x0)/n,wl=(a,b)=>pgTube(W,[a,b],()=>.005,5);
    for(let i=0;i<n;i++){const x=x0+wi*(i+.5),cw=wi-.01;rbox(A,TY(x,sy,sz),cw,SH,sd,cr,bul);const hx=cw/2-cr*.8,zf=sz-sd/2+.005;wl(V(x-hx,sy+SH/2-cr*.3,zf),V(x+hx,sy+SH/2-cr*.3,zf));
      if(bh)rbox(A,TY(x,by,bz,0,ra),cw,bh,bt,cr*1.2,bul*1.5)}};
  /* Lounge bas : assise profonde et basse, accoudoirs fins, socle en retrait, deux coussins déco */
  const lounge=(r,c)=>{const L=sL(c),D=1.02,AW=.11,PH=.07,mt=sfMat(c),A=pgAcc(),W=pgAcc(),F=pgAcc();
    rbox(F,TY(0,PH/2,0),L-.16,PH,D-.16,.01,0);
    rbox(A,TY(0,PH+.11,0),L-2*AW+.01,.22,D-.01,.02,0);rbox(A,TY(0,PH+.29,D/2-.08),L-2*AW+.01,.58-PH,.16,.03,.003);
    [-1,1].forEach(s=>rbox(A,TY(s*(L/2-AW/2),PH+.21,0),AW,.42,D,.035,.002));
    const n=L>2.5?2:1;cushions(A,W,-L/2+AW,L/2-AW,n,PH+.22+.07,.15,-.07,D-.16,PH+.22+.14+.17,.36,.2,D/2-.16-.1,-.2,.05,.012);
    const PL=pgAcc();[-1,1].forEach(s=>rbox(PL,TY(s*(L/2-AW-.26),PH+.22+.15+.19,D/2-.4,s*.18,-.22,s*.06),.4,.38,.11,.05,.03));
    {const b=BABYLON.Color3.FromHexString((c.cc||(RZC.sf.vs[c.v||'beige']||RZC.sf.vs.beige)[0])),lum=b.r*.3+b.g*.59+b.b*.11,k=lum>.45?.62:1.7,h='#'+[b.r,b.g,b.b].map(v=>Math.round(Math.min(1,v*k)*255).toString(16).padStart(2,'0')).join('');fin(r,c,PL,sfMat({v:'gris',cc:h}))}
    fin(r,c,A,mt);fin(r,c,W,mt);fin(r,c,F,fMat(c.f||'noir'))};
  /* Scandinave : bras arrondis, coussins séparés, pieds fuselés en chêne inclinés */
  const scandi=(r,c)=>{const L=sL(c),D=.86,AW=.1,leg=.2,mt=sfMat(c),A=pgAcc(),W=pgAcc(),LG=pgAcc();
    rbox(A,TY(0,leg+.07,0),L-.01,.14,D-.01,.035,0);rbox(A,TY(0,leg+.29,D/2-.06),L-2*AW+.02,.44,.12,.04,.003);
    [-1,1].forEach(s=>rbox(A,TY(s*(L/2-AW/2),leg+.24,0),AW,.34,D,.05,.004));
    const n=nSeat(L-2*AW);cushions(A,W,-L/2+AW,L/2-AW,n,leg+.14+.065,.13,-.05,D-.13,leg+.14+.13+.2,.4,.15,D/2-.12-.08,-.1,.045,.01);
    const lx=L/2-.09,lz=D/2-.1;[[-lx,-lz],[lx,-lz],[-lx,lz],[lx,lz]].forEach(([x,z])=>pgTube(LG,[V(x,leg+.002,z),V(x+Math.sign(x)*.035,.003,z+Math.sign(z)*.03)],t=>.022*(1-.45*t),12));
    fin(r,c,A,mt);fin(r,c,W,mt);fin(r,c,LG,fMat(c.f||'chene'))};
  /* Modulaire : modules sans accoudoirs posés au sol, gros coussins */
  const modu=(r,c)=>{const L=sL(c),D=1.04,mt=sfMat(c),A=pgAcc(),W=pgAcc(),F=pgAcc(),n=Math.max(2,Math.round(L/.92)),wi=L/n;
    for(let i=0;i<n;i++){const x=-L/2+wi*(i+.5),cw=wi-.012;rbox(F,TY(x,.012,0),cw-.04,.024,D-.06,.006,0);rbox(A,TY(x,.024+.1,0),cw,.2,D,.04,.004);
      rbox(A,TY(x,.224+.1,-.08),cw-.01,.2,D-.17,.085,.022);rbox(A,TY(x,.224+.3,D/2-.15,0,-.16),cw-.01,.42,.28,.11,.03)}
    fin(r,c,A,mt);fin(r,c,W,mt);fin(r,c,F,fMat('noir'))};
  /* Angle : canapé + méridienne à droite (vu de face) */
  const angle=(r,c)=>{const L=Math.max(2,sL(c)),DC=1.62,D=.9,AW=.14,leg=.1,WC=.92,mt=sfMat(c),A=pgAcc(),W=pgAcc(),LG=pgAcc(),zb=DC/2,zm=zb-D/2;
    rbox(A,TY(-WC/2,leg+.08,zm),L-WC+.01,.16,D-.01,.02,0);rbox(A,TY(L/2-WC/2,leg+.08,0),WC,.16,DC,.02,0);
    rbox(A,TY(0,leg+.36,zb-.075),L,.56,.15,.03,.003);rbox(A,TY(-L/2+AW/2,leg+.27,zm),AW,.54,D,.03,.003);
    const n=nSeat(L-WC-AW);cushions(A,W,-L/2+AW,L/2-WC,n,leg+.16+.07,.14,zm-.07,D-.15,leg+.16+.14+.17,.38,.19,zb-.15-.11,-.14,.045,.01);
    rbox(A,TY(L/2-WC/2,leg+.16+.07,-.07),WC-.01,.14,DC-.15,.045,.01);rbox(A,TY(L/2-WC/2,leg+.16+.14+.17,zb-.15-.11,0,-.14),WC-.01,.38,.19,.055,.015);
    [[-L/2+.06,-zb+DC-D+.06],[-L/2+.06,zb-.06],[L/2-.06,-zb+.06],[L/2-.06,zb-.06],[L/2-WC+.06,-zb+.06]].forEach(([x,z])=>rbox(LG,TY(x,leg/2,z),.05,leg,.05,.008,0));
    fin(r,c,A,mt);fin(r,c,W,mt);fin(r,c,LG,fMat(c.f||'noir'))};
  /* Cube & tube : coussins cubiques maintenus par un cadre tubulaire chromé */
  const cube=(r,c)=>{const L=sL(c),D=.78,AW=.22,y0=.2,H=.68,mt=sfMat(c),A=pgAcc(),TB=pgAcc(),R=.012,tube=(a,b)=>pgTube(TB,[a,b],()=>R,10);
    rbox(A,TY(0,y0+.09,0),L-2*AW,.18,D-.04,.03,.002);const n=nSeat(L-2*AW);
    for(let i=0;i<n;i++){const wi=(L-2*AW)/n,x=-L/2+AW+wi*(i+.5);rbox(A,TY(x,y0+.18+.075,-.09),wi-.012,.15,D-.24,.035,.006);rbox(A,TY(x,y0+.18+.24,D/2-.12),wi-.012,.48,.2,.035,.004)}
    [-1,1].forEach(s=>rbox(A,TY(s*(L/2-AW/2),y0+.22,0),AW-.012,.44,D-.03,.035,.004));
    const X=L/2+R,Z=D/2+R,ya=y0-.005,yt=H-.03;[-1,1].forEach(s=>{tube(V(s*X,ya,-Z),V(s*X,ya,Z));tube(V(s*X,yt-.04,-Z),V(s*X,yt-.04,Z))});
    tube(V(-X,ya,-Z),V(X,ya,-Z));tube(V(-X,ya,Z),V(X,ya,Z));tube(V(-X,yt,Z),V(X,yt,Z));
    [[-X,-Z],[X,-Z],[-X,Z],[X,Z]].forEach(([x,z])=>tube(V(x,.012,z),V(x,(z>0?yt:yt-.04)+R,z)));
    fin(r,c,A,mt);fin(r,c,TB,fMat(c.f||'chrome'))};
  const ST={lounge,scandi,modu,angle,cube};const _box=RZK.sf;
  RZK.sf=function(r,c){const f=ST[c.st];if(f){try{return f(r,c)}catch(e){console.warn('[Galerie3D] canapé',c.st,e)}}return _box(r,c)};
  RZT.sf=c=>{const d=SFD[c.st]||SFD.box;return [c.st==='angle'?Math.max(2,sL(c)):sL(c),d[0],d[1]]};
  /* réglage « Style » dans la barre de l'objet */
  {const s=document.getElementById('rzop');if(s&&!document.getElementById('sfstl')){const w=document.createElement('label');w.id='sfstl';w.hidden=true;w.innerHTML='Style<select id="sfst">'+Object.entries(SFS).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select>';s.insertBefore(w,s.firstChild);
    document.getElementById('sfst').onchange=e=>{if(selC&&selC.k==='sf'){selC.st=e.target.value;buildChairs();try{selChair(selC)}catch(e){signale('fiche du meuble',e)}}}}}
  RZF.push(c=>{const g=$('sfstl'),t=c&&c.k==='sf';if(g){g.hidden=!t;if(t)$('sfst').value=c.st||'box'}});
  /* une tuile par style */
  window.SF_TILES=[['box','noir','chrome','<path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 11h3v4h12v-4h3v6H3zM5 17v2M19 17v2"/>'],['lounge','beige','noir','<path d="M3 15h18v3H3zM5 15v-4h14v4M3 18v-5h2M21 18v-5h-2M7 13l2-1"/>'],['scandi','gris','chene','<path d="M4 9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6H4zM6 12h12M6 15l-1 4M18 15l1 4"/>'],
    ['modu','beige','noir','<path d="M3 12h6v6H3zM9 12h6v6H9zM15 12h6v6h-6zM4 12V8h4v4M10 12V8h4v4M16 12V8h4v4"/>'],['angle','gris','noir','<path d="M3 7h18v5H3zM3 12h12v4H3zM15 12h6v8h-6zM3 16v2"/>'],['cube','noir','chrome','<path d="M5 10h14v6H5zM3 9h2v7H3zM19 9h2v7h-2zM3 18h18M4 18v2M20 18v2"/>']];
  window.addSofa=(st,v,f)=>{try{const VT=viewTarget(),e=VT.e,a=VT.a,dd=st==='angle'?2.8:2.4,c={id:'c'+Date.now(),k:'sf',st,v,f,L:st==='angle'?2.6:st==='modu'?2.8:2.2,x:e.m[0]+e.d[0]*a+e.n[0]*dd,z:e.m[1]+e.d[1]*a+e.n[1]*dd,ry:Math.atan2(-e.n[0],-e.n[1])};chairs.push(c);buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}}catch(e){console.warn('[Galerie3D] canapé',e)}}}

/* ===== 19. v164 : onglet Mobilier rangé par familles (repliables) + recherche ===== */
setTimeout(()=>{try{const tl=document.querySelector('section.tp[data-t="mobilier"] .tiles');if(!tl||document.getElementById('fams'))return;const card=tl.closest('.cd2')||tl.parentNode;
  const P=s=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+s+'</svg>';
  const FAM=[['assises','Chaises, fauteuils & bancs','<path d="M7 11V6a2 2 0 012-2h6a2 2 0 012 2v5M5 11h14v5H5zM7 16v4M17 16v4"/>',['Chaise','Fauteuil','Banc capitonné','Banc design','Banc cuir']],
    ['canapes','Canapés','<path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 11h3v4h12v-4h3v6H3zM5 17v2M19 17v2"/>',[]],
    ['tables','Tables, accueil & vitrines','<ellipse cx="12" cy="8" rx="9" ry="3.5"/><path d="M12 11.5V19M7 20h10"/>',['Table','Banque d\'accueil','Vitrine','Cube']],
    ['expo','Sculptures & balisage','<path d="M8 21V11h8v10M7 21h10"/><circle cx="12" cy="7" r="3"/>',['Socle + sculpture','Potelets à cordon']],
    ['textes','Textes & affiches','<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/>',['Texte','Affiche']],
    ['plantes','Plantes','<path d="M8 21h8l1-6H7zM12 15V5M12 9q-4-1-5-5M12 7q4-1 5-4"/>',['Plante en pot']],
    ['autres','Autres','<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>',[]]];
  const lbl=b=>((b.querySelector('span')||b).textContent||'').trim(),pg=document.getElementById('pgtl'),all=[...tl.querySelectorAll('.tile')];
  const st=document.createElement('style');st.textContent='#fams{display:grid;gap:6px}#fsrch{display:flex;align-items:center;gap:6px;border:1px solid #d9dbe1;border-radius:10px;padding:0 10px;height:36px;background:#fff;margin-bottom:4px}#fsrch input{text-align:left!important;border:0!important;outline:0;flex:1;min-width:0;height:32px;padding:0!important;font:14px system-ui;background:transparent;box-shadow:none!important}#fsrch svg{width:16px;height:16px;fill:none;stroke:#777;stroke-width:2}'+
    '.fam{border:1px solid #e4e6eb;border-radius:12px;background:#fff;overflow:hidden}.fam>.fh{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:9px;width:100%;padding:9px 11px;cursor:pointer;font:600 13.5px system-ui;color:#1b1f27}.fam>.fh:hover{background:#f3f5fa}.fam>.fh:focus-visible{outline:2px solid #1a5fd6;outline-offset:-2px}'+
    '.fam>.fh .ic{width:20px;height:20px;flex:none}.fam>.fh small{margin-left:auto;font:500 11.5px system-ui;color:#7a7f8a;background:#f0f1f4;border-radius:999px;padding:1px 8px}.fam>.fh .chv{width:14px;height:14px;fill:none;stroke:#555;stroke-width:2.2;transition:transform .15s;flex:none}.fam.open>.fh .chv{transform:rotate(90deg)}'+
    '.fam>.tiles{display:none!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:2px 8px 9px}.fam.open>.tiles{display:grid!important}.fam .tile{min-height:66px!important;padding:7px 3px!important;font-size:11.5px!important;border-radius:10px}.fam .tile .ic{width:22px;height:22px}.fam[hidden]{display:none}.fam .tile[hidden]{display:none}#fnone{font-size:12.5px;color:#777;padding:6px 4px}';document.head.appendChild(st);
  const box=document.createElement('div');box.id='fams';box.innerHTML='<label id="fsrch" title="Rechercher un objet"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="fsq" type="search" placeholder="Rechercher : chaise, canapé, plante…" aria-label="Rechercher un objet"></label>';
  let open={};try{open=JSON.parse(localStorage.getItem('g3dFam')||'{}')}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}if(!Object.keys(open).length)open={assises:1,canapes:1};
  const save=()=>{try{localStorage.setItem('g3dFam',JSON.stringify(open))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};const fe={};
  FAM.forEach(([k,n,ic])=>{const f=document.createElement('div');f.className='fam'+(open[k]?' open':'');f.dataset.f=k;f.innerHTML='<button type="button" class="fh" aria-expanded="'+!!open[k]+'">'+P(ic)+'<span>'+n+'</span><small></small><svg class="chv" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div class="tiles"></div>';
    f.querySelector('.fh').onclick=()=>{const o=!f.classList.contains('open');f.classList.toggle('open',o);f.querySelector('.fh').setAttribute('aria-expanded',o);open[k]=o?1:0;save()};fe[k]=f;box.appendChild(f)});
  const put=(k,b)=>fe[k].querySelector('.tiles').appendChild(b);
  const sfab=document.getElementById('sfab');(window.SF_TILES||[]).forEach(([st,v,f,ic])=>{const b=document.createElement('button');b.type='button';b.className='tile';const nm=(window.SFS||{})[st]||st;b.title='Ajouter : canapé '+nm+' (couleur, revêtement, pieds et longueur réglables)';b.dataset.kw='canapé sofa '+nm;
    b.innerHTML=P(ic)+'<span>'+nm.replace(' — accoudoirs carrés','')+'</span>';b.onclick=()=>addSofa(st,v,f);if(st==='box')b.id='sfab2';put('canapes',b)});
  const after=el=>pg&&(pg.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING);
  all.forEach(b=>{if(b===sfab){b.remove();return}const l=lbl(b);let k=FAM.find(F=>F[3].includes(l));k=k?k[0]:after(b)?'plantes':/plante|ficus|olivier|palm/i.test(l)?'plantes':/canap/i.test(l)?'canapes':'autres';put(k,b)});if(pg)pg.remove();
  const nm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const cnt=()=>{let any=0;const q=nm(document.getElementById('fsq').value.trim());FAM.forEach(([k])=>{const f=fe[k],ts=[...f.querySelectorAll('.tile')];let v=0;ts.forEach(t=>{const ok=!q||nm(lbl(t)+' '+(t.title||'')+' '+(t.dataset.kw||'')+' '+f.querySelector('.fh span').textContent).includes(q);t.hidden=!ok;if(ok)v++});
      f.hidden=!ts.length||(q&&!v);f.querySelector('small').textContent=q?v:ts.length;if(q&&v){f.classList.add('open')}else if(q){}else f.classList.toggle('open',!!open[k]);any+=v});document.getElementById('fnone').hidden=!q||!!any};
  box.insertAdjacentHTML('beforeend','<div id="fnone" hidden>Aucun objet ne correspond.</div>');tl.replaceWith(box);document.getElementById('fsq').oninput=cnt;cnt();
  const h4=card.querySelector('h4');if(h4)h4.lastChild&&h4.lastChild.nodeType===3&&(h4.lastChild.nodeValue='Ajouter un objet')}catch(e){console.warn('[Galerie3D] familles mobilier',e)}},0);

/* ===== 20. v165 : fenêtre « À propos » mieux mise en page + champ Présentation lisible dans l'onglet Expo ===== */
{const st=document.createElement('style');st.textContent=
  '#ab2>div{padding:0!important;max-width:min(760px,94vw)!important;width:min(760px,94vw);max-height:88vh;overflow:auto;border-radius:18px!important;box-shadow:0 24px 70px #0006}'+
  '#ab2 #ab2x{position:sticky;float:right;top:14px;margin:14px 14px 0 0;z-index:2}'+
  '#ab2t{margin:0;padding:38px 70px 0 44px;font:700 clamp(24px,3.4vw,34px)/1.15 system-ui,-apple-system,"Segoe UI",sans-serif;color:#15171c;letter-spacing:-.01em}'+
  '#ab2t:before{content:attr(data-eye);display:block;font:600 12px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#1a5fd6;margin-bottom:12px}'+
  '#ab2p{padding:10px 44px 34px;margin:0;color:#23262d}#ab2p .who{font:500 17px/1.4 system-ui,sans-serif;color:#555b66;margin:0 0 20px}#ab2p .who b{color:#15171c;font-weight:650}'+
  '#ab2p .txt{font:17px/1.7 Georgia,"Times New Roman",serif;color:#262a31;max-width:64ch;border-top:1px solid #e6e8ec;padding-top:22px}#ab2p .txt>:first-child{margin-top:0}#ab2p .txt p{margin:0 0 1em}#ab2p .txt h3{font:650 1.25em/1.3 system-ui,sans-serif;margin:1.2em 0 .45em}#ab2p .txt h4{font:650 1.06em/1.3 system-ui,sans-serif;margin:1.1em 0 .4em}'+
  '#ab2p .txt blockquote{margin:1em 0;padding:.2em 0 .2em 18px;border-left:3px solid #1a5fd6;color:#444;font-style:italic}#ab2p .txt ul,#ab2p .txt ol{margin:.4em 0 1em 1.4em;padding:0}#ab2p .txt hr{border:0;border-top:1px solid #e6e8ec;margin:1.4em 0}#ab2p .txt a{color:#1a5fd6}'+
  '#ab2p .ft{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:26px;padding-top:18px;border-top:1px solid #e6e8ec}#ab2p .ft .n{font:500 14px system-ui,sans-serif;color:#666;margin-right:auto}#ab2p .ft button{display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 16px;border-radius:999px;border:1px solid #d4d7de;background:#fff;font:600 14px system-ui,sans-serif;color:#1b1f27;cursor:pointer}#ab2p .ft button:hover{background:#f1f4fb}#ab2p .ft button.pr{background:#1a5fd6;border-color:#1a5fd6;color:#fff}#ab2p .ft svg{width:16px;height:16px}'+
  '@media (max-width:600px){#ab2t{padding:30px 60px 0 24px}#ab2p{padding:8px 24px 26px}#ab2p .txt{font-size:16px}}'+
  '.prw{display:grid;gap:8px;margin-top:4px}.prw .pl{font-size:14px;color:inherit}.prw .prv{border:1px solid #dcdfe5;border-radius:12px;padding:10px 12px;font:13.5px/1.5 Georgia,serif;color:#333;max-height:7.6em;overflow:hidden;cursor:pointer;background:#fafbfc;position:relative}.prw .prv:hover{border-color:#1a5fd6}.prw .prv p,.prw .prv h3,.prw .prv h4,.prw .prv ul,.prw .prv ol,.prw .prv blockquote{margin:0 0 .4em;font-size:1em}.prw .prv:after{content:"";position:absolute;left:0;right:0;bottom:0;height:2em;background:linear-gradient(#fafbfc00,#fafbfc)}.prw .prv i.e{color:#888;font-style:normal}'+
  '.prw .peb{display:flex;align-items:center;justify-content:center;gap:8px;height:40px;border-radius:10px;border:1px solid #cfd3dc;background:#fff;cursor:pointer;font:600 14px system-ui,sans-serif;color:#1b1f27}.prw .peb:hover{background:#f1f4fb}';document.head.appendChild(st);
  /* #ab2p était un <p> : on le remplace par un bloc pour y mettre des paragraphes */
  {const p=document.getElementById('ab2p');if(p&&p.tagName==='P'){const d=document.createElement('div');d.id='ab2p';p.replaceWith(d)}}
  const nW=()=>works.filter(k=>k.wall>=0).length,wl=n=>(typeof LANG==='undefined'||LANG==='fr')?(n+' œuvre'+(n>1?'s':'')):(n+' '+tr('works'));
  const PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>',LIST='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>';
  menuAct.about=function(){const t=document.getElementById('ab2t'),p=document.getElementById('ab2p');t.textContent=S.title||'Exposition';t.dataset.eye=(typeof LANG==='undefined'||LANG==='fr')?'Exposition':tr('about');
    const who=[S.artist?'<b>'+esc(S.artist)+'</b>':'',S.year?esc(S.year):''].filter(Boolean).join(' · '),h=aboutHTML(),n=nW();
    p.innerHTML=(who?'<div class="who">'+who+'</div>':'')+((S.aboutH||S.about||'').trim()?'<div class="txt">'+h+'</div>':'')+'<div class="ft"><span class="n">'+wl(n)+'</span>'+(n?'<button type="button" data-g="list">'+LIST+esc(tr('list'))+'</button><button type="button" class="pr" data-g="tour">'+PLAY+esc(tr('tour'))+'</button>':'')+'</div>';
    p.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{document.getElementById('ab2').hidden=true;menuAct[b.dataset.g]()});document.getElementById('ab2').hidden=false;const bx=document.querySelector('#ab2>div');if(bx)bx.scrollTop=0};
  /* onglet Expo : la présentation a sa propre ligne, avec un aperçu et un grand bouton */
  const pa=document.getElementById('pa'),paw=document.getElementById('paw'),lb=pa&&pa.closest('label');
  if(pa&&lb&&!document.querySelector('.prw')){const w=document.createElement('div');w.className='prw';w.innerHTML='<span class="pl">Présentation</span><div class="prv" tabindex="0" role="button" title="Cliquer pour écrire ou modifier la présentation"></div><button type="button" class="peb">✎ Écrire / modifier la présentation</button>';
    lb.parentNode.insertBefore(w,lb.nextSibling);lb.hidden=true;lb.style.display='none';const pv=w.querySelector('.prv'),go=()=>{const b=document.getElementById('pae');if(b)b.click();else pa.click()};pv.onclick=go;pv.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}};w.querySelector('.peb').onclick=go;
    let last=null;const rf=()=>{const k=(S.aboutH||'')+'|'+(S.about||'');if(k===last)return;last=k;pv.innerHTML=(S.aboutH||S.about||'').trim()?aboutHTML():'<i class="e">Aucune présentation pour l’instant. Cliquez pour l’écrire : le propos de l’exposition, l’artiste, la démarche…</i>'};setInterval(rf,800);rf()}}

/* ===== 21. v165 : onglet Toit — formes retirées (pyramide, dôme, voûte nervurée) et réglages affichés selon la forme choisie ===== */
{const g=$,sel=g('rft');if(sel&&!g('rfdesc')){
  const OLD={pyr:'gable',dome:'vault',vaultp:'vault'};['pyr','dome','vaultp'].forEach(v=>{const o=sel.querySelector('option[value="'+v+'"]');if(o)o.remove()});
  /* ordre logique des formes */
  const ORD=[['none'],['flat'],['light'],['coffer'],['cat'],['catoct'],['lantern'],['glass'],['gablegl'],['vault'],['truss'],['gable'],['shed'],['cathall']];
  {const os=[...sel.options];ORD.forEach(([v])=>{const o=os.find(q=>q.value===v);if(o)sel.appendChild(o)});os.forEach(o=>{if(!ORD.some(([v])=>v===o.value))sel.appendChild(o)})}
  const DESC={none:'Pas de toit : la salle est à ciel ouvert.',flat:'Plafond plat en plâtre, avec poutres et lucarnes en option.',light:'Plafond plat avec luminaires encastrés.',glass:'Plafond entièrement vitré, à petits carreaux dépolis sur une grille d’acier.',
    gable:'Toit à deux pentes en bac acier sur fermes métalliques, avec tirants.',shed:'Toit à une seule pente sur poutres métalliques.',truss:'Fermes en bois peint en blanc, assemblées par des platines boulonnées.',gablegl:'Deux pentes entièrement vitrées sur fermes légères.',
    vault:'Voûte en berceau vitrée, arcs et tirants.',coffer:'Caissons en béton, chaque caisson est un puits de lumière.',lantern:'Lanterneau central vitré au-dessus d’un plafond plat.',
    cat:'Plafond de galerie à puits de lumière (modèle détaillé).',catoct:'Plafond à lanterneau octogonal (modèle détaillé).',cathall:'Halle à charpente métallique (modèle détaillé, réglages ci-dessous).'};
  const L=id=>{const e=g(id);return e&&(e.closest('label')||e)};
  const card=sel.closest('.cd2'),h4=card.querySelector('h4');if(h4)h4.lastChild&&h4.lastChild.nodeType===3?h4.lastChild.nodeValue='Forme du toit':0;
  const ds=document.createElement('p');ds.id='rfdesc';ds.style.cssText='margin:-2px 0 4px;font-size:12.5px;line-height:1.4;color:#666';L('rft').after(ds);
  const st=document.createElement('style');st.textContent='.rfg{display:grid;gap:8px;padding-top:8px;margin-top:4px;border-top:1px solid #eceef2}.rfg>b{font:600 11.5px system-ui;letter-spacing:.06em;text-transform:uppercase;color:#7a7f8a}.rfg[hidden]{display:none!important}';document.head.appendChild(st);
  const grp=(id,t,ids)=>{const d=document.createElement('div');d.className='rfg';d.id=id;d.innerHTML='<b>'+t+'</b>';ids.forEach(i=>{const l=L(i);if(l)d.appendChild(l)});return d};
  const after=g('hlop')||ds;const G=[grp('rfg1','Dimensions',['rfr','rep','rfb']),grp('rfg2','Structure',['rfs','rfsc','rby','rbw']),grp('rfg3','Lumière du jour',['rfk','rrg','rpm']),grp('rfg4','Plafond',['rfc','rfl'])];
  let at=after;G.forEach(d=>{at.after(d);at=d});
  /* la case « Barres de spots » faisait doublon avec « Éclairage du toit » ; la couleur des rails rejoint l'éclairage */
  if(L('rlo'))L('rlo').style.setProperty('display','none','important');const lc=L('rlc');if(L('rrc')&&lc)lc.after(L('rrc'));
  const lbl=(id,t)=>{const l=L(id);if(!l)return;const n=[...l.childNodes].find(c=>c.nodeType===3&&c.nodeValue.trim());if(n)n.nodeValue=t};
  const CL=['flat','light','glass','gable','shed','truss','gablegl','vault','coffer','lantern'],IN=(t,a)=>a.includes(t),DS=(e,on,v)=>{if(!e)return;e.hidden=!on;if(on){if(v)e.style.setProperty('display',v);else e.style.removeProperty('display')}else e.style.setProperty('display','none','important')},show=(id,on)=>DS(L(id),on);
  window.rfVis=function(){const R=S.roof||{},t=R.t||'none',cl=IN(t,CL),st=R.st||'none',strOn=IN(t,['flat','light','gable','shed','gablegl','vault']),
      strVis=IN(t,['glass','truss','lantern'])||(strOn&&st!=='none')||(cl&&(+R.bd||0)>0),pmOn=IN(t,['flat','light','gable','shed','truss','gablegl','vault']);
    ds.textContent=DESC[t]||'';DS(g('hlop'),t==='cathall','flex');
    show('rfr',IN(t,['gable','shed','truss','gablegl','vault','coffer','lantern']));show('rep',IN(t,['flat','light','glass','coffer','lantern']));show('rfb',cl);
    show('rfs',strOn);show('rfsc',strVis);show('rby',IN(t,['gable','shed','truss','gablegl','vault','coffer'])||(IN(t,['flat','light'])&&(st!=='none'||R.sk)));show('rbw',IN(t,['gable','shed','truss','gablegl','vault','coffer']));
    show('rfk',IN(t,['flat','light','gable','shed','truss','gablegl']));show('rrg',IN(t,['gable','truss','gablegl']));show('rpm',pmOn);show('rfc',cl&&!(pmOn&&R.pm==='glass'));show('rfl',IN(t,['flat','light']));
    lbl('rfr',t==='lantern'?'Hauteur du lanterneau (m)':t==='coffer'?'Profondeur des caissons (m)':t==='vault'?'Hauteur de la voûte (m)':'Hauteur de pente (m)');
    lbl('rby',t==='coffer'?'Taille des caissons (m)':IN(t,['flat','light'])?'Entraxe des poutres (m)':'Entraxe des fermes (m)');lbl('rbw',t==='coffer'?'Section des nervures (cm)':'Section des poutres (cm)');lbl('rfc',t==='glass'?'Couleur de la grille':'Couleur du plafond');lbl('rpm','Couverture');lbl('rtx','Texture du plafond');lbl('rsx','Texture de la structure');{const o=g('rpm');if(o){o.options[0].text='Opaque';if(o.options[1])o.options[1].text='Vitrée'}}
    G.forEach(d=>{d.hidden=![...d.querySelectorAll('label')].some(l=>!l.hidden)});
    /* textures : seulement ce qui existe sur la forme choisie */
    const tc=g('rtx')&&g('rtx').closest('.cd2');DS(tc,cl);
    const pnl=cl&&t!=='glass'&&!(pmOn&&R.pm==='glass');show('rtx',pnl);show('rtxi',pnl&&R.tx==='img');show('rsx',strVis);show('rsxi',strVis&&R.sx==='img');
    /* éclairage */
    const lt=g('rlt')&&g('rlt').closest('.cd2');DS(lt,t!=='none');const lv=R.lt==null?(/^cat/.test(t)?'rail':'none'):R.lt;
    show('rlc',lv!=='none');show('rrc',cl&&(lv==='rail'||lv==='galerie'));show('rlx',lv!=='none')};
  TOIT.ancienneForme=()=>{const R=S.roof;if(R&&OLD[R.t])S.roof=Object.assign({},R,{t:OLD[R.t]},ROOFPRE[OLD[R.t]]||{})};TOIT.reglages=()=>rfVis();
  ['rtx','rsx','rlt','rfs','rpm','rfk','rfb'].forEach(id=>{const e=g(id);if(e){e.addEventListener('change',()=>setTimeout(rfVis,0));e.addEventListener('input',()=>setTimeout(rfVis,0))}});
  try{rfVis()}catch(e){signale('toit',e)}}}

/* ===== 22. v165 : toits plus réalistes — bac acier nervuré, tirants et platines boulonnées, gorges d'ombre, caissons à lèvres, voûte à tirants ===== */
{/* texture « bac acier nervuré » (sous-face des couvertures industrielles) */
  PRE.bac=()=>{const S=256,a=cnv(S,S),x=a.getContext('2d'),hm=cnv(S,S),y=hm.getContext('2d');for(let i=0;i<S;i++){const p=(i%32)/32,rib=p<.22?Math.sin(p/.22*Math.PI):0,v=Math.round(226+rib*22-(p>.22&&p<.26?14:0));x.fillStyle='rgb('+v+','+v+','+(v+2)+')';x.fillRect(i,0,1,S);const hv=Math.round(rib*255);y.fillStyle='rgb('+hv+','+hv+','+hv+')';y.fillRect(i,0,1,S)}
    for(let k=0;k<900;k++){x.fillStyle='rgba(0,0,0,'+(Math.random()*.03)+')';x.fillRect(Math.random()*S,Math.random()*S,1,4+Math.random()*10)}return [a,hm]};
  {const o=document.getElementById('rtx');if(o&&!o.querySelector('option[value=bac]')){const q=document.createElement('option');q.value='bac';q.textContent='Bac acier nervuré';o.insertBefore(q,o.options[1]||null)}}
  ROOFPRE.gable=Object.assign({},ROOFPRE.gable,{tx:'bac'});ROOFPRE.shed=Object.assign({},ROOFPRE.shed,{tx:'bac'});
  const DET=['flat','light','glass','gable','shed','truss','gablegl','vault','coffer','lantern'];
  TOIT.details=()=>roofDetails();
  let MC={};const mat=(k,f)=>MC[k]||(MC[k]=f());
  function roofDetails(){MC={};const R=Object.assign({t:'none',r:1.5,st:'none',bd:0,by:2.6,bw:11,pm:'solid',rg:0},S.roof||{});if(!GE||!DET.includes(R.t))return;
    let pts=GE.pts;if(S.solid&&GE.H){const a=[].concat(...GE.H),xs=a.map(p=>p[0]),zs=a.map(p=>p[1]);pts=[[Math.min(...xs),Math.min(...zs)],[Math.max(...xs),Math.min(...zs)],[Math.max(...xs),Math.max(...zs)],[Math.min(...xs),Math.max(...zs)]]}
    const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),rise=Math.max(.2,+R.r||1.5),band=Math.max(0,+R.bd||0),y0=h+band;
    const along=(x1-x0)>=(z1-z0),W=(u,v)=>along?[u,v]:[v,u],Pu=pts.map(p=>along?[p[0],p[1]]:[p[1],p[0]]),Pv=Pu.map(p=>[p[1],p[0]]),us=Pu.map(p=>p[0]),vs=Pu.map(p=>p[1]),umin=Math.min(...us),umax=Math.max(...us),vmin=Math.min(...vs),vmax=Math.max(...vs),vc=(vmin+vmax)/2,T=(vmax-vmin)/2||1;
    const inP=(x,z)=>ptIn(x,z,pts);
    const Yg=v=>y0+rise*(1-Math.abs(v-vc)/T),Ys=v=>y0+rise*(v-vmin)/(vmax-vmin||1),bay=Math.max(.6,+R.by||2.6),u0=umin+(((umax-umin)%bay)||bay)/2,ub=[];for(let u=u0;u<umax-.2;u+=bay)ub.push(u);
    const P3=(u,v,y)=>{const w=W(u,v);return V(w[0],y,w[1])},bw=Math.max(.03,(+R.bw||11)/100),add=m=>{m.isPickable=false;roofN.push(m);return m};
    const stC=R.sc||defStC(R),steel=mat('dsteel'+stC,()=>{const C=BABYLON.Color3.FromHexString(stC),L=.2126*C.r+.7152*C.g+.0722*C.b,q=pbr(L>.6?'#2a2c30':stC,.42,.85);q.maxSimultaneousLights=12;return q}),
      blk=mat('dblk',()=>{const q=pbr('#1d1f22',.45,.8);q.maxSimultaneousLights=12;return q}),dark=mat('dgap',()=>{const m=new BABYLON.StandardMaterial('dgap',scene);m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveColor=new BABYLON.Color3(.05,.05,.055);return m});
    const rod=(a,b,r,m)=>{const L=BABYLON.Vector3.Distance(a,b);if(L<.03)return;const c=BABYLON.MeshBuilder.CreateCylinder('rdet',{height:L,diameter:r*2,tessellation:10},scene);c.position=a.add(b).scale(.5);const d=b.subtract(a).normalize(),ax=BABYLON.Vector3.Cross(V(0,1,0),d),an=Math.acos(Math.max(-1,Math.min(1,d.y)));if(ax.length()>1e-6)c.rotationQuaternion=BABYLON.Quaternion.RotationAxis(ax.normalize(),an);c.material=m||blk;add(c)};
    const box=(p,sx,sy,sz,m,ry)=>{const b=BABYLON.MeshBuilder.CreateBox('rdet',{width:sx,height:sy,depth:sz},scene);b.position=p;if(ry)b.rotation.y=ry;b.material=m||blk;add(b);return b};
    /* platine boulonnée vue des deux côtés d'une ferme (plan de la ferme : axe u constant) */
    const bolts=(c,s)=>{const d=bw*.5+.02;[-1,1].forEach(k=>[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const w=W(k*d,a*s*.3),p=V(c.x+w[0],c.y+b*s*.3,c.z+w[1]),q=W(k*(d+.015),a*s*.3),p2=V(c.x+q[0],c.y+b*s*.3,c.z+q[1]);rod(p,p2,.011,steel)}))};
    /* 1. bac acier : relief des nervures, orienté dans le sens de la pente */
    if(R.tx==='bac')roofN.forEach(m=>{if(m.name!=='roof'||!m.material)return;const mt=m.material;try{const t=mt.albedoTexture||mt.diffuseTexture;if(t&&!t._bac){t._bac=1;t.uScale=t.vScale=1;if(!along)t.wAng=Math.PI/2}
      if(!mt.bumpTexture&&PRE.bac){const q=PC.bac||(PC.bac=PRE.bac());const n=TT(nrm(q[1],2.2));n.level=.9;if(!along)n.wAng=Math.PI/2;mt.bumpTexture=n}}catch(e){signale('relief de la couverture',e)}});
    /* 2. deux pentes : tirants d'acier entre les pieds de ferme + suspente au faîtage + platines boulonnées au faîtage et aux appuis */
    if((R.t==='gable'||R.t==='gablegl')&&R.st!=='none'){for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{if(!(a<vc&&b>vc))return;const yt=y0+.16,A=P3(u,a+.15,yt),B=P3(u,b-.15,yt);rod(A,B,.012);rod(P3(u,vc,yt),P3(u,vc,Yg(vc)-.2),.009);box(P3(u,vc,yt),.06,.06,.06,blk);
        const pl=(v,y)=>{const c=P3(u,v,y);box(c,along?.014:.3,.3,along?.3:.014,blk)};pl(vc,Yg(vc)-.14);pl(a+.08,Yg(a+.08)-.12);pl(b-.08,Yg(b-.08)-.12);bolts(P3(u,vc,Yg(vc)-.14),.3)})}
    if(R.t==='shed'&&R.st!=='none'){for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{box(P3(u,a+.08,Ys(a+.08)-.12),along?.014:.28,.28,along?.28:.014,blk);box(P3(u,b-.08,Ys(b-.08)-.12),along?.014:.28,.28,along?.28:.014,blk)})}
    /* 3. fermes bois blanches : platines d'acier noir boulonnées à chaque nœud (faîtage, entrait, pieds) */
    if(R.t==='truss'){const yt=.42,ty=y0+rise*yt-.1;for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{if(!(a<vc&&b>vc))return;const t1=Math.max(a,vc-T*(1-yt)),t2=Math.min(b,vc+T*(1-yt));
        [[vc,Yg(vc)-.16,.36],[vc,ty,.3],[t1+.06,ty,.28],[t2-.06,ty,.28],[a+.1,Yg(a+.1)-.1,.3],[b-.1,Yg(b-.1)-.1,.3]].forEach(([v,y,s])=>{const c=P3(u,v,y);box(c,along?bw+.03:s,s,along?s:bw+.03,blk);bolts(c,s)})})}
    /* 4. voûte : tirants aux naissances des arcs, avec ridoir, et longrines de rive */
    if(R.t==='vault'){for(const u of ub)coupeP(Pu,u).forEach(([a,b])=>{const y=y0+.06,A=P3(u,a+.12,y),B=P3(u,b-.12,y);rod(A,B,.011);box(P3(u,(a+b)/2,y),along?.05:.22,.05,along?.22:.05,blk);box(P3(u,a+.1,y0+.05),.16,.16,.16,steel);box(P3(u,b-.1,y0+.05),.16,.16,.16,steel)});
      [vmin+.12,vmax-.12].forEach(v=>coupeP(Pv,v).forEach(([a,b])=>{const A=P3(a,v,y0+.05),B=P3(b,v,y0+.05),L=BABYLON.Vector3.Distance(A,B),bx=box(A.add(B).scale(.5),along?L:.14,.14,along?.14:L,steel)}))}
    /* 6. caissons : lèvre biseautée autour de chaque puits de lumière et diffuseur dépoli */
    if(R.t==='coffer'){const cs=Math.max(1.2,+R.by||2.4),rb=Math.max(.2,bw*3),dp=Math.max(.25,rise),yt=y0+dp,nU=Math.ceil((umax-umin)/cs),nV=Math.ceil((vmax-vmin)/cs),uA=umin+((umax-umin)-nU*cs)/2,vA=vmin+((vmax-vmin)-nV*cs)/2,
        lip=mat('dlip',()=>{const q=pbr('#bfc2bd',.85,0);q.maxSimultaneousLights=12;return q});
      for(let i=0;i<nU;i++)for(let j=0;j<nV;j++){const cu=uA+(i+.5)*cs,cv=vA+(j+.5)*cs,w=W(cu,cv);if(!inP(w[0],w[1]))continue;const ht=(cs/2-rb/2)*.55;
        [[0,-ht],[0,ht]].forEach(([du,dv])=>box(P3(cu+du,cv+dv,yt-.03),along?ht*2+.08:.05,.06,along?.05:ht*2+.08,lip));[[-ht,0],[ht,0]].forEach(([du,dv])=>box(P3(cu+du,cv+dv,yt-.03),along?.05:ht*2+.08,.06,along?ht*2+.08:.05,lip))}}
    /* 7. verrière plate : contreventement en croix (tirants fins) dans les travées d'angle */
    if(R.t==='glass'){const st=1.2,y=y0-.12,cu=[umin+st/2,umax-st*1.5],cv=[vmin+st/2,vmax-st*1.5];cu.forEach(u=>cv.forEach(v=>{const A=P3(u,v,y),B=P3(u+st,v+st,y),C=P3(u+st,v,y),D=P3(u,v+st,y);const wa=W(u+st/2,v+st/2);if(!inP(wa[0],wa[1]))return;rod(A,B,.006);rod(C,D,.006)}))}
    try{sunList()}catch(e){signale('ombres',e)}}
  setTimeout(()=>{try{buildRoof()}catch(e){signale('toit',e)}},0)}
/* ===== 23. v166–v167 : fenêtres dans le plan 2D — trait bleu fin sur le mur, outil « Fenêtre » sous l'outil Ouverture, réglages dans le panneau de droite ===== */
{const cv=typeof pxc!=='undefined'?pxc:null;if(cv&&!document.getElementById('pxwin')){
  const WB='#1a6fe0',WS2='#0b4fb8',base=()=>(!S.solid&&S.rects&&S.rects.find(q=>q.base))||null,poly=()=>{const b=base();return b?shapePoly(b):null},n2=fmN,sigOf=P=>P.map(p=>p[0].toFixed(3)+','+p[1].toFixed(3)).join(';');
  const dI=()=>{const P=poly();return P&&S.door?Math.min(S.door.e|0,P.length-1):-1};
  let WS=-1,DR=null,HM=null;const wins=()=>Array.isArray(S.win)?S.win:(S.win=[]),isW=()=>PX.tool==='win';
  const seg=w=>{const P=poly();if(!P)return null;const k=w.e|0;if(k<0||k>=P.length||k===dI())return null;const a=P[k],b=P[(k+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6,d=[(b[0]-a[0])/L,(b[1]-a[1])/L],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],ww=Math.max(.3,Math.min(+w.w||1.2,L)),lim=Math.max(0,L/2-ww/2),ac=Math.max(-lim,Math.min(lim,+w.a||0));
    return {k,L,d,m,ww,ac,p0:[m[0]+d[0]*(ac-ww/2),m[1]+d[1]*(ac-ww/2)],p1:[m[0]+d[0]*(ac+ww/2),m[1]+d[1]*(ac+ww/2)]}};
  const nearWall=(x,z)=>{const P=poly();if(!P)return null;let best=null;P.forEach((a,k)=>{if(k===dI())return;const b=P[(k+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.8)return;const d=[(b[0]-a[0])/L,(b[1]-a[1])/L],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],t=(x-m[0])*d[0]+(z-m[1])*d[1],tc=Math.max(-L/2,Math.min(L/2,t)),px=m[0]+d[0]*tc,pz=m[1]+d[1]*tc,dd=Math.hypot(x-px,z-pz);if(!best||dd<best.dd)best={k,L,d,m,t,dd}});return best};
  /* modèle pour une nouvelle fenêtre : la fenêtre choisie, sinon la dernière posée → mêmes dimensions */
  const model=()=>wins()[WS]||wins()[wins().length-1]||null;
  const newW=nw=>{const s=model(),ww=Math.min(s?+s.w||1.2:1.2,Math.max(.3,nw.L-.3)),lim=Math.max(0,nw.L/2-ww/2),t=Math.max(-lim,Math.min(lim,nw.t));
    const o={e:nw.k,a:Math.round(t*20)/20,w:ww,hh:1.4,y:.9,c:'#2a2c30',f:5,li:60};if(s)['hh','y','c','f','li','fr','gl'].forEach(k=>{if(s[k]!==undefined)o[k]=s[k]});return o};
  const lwOf=ps=>Math.max(2.5,Math.min(5,WALLT*ps*.6));
  PXC.dessin.push(()=>{try{if(!PX.lv.sh)return;const c=pxx,ps=PX.v.ps,lw=lwOf(ps);wins().forEach((w,i)=>{const g=seg(w);if(!g)return;const A=[sx(g.p0[0]),sz(g.p0[1])],B=[sx(g.p1[0]),sz(g.p1[1])],on=i===WS,col=on?WS2:WB;
      c.save();c.lineCap='butt';c.strokeStyle='#fff';c.lineWidth=lw+2;c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();
      const nx=-(B[1]-A[1]),ny=B[0]-A[0],nl=Math.hypot(nx,ny)||1,o=Math.max(lw/2+2,WALLT*ps);c.lineWidth=1.5;[A,B].forEach(P=>{c.beginPath();c.moveTo(P[0]+nx/nl*o,P[1]+ny/nl*o);c.lineTo(P[0]-nx/nl*o,P[1]-ny/nl*o);c.stroke()});
      if(on){[A,B].forEach(P=>{c.fillStyle='#fff';c.strokeStyle=WS2;c.lineWidth=1.5;c.beginPath();c.arc(P[0],P[1],4.5,0,7);c.fill();c.stroke()})}
      if(ps>=14||on){const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,t=n2(g.ww)+' m';c.font=(on?'600 ':'')+'11px system-ui';const tw=c.measureText(t).width+8,ox=nx/nl*(o+10),oy=ny/nl*(o+10);c.fillStyle=on?WS2:'rgba(255,255,255,.9)';c.fillRect(mx+ox-tw/2,my+oy-8,tw,16);c.fillStyle=on?'#fff':WS2;c.textAlign='center';c.fillText(t,mx+ox,my+oy+4)}
      c.restore()});
    if(isW()&&HM&&!DR&&!hit(HM[0],HM[1])){const nw=nearWall(wx(HM[0]),wz(HM[1]));if(nw&&nw.dd*ps<40){const o=newW(nw),g=seg(o);if(g){c.save();c.globalAlpha=.5;c.strokeStyle=WB;c.lineWidth=lw;c.beginPath();c.moveTo(sx(g.p0[0]),sz(g.p0[1]));c.lineTo(sx(g.p1[0]),sz(g.p1[1]));c.stroke();c.restore()}}}}catch(e){console.warn('[Galerie3D] fenêtres 2D',e)}});
  /* outil « Fenêtre » sous l'outil Ouverture */
  const db=document.querySelector('#pxtools [data-tool=door]');if(db){const tb=document.createElement('button');tb.dataset.tool='win';tb.title='Fenêtre — cliquez sur un mur pour ajouter une fenêtre (mêmes dimensions que la précédente), glissez une fenêtre pour la déplacer, ses extrémités pour sa largeur (F)';
    tb.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26"><rect x="4" y="4" width="16" height="16" rx="1" fill="#e8f0fd" stroke="'+WB+'" stroke-width="1.9"/><path d="M12 4v16M4 12h16" stroke="'+WB+'" stroke-width="1.6"/></svg>';tb.onclick=()=>setTool('win');db.after(tb)}
  try{TOOLN.win='Fenêtre';HINT.win='cliquez sur un mur pour ajouter une fenêtre (mêmes dimensions que la fenêtre choisie ou la dernière) ; glissez un trait bleu pour la déplacer, ses extrémités pour la largeur ; Suppr pour la retirer';TK.f='win'}catch(e){signale('raccourcis',e)}
  PXC.outil.push(()=>{fill()});
  /* section du panneau de droite, sous « Ouverture de la pièce » */
  const st=document.createElement('style');st.textContent='#pxwin .lbl b{display:inline-block;width:16px;height:3px;background:'+WB+';border-radius:2px;vertical-align:middle;margin-right:6px}#pxwin .r{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#444}#pxwin .wg{display:grid;grid-template-columns:1fr;gap:5px;padding:3px 10px 8px}'+
    '#pxwin input{height:24px!important;min-height:0!important;border:1px solid #c4c4c4!important;border-radius:4px!important;padding:0 5px!important;font:inherit!important;flex:0 0 78px!important;width:78px!important;max-width:none!important;box-sizing:border-box;background:#fff!important}#pxwin .bt{display:flex;gap:6px}#pxwin .bt button{flex:1}#pxwin button.on{background:#c7d3fb;border-color:#7d97ee}#pxwin button.dl{color:#b3322b}#pxwin [hidden]{display:none!important}#pxwin.off{opacity:.5;pointer-events:none}';document.head.appendChild(st);
  const pn=document.createElement('div');pn.id='pxwin';pn.innerHTML='<div class="lbl"><b></b><span id="pxwt">Fenêtres</span></div><div class="lbl small" id="pxwi"></div><div class="wg"><div class="ed" id="pxwed" hidden style="display:grid;gap:5px"><label class="r">Largeur (m)<input id="pxww" type="text" inputmode="decimal"></label><label class="r">Position sur le mur (m)<input id="pxwa" type="text" inputmode="decimal"></label><label class="r">Hauteur (m)<input id="pxwh" type="text" inputmode="decimal"></label><label class="r">Allège (m)<input id="pxwy" type="text" inputmode="decimal"></label></div>'+
    '<div class="bt"><button type="button" id="pxwadd" title="Outil Fenêtre : cliquez ensuite sur un mur du plan">＋ Ajouter une fenêtre</button><button type="button" class="dl" id="pxwdel" title="Supprimer la fenêtre choisie (Suppr)" hidden>Supprimer</button></div></div>';
  const dr=document.getElementById('pxdoor');if(dr)dr.after(pn);else (document.getElementById('pxside')||cv.parentNode).appendChild(pn);
  const $w=$;
  function fill(){const w=wins()[WS],ok=!!base();pn.classList.toggle('off',!ok);$w('pxwed').hidden=!w;$w('pxwdel').hidden=!w;$w('pxwt').textContent=w?'Fenêtre '+(WS+1)+' / '+wins().length+' · mur '+((w.e|0)+1):'Fenêtres ('+wins().length+')';
    $w('pxwi').textContent=!ok?'Disponible sur une pièce de forme de base.':w?'Glissez le trait bleu pour la déplacer, ses extrémités pour la largeur.':isW()?'Cliquez sur un mur du plan pour poser la fenêtre'+(model()?' (mêmes dimensions que la '+(wins()[WS]?'fenêtre choisie':'dernière')+').':'.'):'Cliquez sur une fenêtre (trait bleu) pour la régler.';
    $w('pxwadd').classList.toggle('on',isW());
    if(w){const g=seg(w);[['pxww',g?g.ww:w.w],['pxwa',g?g.ac:w.a],['pxwh',w.hh||1.4],['pxwy',w.y||.9]].forEach(([id,v])=>{if(document.activeElement!==$w(id))$w(id).value=n2(+v)})}}
  const show=()=>{try{const sd=document.getElementById('pxside');if(sd&&!sd.classList.contains('hid')){const r=pn.getBoundingClientRect(),R=sd.getBoundingClientRect();if(r.bottom>R.bottom||r.top<R.top)sd.scrollTop+=r.bottom-R.bottom+8}}catch(e){signale('défilement du panneau',e)}};
  const commit=()=>{show();try{buildRoom()}catch(e){signale('salle',e)}try{winUI.fill&&winUI.fill()}catch(e){signale('fenêtres',e)}};
  [['pxww',v=>({w:Math.max(.3,v)})],['pxwa',v=>({a:v})],['pxwh',v=>({hh:Math.max(.3,Math.min((typeof h!=='undefined'?h:3)-.2,v))})],['pxwy',v=>({y:Math.max(.1,v)})]].forEach(([id,f])=>$w(id).addEventListener('change',()=>{const w=wins()[WS],v=num($w(id).value);if(!w||!isFinite(v))return;Object.assign(w,f(v));const g=seg(w);if(g){w.w=g.ww;w.a=g.ac}pxRedraw();fill();commit()}));
  $w('pxwadd').onclick=()=>setTool(isW()?'sel':'win');$w('pxwdel').onclick=()=>{if(WS<0)return;wins().splice(WS,1);WS=-1;fill();pxRedraw();commit()};
  function hit(X,Y){const ps=PX.v.ps,x=wx(X),z=wz(Y);let r=null;wins().forEach((w,i)=>{const g=seg(w);if(!g)return;const t=(x-g.m[0])*g.d[0]+(z-g.m[1])*g.d[1],px=g.m[0]+g.d[0]*t,pz=g.m[1]+g.d[1]*t,dn=Math.hypot(x-px,z-pz)*ps,tol=Math.max(7,WALLT*ps+4);if(dn>tol)return;
      const e0=Math.abs(t-(g.ac-g.ww/2))*ps,e1=Math.abs(t-(g.ac+g.ww/2))*ps;if(e0<8){r={i,k:'e0'};return}if(e1<8){r={i,k:'e1'};return}if(t>g.ac-g.ww/2&&t<g.ac+g.ww/2&&!r)r={i,k:'mv'}});return r}
  const XY=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  cv.parentNode.addEventListener('pointerdown',e=>{if(e.target!==cv||e.button>0||PX.space||!base()||!PX.lv.sh)return;if(!['sel','dsel','win'].includes(PX.tool))return;const [X,Y]=XY(e);
    const r=hit(X,Y);
    if(PX.lk.sh&&(r||isW())){e.stopPropagation();e.preventDefault();if(r){WS=r.i;fill();pxRedraw()}pxMsg('Calque « Formes du plan » verrouillé : ouvrez son cadenas (Calques) pour déplacer ou ajouter une fenêtre.',true);try{PX._orT=Date.now()}catch(e){signale('plan 2D',e)}return}
    if(!r){if(isW()){e.stopPropagation();e.preventDefault();const nw=nearWall(wx(X),wz(Y));if(nw&&nw.dd*PX.v.ps<40){wins().push(newW(nw));WS=wins().length-1;fill();pxRedraw();commit()}else{WS=-1;fill();pxRedraw();try{pxMsg('Cliquez sur un mur de la pièce (pas sur l’ouverture).',true)}catch(e){signale('message du plan',e)}}return}
      if(WS>=0){WS=-1;fill();pxRedraw()}return}
    e.stopPropagation();e.preventDefault();WS=r.i;const w=wins()[r.i],g=seg(w);DR={k:r.k,w,fixed:r.k==='e0'?g.ac+g.ww/2:g.ac-g.ww/2,off:(wx(X)-g.m[0])*g.d[0]+(wz(Y)-g.m[1])*g.d[1]-g.ac,n:0};try{cv.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}fill();show();pxRedraw()},true);
  const mv=e=>{if(!DR)return;e.stopPropagation();const [X,Y]=XY(e),x=wx(X),z=wz(Y),w=DR.w,snap=v=>PX.mag===false?v:Math.round(v*20)/20;DR.n++;
    if(DR.k==='mv'){const nw=nearWall(x,z);if(nw&&nw.k!==(w.e|0)&&nw.dd*PX.v.ps<30&&nw.L>(+w.w||1.2)+.3){w.e=nw.k;DR.off=0}const k=w.e|0,P=poly(),a=P[k],b=P[(k+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],lim=Math.max(0,L/2-(+w.w||1.2)/2);w.a=Math.max(-lim,Math.min(lim,snap((x-m[0])*d[0]+(z-m[1])*d[1]-DR.off)))}
    else{const g=seg(w);if(!g)return;const t=snap((x-g.m[0])*g.d[0]+(z-g.m[1])*g.d[1]),lo=-g.L/2+.05,hi=g.L/2-.05,tt=Math.max(lo,Math.min(hi,t)),a0=Math.min(tt,DR.fixed),a1=Math.max(tt,DR.fixed);if(a1-a0>=.3){w.w=Math.round((a1-a0)*100)/100;w.a=Math.round((a0+a1)/2*100)/100}}
    fill();pxRedraw()};
  cv.parentNode.addEventListener('pointermove',e=>{if(DR){mv(e);return}if(e.target!==cv)return;HM=XY(e);if(base()&&PX.lv.sh&&['sel','dsel','win'].includes(PX.tool)){const r=hit(HM[0],HM[1]);if(r)cv.style.cursor=r.k==='mv'?'move':'ew-resize';else if(cv.style.cursor==='move'||cv.style.cursor==='ew-resize')pxCursor();if(isW())pxRedraw()}},true);
  cv.addEventListener('pointerleave',()=>{HM=null;if(isW())pxRedraw()});
  const up=e=>{if(!DR)return;e.stopPropagation();const n=DR.n;DR=null;try{cv.releasePointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}fill();pxRedraw();if(n)commit()};cv.parentNode.addEventListener('pointerup',up,true);cv.parentNode.addEventListener('pointercancel',up,true);
  addEventListener('keydown',e=>{if(WS<0||inField(e))return;const pl=document.getElementById('plx');if(!pl||pl.hidden||getComputedStyle(pl).display==='none')return;if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();e.stopImmediatePropagation();$w('pxwdel').click()}else if(e.key==='Escape'){WS=-1;fill();pxRedraw()}},true);
  /* v169 : les fenêtres restent à leur place quand le contour change (plume, renfoncement…) : position mémorisée en coordonnées du plan ;
     si le mur qui la porte est toujours sur la même ligne, la fenêtre est replacée sur le morceau de mur qui la contient ; sinon elle suit son mur */
  const WC=new WeakMap();let SIG='',NP=0;
  const sync=()=>{try{const P=poly();if(!P)return;const sig=sigOf(P);if(sig===SIG)return;const di=dI(),cnt=P.length;
    wins().forEach(w=>{const c=WC.get(w);if(!c)return;let best=null;P.forEach((a,k)=>{if(k===di)return;const b=P[(k+1)%cnt],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)return;const d=[(b[0]-a[0])/L,(b[1]-a[1])/L],par=Math.abs(d[0]*c.d[0]+d[1]*c.d[1]);if(par<.999)return;
        const t=(c.c[0]-a[0])*d[0]+(c.c[1]-a[1])*d[1],off=Math.abs((c.c[0]-a[0])*d[1]-(c.c[1]-a[1])*d[0]);if(off>.02)return;const out=Math.max(0,-t,t-L);if(!best||out<best.out)best={k,t:t-L/2,out}});
      if(best&&best.out<.05){w.e=best.k;w.a=Math.round(best.t*1000)/1000}
      else if(cnt!==NP){let nb=null;P.forEach((a,k)=>{if(k===di)return;const b=P[(k+1)%cnt],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)return;const d=[(b[0]-a[0])/L,(b[1]-a[1])/L];if(Math.abs(d[0]*c.d[0]+d[1]*c.d[1])<.95)return;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],t=(c.c[0]-m[0])*d[0]+(c.c[1]-m[1])*d[1],tc=Math.max(-L/2,Math.min(L/2,t)),dd=Math.hypot(c.c[0]-m[0]-d[0]*tc,c.c[1]-m[1]-d[1]*tc);if(!nb||dd<nb.dd)nb={k,t:tc,dd}});if(nb){w.e=nb.k;w.a=Math.round(nb.t*1000)/1000}}});
    SIG=sig;NP=cnt}catch(e){console.warn('[Galerie3D] fenêtres sync',e)}finally{memo()}};
  const memo=()=>{wins().forEach(w=>{const g=seg(w);if(g)WC.set(w,{c:[(g.p0[0]+g.p1[0])/2,(g.p0[1]+g.p1[1])/2],d:g.d})})};
  window._winMemo=()=>{const P=poly();if(P){SIG=sigOf(P);NP=P.length}memo()};
  
  PXC.avant.push(sync);
  window._winMemo();
  window._winDesel=()=>{WS=-1;DR=null;fill()};
  window._winAPI={get WS(){return WS},get DR(){return DR},seg,wins,poly};
  setInterval(()=>{if(pn.offsetParent)fill()},1200);fill()}}
/* ===== 24. v168 : panneau « Historique » du plan 2D (façon Photoshop) — chaque action devient un état ; clic = revenir à cet état ; instantanés ===== */
{const side=document.getElementById('pxside');if(side&&typeof pxState==='function'&&!document.getElementById('pxhis')){
  const MAX=50,H={L:[],cur:-1,snaps:[],busy:false};let act=null,tmr=0;window._PXH=H;window._pxAct=l=>{act=l};
  /* cubes inclus dans l'historique (déplacement / suppression dans le plan) */const bOf=()=>(typeof blocks!=='undefined'?blocks:[]).map(x=>{const o={};for(const k in x)if(k[0]!=='_')o[k]=x[k];return o});
  /* les images (textures importées des meubles…) ne sont gardées qu'une fois : chaque état de l'historique n'en garde qu'une référence */
  const IMG=[],IMK=new Map(),pack=t=>t.replace(/data:[^"\\]{2000,}/g,u=>{let k=IMK.get(u);if(k===undefined){k=IMG.length;IMG.push(u);IMK.set(u,k)}return '@@g3dimg'+k+'@@'}),unpack=t=>t.replace(/@@g3dimg(\d+)@@/g,(m,k)=>IMG[+k]||m);
  const stOf=()=>pack(JSON.stringify({p:pxState(),w:S.win||[],b:bOf()}));
  const thumb=()=>{try{const c=document.createElement('canvas');c.width=56;c.height=38;const g=c.getContext('2d'),W=pxc.width,Hh=pxc.height,k=Math.max(W/56,Hh/38);g.fillStyle='#fff';g.fillRect(0,0,56,38);g.drawImage(pxc,(56-W/k)/2,(38-Hh/k)/2,W/k,Hh/k);return c.toDataURL('image/jpeg',.6)}catch(_){return ''}};
  const hm=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
  const MODEL={move:'Déplacer',size:'Redimensionner',vtx:'Déplacer un point',seg:'Déplacer un côté',draw:'Dessiner',guide:'Repère',gmove:'Déplacer un repère',dmove:'Déplacer l’ouverture',dw:'Largeur de l’ouverture',sdrag:'Déplacer un emplacement',ly:'Déplacer le calque de fond'};
  const TOOLL={rect:'Rectangle',wall:'Mur droit',circle:'Rond / ellipse',L:'Angle L',T:'Té',Lr:'L arrondi',pen:'Plume',scale:'Mise à l’échelle',slot:'Emplacement',start:'Carré de départ',addw:'Ajouter un tableau',door:'Ouverture',win:'Fenêtre'};
  /* nom de l'action : déduit de ce qui vient d'être fait */
  const name=(o,n)=>{try{const a=JSON.parse(o),b=JSON.parse(n);if(JSON.stringify(a.p)===JSON.stringify(b.p)&&JSON.stringify(a.w)===JSON.stringify(b.w)&&JSON.stringify(a.b||[])!==JSON.stringify(b.b||[])){const x=(a.b||[]).length,y=(b.b||[]).length;return y<x?'Supprimer : cube':y>x?'Ajouter : cube':(act&&/cube/.test(act)?act:'Déplacer : cube')}
      if(JSON.stringify(a.p)===JSON.stringify(b.p)){const x=a.w.length,y=b.w.length;if(y>x)return 'Ajouter une fenêtre';if(y<x)return 'Supprimer une fenêtre';if(act&&/^Fenêtre :/.test(act))return act;const i=b.w.findIndex((w,k)=>JSON.stringify(w)!==JSON.stringify(a.w[k])),u=a.w[i],v=b.w[i];if(u&&v){if(u.w!==v.w)return 'Largeur de la fenêtre';if(u.e!==v.e)return 'Fenêtre sur un autre mur';if(u.a!==v.a)return 'Déplacer la fenêtre'}return 'Modifier une fenêtre'}
      const pa=JSON.parse(a.p),pb=JSON.parse(b.p);if(pb.r.length>pa.r.length&&!act)return 'Nouvelle forme';if(pb.r.length<pa.r.length&&!act)return 'Supprimer';if(JSON.stringify(pa.d)!==JSON.stringify(pb.d)&&!act)return 'Ouverture'}catch(e){signale('historique',e)}return act||'Modification'};
  const ICON={Fen:'▭',Ouv:'⇆',Sup:'✕',Rec:'▢',Mur:'▬',Ron:'◯',Dép:'✥',Red:'⤡',Pl:'✒',Emp:'▣',Rep:'┼',Ali:'☰',Piv:'↻',Mir:'⇋',Dup:'⧉',Cou:'◧',Ouvrir:'📂'};
  const ico=l=>{if(/^Instantané/.test(l))return '📷';if(/fenêtre/i.test(l))return '<span style="color:#1a6fe0">▭</span>';if(/^Supprimer/.test(l))return '✕';for(const k in ICON)if(l.indexOf(k)===0)return ICON[k];return '•'};
  function record(lbl){if(H.busy||document.getElementById('plx').hidden)return;const n=stOf(),c=H.L[H.cur];if(c&&c.s===n){act=null;return}
    const L=lbl||name(c?c.s:n,n);H.L.length=H.cur+1;H.L.push({s:n,l:L,t:hm(),im:thumb()});while(H.L.length>MAX)H.L.shift();H.cur=H.L.length-1;act=null;draw()}
  let pend=null;const later=(l,ms)=>{if(l==null&&tmr&&pend)l=pend;pend=l;clearTimeout(tmr);tmr=setTimeout(()=>{tmr=0;pend=null;record(l)},ms||60)};
  function go(i,fromSnap){if(tmr){/* action en attente : l'enregistrer (avec son libellé) puis retrouver l'entrée visée, dont le numéro a pu changer (historique plein) ; une étape « suivante » effacée par cette action n'existe plus */const tg=fromSnap?null:H.L[i];clearTimeout(tmr);tmr=0;const l=pend;pend=null;record(l);if(!fromSnap){i=H.L.indexOf(tg);if(i<0)return}}const e=fromSnap?H.snaps[i]:H.L[i];if(!e)return;H.busy=true;try{const o=JSON.parse(unpack(e.s));S.win=JSON.parse(JSON.stringify(o.w||[]));try{window._winDesel&&window._winDesel()}catch(e){signale('fenêtres',e)}pxRestore(o.p);try{window._winMemo&&window._winMemo()}catch(e){signale('fenêtres',e)}if(o.b&&typeof blocks!=='undefined'&&JSON.stringify(o.b)!==JSON.stringify(bOf())){blocks=o.b.map(x=>({...x}));const has=b=>b&&blocks.find(z=>z.id===b.id)||null;try{selB=has(selB)}catch(e){signale('sélection',e)}try{const P=window._PXB;if(P){P.sel=has(P.sel);P.hov=null;P.drag=null}}catch(e){signale('sélection',e)}try{buildBlocks()}catch(e){signale('cubes',e)}try{syncPanel()}catch(e){signale('panneau',e)}}try{winUI.fill&&winUI.fill()}catch(e){signale('fenêtres',e)}}finally{H.busy=false}
    if(fromSnap){H.L.length=H.cur+1;H.L.push({s:e.s,l:e.l,t:hm(),im:e.im});H.cur=H.L.length-1}else H.cur=i;draw()}
  function reset(l){H.L=[{s:stOf(),l:l||'Ouverture du plan',t:hm(),im:thumb()}];H.cur=0;draw()}
  /* panneau */
  const st=document.createElement('style');st.textContent='#pxhis .pph{justify-content:space-between;align-items:center}#pxhis .pph span{display:flex;gap:2px;padding-right:4px}#pxhis .pph button,#pxhis .ppf button{border:1px solid transparent;background:transparent;height:24px;min-width:26px;padding:0 4px;border-radius:4px;cursor:pointer;font-size:13px;color:#333}#pxhis .pph button:hover,#pxhis .ppf button:hover{background:#e0e8ff;border-color:#9fb2f0}#pxhis .pph button:disabled{opacity:.35;cursor:default;background:transparent;border-color:transparent}'+
    '#pxhl{max-height:210px;overflow:auto;background:#f6f6f6}#pxhl .hr{display:flex;align-items:center;gap:7px;height:34px;padding:0 8px;border-bottom:1px solid #e3e3e3;cursor:pointer;user-select:none}#pxhl .hr:hover{background:#eaeefb}#pxhl .hr.on{background:#bfcdf5}#pxhl .hr.fu{color:#9a9a9a}#pxhl .hr.fu img{opacity:.45}#pxhl .hr img{width:42px;height:28px;border:1px solid #c9c9c9;background:#fff;flex:none;object-fit:contain}#pxhl .hr i{font-style:normal;width:16px;text-align:center;flex:none;color:#555}#pxhl .hr.fu i{color:#aaa}#pxhl .hr b{font-weight:500;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#pxhl .hr small{color:#888;font-size:10.5px}#pxhl .hs{border-bottom:2px solid #c9c9c9}#pxhl .hs b{font-weight:600}#pxhis .ppf{display:flex!important;flex-direction:row!important;align-items:center;gap:4px;flex-wrap:nowrap!important}#pxhis .ppf span{flex:1}#pxhis .ppf button{flex:none!important;width:auto!important;margin:0!important}#pxhis .ppf button:disabled{opacity:.35}';document.head.appendChild(st);
  const sec=document.createElement('section');sec.className='pp';sec.id='pxhis';
  sec.innerHTML='<div class="pph"><b>Historique</b><span><button id="pxhb" title="Étape précédente (Ctrl+Z)">↶</button><button id="pxhf" title="Étape suivante (Ctrl+Maj+Z)">↷</button></span></div><div id="pxhl"></div><div class="ppf"><span id="pxhc"></span><button id="pxhsn" title="Créer un instantané de l’état actuel (il reste en haut de la liste, même si l’historique est effacé)">📷 Instantané</button><button id="pxhdl" title="Supprimer cet état et tous ceux qui suivent">🗑</button><button id="pxhcl" title="Effacer l’historique (garde l’état actuel)">Effacer</button></div>';
  side.insertBefore(sec,side.firstChild);
  const hl=sec.querySelector('#pxhl'),$h=$;
  function draw(){let x='';H.snaps.forEach((e,i)=>{x+='<div class="hr hs" data-s="'+i+'" title="Instantané — cliquez pour revenir à cet état"><img src="'+e.im+'" alt=""><b>'+esc(e.l)+'</b><small>'+e.t+'</small></div>'});
    H.L.forEach((e,i)=>{x+='<div class="hr'+(i===H.cur?' on':i>H.cur?' fu':'')+'" data-i="'+i+'" title="Cliquez pour revenir à cet état"><img src="'+e.im+'" alt=""><i>'+(i===0?'⌂':ico(e.l))+'</i><b>'+esc(e.l)+'</b><small>'+e.t+'</small></div>'});hl.innerHTML=x;
    const on=hl.querySelector('.on');if(on){const r=on.getBoundingClientRect(),R=hl.getBoundingClientRect();if(r.bottom>R.bottom)hl.scrollTop+=r.bottom-R.bottom;else if(r.top<R.top)hl.scrollTop-=R.top-r.top}
    $h('pxhc').textContent=(H.cur+1)+' / '+H.L.length+' état'+(H.L.length>1?'s':'');$h('pxhb').disabled=H.cur<=0;$h('pxhf').disabled=H.cur>=H.L.length-1;$h('pxhdl').disabled=H.cur<=0}
  hl.addEventListener('click',e=>{const r=e.target.closest('.hr');if(!r)return;if(r.dataset.s!==undefined)go(+r.dataset.s,true);else go(+r.dataset.i)});
  $h('pxhb').onclick=()=>{flush();if(H.cur>0)go(H.cur-1)};$h('pxhf').onclick=()=>{flush();if(H.cur<H.L.length-1)go(H.cur+1)};
  $h('pxhsn').onclick=()=>{record();const e=H.L[H.cur];H.snaps.push({s:e.s,l:'Instantané '+(H.snaps.length+1),t:hm(),im:thumb()});draw()};
  $h('pxhdl').onclick=()=>{if(H.cur<=0)return;const i=H.cur;go(i-1);H.L.length=i;draw()};
  $h('pxhcl').onclick=()=>{reset('État actuel')};
  /* Annuler / Rétablir de la barre du plan et Ctrl+Z passent par l'historique (fenêtres comprises) */
  $('pxun').onclick=()=>$h('pxhb').click();$('pxre').onclick=()=>$h('pxhf').click();
  /* repérage des actions */
  const plx=document.getElementById('plx');
  pxc.parentNode.addEventListener('pointerdown',e=>{if(e.target!==pxc)return;const m=PX.mode;act=(m==='draw'&&TOOLL[PX.tool])||MODEL[m]||(PX.tool==='win'?null:TOOLL[PX.tool])||null;if(m==='move'&&PX.ms.length>1)act='Déplacer '+PX.ms.length+' formes';if(m==='sdrag'&&PX.st&&PX.st.fresh)act='Ajouter un emplacement'},false);
  pxc.parentNode.addEventListener('pointerdown',e=>{if(e.target===pxc&&PX.tool==='win')act=null},true);
  addEventListener('pointerup',()=>{if(!plx.hidden)later()},true);
  /* une nouvelle action commence (ou Annuler / Rétablir) alors que la précédente attend encore son enregistrement (fil principal chargé) : l'enregistrer d'abord, sinon les deux fusionnent sous le libellé de la seconde, ou Annuler recule de deux étapes */
  const flush=()=>{if(!tmr||plx.hidden)return;clearTimeout(tmr);tmr=0;const l=pend;pend=null;record(l)};
  addEventListener('keydown',e=>{if(!/^(Shift|Control|Alt|Meta)$/.test(e.key))flush()},true);addEventListener('pointerdown',flush,true);
  plx.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||sec.contains(b)||b.closest('#pxhis,.gxt')||b.id==='pxun'||b.id==='pxre'||b.dataset.tool)return;const t=(b.title||b.textContent||'').split(/ — | \(|\n/)[0].trim();if(t)act=t.length>34?t.slice(0,32)+'…':t;later(t&&t.length>34?t.slice(0,32)+'…':t)},true);
  plx.addEventListener('change',e=>{const el=e.target;if(sec.contains(el)||el.closest('#pxhis'))return;let l=null;if(el.closest('#pxnich')){const r=el.closest('label');l='Renfoncement : '+(r?(r.firstChild.textContent||'').trim().split(' (')[0].toLowerCase():'réglage')}else if(el.closest('#pxwin')){const r=el.closest('label');l='Fenêtre : '+(r?r.textContent.trim().split(' (')[0].toLowerCase():'réglage')}else{const lb=el.closest('label');const sc=el.closest('#pxdoor')?'Ouverture : ':'';l=lb?sc+lb.textContent.trim().replace(/\s+/g,' ').slice(0,28):null}
    if(el.id==='pxjf')l='Ouvrir un plan';later(l,120)},true);
  addEventListener('keyup',e=>{if(plx.hidden||inField(e))return;const k=e.key;if(k==='Delete'||k==='Backspace')act='Supprimer';else if(/^Arrow/.test(k))act='Déplacer (clavier)';else if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='d')act='Dupliquer';else if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(k))return;later(null,80)},true);
  /* à l'ouverture du plan : historique repart de l'état courant (s'il a changé ailleurs) */
  new MutationObserver(()=>{if(!plx.hidden){setTimeout(()=>{const n=stOf(),c=H.L[H.cur];if(!c)reset();else if(c.s!==n){H.L.length=H.cur+1;H.L.push({s:n,l:'Modifié hors du plan',t:hm(),im:thumb()});H.cur=H.L.length-1;draw()}},350)}}).observe(plx,{attributes:true,attributeFilter:['hidden']});
  if(!plx.hidden)setTimeout(reset,300);draw()}}
/* ===== 25. v169 : outil « Renfoncement » (alcôve) dans la barre d'outils du plan — clic sur un mur = renfoncement ; glisser = le déplacer ; largeur / profondeur / sens dans le panneau de droite ; fenêtres et œuvres ne bougent pas ===== */
{const cv=typeof pxc!=='undefined'?pxc:null;if(cv&&!document.getElementById('pxnich')){
  const OR='#e8590c',base=()=>(!S.solid&&S.rects&&S.rects[0]&&S.rects[0].base)?S.rects[0]:null,n2=fmN;
  const un=v=>{const l=Math.hypot(v[0],v[1])||1e-9;return [v[0]/l,v[1]/l]},sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],ad=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k];
  let RD={w:2,d:.6,s:1};try{Object.assign(RD,JSON.parse(localStorage.getItem('g3dNich')||'{}'))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}
  let RS=-1,DR=null,HM=null;const isN=()=>PX.tool==='nich';
  const doorE=()=>S.door?(S.door.e|0):-1;
  /* reconnaître un renfoncement : 4 points p0..p3 posés sur la ligne d'un mur A→B */
  function rec(k0){const q=base();if(!q)return null;const P=shapePoly(q),n=P.length;if(n<8)return null;const U=i=>((i%n)+n)%n,A=P[U(k0-1)],p0=P[U(k0)],p1=P[U(k0+1)],p2=P[U(k0+2)],p3=P[U(k0+3)],B=P[U(k0+4)];
    const L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<.5)return null;const d=un(sub(B,A)),on=p=>Math.abs((p[0]-A[0])*d[1]-(p[1]-A[1])*d[0])<.01;if(!on(p0)||!on(p3))return null;
    const t0=dot(sub(p0,A),d),t3=dot(sub(p3,A),d);if(!(t0>.01&&t3<L-.01&&t3-t0>.1))return null;const s1=sub(p1,p0),s2=sub(p2,p3),D=Math.hypot(...s1);if(D<.05||Math.abs(Math.hypot(...s2)-D)>.01)return null;
    const nr=un(s1);if(Math.abs(dot(nr,d))>.01||dot(nr,un(s2))<.99)return null;return {k0:U(k0),A,B,d,nr,L,t0,t3,W:t3-t0,D,n}}
  const recOfEdge=j=>{for(const k of [j,j-1,j-2]){const r=rec(k);if(r)return r}return null};
  const nearE=(x,z)=>{const q=base();if(!q)return null;const P=shapePoly(q),n=P.length;let b=null;P.forEach((a,k)=>{const c=P[(k+1)%n],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.05)return;const d=[(c[0]-a[0])/L,(c[1]-a[1])/L],t=Math.max(0,Math.min(L,(x-a[0])*d[0]+(z-a[1])*d[1])),dd=Math.hypot(x-a[0]-d[0]*t,z-a[1]-d[1]*t);if(!b||dd<b.dd)b={k,a,c,d,L,t,dd}});return b};
  const outN=(P,e)=>{const nr=[-e.d[1],e.d[0]],m=ad(e.a,e.d,e.L/2),p=ad(m,nr,.05);return inPoly(P,p[0],p[1])?[-nr[0],-nr[1]]:nr};
  /* tableaux, textes, emplacements : position mémorisée, replacés sur le morceau de mur qui les contient */
  const capH=()=>{try{return wallHolders().filter(h=>h&&h.wall>=0&&GE.E[h.wall]).map(h=>{const E=GE.E[h.wall];return {h,p:ad(E.m,E.d,+h.a||0),d:E.d}})}catch(_){return []}};
  const fixH=L=>{let ch=0;try{L.forEach(o=>{let best=null;GE.E.forEach((E,i)=>{if(Math.abs(dot(E.d,o.d))<.999)return;const t=dot(sub(o.p,E.m),E.d),off=Math.abs((o.p[0]-E.m[0])*E.d[1]-(o.p[1]-E.m[1])*E.d[0]);if(off>.02||Math.abs(t)>E.len/2+.01)return;if(!best||Math.abs(t)<Math.abs(best.t))best={i,t}});
      if(best&&(o.h.wall!==best.i||Math.abs((+o.h.a||0)-best.t)>1e-3)){o.h.wall=best.i;o.h.a=rd3(best.t);ch=1}});if(ch)pxApply()}catch(e){console.warn('[Galerie3D] renfoncement œuvres',e)}};
  const done=()=>{try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw();fill()};
  function create(e,t){const q=base();if(!q)return -1;const P0=shapePoly(q);if(e.k===doorE()){pxMsg('Ce mur porte l’ouverture de la pièce : choisissez un autre mur.',true);return -1}
    const W=Math.min(RD.w,e.L-.4);if(W<.3){pxMsg('Ce mur est trop court pour un renfoncement.',true);return -1}const tc=Math.max(.2+W/2,Math.min(e.L-.2-W/2,Math.round(t*20)/20)),nr=outN(P0,e),N=[nr[0]*RD.s,nr[1]*RD.s];
    const p0=ad(e.a,e.d,tc-W/2),p3=ad(e.a,e.d,tc+W/2),p1=ad(p0,N,RD.d),p2=ad(p3,N,RD.d),H=capH();
    toPoly(q);const P=shapePoly(q),k=e.k,n=P.length;baseRemap(j=>j>k?j+4:j,n+4);P.splice(k+1,0,p0,p1,p2,p3);setPts(q,P);pxApply();fixH(H);return k+1}
  function update(k0,o,H,lite){const q=base(),R=rec(k0);if(!q||!R)return false;let W=o.w!==undefined?o.w:R.W,D=o.d!==undefined?o.d:R.D,tc=o.c!==undefined?o.c:(R.t0+R.t3)/2,nr=o.flip?[-R.nr[0],-R.nr[1]]:R.nr;
    W=Math.max(.3,Math.min(R.L-.4,W));D=Math.max(.1,Math.min(6,D));tc=Math.max(.2+W/2,Math.min(R.L-.2-W/2,tc));
    const p0=ad(R.A,R.d,tc-W/2),p3=ad(R.A,R.d,tc+W/2),p1=ad(p0,nr,D),p2=ad(p3,nr,D),P=shapePoly(q),U=i=>((i%R.n)+R.n)%R.n;P[U(k0)]=p0;P[U(k0+1)]=p1;P[U(k0+2)]=p2;P[U(k0+3)]=p3;
    H=H||capH();setPts(q,P);if(!lite){pxApply();fixH(H)}return true}
  function remove(k0){const q=base(),R=rec(k0);if(!q||!R)return;const H=capH(),P=shapePoly(q),n=P.length,U=i=>((i%n)+n)%n,Rm=new Set([0,1,2,3].map(i=>U(k0+i))),ni=i=>i-[...Rm].filter(r=>r<i).length,mA=ni(U(k0-1));
    baseRemap(j=>Rm.has(j)?mA:ni(j),n-4);setPts(q,P.filter((_,i)=>!Rm.has(i)));RS=-1;pxApply();fixH(H)}
  /* dessin : renfoncement choisi en orange, aperçu en pointillés */
  PXC.dessin.push(()=>{try{if(!PX.lv.sh)return;const c=pxx,ps=PX.v.ps,R=RS>=0?rec(RS):null;if(RS>=0&&!R){RS=-1;fill()}
    const line=(pts,col,w,dash)=>{c.save();c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(sx(p[0]),sz(p[1])):c.moveTo(sx(p[0]),sz(p[1])));c.stroke();c.restore()};
    if(R){const P=shapePoly(base()),U=i=>((i%R.n)+R.n)%R.n,pts=[0,1,2,3].map(i=>P[U(R.k0+i)]);line(pts,OR,3);pts.forEach(p=>{c.fillStyle='#fff';c.strokeStyle=OR;c.lineWidth=1.5;c.fillRect(sx(p[0])-3.5,sz(p[1])-3.5,7,7);c.strokeRect(sx(p[0])-3.5,sz(p[1])-3.5,7,7)});
      const m=ad(ad(pts[1],R.d,R.W/2),R.nr,.35),t=n2(R.W)+' × '+n2(R.D)+' m';c.save();c.font='600 11px system-ui';const tw=c.measureText(t).width+10;c.fillStyle=OR;c.fillRect(sx(m[0])-tw/2,sz(m[1])-8,tw,16);c.fillStyle='#fff';c.textAlign='center';c.fillText(t,sx(m[0]),sz(m[1])+4);c.restore()}
    if(isN()&&HM&&!DR){const e=nearE(wx(HM[0]),wz(HM[1]));if(e&&e.dd*ps<40&&!recOfEdge(e.k)&&e.k!==doorE()){const W=Math.min(RD.w,e.L-.4);if(W>=.3){const P=shapePoly(base()),tc=Math.max(.2+W/2,Math.min(e.L-.2-W/2,e.t)),nr=outN(P,e),N=[nr[0]*RD.s,nr[1]*RD.s],p0=ad(e.a,e.d,tc-W/2),p3=ad(e.a,e.d,tc+W/2);line([p0,ad(p0,N,RD.d),ad(p3,N,RD.d),p3],OR,2,[5,4])}}}}catch(e){console.warn('[Galerie3D] renfoncement dessin',e)}});
  /* outil dans la barre, sous « L arrondi » */
  const lb=document.querySelector('#pxtools [data-tool=Lr]');if(lb){const tb=document.createElement('button');tb.dataset.tool='nich';tb.title='Renfoncement — cliquez sur un mur pour créer une alcôve ; glissez-la pour la déplacer ; largeur, profondeur et sens dans le panneau de droite (R)';
    tb.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26"><path d="M2 9h6.5v8h7V9H22" fill="none" stroke="#000" stroke-width="2.2" stroke-linejoin="miter"/><path d="M8.5 9h7" stroke="'+OR+'" stroke-width="1.4" stroke-dasharray="1.6 1.4"/></svg>';tb.onclick=()=>setTool('nich');lb.after(tb)}
  try{TOOLN.nich='Renfoncement';HINT.nich='cliquez sur un mur pour créer un renfoncement (alcôve) ; glissez un renfoncement pour le déplacer ; réglez largeur, profondeur et sens à droite ; Suppr pour le retirer';TK.r='nich'}catch(e){signale('raccourcis',e)}
  /* section du panneau de droite */
  const st=document.createElement('style');st.textContent='#pxnich .lbl b{display:inline-block;width:16px;height:3px;background:'+OR+';border-radius:2px;vertical-align:middle;margin-right:6px}#pxnich .wg{display:grid;gap:5px;padding:3px 10px 8px}#pxnich .r{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#444}#pxnich input,#pxnich select{height:24px!important;min-height:0!important;border:1px solid #c4c4c4!important;border-radius:4px!important;padding:0 5px!important;font:inherit!important;flex:0 0 118px!important;width:118px!important;max-width:none!important;box-sizing:border-box;background:#fff!important}#pxnich input{flex-basis:78px!important;width:78px!important}#pxnich .bt{display:flex;gap:6px}#pxnich .bt button{flex:1}#pxnich button.on{background:#ffe3d1;border-color:'+OR+'}#pxnich button.dl{color:#b3322b}#pxnich [hidden]{display:none!important}#pxnich.off{opacity:.5;pointer-events:none}';document.head.appendChild(st);
  const pn=document.createElement('div');pn.id='pxnich';pn.innerHTML='<div class="lbl"><b></b><span id="pxnt">Renfoncement</span></div><div class="lbl small" id="pxni"></div><div class="wg"><label class="r">Largeur (m)<input id="pxnw" type="text" inputmode="decimal"></label><label class="r">Profondeur (m)<input id="pxnd" type="text" inputmode="decimal"></label><label class="r" id="pxncr">Décalage sur le mur (m)<input id="pxnc" type="text" inputmode="decimal"></label><label class="r">Sens<select id="pxns"><option value="1">Vers l’extérieur (alcôve)</option><option value="-1">Vers l’intérieur (avancée)</option></select></label>'+
    '<div class="bt"><button type="button" id="pxnadd" title="Outil Renfoncement : cliquez ensuite sur un mur du plan">＋ Renfoncement</button><button type="button" class="dl" id="pxndel" title="Supprimer le renfoncement : le mur redevient droit (Suppr)" hidden>Supprimer</button></div></div>';
  const ref=document.getElementById('pxwin')||document.getElementById('pxdoor');if(ref)ref.after(pn);else (document.getElementById('pxside')||cv.parentNode).appendChild(pn);
  const $n=$;
  function fill(){const ok=!!base(),R=RS>=0?rec(RS):null;pn.classList.toggle('off',!ok);$n('pxndel').hidden=!R;$n('pxncr').hidden=!R;$n('pxnadd').classList.toggle('on',isN());
    $n('pxnt').textContent=R?'Renfoncement choisi':'Renfoncement';$n('pxni').textContent=!ok?'Disponible sur une pièce de forme de base.':R?'Glissez-le dans le plan pour le déplacer le long du mur. Les fenêtres et les tableaux restent en place.':'Réglages du prochain renfoncement. Outil Renfoncement (R), puis clic sur un mur. Cliquez un renfoncement existant pour le modifier.';
    const v=R?{w:R.W,d:R.D,c:(R.t0+R.t3)/2-R.L/2}:RD;[['pxnw',v.w],['pxnd',v.d],['pxnc',v.c||0]].forEach(([id,x])=>{if(document.activeElement!==$n(id))$n(id).value=n2(+x)});if(document.activeElement!==$n('pxns'))$n('pxns').value=String(R?sideOf(R):RD.s)}
  const sideOf=R=>dot(outN(shapePoly(base()),{a:R.A,d:R.d,L:R.t0}),R.nr)>0?1:-1;
  const save=()=>{try{localStorage.setItem('g3dNich',JSON.stringify(RD))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};
  const act=pxAct;
  [['pxnw','w',.3,30],['pxnd','d',.1,6]].forEach(([id,k,lo,hi])=>$n(id).addEventListener('change',()=>{const v=num($n(id).value);if(!isFinite(v))return fill();const R=RS>=0?rec(RS):null;if(R){update(RS,{[k]:v})}else{RD[k]=Math.max(lo,Math.min(hi,v));save()}done()}));
  $n('pxnc').addEventListener('change',()=>{const v=num($n('pxnc').value),R=RS>=0?rec(RS):null;if(!R||!isFinite(v))return fill();update(RS,{c:R.L/2+v});done()});
  $n('pxns').addEventListener('change',()=>{const s=+$n('pxns').value,R=RS>=0?rec(RS):null;if(R){if(sideOf(R)!==s)update(RS,{flip:1})}else{RD.s=s;save()}done()});
  $n('pxnadd').onclick=()=>setTool(isN()?'sel':'nich');$n('pxndel').onclick=()=>{if(RS<0)return;act('Supprimer le renfoncement');remove(RS);done();setTimeout(()=>dispatchEvent(new Event('pointerup')),0)};
  PXC.outil.push(()=>{fill()});
  /* souris */
  const XY=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  const along=(R,x,z)=>dot(sub([x,z],R.A),R.d);
  cv.parentNode.addEventListener('pointerdown',e=>{if(e.target!==cv||e.button>0||PX.space||!isN())return;e.stopPropagation();e.preventDefault();if(!base()){pxMsg('Le renfoncement se fait sur une pièce de forme de base.',true);return}if(PX.lk.sh){pxMsg('Calque « Formes du plan » verrouillé : ouvrez son cadenas (Calques) pour créer ou déplacer un renfoncement.',true);try{PX._orT=Date.now()}catch(e){signale('plan 2D',e)}return}
    const [X,Y]=XY(e),x=wx(X),z=wz(Y),ne=nearE(x,z);if(!ne||ne.dd*PX.v.ps>40){RS=-1;done();return}
    let R=recOfEdge(ne.k);if(!R){const k0=create(ne,ne.t);if(k0<0){done();return}act('Renfoncement');R=rec(k0);if(!R){RS=-1;done();return}}else act('Déplacer le renfoncement');
    RS=R.k0;DR={k0:R.k0,s:along(R,x,z),c0:(R.t0+R.t3)/2,H:capH(),n:0};try{cv.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}done()},true);
  cv.parentNode.addEventListener('pointermove',e=>{if(e.target!==cv&&!DR)return;const [X,Y]=XY(e);HM=[X,Y];if(DR){e.stopPropagation();const R=rec(DR.k0);if(!R)return;const t=along(R,wx(X),wz(Y)),c=DR.c0+(PX.mag===false?t-DR.s:Math.round((t-DR.s)*20)/20);if(Math.abs(c-(R.t0+R.t3)/2)>1e-3){update(DR.k0,{c},DR.H,1);DR.n++;pxRedraw();fill()}return}if(isN())pxRedraw()},true);
  cv.addEventListener('pointerleave',()=>{HM=null;if(isN())pxDraw()});
  const up=e=>{if(!DR)return;const D=DR;DR=null;if(D.n){pxApply();fixH(D.H)}try{cv.releasePointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}done()};cv.parentNode.addEventListener('pointerup',up,true);cv.parentNode.addEventListener('pointercancel',up,true);
  addEventListener('keydown',e=>{if(RS<0||!isN()||inField(e))return;const pl=document.getElementById('plx');if(!pl||pl.hidden)return;if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();e.stopImmediatePropagation();$n('pxndel').click()}else if(e.key==='Escape'){RS=-1;done()}},true);
  setInterval(()=>{if(pn.offsetParent)fill()},1500);fill()}}
/* ===== 26. v170 : Murs › Texture « Image perso » — ouvre le choix du fichier (avant : ne faisait rien) ; annuler remet la texture précédente ; l'image garde ses proportions sur le mur ===== */
{const sel=document.getElementById('sft'),fi=document.getElementById('sff');if(sel&&fi&&!sel._ip){sel._ip=1;
  const curKs=()=>{try{return ks()}catch(_){return []}};
  sel.addEventListener('change',e=>{if(sel.value!=='')return;const K=curKs();if(!K.length)return;const s0=sf(K[0]);
    if(s0&&s0.img)return void e.stopImmediatePropagation();/* déjà une image : on la garde */
    e.stopImmediatePropagation();const prev=s0?(s0.t||'none'):'none';let done=false;
    const back=()=>{if(done)return;done=true;if(!K.some(k=>sf(k).img)){sel.value=prev;try{loadSurf()}catch(e){signale('surfaces',e)}}};
    fi.addEventListener('change',()=>{done=true},{once:true});fi.addEventListener('cancel',back,{once:true});
    addEventListener('focus',()=>setTimeout(()=>{if(!fi.files||!fi.files.length)setTimeout(back,600)},300),{once:true});
    fi.click()},true);
  /* proportions de l'image : sans échelle donnée, l'image couvre la hauteur du mur et se répète en largeur sans être déformée */
  APRES.surface.push(key=>{const s=sf(key);if(!s||!s.img||s.z||key==='f'||key==='d')return;const e=GE.E[key];if(!e)return;const m=wmat(key),t=m&&m.albedoTexture;if(!t)return;
      const L=e.wl||e.len+.2,H=typeof h!=='undefined'?h:3,fit=()=>{const z=t.getSize&&t.getSize();if(!z||!z.width||!z.height)return;const ar=z.width/z.height;t.uScale=Math.max(.05,(L/H)/ar);t.vScale=1;t.wrapU=BABYLON.Texture.WRAP_ADDRESSMODE};
      if(t.isReady())fit();else t.onLoadObservable.addOnce(fit)})}}
/* ===== 27. v171 : animation d'ouverture — titre de l'exposition à la place de « Galerie 3D » (s'il y en a un) ===== */
APRES.titre.push(()=>{const l=$('ldr');if(l&&!l.classList.contains('out')&&window.__ldrTitle)window.__ldrTitle(S.title||'')});try{if(S.title)window.__ldrTitle&&window.__ldrTitle(S.title)}catch(e){signale('titre',e)}
/* ===== 28. v172 : téléphone / tablette — se déplacer en glissant le doigt n'importe où (haut/bas = avancer/reculer, gauche/droite = tourner),
     et fin du scintillement des cadres (anticrénelage réel, pas de renforcement de netteté, résolution stable, toile sans micro-relief) ===== */
{const cv=document.getElementById('c');if(cv&&typeof scene!=='undefined'&&!window._tw){window._tw=1;
  const touchDev=()=>{try{return DEV!=='desktop'||matchMedia('(pointer:coarse)').matches}catch(_){return false}};
  let one=null;const ids=new Set();
  cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')ids.add(e.pointerId)},true);
  ['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,e=>{ids.delete(e.pointerId)},true));
  /* observateur ajouté en dernier : s'il n'y a ni objet saisi ni geste à deux doigts, le doigt pilote la marche */
  scene.onPointerObservable.add(pi=>{const ev=pi.event;if(!ev||ev.pointerType!=='touch')return;
    if(pi.type===BABYLON.PointerEventTypes.POINTERDOWN){if(ids.size!==1||PIN.on||drag||dragC||fd)return;
      if(mode==='edit'){const p=pi.pickInfo&&pi.pickInfo.hit?pi.pickInfo:scene.pick(scene.pointerX,scene.pointerY);if(p&&p.hit&&p.pickedMesh&&p.pickedMesh.metadata&&(p.pickedMesh.metadata.work||p.pickedMesh.metadata.chair||p.pickedMesh.metadata.text||p.pickedMesh.metadata.win!==undefined))return}
      one={x:ev.clientX,y:ev.clientY,t:performance.now()};fd={x:ev.clientX,y:ev.clientY,m:'floor'};try{cam.detachControl(cv)}catch(e){signale('caméra',e)}}
    else if(pi.type===BABYLON.PointerEventTypes.POINTERMOVE&&fd&&one){if(Math.hypot(ev.clientX-one.x,ev.clientY-one.y)>=10){one=null;goal=null;goalYaw=null;try{SETTLE=0}catch(e){signale('cadrage',e)}}}
    else if(pi.type===BABYLON.PointerEventTypes.POINTERUP){one=null}});
  /* la caméra intégrée ne tourne plus « dans le vide » au doigt : la marche ci-dessus la remplace */
  try{const ti=cam.inputs.attached.touch;if(ti){ti.touchAngularSensibility=1e9;ti.touchMoveSensibility=1e9}}catch(e){signale('réglage tactile',e)}
  /* --- scintillement --- */
  /* textures des tableaux : filtrage anisotrope (bords nets sans fourmillement quand on les voit de biais) */
  const aniso=()=>{try{scene.meshes.forEach(m=>{if(/^c\d/.test(m.name)&&m.material){const t=m.material.albedoTexture;if(t&&t.anisotropicFilteringLevel<8)t.anisotropicFilteringLevel=8}})}catch(e){signale('finesse des œuvres',e)}};
  APRES.oeuvres.push(aniso);aniso();
  /* résolution : plus de va-et-vient chaque seconde (source de clignotement) ; on ne change qu'après une baisse ou une hausse durable */
  {const set=eng.setHardwareScalingLevel.bind(eng);let last=performance.now(),cur=eng.getHardwareScalingLevel(),lo=0,hi=0;
    eng.setHardwareScalingLevel=function(v){if(!touchDev())return set(v);const now=performance.now();if(Math.abs(v-cur)<1e-3)return;
      if(v>cur){lo++;hi=0;if(lo<3||now-last<5000)return}else{hi++;lo=0;if(hi<8||now-last<15000)return}lo=hi=0;last=now;cur=v;return set(v)}}
 }}
/* ===== 29. v173 : sauvegarde automatique de l'exposition (dans le navigateur) + reprise à la réouverture + avertissement avant de fermer sans enregistrer ===== */
{const isPub=()=>{try{return PUB||document.body.classList.contains('pub')}catch(_){return false}};
 if(!isPub()&&typeof projectText==='function'&&!window._autoS){window._autoS=1;
  const K='g3dAuto',K2='g3dAuto2',KI=K+':';let ready=false,fileT=null,lastT=null,dbP=null,warned=false;
  /* Les images pèsent presque tout : chacune est rangée une seule fois, à part (clé KI+numéro), et le texte de l'exposition n'en garde
     que la référence. Une sauvegarde n'écrit donc que ce qui a changé. IMG : contenu → numéro ; deux textes sont égaux si et seulement si
     les expositions le sont. K : ancien format (tout dans un seul texte), encore relu, remplacé à la première sauvegarde. */
  const IMG=new Map(),REF='\u0001img:',SES=Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'-';let nImg=0;
  const alleger=o=>JSON.stringify(o,(_,v)=>{if(typeof v!=='string'||v.length<2000)return v;let id=IMG.get(v);if(!id)IMG.set(v,id=SES+(++nImg));return REF+id});
  const refs=t=>new Set([...(t||'').matchAll(/"\\u0001img:([^"]+)"/g)].map(m=>m[1]));
  const remplir=(t,im)=>{let perdues=0;const j=JSON.parse(t,(_,v)=>{if(typeof v!=='string'||!v.startsWith(REF))return v;const x=im.get(v.slice(REF.length));if(x===undefined){perdues++;return ''}return x});return {j,perdues}};
  const idb=()=>dbP||(dbP=new Promise((ok,ko)=>{try{const r=indexedDB.open('g3d',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}catch(e){ko(e)}}));
  const plage=()=>IDBKeyRange.bound(KI,KI+'\uffff');
  const put=async v=>{const ids=refs(v.t),im=new Map();
    {const g=refs(fileT);for(const [x,id] of IMG){if(ids.has(id))im.set(id,x);else if(!g.has(id))IMG.delete(x)}}
    /* une seule transaction : images nouvelles, texte et ménage passent ensemble ou pas du tout. On regarde ce que la base contient vraiment :
       un autre onglet a pu y faire le ménage */
    try{const d=await idb();await new Promise((ok,ko)=>{const t=d.transaction('kv','readwrite'),s=t.objectStore('kv'),q=s.getAllKeys(plage());
        q.onsuccess=()=>{try{const la=new Set(q.result.map(k=>k.slice(KI.length)));for(const [id,x] of im)if(!la.has(id))s.put(x,KI+id);for(const id of la)if(!im.has(id))s.delete(KI+id);s.put(v,K2);s.delete(K)}catch(e){try{t.abort()}catch(_){/* normal : déjà annulée */}ko(e)}};
        t.oncomplete=ok;t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error)});return true}catch(e){
      try{const s=JSON.stringify({...v,t:JSON.stringify(remplir(v.t,im).j)});if(s.length<4.5e6){localStorage.setItem(K,s);return true}}catch(_){/* normal : message juste après */}if(!warned){warned=true;notify('Sauvegarde automatique impossible dans ce navigateur (exposition trop lourde ou stockage bloqué). Pensez à cliquer sur « Enregistrer ».')}return false}};
  /* la sauvegarde la plus récente ; j : l'exposition, images remises en place */
  const get=async()=>{const L=[],im=new Map();
    try{const d=await idb();await new Promise((ok,ko)=>{const t=d.transaction('kv','readonly'),s=t.objectStore('kv');for(const k of [K,K2]){const q=s.get(k);q.onsuccess=()=>{if(q.result)L.push(q.result)}}
        const c=s.getAllKeys(plage()),x=s.getAll(plage());t.oncomplete=()=>{c.result.forEach((k,i)=>im.set(k.slice(KI.length),x.result[i]));ok()};t.onerror=()=>ko(t.error)})}catch(e){signale('sauvegarde automatique',e)}
    try{const s=localStorage.getItem(K);if(s)L.push(JSON.parse(s))}catch(e){signale('sauvegarde automatique',e)}
    L.sort((a,b)=>(b.at||0)-(a.at||0));
    for(const v of L){try{if(v.t)return {...v,...remplir(v.t,im)}}catch(e){console.warn('[Galerie3D] sauvegarde illisible',e)}}return null};
  const del=async()=>{try{const d=await idb();const s=d.transaction('kv','readwrite').objectStore('kv');s.delete(K);s.delete(K2);s.delete(plage())}catch(e){signale('sauvegarde automatique',e)}try{localStorage.removeItem(K)}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};
  const now=()=>{try{return alleger(projet())}catch(_){return null}};
  const hm=t=>{const d=new Date(t);return d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'})+' à '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})};
  /* pastille sur « Enregistrer » */
  const st=document.createElement('style');st.textContent='#sv{position:relative}#sv.dirty::after{content:"";position:absolute;top:5px;right:6px;width:8px;height:8px;border-radius:50%;background:#e8590c;box-shadow:0 0 0 2px #fff}'+
    '#g3drec{position:fixed;left:50%;top:72px;transform:translateX(-50%);z-index:99998;background:#fff;color:#1b1f27;border-radius:14px;box-shadow:0 10px 40px #0004;padding:16px 18px;width:min(460px,92vw);font:14px/1.45 system-ui,sans-serif;display:grid;gap:10px}#g3drec b{font-size:15px}#g3drec small{color:#666}#g3drec .bt{display:flex;gap:8px;justify-content:flex-end}#g3drec button{height:36px;padding:0 14px;border-radius:9px;border:1px solid #cfd3dc;background:#fff;font:600 13.5px system-ui;cursor:pointer}#g3drec button.pr{background:#1a6fe0;border-color:#1a6fe0;color:#fff}';document.head.appendChild(st);
  const mark=t=>{const sv=document.getElementById('sv');if(!sv)return;const d=t!=null&&fileT!=null&&t!==fileT;sv.classList.toggle('dirty',d);sv.title=d?'Modifications non enregistrées dans un fichier'+(lastAt?' · sauvegarde automatique dans ce navigateur à '+new Date(lastAt).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):''):'Enregistrer l’exposition dans un fichier'};
  let lastAt=0,suite=Promise.resolve();
  /* une demande faite pendant une écriture attend son tour (elle n'est pas perdue) */
  const tick=(force,t0)=>suite=suite.then(()=>ecrireAuto(force,t0)).catch(e=>console.warn('[Galerie3D] sauvegarde automatique',e));
  const ecrireAuto=async(force,t0)=>{if(!ready)return;let t=t0!=null?t0:now();if(t==null)return;if(t===fileT)t=fileT;mark(t);if(t===lastT&&!force)return;if(await put({t,at:Date.now(),dirty:t!==fileT,title:S.title||'',n:works.length})){lastT=t;lastAt=Date.now()}mark(t)};
  let deb=0;const soon=()=>{clearTimeout(deb);deb=setTimeout(()=>tick(),2500)};
  ['pointerup','keyup','change','input','drop'].forEach(ev=>addEventListener(ev,()=>{if(ready)soon()},true));
  setInterval(()=>{if(ready&&document.visibilityState==='visible')tick()},30000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')tick()});addEventListener('pagehide',()=>tick());
  addEventListener('beforeunload',e=>{if(!ready)return;const t=now();if(t!=null&&fileT!=null&&t!==fileT){tick(false,t);e.preventDefault();e.returnValue='';return ''}});
  /* enregistrement réussi dans un fichier : l'état devient « enregistré » */
  APRES.enregistre.push((text,desc)=>{if(desc==='Galerie 3D'){fileT=alleger(JSON.parse(text));mark(fileT);tick(true,fileT)}});
  /* ouvrir un fichier : ce qui est ouvert est déjà sur le disque */
  OUVRIR.apres.push(()=>{if(!window._autoRestoring)setTimeout(()=>{fileT=now();tick(true,fileT)},400)});
  /* au démarrage : proposer de reprendre une exposition non enregistrée */
  const restore=rec=>{window._autoRestoring=true;try{loadProject(rec.j);try{fillUI()}catch(e){signale('réglages',e)}try{spawn()}catch(e){signale('point de départ',e)}if(rec.perdues)notify(rec.perdues+' image(s) de la sauvegarde automatique n’ont pas pu être relues.')}catch(e){notify('La sauvegarde automatique n’a pas pu être relue.');console.warn('[Galerie3D] reprise',e)}finally{window._autoRestoring=false}
    fileT='';setTimeout(()=>{ready=true;tick(true)},600)};
  const boot=async()=>{const base=now();fileT=base;const rec=await get();
    if(!rec||!rec.dirty||alleger(rec.j)===base){ready=true;mark(base);return}
    const box=document.createElement('div');box.id='g3drec';box.setAttribute('role','dialog');
    box.innerHTML='<b>Exposition non enregistrée retrouvée</b><div><span id="g3drt"></span><br><small id="g3drs"></small></div><small>Elle a été sauvegardée automatiquement dans ce navigateur. Pensez ensuite à cliquer sur « Enregistrer » pour en garder un fichier.</small><div class="bt"><button type="button" id="g3drn">Ignorer</button><button type="button" class="pr" id="g3dry">Reprendre</button></div>';
    document.body.appendChild(box);box.querySelector('#g3drt').textContent='« '+(rec.title||'Sans titre')+' »';box.querySelector('#g3drs').textContent=(rec.n||0)+' œuvre'+((rec.n||0)>1?'s':'')+' · modifiée le '+hm(rec.at);
    box.querySelector('#g3dry').onclick=()=>{box.remove();restore(rec)};
    box.querySelector('#g3drn').onclick=async()=>{box.remove();await del();ready=true;mark(now())}};
  /* on attend la fin de l'ouverture (animation) pour lire l'état de départ */
  const wait=()=>{const l=document.getElementById('ldr');if(l&&!l.classList.contains('out')&&performance.now()<60000)return setTimeout(wait,500);setTimeout(boot,800)};wait();
  window._autoSave={tick,get,del,state:()=>({ready,dirty:fileT!=null&&now()!==fileT})}}}

/* ===== 30. v178-v181 : plan 2D — pendant le déplacement d'un repère d'emplacement OU d'une fenêtre, cotes jusqu'aux éléments voisins
   du même mur (emplacements, fenêtres) ou jusqu'au bout du mur ===== */
{
  const CO='#0b7285',CW='#1a6fe0',GR='#868e96';
  /* une cote : de A à B (coordonnées écran), décalée de off pixels selon la normale écran (nx,ny) */
  const cote=(c,A,B,nx,ny,off,t,col)=>{const A2=[A[0]+nx*off,A[1]+ny*off],B2=[B[0]+nx*off,B[1]+ny*off];
    c.save();c.setLineDash([3,3]);c.lineWidth=1;c.strokeStyle=col;c.beginPath();c.moveTo(A[0]+nx*8,A[1]+ny*8);c.lineTo(A2[0]+nx*6,A2[1]+ny*6);c.moveTo(B[0]+nx*8,B[1]+ny*8);c.lineTo(B2[0]+nx*6,B2[1]+ny*6);c.stroke();c.setLineDash([]);
    const dx=B2[0]-A2[0],dy=B2[1]-A2[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,ah=Math.min(7,l/3);
    c.lineWidth=1.6;c.strokeStyle=col;c.fillStyle=col;c.beginPath();c.moveTo(...A2);c.lineTo(...B2);c.stroke();
    [[A2,1],[B2,-1]].forEach(([Q,s])=>{c.beginPath();c.moveTo(Q[0],Q[1]);c.lineTo(Q[0]+s*ux*ah-uy*ah*.45,Q[1]+s*uy*ah+ux*ah*.45);c.lineTo(Q[0]+s*ux*ah+uy*ah*.45,Q[1]+s*uy*ah-ux*ah*.45);c.closePath();c.fill()});
    const mx=(A2[0]+B2[0])/2,my=(A2[1]+B2[1])/2;c.font='bold 12px system-ui';c.textAlign='center';c.textBaseline='middle';
    const tw=c.measureText(t).width+10;c.fillStyle='#fff';c.strokeStyle=col;c.lineWidth=1.2;c.beginPath();if(c.roundRect)c.roundRect(mx-tw/2,my-9,tw,18,4);else c.rect(mx-tw/2,my-9,tw,18);c.fill();c.stroke();
    c.fillStyle=col;c.fillText(t,mx,my+.5);c.restore()};
  /* éléments posés sur la même ligne de mur : [t0,t1,type] (t = abscisse le long du mur, 0 au milieu) */
  const feats=(ln,skipS,skipW)=>{const out=[],on=p=>{const vx=p[0]-ln.m[0],vz=p[1]-ln.m[1],t=vx*ln.d[0]+vz*ln.d[1],o=Math.abs(vx*ln.d[1]-vz*ln.d[0]);return o<.35&&t>=-ln.L/2-.05&&t<=ln.L/2+.05?t:null};
    if(PX.lv.sl)try{slotsNow().forEach(s=>{if(skipS(s))return;const E=GE.E[s.wall];if(!E)return;const t=on([E.m[0]+E.d[0]*s.a,E.m[1]+E.d[1]*s.a]);if(t!==null)out.push([t,t,'s'])})}catch(e){signale('emplacements',e)}
    const A=window._winAPI;if(A&&PX.lv.sh)A.wins().forEach(w=>{if(skipW(w))return;const g=A.seg(w);if(!g)return;const t0=on(g.p0),t1=on(g.p1);if(t0!==null&&t1!==null)out.push([Math.min(t0,t1),Math.max(t0,t1),'w'])});
    return out};
  /* cotes à gauche et à droite de l'intervalle [lo,hi] */
  const both=(c,ln,lo,hi,F,nx,ny,off)=>{const P=t=>[sx(ln.m[0]+ln.d[0]*t),sz(ln.m[1]+ln.d[1]*t)];
    const L=F.filter(f=>f[1]<=lo+1e-3),Rr=F.filter(f=>f[0]>=hi-1e-3);
    const l=L.length?L.reduce((a,b)=>b[1]>a[1]?b:a):null,rr=Rr.length?Rr.reduce((a,b)=>b[0]<a[0]?b:a):null;
    [[lo,l?l[1]:-ln.L/2,l],[hi,rr?rr[0]:ln.L/2,rr]].forEach(([a,b,f])=>{const d=Math.abs(b-a);if(d<.01)return;
      cote(c,P(a),P(b),nx,ny,off,fmN(d)+' m'+(f?(f[2]==='w'?' (fenêtre)':''):' (bout du mur)'),f?(f[2]==='w'?CW:CO):GR)})};
  PXC.dessin.push(()=>{try{const c=pxx;if(!GE||!GE.E)return;
    /* emplacements de tableaux */
    if(PX.mode==='sdrag'&&PX.st&&PX.st.cs&&PX.st.cs.length&&PX.lv.sl){const drag=PX.st.cs.map(o=>o.c).filter(Boolean);
      drag.forEach(d=>{const E=GE.E[d.wall];if(!E)return;const ln={m:E.m,d:E.d,L:E.len};
        both(c,ln,d.a,d.a,feats(ln,s=>drag.some(z=>skm(s,z)),()=>false),E.n[0],-E.n[1],92)})}
    /* fenêtre en cours de déplacement ou d'élargissement */
    const A=window._winAPI;if(A&&A.DR&&A.DR.w){const w=A.DR.w,g=A.seg(w),P=A.poly();if(g&&P){const ln={m:g.m,d:g.d,L:g.L};
      const C=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);let n=[-g.d[1],g.d[0]];if((C[0]-g.m[0])*n[0]+(C[1]-g.m[1])*n[1]<0)n=[-n[0],-n[1]];
      both(c,ln,g.ac-g.ww/2,g.ac+g.ww/2,feats(ln,()=>false,z=>z===w),n[0],-n[1],70)}}
  }catch(e){console.warn('[Galerie3D] cotes',e)}});
}

/* ===== 31. v179-v181 : plan 2D — le mobilier dessiné en filaire, à sa place et dans son orientation (calque « Mobilier » : œil + cadenas) ;
   flèche noire : clic = choisir un meuble (Maj : en ajouter), glisser = déplacer toute la sélection, rond bleu = tourner (Maj : par 15°),
   rectangle de sélection = formes + meubles + emplacements ; flèches = déplacer, Suppr = retirer ; au survol, son nom (« Fauteuil 1 »…) ;
   barre du haut : nom, dimensions, orientation de l'objet choisi ===== */
{
  const fp=c=>{try{if(RZK&&RZK[c.k]){const d=RZD(c);if(d&&d[0]>0&&d[1]>0)return [d[0],d[1]]}}catch(e){signale('taille du meuble',e)}
    return c.k==='t'?[+c.tw||1,c.sh==='round'?(+c.tw||1):(+c.td||1)]:c.k==='f'?[.72,.8]:[.5,.5]};
  const round=c=>(c.k==='t'&&c.sh==='round')||c.k==='tr';
  const NM={f:'Fauteuil',t:'Table',sf:'Canapé',bn:'Banc capitonné',bm:'Banc design',bk:'Banc cuir',pl:'Socle',tr:'Plante',po:'Potelets',dk:'Banque d’accueil',vt:'Vitrine',lf:'Fauteuil lounge',ct:'Chaise coque',tv:'Table réfectoire',tb:'Table bois'};
  const kn=c=>NM[c.k]||'Chaise';
  const nameOf=window.pxFurnName=c=>{const k=kn(c);let i=0;for(const z of chairs){if(kn(z)===k)i++;if(z===c)break}return k+' '+i};
  const F={ms:[],hov:null,drag:null,co:null,prev:[]};window._PXF=F;
  Object.defineProperty(F,'sel',{get(){return F.ms.length===1?F.ms[0]:null},set(v){F.ms=v?[v]:[]}});
  const vis=()=>PX.lv.mb!==0,lk=()=>!!PX.lk.mb;
  const live=c=>c&&typeof chairs!=='undefined'&&chairs.includes(c);
  const deg=r=>Math.round((((r*180/Math.PI)%360)+360)%360)%360;
  /* rotation de Babylon autour de Y : x' = x·cos + z·sin ; z' = −x·sin + z·cos (et l'inverse pour le test de clic) */
  const toW=(c,lx,lz)=>{const r=+c.ry||0,co=Math.cos(r),si=Math.sin(r);return [c.x+lx*co+lz*si,c.z-lx*si+lz*co]};
  const inside=(c,gx,gz,tol)=>{const [w,d]=fp(c),r=+c.ry||0,co=Math.cos(r),si=Math.sin(r),dx=gx-c.x,dz=gz-c.z;
    if(round(c))return Math.hypot(dx,dz)<=w/2+tol;const lx=dx*co-dz*si,lz=dx*si+dz*co;return Math.abs(lx)<=w/2+tol&&Math.abs(lz)<=d/2+tol};
  const hit=(X,Y)=>{if(!vis()||typeof chairs==='undefined'||!chairs)return null;const gx=wx(X),gz=wz(Y),tol=3/PX.v.ps;for(let i=chairs.length-1;i>=0;i--){const c=chairs[i];if(isFinite(+c.x)&&isFinite(+c.z)&&inside(c,gx,gz,tol))return c}return null};
  /* poignée de rotation : rond bleu à 24 px au-delà du bord, dans l'axe local +z du meuble */
  const rotH=c=>{const [w,d]=fp(c),ext=(round(c)?w:d)/2,P=toW(c,0,ext+24/PX.v.ps),E=toW(c,0,ext);return {X:sx(P[0]),Y:sz(P[1]),eX:sx(E[0]),eY:sz(E[1])}};
  const showRot=()=>F.sel&&PX.tool==='sel'&&!lk()&&vis();
  const rnd=rd2,act=pxAct;
  const move=c=>{try{c._n&&placeChair(c)}catch(e){signale('placement',e)}};
  /* v186 : familles de mobilier et couleurs (chaises marron, tables blanches, canapés gris foncé, plantes vertes…), réglables dans l'onglet Mobilier */
  const FAM=[{id:'ch',n:'Chaises et fauteuils',k:['','c','f','lf','ct'],c:'#8b5a2b'},{id:'tb',n:'Tables et banque d’accueil',k:['t','dk','tv','tb'],c:'#ffffff'},{id:'sf',n:'Canapés et bancs',k:['sf','bn','bm','bk'],c:'#3d4246'},
    {id:'pt',n:'Plantes',k:['tr'],c:'#2f9e44'},{id:'so',n:'Socles et vitrines',k:['pl','vt'],c:'#c9ced4'},{id:'po',n:'Potelets à cordon',k:['po'],c:'#9c1c2b'}];
  let FCOL={};try{FCOL=JSON.parse(localStorage.getItem('g3dFurnCol')||'{}')||{}}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}
  const famOf=c=>FAM.find(f=>f.k.includes(c&&c.k||''))||FAM[0];
  window.pxFurnFam=FAM;window.pxFurnFamOf=famOf;
  window.pxFurnCol=c=>{const f=typeof c==='string'?FAM.find(x=>x.id===c):famOf(c);return (f&&FCOL[f.id])||(f?f.c:'#8b5a2b')};
  window.pxFurnSetCol=(id,hex)=>{if(hex)FCOL[id]=hex;else delete FCOL[id];try{localStorage.setItem('g3dFurnCol',JSON.stringify(FCOL))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}try{pxDraw()}catch(e){signale('dessin du plan',e)}try{mmT=0}catch(e){signale('dessin du plan',e)}};
  const h2r=h=>{h=String(h).replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16)||0;return [n>>16&255,n>>8&255,n&255]};
  const mix=(h,m,a)=>{const A=h2r(h),B=h2r(m);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*a).toString(16).padStart(2,'0')).join('')};
  const lum=h=>{const [r,g,b]=h2r(h);return (.299*r+.587*g+.114*b)/255};
  window.pxFurnShade={mix,lum};
  window.pxFurnDraw=function(cx,c,W,w,d,ps,on,hv,isRound){const F=window.pxFurnCol(c),L=lum(F),E=L>.78?'#5c636a':mix(F,'#000',.45),D=L<.4?mix(F,'#fff',.38):mix(F,'#000',.28),k=c.k||'',big=Math.min(w,d)*ps>=9;
    const poly=P=>{cx.beginPath();P.forEach((p,i)=>cx[i?'lineTo':'moveTo'](p[0],p[1]));cx.closePath()};
    const R=(x0,z0,x1,z1)=>poly([W(x0,z0),W(x1,z0),W(x1,z1),W(x0,z1)]);
    const circ=(lx,lz,r)=>{const C=W(lx,lz);cx.beginPath();cx.arc(C[0],C[1],Math.max(1.5,r*ps),0,7)};
    const paint=(fill,stroke,lw)=>{if(fill){cx.fillStyle=fill;cx.fill()}if(stroke){cx.strokeStyle=stroke;cx.lineWidth=lw||2;cx.stroke()}};
    const line=(a,b,col,lw)=>{const A=W(a[0],a[1]),B=W(b[0],b[1]);cx.beginPath();cx.moveTo(A[0],A[1]);cx.lineTo(B[0],B[1]);cx.strokeStyle=col;cx.lineWidth=lw||1.2;cx.stroke()};
    const w2=w/2,d2=d/2;cx.save();cx.lineJoin='round';
    if(k==='tr'){const r=w/2;for(let i=0;i<7;i++){const a=i/7*Math.PI*2+(+c.ry||0),C=W(Math.cos(a)*r*.5,Math.sin(a)*r*.5);cx.beginPath();cx.ellipse(C[0],C[1],Math.max(2,r*.5*ps),Math.max(1,r*.24*ps),-a,0,7);paint(F,E,1.4)}
      circ(0,0,Math.min(.22,r*.3));paint(mix(F,'#000',.35),E,1.4)}
    else if(isRound){const r=w/2;circ(0,0,r);paint(F,E,2);if(big){circ(0,0,Math.max(.02,r-.07));paint(null,D,1)}}
    else if(k==='sf'){const bk=Math.min(.24,d*.25),ar=Math.min(.2,w*.12);R(-w2,-d2,w2,d2);paint(F,E,2);
      if(big){R(-w2,d2-bk,w2,d2);paint(mix(F,'#000',.25),E,1.2);R(-w2,-d2,-w2+ar,d2);paint(mix(F,'#000',.18),E,1.2);R(w2-ar,-d2,w2,d2);paint(mix(F,'#000',.18),E,1.2);
        const sw=w-2*ar,n=Math.max(1,Math.round(sw/.7));for(let i=1;i<n;i++){const x=-w2+ar+sw*i/n;line([x,-d2+.04],[x,d2-bk],D,1.2)}}}
    else if(k===''||k==='c'||k==='f'||k==='lf'||k==='ct'){const bk=k==='f'||k==='lf'?Math.min(.18,d*.24):Math.min(.1,d*.22),ar=k==='f'||k==='lf'?Math.min(.12,w*.17):0;R(-w2,-d2,w2,d2);paint(F,E,2);
      if(big){R(-w2,d2-bk,w2,d2);paint(mix(F,'#000',.3),E,1.2);if(ar){R(-w2,-d2,-w2+ar,d2-bk);paint(mix(F,'#000',.18),E,1.1);R(w2-ar,-d2,w2,d2-bk);paint(mix(F,'#000',.18),E,1.1)}}}
    else if(k==='bn'||k==='bm'||k==='bk'){R(-w2,-d2,w2,d2);paint(F,E,2);if(big){if(k==='bn'){const n=Math.max(2,Math.round(w/.3));for(let i=1;i<n;i++)for(const z of [-d2/2,d2/2]){circ(-w2+w*i/n,z,.018);paint(D)}}else{const n=Math.max(2,Math.round(w/.6));for(let i=1;i<n;i++){const x=-w2+w*i/n;line([x,-d2],[x,d2],D,1)}}}}
    else if(k==='t'||k==='tv'||k==='tb'){R(-w2,-d2,w2,d2);paint(F,E,2);if(big){R(-w2+.06,-d2+.06,w2-.06,d2-.06);paint(null,D,1)}}
    else if(k==='dk'){R(-w2,-d2,w2,d2);paint(F,E,2);if(big){R(-w2,-d2,w2,-d2+Math.min(.3,d*.3));paint(mix(F,'#000',.15),E,1.2)}}
    else if(k==='vt'){R(-w2,-d2,w2,d2);paint(F,E,2);if(big){const m=Math.min(.09,w*.12);R(-w2+m,-d2+m,w2-m,d2-m);paint('rgba(165,216,255,.75)',D,1)}}
    else if(k==='pl'){R(-w2,-d2,w2,d2);paint(F,E,2);if(big){const m=Math.min(w,d)*.28;R(-m,-m,m,m);paint(mix(F,'#000',.4),E,1)}}
    else if(k==='po'){const x=w2-.12;line([-x,0],[x,0],F,Math.max(2.5,.05*ps));const n=w>1.8?3:2;for(let i=0;i<n;i++){circ(-x+2*x*i/(n-1),0,.07);paint('#adb5bd','#343a40',1.4)}}
    else{R(-w2,-d2,w2,d2);paint(F,E,2)}
    if(on||hv){cx.beginPath();if(isRound||k==='tr'){const C=W(0,0);cx.arc(C[0],C[1],Math.max(2,w2*ps)+2,0,7)}else{const P=[W(-w2,-d2),W(w2,-d2),W(w2,d2),W(-w2,d2)];poly(P)}
      if(on){cx.fillStyle='rgba(25,113,194,.12)';cx.fill()}cx.setLineDash(on?[]:[4,3]);cx.strokeStyle='#1971c2';cx.lineWidth=on?2.4:1.8;cx.stroke();cx.setLineDash([])}
    cx.restore()};
  window.pxFurn=function(cx){if(typeof chairs==='undefined'||!chairs||!chairs.length||!vis())return;const ps=PX.v.ps;
    F.ms=F.ms.filter(live);if(!live(F.hov))F.hov=null;
    /* une forme est déplacée à la souris : les meubles choisis la suivent */
    if(PX.mode==='move'&&F.co&&F.co.length&&PX.st&&PX.st.o&&PX.st.o[0]){const o=PX.st.o[0],dx=o.q.x-o.x,dz=o.q.z-o.z;F.co.forEach(k=>{const x=rnd(k.x+dx),z=rnd(k.z+dz);if(x!==k.c.x||z!==k.c.z){k.c.x=x;k.c.z=z;move(k.c)}})}
    cx.save();cx.setLineDash([]);cx.lineJoin='round';
    chairs.forEach(c=>{if(!isFinite(+c.x)||!isFinite(+c.z))return;const [w,d]=fp(c),on=F.ms.includes(c),hv=c===F.hov;
      const W=(lx,lz)=>{const p=toW(c,lx,lz);return [sx(p[0]),sz(p[1])]};
      window.pxFurnDraw(cx,c,W,w,d,ps,on,hv,round(c))});
    const c=F.sel;if(c&&PX.tool==='sel'){if(showRot()){const h=rotH(c);cx.strokeStyle='#1971c2';cx.lineWidth=1.2;cx.setLineDash([3,3]);cx.beginPath();cx.moveTo(h.eX,h.eY);cx.lineTo(h.X,h.Y);cx.stroke();cx.setLineDash([]);
      cx.fillStyle='#fff';cx.beginPath();cx.arc(h.X,h.Y,6,0,7);cx.fill();cx.lineWidth=2;cx.stroke()}
      cx.font='600 11px system-ui,sans-serif';const t=nameOf(c)+' · '+deg(+c.ry||0)+'°'+(lk()?' 🔒':''),C=[sx(c.x),sz(c.z)],tw=cx.measureText(t).width;
      cx.fillStyle='rgba(255,255,255,.9)';cx.fillRect(C[0]-tw/2-4,C[1]+10,tw+8,16);cx.fillStyle='#1971c2';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(t,C[0],C[1]+18)}
    cx.restore()};
  /* info-bulle au survol */
  const tip=document.createElement('div');tip.id='pxftip';tip.style.cssText='position:fixed;z-index:99;pointer-events:none;background:#212529;color:#fff;font:600 12px system-ui,sans-serif;padding:3px 7px;border-radius:4px;white-space:nowrap;display:none';document.body.appendChild(tip);
  const hideTip=()=>{tip.style.display='none'};
  const plx=()=>document.getElementById('plx');
  const XY=e=>{const r=pxc.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  const lkMsg=()=>{pxMsg('Calque « Mobilier » verrouillé : ouvrez son cadenas (Calques) pour déplacer ou tourner les meubles.',true);PX._orT=Date.now()};
  pxc.parentNode.addEventListener('pointerdown',e=>{if(e.target!==pxc||PX.tool!=='sel'||e.button>0||PX.space||plx().hidden)return;F.prev=PX.ms.slice();const [X,Y]=XY(e);
    let c=null,mode=null;
    if(showRot()){const h=rotH(F.sel);if(Math.hypot(h.X-X,h.Y-Y)<=9){mode='rot';c=F.sel}}
    if(!mode){
      /* priorité aux poignées de la forme choisie et aux emplacements de tableaux */
      if(PX.sel&&PX.ms.length===1&&pxHandles(PX.sel).some(q=>Math.abs(q.X-X)<8&&Math.abs(q.Y-Y)<8))return;
      try{if(PX.lv.sl&&!PX.lk.sl&&slotHit(X,Y))return}catch(e){signale('emplacements',e)}
      c=hit(X,Y);if(!c)return;mode='move'}
    e.stopPropagation();e.preventDefault();hideTip();try{window._winDesel&&window._winDesel()}catch(e){signale('fenêtres',e)}
    if(mode==='move'){if(e.shiftKey){if(F.ms.includes(c)){F.ms=F.ms.filter(z=>z!==c);try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw();return}F.ms=[...F.ms,c]}
      else if(!F.ms.includes(c)){F.ms=[c];PX.sel=null;PX.ms=[];PX.ss=[]}}
    if(lk()){lkMsg();try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw();return}
    let q=[];if(mode==='move'&&PX.ms.length){if(orLk(PX.ms))orMsg();else q=PX.ms.map(s=>({q:s,x:s.x,z:s.z}))}
    F.drag={c,mode,gx:wx(X),gz:wz(Y),o:F.ms.map(z=>({c:z,x:z.x,z:z.z})),q,moved:0};
    const n=F.ms.length+q.length;act(mode==='rot'?'Pivoter : '+nameOf(c):n>1?'Déplacer '+n+' objets':'Déplacer : '+nameOf(c));
    try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()},true);
  /* clic hors meuble : la sélection de meubles suit celle des formes (Maj = garder) */
  pxc.parentNode.addEventListener('pointerdown',e=>{if(e.target!==pxc||PX.tool!=='sel'||e.button>0)return;F.co=null;
    if(PX.mode==='move'&&PX.sel){if(!e.shiftKey&&!F.prev.includes(PX.sel))F.ms=[];F.co=lk()?null:F.ms.map(c=>({c,x:c.x,z:c.z}))}
    else if((PX.mode==='box'||PX.mode==='sdrag'||PX.mode==='size')&&!e.shiftKey)F.ms=[]});
  addEventListener('pointermove',e=>{const D=F.drag;if(!D)return;e.stopPropagation();const [X,Y]=XY(e),c=D.c,gx=wx(X),gz=wz(Y);
    if(D.mode==='move'){const dx=gx-D.gx,dz=gz-D.gz;D.o.forEach(k=>{k.c.x=rnd(k.x+dx);k.c.z=rnd(k.z+dz);move(k.c)});D.q.forEach(k=>{k.q.x=rd2(k.x+dx);k.q.z=rd2(k.z+dz)})}
    else{let a=Math.atan2(gx-c.x,gz-c.z);const st=(e.shiftKey?15:1)*Math.PI/180;a=Math.round(a/st)*st;c.ry=Math.round(a*1e4)/1e4;move(c)}
    D.moved=1;pxc.style.cursor=D.mode==='rot'?'grabbing':'move';pxDraw()},true);
  addEventListener('pointerup',()=>{F.co=null;const D=F.drag;if(D){F.drag=null;if(D.moved&&D.q.length)pxApply();try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()}},true);
  pxc.addEventListener('pointermove',e=>{if(F.drag||PX.mode){hideTip();return}const X=e.offsetX,Y=e.offsetY;let c=hit(X,Y);
    const onR=showRot()&&(h=>Math.hypot(h.X-X,h.Y-Y)<=9)(rotH(F.sel));if(onR)c=F.sel;
    if(c!==F.hov){F.hov=c;pxDraw()}
    if(c){tip.textContent=(onR?'Tourner : '+nameOf(c)+' (Maj : par 15°)':nameOf(c))+(lk()?' — verrouillé':'');tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY+16)+'px';tip.style.display='block';if(PX.tool==='sel')pxc.style.cursor=lk()?'not-allowed':onR?'grab':'move'}else hideTip()});
  pxc.addEventListener('pointerleave',()=>{hideTip();if(F.hov){F.hov=null;pxDraw()}});
  /* rectangle de sélection : formes (inchangé) + meubles dont le centre est dedans + emplacements de tableaux */
  PXC.cadre.push((add,inB)=>{
    if(vis()&&typeof chairs!=='undefined'){const inn=chairs.filter(c=>inB(c.x,c.z));F.ms=add?[...new Set([...F.ms,...inn])]:inn}
    if(PX.lv.sl)try{const ss=slotsNow().filter(t=>{const E=GE.E[t.wall];return E&&inB(E.m[0]+E.d[0]*t.a,E.m[1]+E.d[1]*t.a)}).map(t=>({wall:t.wall,a:t.a,y:t.y}));
      PX.ss=add?[...PX.ss,...ss.filter(z=>!PX.ss.some(q=>skm(q,z)))]:ss}catch(e){signale('emplacements',e)}});
  /* clavier : flèches, Suppr, Échap sur les meubles choisis (les formes choisies en même temps sont traitées par le plan) */
  addEventListener('keydown',e=>{F.ms=F.ms.filter(live);if(!F.ms.length||plx().hidden||inField(e)||e.ctrlKey||e.metaKey)return;const k=e.key;
    if(k.startsWith('Arrow')){if(lk()){lkMsg()}else{const s=e.shiftKey?.25:.05;F.ms.forEach(c=>{c.x=rnd(c.x+(k==='ArrowLeft'?-s:k==='ArrowRight'?s:0));c.z=rnd(c.z+(k==='ArrowUp'?s:k==='ArrowDown'?-s:0));move(c)})}}
    else if(k==='Delete'||k==='Backspace'){if(lk()){lkMsg()}else{F.ms.forEach(c=>{const i=chairs.indexOf(c);if(i>=0)chairs.splice(i,1);try{if(typeof selC!=='undefined'&&selC===c)selC=null}catch(e){signale('sélection',e)}});F.ms=[];buildChairs();try{syncPanel()}catch(e){signale('panneau',e)}}}
    else if(k==='Escape'){F.ms=[]}
    else return;
    if(!PX.ms.length){e.preventDefault();e.stopPropagation()}try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()},true);
  /* barre du haut : ce qui est choisi, avec dimensions et orientation — v182 : les valeurs se modifient directement (Entrée pour valider) */
  const v2=x=>String(Math.round((+x||0)*100)/100).replace('.',',');
  const fire=(id,v)=>{const el=document.getElementById(id);if(!el)return;el.value=String(v);el.dispatchEvent(new Event('change',{bubbles:true}))};
  let FK='';const ORP=[0,15,30,45,60,90,120,135,150,180,210,225,270,315];
  const render=(I1,key,parts)=>{const sig=key+'|'+parts.map(p=>typeof p==='string'?p:p.l+'='+p.v+(p.dis?'d':'')).join('|');
    if(I1.contains(document.activeElement)&&FK.split('|')[0]===key)return;if(sig===FK&&I1.firstElementChild)return;FK=sig;
    I1.innerHTML=parts.map((p,i)=>typeof p==='string'?'<span class="ti">'+esc(p)+'</span>':(p.pre?'<span class="tfw">':'')+'<label class="tf" title="'+esc(p.t||p.l)+'">'+esc(p.l)+
      (p.opts?'<select data-i="'+i+'"'+(p.dis?' disabled':'')+'>'+p.opts.map(o=>'<option'+(String(o)===String(p.v)?' selected':'')+'>'+o+'</option>').join('')+'</select>'
        :'<input data-i="'+i+'" type="text" inputmode="decimal" value="'+esc(p.v)+'"'+(p.dis?' disabled':'')+'>')+(p.u?'<i>'+p.u+'</i>':'')+'</label>'+
      (p.pre?'<select class="pre" data-i="'+i+'" title="Réglages prédéfinis"'+(p.dis?' disabled':'')+'><option value="">▾</option>'+p.pre.map(o=>'<option value="'+o+'">'+o+(p.u||'')+'</option>').join('')+'</select></span>':'')).join('');
    I1._parts=parts;I1.title=parts.map(p=>typeof p==='string'?p:p.l+' '+p.v+(p.u||'')).join(' · ')};
  const furnParts=c=>{const d=lk(),[W,D]=fp(c),P=[];
    if(c.k==='t'){if(c.sh==='round')P.push({l:'Ø',v:v2(c.tw),u:'m',dis:d,t:'Diamètre de la table',set:v=>{c.tw=Math.max(.4,Math.min(4,v));buildChairs()}});
      else{P.push({l:'L',v:v2(c.tw),u:'m',dis:d,t:'Longueur de la table',set:v=>{c.tw=Math.max(.4,Math.min(6,v));buildChairs()}});P.push({l:'P',v:v2(c.td),u:'m',dis:d,t:'Profondeur de la table',set:v=>{c.td=Math.max(.4,Math.min(4,v));buildChairs()}})}}
    else if(['bn','bm','po','dk'].includes(c.k))P.push({l:'L',v:v2(c.L||(RZC[c.k]&&RZC[c.k].L)||W),u:'m',dis:d,t:'Longueur',set:v=>{c.L=Math.max(.6,Math.min(8,v));buildChairs()}},v2(D)+' m de prof.');
    else P.push(round(c)?'Ø '+v2(W)+' m':v2(W)+' × '+v2(D)+' m');
    P.push({l:'Orientation',v:deg(+c.ry||0),u:'°',dis:d,pre:ORP,t:'Orientation en degrés, sens des aiguilles d’une montre (saisie libre ou réglage prédéfini)',set:v=>{c.ry=Math.round(((((v%360)+360)%360)*Math.PI/180)*1e4)/1e4;move(c)}});
    P.push({l:'X',v:v2(c.x),u:'m',dis:d,set:v=>{c.x=rnd(v);move(c)}},{l:'Z',v:v2(c.z),u:'m',dis:d,set:v=>{c.z=rnd(v);move(c)}});
    if(d)P.push('verrouillé');return P};
  const topInfo=()=>{const S1=document.getElementById('pxsel'),I1=document.getElementById('pxinfo');if(!S1||!I1)return;F.ms=F.ms.filter(live);
    const nF=F.ms.length,nS=PX.ms.length,nT=PX.ss.length,A=window._winAPI,w=A&&A.WS>=0?A.wins()[A.WS]:null;let s=null,key='',parts=null;
    if(nF===1&&!nS&&!nT){const c=F.ms[0];s=nameOf(c);key='f'+c.id;parts=furnParts(c)}
    else if((nF&&(nS||nT||nF>1))||(nT&&nS)){const p=[];if(nS)p.push(nS+' forme'+(nS>1?'s':''));if(nF)p.push(nF+' meuble'+(nF>1?'s':''));if(nT)p.push(nT+' emplacement'+(nT>1?'s':''));s=(nF+nS+nT)+' objets choisis';key='m';parts=[p.join(' · ')]}
    else if(nS===1){const q=PX.ms[0],P=shapePoly(q),d=!!(PX.lk.sh||(PX.lk.or&&q.base));s=shName(q);key='s'+S.rects.indexOf(q);
      parts=[{l:'L',v:v2(q.w),u:'m',dis:d,t:'Largeur',set:v=>fire('pxw',v)},{l:'P',v:v2(q.d),u:'m',dis:d,t:'Profondeur',set:v=>fire('pxd',v)},
        {l:'Orientation',v:String(Math.round(pxOri(q)*10)/10).replace('.',','),u:'°',dis:d||q.t==='circle'&&Math.abs(q.w-q.d)<1e-6,pre:ORP,t:'Orientation en degrés, sens des aiguilles d’une montre (saisie libre ou réglage prédéfini)',set:v=>window.pxSetOri(q,v)},
        {l:'X',v:v2(q.x),u:'m',dis:d,t:'X du coin bas-gauche',set:v=>fire('pxx',v)},{l:'Z',v:v2(q.z),u:'m',dis:d,t:'Z du coin bas-gauche',set:v=>fire('pxz',v)},
        fmN(polyArea(P))+' m² · '+P.length+' points'+(d?' · verrouillée':'')]}
    else if(nT&&!nS){if(nT===1){const t=PX.ss[0];s='Emplacement de tableau';key='t';parts=['mur '+((t.wall|0)+1)+' · à '+fmN(+t.a||0)+' m du milieu du mur'+(t.y!=null?' · hauteur '+fmN(+t.y)+' m':'')]}else{s=nT+' emplacements de tableaux';key='t';parts=[]}}
    else if(w&&!nS){const g=A.seg(w),P=A.poly(),d=!!PX.lk.sh;let o=0;if(g&&P){const C=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);let n=[-g.d[1],g.d[0]];if((C[0]-g.m[0])*n[0]+(C[1]-g.m[1])*n[1]<0)n=[-n[0],-n[1]];o=deg(Math.atan2(n[0],n[1]))}
      s='Fenêtre '+(A.WS+1);key='w'+A.WS;parts=[{l:'Largeur',v:v2(g?g.ww:+w.w||1.2),u:'m',dis:d,set:v=>fire('pxww',v)},{l:'Position',v:v2(g?g.ac:+w.a||0),u:'m',dis:d,t:'Décalage depuis le milieu du mur',set:v=>fire('pxwa',v)},
        {l:'Hauteur',v:v2(+w.hh||1.4),u:'m',dis:d,set:v=>fire('pxwh',v)},{l:'Allège',v:v2(+w.y||.9),u:'m',dis:d,set:v=>fire('pxwy',v)},'mur '+((w.e|0)+1)+' · orientation '+o+'°'+(d?' · verrouillée':'')]}
    if(s===null){if(nS)return;s='Aucune sélection';key='0';parts=[]}
    if(S1.textContent!==s)S1.textContent=s;render(I1,key,parts)};
  {const I1=document.getElementById('pxinfo');if(I1){
    I1.addEventListener('change',e=>{const el=e.target.closest('[data-i]');if(!el)return;const p=(I1._parts||[])[+el.dataset.i];if(el.classList.contains('pre')&&el.value==='')return;const v=parseFloat(String(el.value).replace(',','.'));
      FK='';if(p&&p.set&&isFinite(v)&&!p.dis){if(el.classList.contains('pre'))act(p.l+' : '+el.value+(p.u||''));try{p.set(v)}catch(err){console.warn('[Galerie3D] barre du haut',err)}}try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw();try{el.blur()}catch(e){signale('champ de saisie',e)}});
    I1.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur()}else if(e.key==='Escape'){FK='';e.target.blur();topInfo()}});
    const st=document.createElement('style');st.textContent='#pxinfo{overflow:visible!important;max-width:none!important;display:inline-flex;align-items:center;gap:10px;flex:none!important}#pxinfo .tf{display:inline-flex;align-items:center;gap:4px;color:#555}#pxinfo .tf input,#pxinfo .tf select{width:54px;height:24px;border:1px solid #bbb;border-radius:4px;padding:0 5px;font:inherit;background:#fff;box-sizing:border-box}#pxinfo .tf select{width:62px}#pxinfo .tfw{display:inline-flex;align-items:center;gap:2px}#pxinfo select.pre{width:30px;height:24px;padding:0 2px;border:1px solid #bbb;border-radius:4px;background:#fff}#pxinfo .tf input:disabled,#pxinfo .tf select:disabled{background:#eee;color:#888}#pxinfo .tf i{font-style:normal;color:#777}#pxinfo .ti{color:#555;white-space:nowrap}';document.head.appendChild(st)}}
  PXC.fiche.push(()=>{try{topInfo()}catch(e){signale('barre du haut',e)}});
  PXC.dessin.push(()=>{try{topInfo()}catch(e){signale('barre du haut',e)}});
}

/* ===== 32. v182 : couleurs du plan 2D — nuancier personnalisable (double-clic sur une couleur = sélecteur TSL façon Photoshop, le réglage est gardé),
   couleur courante sous les loupes dans la barre d'outils (appliquée à la sélection et aux nouvelles formes) ===== */
{const sw=document.getElementById('pxsw');if(sw&&typeof PRIM!=='undefined'&&!document.getElementById('pxfc')){
  const hex2rgb=h=>{h=hexOk(h)||'#000000';return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))};
  const rgb2hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  const hsl2hex=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return rgb2hex(f(0)*255,f(8)*255,f(4)*255)};
  const hex2hsl=hx=>{let [r,g,b]=hex2rgb(hx).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
    if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return [Math.round(h),Math.round(s*100),Math.round(l*100)]};
  /* nuancier gardé dans le navigateur */
  let PAL;try{PAL=JSON.parse(localStorage.getItem('g3dPal')||'null')}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}if(!Array.isArray(PAL)||PAL.length!==PRIM.length||!PAL.every(c=>hexOk(c)))PAL=PRIM.slice();
  const savePal=()=>{try{localStorage.setItem('g3dPal',JSON.stringify(PAL))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};
  const drawPal=()=>{sw.innerHTML=PAL.map((c,i)=>'<i data-c="'+c+'" data-p="'+i+'" style="background:'+c+'" title="'+c+' — double-clic : régler cette couleur (TSL)"></i>').join('')+'<i data-c="" class="none" title="Couleur par défaut"></i>';try{colFill()}catch(e){signale('couleurs',e)}};
  drawPal();
  const hint=document.createElement('div');hint.className='lbl small';hint.id='pxswh';hint.textContent='Double-clic sur une couleur : la régler en TSL (teinte, saturation, luminosité). Le réglage est gardé dans le nuancier.';sw.after(hint);
  /* couleur courante (barre d'outils, sous les loupes) */
  let FC=null;try{FC=hexOk(localStorage.getItem('g3dFc'))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}
  const zb=document.querySelector('#pxtools [data-tool=zoomout]');const chip=document.createElement('button');chip.id='pxfc';chip.type='button';
  chip.title='Couleur courante — clic : la choisir (TSL). Elle s’applique aux formes sélectionnées et aux nouvelles formes dessinées.';
  const stc=document.createElement('style');stc.textContent='#pxfc{display:flex;align-items:center;justify-content:center;padding:0}#pxfc span{width:22px;height:22px;border:1px solid #555;border-radius:3px;box-shadow:inset 0 0 0 2px #fff;display:block}#pxfc span.none{background:linear-gradient(135deg,#fff 45%,#d33 46%,#d33 54%,#fff 55%)!important}'+
    '#pxtsl{position:fixed;z-index:1000;background:#f3f3f3;border:1px solid #999;border-radius:8px;box-shadow:0 10px 40px rgba(0,0,0,.35);padding:12px 14px;font:13px system-ui,sans-serif;color:#222;user-select:none}#pxtsl h5{margin:0 0 10px;font-size:13px}#pxtsl .bd{display:flex;gap:12px}#pxtsl canvas{border:1px solid #888;cursor:crosshair;touch-action:none;display:block}'+
    '#pxtsl .cl{display:grid;gap:6px;align-content:start;width:118px}#pxtsl .pv{height:52px;border:1px solid #888;display:grid;grid-template-rows:1fr 1fr}#pxtsl .pv b{font-size:10px;font-weight:600;padding:2px 4px;color:#fff;text-shadow:0 0 2px #000}#pxtsl label{display:flex;justify-content:space-between;align-items:center;gap:6px}#pxtsl input{width:62px;height:24px;border:1px solid #bbb;border-radius:4px;padding:0 5px;font:inherit;box-sizing:border-box}#pxtsl .ft{display:flex;gap:6px;justify-content:flex-end;margin-top:12px}#pxtsl .ft button{height:28px;padding:0 12px;border:1px solid #999;border-radius:5px;background:#fff;cursor:pointer}#pxtsl .ft .ok{background:#2f4fd8;color:#fff;border-color:#2f4fd8}#pxtsl .ft .df{margin-right:auto}';
  document.head.appendChild(stc);
  const showFC=()=>{chip.innerHTML='<span'+(FC?' style="background:'+FC+'"':' class="none"')+'></span>';chip.setAttribute('aria-label','Couleur courante '+(FC||'par défaut'))};
  const setFC=c=>{FC=c?hexOk(c):null;try{if(FC)localStorage.setItem('g3dFc',FC);else localStorage.removeItem('g3dFc')}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}showFC()};
  window._pxFC=()=>FC;showFC();if(zb)zb.after(chip);else document.getElementById('pxtools').appendChild(chip);
  /* sélecteur TSL : carré saturation × luminosité, barre de teinte, champs T / S / L / Hex, aperçu nouvelle / actuelle */
  let PK=null;
  function openTSL(init,o){closeTSL(false);const h0=hexOk(init)||'#868e96';let [H,Sa,L]=hex2hsl(h0);const W=200,HH=150;
    const d=document.createElement('div');d.id='pxtsl';d.setAttribute('role','dialog');d.setAttribute('aria-label','Sélecteur de couleur TSL');
    d.innerHTML='<h5>'+(o.title||'Couleur')+'</h5><div class="bd"><canvas id="tslq" width="'+W+'" height="'+HH+'" title="Horizontal : saturation · vertical : luminosité"></canvas><canvas id="tslh" width="18" height="'+HH+'" title="Teinte"></canvas>'+
      '<div class="cl"><div class="pv"><b id="tsln">nouvelle</b><b id="tslo" style="background:'+h0+'">actuelle</b></div><label>T<input id="tslT" type="number" min="0" max="360"></label><label>S %<input id="tslS" type="number" min="0" max="100"></label><label>L %<input id="tslL" type="number" min="0" max="100"></label><label>Hex<input id="tslX" type="text" maxlength="7"></label></div></div>'+
      '<div class="ft">'+(o.def?'<button type="button" class="df" id="tsld" title="Revenir à la couleur par défaut (sans couleur)">Par défaut</button>':'')+'<button type="button" id="tslc">Annuler</button><button type="button" class="ok" id="tslok">OK</button></div>';
    document.body.appendChild(d);const g=id=>d.querySelector('#'+id),q=g('tslq'),hb=g('tslh'),qc=q.getContext('2d'),hc=hb.getContext('2d');
    const cur=()=>hsl2hex(H,Sa,L);
    const paint=()=>{const im=qc.createImageData(W,HH);for(let y=0;y<HH;y++){const l=100-y/(HH-1)*100;for(let x=0;x<W;x++){const [r,gg,b]=hex2rgb(hsl2hex(H,x/(W-1)*100,l)),k=(y*W+x)*4;im.data[k]=r;im.data[k+1]=gg;im.data[k+2]=b;im.data[k+3]=255}}qc.putImageData(im,0,0);
      const X=Sa/100*(W-1),Y=(1-L/100)*(HH-1);qc.lineWidth=2;qc.strokeStyle=L>55?'#000':'#fff';qc.beginPath();qc.arc(X,Y,5,0,7);qc.stroke();
      const gr=hc.createLinearGradient(0,0,0,HH);for(let i=0;i<=6;i++)gr.addColorStop(i/6,'hsl('+(i*60)+',100%,50%)');hc.fillStyle=gr;hc.fillRect(0,0,18,HH);const hy=H/360*(HH-1);hc.fillStyle='#fff';hc.strokeStyle='#000';hc.lineWidth=1;hc.fillRect(0,hy-2,18,4);hc.strokeRect(.5,hy-2.5,17,5);
      const c=cur();g('tsln').style.background=c;const ae=document.activeElement;if(ae!==g('tslT'))g('tslT').value=H;if(ae!==g('tslS'))g('tslS').value=Sa;if(ae!==g('tslL'))g('tslL').value=L;if(ae!==g('tslX'))g('tslX').value=c;if(o.live)o.live(c)};
    const drag=(cv,fn)=>{cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);fn(e);const mv=ev=>fn(ev),up=()=>{cv.removeEventListener('pointermove',mv);cv.removeEventListener('pointerup',up)};cv.addEventListener('pointermove',mv);cv.addEventListener('pointerup',up)})};
    drag(q,e=>{const r=q.getBoundingClientRect();Sa=Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*100);L=Math.round((1-Math.max(0,Math.min(1,(e.clientY-r.top)/r.height)))*100);paint()});
    drag(hb,e=>{const r=hb.getBoundingClientRect();H=Math.round(Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*360)%360;paint()});
    [['tslT',v=>H=((v%360)+360)%360],['tslS',v=>Sa=Math.max(0,Math.min(100,v))],['tslL',v=>L=Math.max(0,Math.min(100,v))]].forEach(([id,f])=>g(id).addEventListener('input',e=>{const v=parseFloat(e.target.value);if(isFinite(v)){f(Math.round(v));paint()}}));
    g('tslX').addEventListener('change',e=>{const h=hexOk(e.target.value);if(h){[H,Sa,L]=hex2hsl(h);paint()}else e.target.value=cur()});
    g('tslok').onclick=()=>{const c=cur();closeTSL(true);o.ok&&o.ok(c)};g('tslc').onclick=()=>closeTSL(false);if(g('tsld'))g('tsld').onclick=()=>{closeTSL(true);o.ok&&o.ok(null)};
    d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();if(e.target.id==='tslX')g('tslX').dispatchEvent(new Event('change'));g('tslok').click()}else if(e.key==='Escape')closeTSL(false)});
    const R=(o.at||document.getElementById('plx')).getBoundingClientRect(),w=d.offsetWidth,hh=d.offsetHeight;
    d.style.left=Math.max(8,Math.min(innerWidth-w-8,o.at?R.left-w-12:R.left+R.width/2-w/2))+'px';d.style.top=Math.max(8,Math.min(innerHeight-hh-8,o.at?R.top-20:R.top+R.height/2-hh/2))+'px';
    PK={d,o};paint();g('tslok').focus()}
  function closeTSL(okd){if(!PK)return;const{d,o}=PK;PK=null;d.remove();if(!okd&&o.cancel)o.cancel()}
  window.pxTSL=openTSL;
  /* double-clic sur une couleur du nuancier : la régler, le réglage est gardé ; un clic simple la rend aussi courante */
  sw.addEventListener('click',e=>{const i=e.target.closest('i');if(i&&i.dataset.c)setFC(i.dataset.c)});
  sw.addEventListener('dblclick',e=>{const i=e.target.closest('i[data-p]');if(!i)return;const p=+i.dataset.p;
    openTSL(PAL[p],{title:'Couleur '+(p+1)+' du nuancier',at:i,ok:c=>{if(!c)return;PAL[p]=c;savePal();drawPal();setFC(c);if(PX.ms.length)pxSetColor(c)}})});
  chip.onclick=()=>{const q=PX.sel,init=FC||(q&&hexOk(q.fill))||'#868e96';
    openTSL(init,{title:'Couleur courante',def:true,at:chip,ok:c=>{setFC(c);if(PX.ms.length&&!(typeof shLk==='function'&&PX.lk.sh&&shLk()))pxSetColor(c||'')}})};
  /* nouvelles formes dessinées : elles prennent la couleur courante */
  const DRAW=['rect','wall','circle','L','T','Lr'];let before=null;
  pxc.parentNode.addEventListener('pointerdown',e=>{before=e.target===pxc&&DRAW.includes(PX.tool)?new Set(S.rects):null},true);
  addEventListener('pointerup',()=>{if(!before)return;const B=before;before=null;setTimeout(()=>{if(!FC)return;const nw=(S.rects||[]).filter(q=>!B.has(q)&&!q.base&&!q.fill);if(!nw.length)return;nw.forEach(q=>q.fill=FC);try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()},0)},true);
}}

/* ===== 33. v183 : plan 2D façon Illustrator — orientation libre des formes (barre du haut : saisie + réglages prédéfinis),
   flèche de rotation en approchant un coin de la sélection (Maj : par 15°), petits ronds d'arrondi dans les coins
   (flèche noire : tous les coins, flèche blanche : un seul coin, Alt+clic : arrondi → inversé → chanfrein),
   « Options d'arrondi » dans les propriétés (un réglage par coin, chaîne pour les lier) ===== */
{
  const RAD=Math.PI/180;
  const ori=pxOri,norm=pxNorm;
  const ctr=P=>{const b=bboxOf(P);return [(b.x0+b.x1)/2,(b.z0+b.z1)/2]};
  const rotPt=(p,C,cw)=>{const f=-cw*RAD,co=Math.cos(f),si=Math.sin(f),x=p[0]-C[0],z=p[1]-C[1];return [C[0]+x*co-z*si,C[1]+x*si+z*co]};
  
  function rotQ(q,cw,C){const a0=ori(q),own=ctr(shapePoly(q));C=C||own;const k=Math.round(cw/90);
    if(Math.abs(cw-k*90)<1e-6){const n=((-k)%4+4)%4;for(let i=0;i<n;i++){const cx=q.x+q.w/2,cz=q.z+q.d/2;q.r=((q.r|0)+1)%4;[q.w,q.d]=[q.d,q.w];q.x=cx-q.w/2;q.z=cz-q.d/2}
      const nc=rotPt(own,C,cw);q.x=rd3(q.x+nc[0]-own[0]);q.z=rd3(q.z+nc[1]-own[1])}
    else{toPoly(q);setPts(q,shapePoly(q).map(p=>rotPt(p,C,cw)))}
    q.ang=norm(a0+cw)}
  window.pxSetOri=(q,v)=>{if(!q||orLk([q])){orMsg();return}const d=norm(v)-ori(q);if(Math.abs(d)<.05)return;pxSnap();rotQ(q,d);pxApply();try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()};

  /* ---------- arrondis : q.cr = rayon par coin (m), q.ck = type par coin ('a' arrondi, 'i' inversé, 'c' chanfrein) ---------- */
  const canRound=q=>q&&!q.base&&q.t!=='circle';
  const corners=q=>{const P=shapePoly(q),N=P.length;return P.map((V,i)=>{const A=P[(i-1+N)%N],B=P[(i+1)%N],l1=Math.hypot(A[0]-V[0],A[1]-V[1]),l2=Math.hypot(B[0]-V[0],B[1]-V[1]);
    if(l1<1e-6||l2<1e-6)return null;const u1=[(A[0]-V[0])/l1,(A[1]-V[1])/l1],u2=[(B[0]-V[0])/l2,(B[1]-V[1])/l2],c=Math.max(-1,Math.min(1,u1[0]*u2[0]+u1[1]*u2[1])),al=Math.acos(c);
    if(al<.05||al>Math.PI-.02)return null;let b=[u1[0]+u2[0],u1[1]+u2[1]];const bl=Math.hypot(b[0],b[1])||1;b=[b[0]/bl,b[1]/bl];
    return {i,V,u1,u2,b,al,s:Math.sin(al/2),max:Math.min(l1,l2)/2*Math.tan(al/2)}})};
  const arrOf=(q,N)=>{const ok=a=>Array.isArray(a)&&a.length===N;return {cr:ok(q.cr)?q.cr:Array(N).fill(0),ck:ok(q.ck)?q.ck:Array(N).fill('a')}};
  window.pxRoundPoly=q=>{const P=shapePoly(q);if(!canRound(q)||!Array.isArray(q.cr)||q.cr.length!==P.length||!q.cr.some(r=>r>0))return P;
    const C=corners(q),{cr,ck}=arrOf(q,P.length),out=[];
    P.forEach((V,i)=>{const k=C[i],r0=+cr[i]||0;if(!k||r0<=0){out.push(V);return}const r=Math.min(r0,k.max),t=r/Math.tan(k.al/2),A=[V[0]+k.u1[0]*t,V[1]+k.u1[1]*t],B=[V[0]+k.u2[0]*t,V[1]+k.u2[1]*t],ty=ck[i]||'a';
      if(ty==='c'){out.push(A,B);return}
      const O=ty==='i'?V:[V[0]+k.b[0]*r/k.s,V[1]+k.b[1]*r/k.s],R0=ty==='i'?t:r;let a0=Math.atan2(A[1]-O[1],A[0]-O[0]),a1=Math.atan2(B[1]-O[1],B[0]-O[0]),da=a1-a0;
      while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;const n=Math.max(3,Math.ceil(Math.abs(da)/(Math.PI/18)));
      for(let j=0;j<=n;j++){const a=a0+da*j/n;out.push([O[0]+R0*Math.cos(a),O[1]+R0*Math.sin(a)])}});
    return out};
  /* petits ronds dans les coins */
  const wOn=()=>(PX.tool==='sel'||PX.tool==='dsel')&&PX.ms.length===1&&PX.lv.sh&&canRound(PX.ms[0])&&!PX.mode;
  const widgets=()=>{const q=PX.ms[0];if(!q)return [];const P=shapePoly(q);if(P.length>12||Math.max(q.w,q.d)*PX.v.ps<40)return [];const C=corners(q),{cr}=arrOf(q,P.length),off=16/PX.v.ps;
    return C.filter(Boolean).map(k=>{const r=Math.min(+cr[k.i]||0,k.max),dd=Math.max(off,r/k.s),p=[k.V[0]+k.b[0]*dd,k.V[1]+k.b[1]*dd];return {...k,r,X:sx(p[0]),Y:sz(p[1])}})};
  const WG={d:null};
  PXC.dessin.push(()=>{try{const c=pxx;
    if(wOn()||WG.d){const q=PX.ms[0];widgets().forEach(w=>{c.save();c.fillStyle='#fff';c.strokeStyle='#2f6fe0';c.lineWidth=1.4;c.beginPath();c.arc(w.X,w.Y,4.6,0,7);c.fill();c.stroke();c.fillStyle='#2f6fe0';c.beginPath();c.arc(w.X,w.Y,1.7,0,7);c.fill();c.restore()});
      if(WG.d){const t='Rayon '+fmN(WG.d.r)+' m'+(WG.d.all?' (tous les coins)':'');c.save();c.font='600 12px system-ui';c.textAlign='left';const tw=c.measureText(t).width+10;c.fillStyle='#2f6fe0';c.fillRect(WG.d.X+12,WG.d.Y+10,tw,18);c.fillStyle='#fff';c.textBaseline='middle';c.fillText(t,WG.d.X+17,WG.d.Y+19.5);c.restore()}}
    if(RT.d){const t=fmN(Math.round(RT.d.cw*10)/10)+'°';c.save();c.font='600 12px system-ui';c.textAlign='left';const tw=c.measureText(t).width+10;c.fillStyle='#212529';c.fillRect(RT.d.X+14,RT.d.Y+12,tw,18);c.fillStyle='#fff';c.textBaseline='middle';c.fillText(t,RT.d.X+19,RT.d.Y+21.5);c.restore()}
  }catch(e){console.warn('[Galerie3D] coins',e)}});
  const XY=e=>{const r=pxc.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  const act=pxAct;
  const KN={a:'arrondi',i:'inversé',c:'chanfrein'},NXT={a:'i',i:'c',c:'a'};
  /* ---------- rotation par les coins ---------- */
  const RT={d:null};
  const rotZone=(X,Y)=>{if(PX.tool!=='sel'||!PX.ms.length||!PX.lv.sh||PX.mode)return null;const b=bboxOf(PX.ms.flatMap(q=>shapePoly(q))),L=sx(b.x0),R=sx(b.x1),T=sz(b.z1),B=sz(b.z0);
    if(X>=L-3&&X<=R+3&&Y>=T-3&&Y<=B+3)return null;for(const [cx,cy] of [[L,T],[R,T],[L,B],[R,B]]){const d=Math.hypot(X-cx,Y-cy);if(d>8&&d<26)return {b}}return null};
  const RCC={},rotCur=(X,Y,C)=>{let a=Math.round((Math.atan2(Y-sz(C[1]),X-sx(C[0]))*180/Math.PI+135)/15)*15;a=((a%360)+360)%360;return RCC[a]||(RCC[a]='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g transform="rotate('+a+' 12 12)"><path d="M5 14a8 8 0 0 1 9-9" fill="none" stroke="#fff" stroke-width="4"/><path d="M5 14a8 8 0 0 1 9-9" fill="none" stroke="#000" stroke-width="1.6"/><path d="M12 2l4 3-4 3z M2 12l3 4 3-4z" fill="#000" stroke="#fff" stroke-width=".8"/></g></svg>')+'") 12 12, alias')};
  window._pxRotCur=rotCur;
  pxc.parentNode.addEventListener('pointerdown',e=>{if(e.target!==pxc||e.button>0||PX.space||document.getElementById('plx').hidden)return;const [X,Y]=XY(e);
    /* rond d'arrondi */
    if(wOn()){const w=widgets().find(w=>Math.hypot(w.X-X,w.Y-Y)<=7);if(w){e.stopPropagation();e.preventDefault();const q=PX.ms[0];if(orLk([q])){orMsg();return}
      const N=shapePoly(q).length,{cr,ck}=arrOf(q,N),all=PX.tool==='sel';pxSnap();q.cr=cr.slice();q.ck=ck.slice();
      if(e.altKey){const nt=NXT[q.ck[w.i]||'a'];if(all)q.ck=q.ck.map(()=>nt);else q.ck[w.i]=nt;act('Coin '+KN[nt]);pxApply();try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw();pxMsg('Coin'+(all?'s':'')+' : '+KN[nt]+' (Alt+clic pour changer encore).');return}
      const gx=wx(X),gz=wz(Y),d0=(gx-w.V[0])*w.b[0]+(gz-w.V[1])*w.b[1];WG.d={q,i:w.i,all,V:w.V,b:w.b,s:w.s,d0,r0:w.r,r:w.r,X,Y,n:0};act(all?'Arrondir les coins':'Arrondir un coin');try{pxc.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}pxDraw();return}}
    /* flèche de rotation */
    const z=rotZone(X,Y);if(z){e.stopPropagation();e.preventDefault();if(orLk(PX.ms)){orMsg();return}const C=[(z.b.x0+z.b.x1)/2,(z.b.z0+z.b.z1)/2];pxSnap();
      RT.d={L:PX.ms.map(q=>({q,s:JSON.stringify(q)})),C,a0:Math.atan2(wz(Y)-C[1],wx(X)-C[0]),cw:0,X,Y};act(PX.ms.length>1?'Pivoter '+PX.ms.length+' formes':'Pivoter');try{pxc.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}pxDraw()}},true);
  addEventListener('pointermove',e=>{const [X,Y]=XY(e);
    if(WG.d){e.stopPropagation();const D=WG.d,q=D.q,gx=wx(X),gz=wz(Y),d=(gx-D.V[0])*D.b[0]+(gz-D.V[1])*D.b[1],C=corners(q);let r=Math.max(0,D.r0+(d-D.d0)*D.s);r=Math.round(r*100)/100;
      if(D.all)q.cr=q.cr.map((_,i)=>C[i]?Math.min(r,Math.round(C[i].max*100)/100):0);else q.cr[D.i]=C[D.i]?Math.min(r,Math.round(C[D.i].max*100)/100):0;D.r=D.all?r:q.cr[D.i];D.X=X;D.Y=Y;D.n++;pxDraw();return}
    if(RT.d){e.stopPropagation();const D=RT.d;let cw=-(Math.atan2(wz(Y)-D.C[1],wx(X)-D.C[0])-D.a0)/RAD;while(cw>180)cw-=360;while(cw<=-180)cw+=360;cw=e.shiftKey?Math.round(cw/15)*15:Math.round(cw);
      if(cw!==D.cw){D.cw=cw;D.L.forEach(({q,s})=>{Object.keys(q).forEach(k=>delete q[k]);Object.assign(q,JSON.parse(s));if(cw)rotQ(q,cw,D.C)})}D.X=X;D.Y=Y;pxc.style.cursor=rotCur(X,Y,D.C);pxDraw();return}
  },true);
  pxc.addEventListener('pointermove',e=>{if(WG.d||RT.d||PX.mode||PX.space)return;const X=e.offsetX,Y=e.offsetY;{const z=rotZone(X,Y);if(z){pxc.style.cursor=rotCur(X,Y,[(z.b.x0+z.b.x1)/2,(z.b.z0+z.b.z1)/2]);return}}if(wOn()&&widgets().some(w=>Math.hypot(w.X-X,w.Y-Y)<=7))pxc.style.cursor='pointer'});
  addEventListener('pointerup',()=>{if(WG.d){const D=WG.d;WG.d=null;if(D.n)pxApply();try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()}
    if(RT.d){const D=RT.d;RT.d=null;if(D.cw){pxApply()}else D.L.forEach(({q,s})=>{Object.keys(q).forEach(k=>delete q[k]);Object.assign(q,JSON.parse(s))});try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()}},true);

  /* ---------- « Options d'arrondi » dans les propriétés ---------- */
  const anchor=[...document.querySelectorAll('#pxside .lbl')].find(l=>l.textContent.trim()==='Dupliquer');
  const box=document.createElement('div');box.id='pxround';
  const st=document.createElement('style');st.textContent='#pxround{padding:2px 10px 8px}#pxround .lbl{padding:6px 0 4px}#pxround .g4{display:grid;grid-template-columns:1fr 26px 1fr;gap:6px 6px;align-items:center}#pxround .crc{display:grid;grid-template-columns:16px 1fr;align-items:center;gap:3px 4px;min-width:0}#pxround .crc svg{flex:none}#pxround .crc select{grid-column:1/3;max-width:none;width:100%}#pxround .row select{max-width:90px}#pxround .row input{width:60px!important;flex:none!important}#pxround input{width:100%!important;min-width:0!important;max-width:none!important;flex:1 1 auto!important;height:24px!important;min-height:0!important;border:1px solid #bbb!important;border-radius:4px!important;padding:0 5px!important;font:inherit!important;box-sizing:border-box;background:#fff!important}#pxround select{height:24px;border:1px solid #bbb;border-radius:4px;font:inherit;max-width:80px}#pxround .lk{grid-row:1/3;grid-column:2;width:24px;height:30px;border:1px solid #999;border-radius:5px;background:#ddd;cursor:pointer;padding:0;font-size:14px}#pxround .lk.on{background:#9aa;color:#fff}#pxround .gn{display:grid;gap:5px}#pxround .row{display:flex;align-items:center;gap:6px}#pxround .row b{font-weight:500;width:46px}#pxround small{color:#666;display:block;margin-top:5px;line-height:1.3}#pxround.off{display:none}';
  document.head.appendChild(st);
  if(anchor)anchor.before(box);else (document.getElementById('pxside')||pxc.parentNode).appendChild(box);
  let LINK=true;try{LINK=localStorage.getItem('g3dCrLink')!=='0'}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}
  const ico=k=>'<svg width="16" height="16" viewBox="0 0 16 16"><rect x="3" y="3" width="10" height="10" fill="none" stroke="#888" stroke-width="1.6"/><rect x="'+(k[1]==='l'?1:10)+'" y="'+(k[0]==='t'?1:10)+'" width="5" height="5" fill="#2f6fe0"/></svg>';
  const v2=x=>String(Math.round((+x||0)*100)/100).replace('.',',');
  const field=(i,r,k)=>'<input data-ci="'+i+'" type="text" inputmode="decimal" value="'+v2(r)+'" title="Rayon en mètres"><select data-ct="'+i+'" title="Forme de l’arrondi"><option value="a"'+(k==='a'?' selected':'')+'>Arrondi</option><option value="i"'+(k==='i'?' selected':'')+'>Inversé</option><option value="c"'+(k==='c'?' selected':'')+'>Chanfrein</option></select>';
  let SIG='';
  function fillR(){const q=PX.ms.length===1?PX.ms[0]:null;if(!q||!canRound(q)){box.classList.add('off');SIG='';if(q&&q.base)box.classList.add('off');return}box.classList.remove('off');
    const P=shapePoly(q),N=P.length,{cr,ck}=arrOf(q,N),sig=S.rects.indexOf(q)+'|'+N+'|'+cr.join(',')+'|'+ck.join('')+'|'+LINK+'|'+(orLk([q])?1:0);if(sig===SIG&&box.firstChild)return;if(box.contains(document.activeElement))return;SIG=sig;
    let h='<div class="lbl">Options d’arrondi — rayon (m) et forme de chaque coin</div>';
    if(N===4){const sc=[(p=>-p[0]+p[1]),(p=>p[0]+p[1]),(p=>-p[0]-p[1]),(p=>p[0]-p[1])],used=new Set(),id=sc.map(f=>{let bi=-1,bv=-1e9;P.forEach((p,i)=>{if(!used.has(i)&&f(p)>bv){bv=f(p);bi=i}});used.add(bi);return bi});
      h+='<div class="g4"><span class="crc">'+ico('tl')+field(id[0],cr[id[0]],ck[id[0]])+'</span><button type="button" class="lk'+(LINK?' on':'')+'" title="'+(LINK?'Coins liés : un réglage s’applique aux 4 coins (cliquer pour les délier)':'Coins indépendants (cliquer pour les lier)')+'">'+(LINK?'🔗':'⛓')+'</button><span class="crc">'+ico('tr')+field(id[1],cr[id[1]],ck[id[1]])+'</span>'+
        '<span class="crc">'+ico('bl')+field(id[2],cr[id[2]],ck[id[2]])+'</span><span class="crc">'+ico('br')+field(id[3],cr[id[3]],ck[id[3]])+'</span></div>'}
    else if(N<=12){h+='<div class="row"><button type="button" class="lk'+(LINK?' on':'')+'" style="grid-row:auto;height:24px" title="Lier / délier les coins">'+(LINK?'🔗':'⛓')+'</button><span>'+(LINK?'Coins liés':'Coins indépendants')+'</span></div><div class="gn">'+P.map((_,i)=>'<div class="row"><b>Coin '+(i+1)+'</b>'+field(i,cr[i],ck[i])+'</div>').join('')+'</div>'}
    else h+='<small>Trop de coins pour un réglage un par un ('+N+').</small>';
    h+='<small>Dans le plan : glissez un petit rond d’un coin vers l’intérieur (flèche noire : tous les coins, flèche blanche : ce coin seulement). Alt+clic sur un rond : arrondi → inversé → chanfrein.</small>';
    box.innerHTML=h;box.querySelectorAll('input,select,button').forEach(el=>el.disabled=orLk([q]))}
  box.addEventListener('click',e=>{if(!e.target.closest('.lk'))return;LINK=!LINK;try{localStorage.setItem('g3dCrLink',LINK?'1':'0')}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}SIG='';fillR()});
  box.addEventListener('change',e=>{const q=PX.ms[0];if(!q||!canRound(q)||orLk([q]))return;const N=shapePoly(q).length,{cr,ck}=arrOf(q,N),C=corners(q);pxSnap();q.cr=cr.slice();q.ck=ck.slice();
    const el=e.target;if(el.dataset.ci!==undefined){let v=parseFloat(String(el.value).replace(',','.'));if(!isFinite(v)||v<0)v=0;const i=+el.dataset.ci,set=j=>{q.cr[j]=C[j]?Math.min(v,Math.round(C[j].max*100)/100):0};if(LINK)q.cr.forEach((_,j)=>set(j));else set(i)}
    else if(el.dataset.ct!==undefined){const i=+el.dataset.ct;if(LINK)q.ck=q.ck.map(()=>el.value);else q.ck[i]=el.value}
    act(el.dataset.ct!==undefined?'Forme des coins : '+KN[el.value]:'Rayon des coins');SIG='';pxApply();try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw();fillR()});
  box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();e.target.blur()}});
  PXC.fiche.push(()=>{try{fillR()}catch(err){console.warn('[Galerie3D] arrondis',err)}});
  fillR();
}

/* ===== 34. v185 : panneaux du plan 2D regroupés en onglets, par priorité =====
   Objet : Propriétés · Aspect · Aligner · Pathfinder
   Plan  : Calques · Historique · Œuvres · Emplacements
   Pièce : Ouverture · Fenêtre · Renfoncement · Fond
   Les éléments existants sont déplacés (mêmes id, mêmes réglages) ; onglet actif et groupes repliés mémorisés ;
   l'onglet utile s'ouvre tout seul (outil Fenêtre, Ouverture, Renfoncement, Emplacements…). */
{const side=document.getElementById('pxside');if(side&&!document.getElementById('gxA')){
  const $g=$,secOf=id=>{const e=$g(id);return e?e.closest('section'):null};
  const UNDO='<svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 7H4v5M4.5 11.5A8 8 0 1 1 7 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        REDO='<svg viewBox="0 0 24 24" width="18" height="18"><path d="M15 7h5v5M19.5 11.5A8 8 0 1 0 17 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const his=$g('pxhis'),cal=secOf('pxlist'),ord=secOf('pxord'),al=secOf('ptal'),prop=secOf('pxx');
  /* contenu « Aspect » : du titre « Aspect — … » jusqu'à la partie Ouverture */
  const kids=prop?[...prop.children]:[],ai=kids.findIndex(k=>k.classList.contains('lbl')&&/^Aspect/.test(k.textContent.trim())),di=kids.indexOf($g('pxdoor'));
  const asp=ai>=0?kids.slice(ai,di>ai?di:undefined).filter(k=>!['pxdoor','pxwin','pxnich','pxly'].includes(k.id)):[];
  if(asp[0])asp[0].textContent='Couleur de la forme';
  const propN=kids.filter(k=>!k.classList.contains('pph')&&!asp.includes(k)&&!['pxdoor','pxwin','pxnich','pxly'].includes(k.id));
  const body=s=>s?[...s.children].filter(k=>!k.classList.contains('pph')):[];
  /* boutons Annuler / Rétablir de l'historique : icônes lisibles, dans le pied de l'onglet */
  const hb=$g('pxhb'),hf=$g('pxhf');if(hb){hb.innerHTML=UNDO;hb.setAttribute('aria-label','Annuler')}if(hf){hf.innerHTML=REDO;hf.setAttribute('aria-label','Rétablir')}
  const hbar=document.createElement('div');hbar.className='gxhb';if(hb){const w=document.createElement('span');w.className='gxud';w.append(hb,hf);hbar.appendChild(w);const hc=$g('pxhc');if(hc)hbar.appendChild(hc);const hl=$g('pxhl');if(hl)hl.before(hbar)}
  /* v186 : onglet Mobilier — couleur de chaque famille dans le plan (et le petit plan d'orientation), sélection d'une famille */
  function mobP(){const p=document.createElement('div');p.id='pxmob';
    p.innerHTML='<div class="lbl">Couleurs du mobilier dans le plan</div><div id="pxmobl"></div><div class="lbl small">Clic sur une couleur : la changer. « Choisir » sélectionne tous les meubles de la famille. Les mêmes couleurs sont reprises dans le petit plan d’orientation de la vue 3D.</div><div class="gr"><button type="button" id="pxmobr">Couleurs d’origine</button></div>';
    const L=p.querySelector('#pxmobl');
    const all=()=>typeof chairs!=='undefined'&&chairs?chairs:[];
    p.fill=()=>{const FA=window.pxFurnFam||[];L.innerHTML=FA.map(f=>{const n=all().filter(c=>window.pxFurnFamOf(c)===f).length;return '<div class="mr" data-f="'+f.id+'"><button type="button" class="msw" title="Changer la couleur : '+f.n+'" style="background:'+window.pxFurnCol(f.id)+'"></button><span>'+f.n+'</span><i>'+n+'</i><button type="button" class="mch"'+(n?'':' disabled')+' title="Sélectionner les '+f.n.toLowerCase()+' dans le plan">Choisir</button></div>'}).join('')};
    L.addEventListener('click',e=>{const r=e.target.closest('.mr');if(!r)return;const id=r.dataset.f,f=(window.pxFurnFam||[]).find(x=>x.id===id);if(!f)return;
      if(e.target.closest('.msw')){const sw=e.target.closest('.msw'),old=window.pxFurnCol(id);
        window.pxTSL(old,{at:sw,title:'Couleur — '+f.n,def:f.c,live:h=>{sw.style.background=h;window.pxFurnSetCol(id,h)},ok:h=>{window.pxFurnSetCol(id,h&&h.toLowerCase()!==f.c?h:null);p.fill()},cancel:()=>{window.pxFurnSetCol(id,old===f.c?null:old);p.fill()}});return}
      if(e.target.closest('.mch')){const F=window._PXF;if(!F)return;F.ms=all().filter(c=>window.pxFurnFamOf(c)===f);PX.ms=[];PX.sel=null;PX.ss=[];try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()}});
    p.querySelector('#pxmobr').onclick=()=>{(window.pxFurnFam||[]).forEach(f=>window.pxFurnSetCol(f.id,null));p.fill()};
    const st=document.createElement('style');st.textContent='#pxmobl{display:grid;gap:2px;padding:2px 10px 6px}#pxmobl .mr{display:flex;align-items:center;gap:8px;min-height:28px}#pxmobl .mr span{flex:1;font-size:12px}#pxmobl .mr i{font-style:normal;color:#777;font-size:11px;min-width:14px;text-align:right}'+
      '#pxmobl .msw{width:24px!important;height:20px!important;min-width:0!important;padding:0!important;border:1px solid #868e96!important;border-radius:4px!important;cursor:pointer;flex:none}#pxmobl .mch{height:22px!important;min-height:0!important;padding:0 8px!important;font-size:11px!important}';
    document.head.appendChild(st);p.fill();return p}
  const oldTabs=al&&al.querySelector('.tabs');
  const G=[
    {id:'gxA',t:[['prop','Propriétés',propN],['asp','Aspect',asp],['mob','Mobilier',[mobP()]],['al','Aligner',[$g('ptal'),$g('ptpf')],'Alignement et Pathfinder (combiner les formes)']]},
    {id:'gxC',t:[['cal','Calques',body(cal)],['his','Historique',body(his)],['oeu','Œuvres',body(ord)],['sl','Emplac.',[$g('ptsl')],'Emplacements des tableaux']]},
    {id:'gxB',t:[['ouv','Ouverture',[$g('pxdoor')]],['fen','Fenêtre',[$g('pxwin')]],['ren','Renfoncement',[$g('pxnich')]],['fond','Fond',[$g('pxly')]]]}];
  let M={};try{M=JSON.parse(localStorage.getItem('g3dTabs')||'{}')||{}}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}
  const save=()=>{try{localStorage.setItem('g3dTabs',JSON.stringify(M))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};
  const st=document.createElement('style');st.textContent=
    '.gx{border-bottom:1px solid #c4c4c4;background:#f1f1f1;flex:none}'+
    '.gxt{display:flex;flex-wrap:wrap;align-items:stretch;background:#dedede;border-bottom:1px solid #c9c9c9;position:sticky;top:0;z-index:2}'+
    '#pxside .gxt button{border:0!important;border-right:1px solid #cbcbcb!important;border-radius:0!important;background:transparent!important;font:inherit;font-size:11px!important;color:#444!important;padding:6px 6px 5px!important;margin:0!important;height:auto!important;min-height:0!important;min-width:0!important;cursor:pointer;white-space:nowrap;line-height:1.2!important;box-shadow:none!important;flex:none}'+
    '#pxside .gxt button:hover{background:#e9e9e9!important;color:#111!important}#pxside .gxt button.on{background:#f1f1f1!important;color:#111!important;font-weight:600;box-shadow:inset 0 2px 0 #3d5bd9!important}'+
    '#pxside .gxt .gxc{margin-left:auto!important;border-right:0!important;padding:0 8px!important;color:#666!important;font-size:10px!important}'+
    '.gx.col .gxb{display:none}#pxside .gx.col .gxt button.on{box-shadow:none!important;background:transparent!important}'+
    '.gxp{display:none}.gxp.on{display:block}.gxp>#ptal,.gxp>#ptpf,.gxp>#ptsl{display:block!important}'+
    '.gxp>.ppf{border-top:1px solid #dcdcdc}.gxud{display:flex;gap:2px;margin-right:4px}'+
    '.gxud button{display:inline-flex!important;align-items:center;justify-content:center;width:30px;height:26px;border:1px solid #c4c4c4!important;background:#fff!important;border-radius:4px;color:#222!important;padding:0!important}'+
    '.gxud button:hover:not(:disabled){background:#e0e8ff!important;border-color:#7f97e8!important}.gxud button:disabled{opacity:.35}'+
    '.gxe{padding:10px 12px;color:#777;font-size:11.5px}.gxhb{display:flex;align-items:center;gap:8px;padding:5px 8px;border-bottom:1px solid #dcdcdc;background:#ececec}.gxhb #pxhc{color:#666;font-size:11px}';
  document.head.appendChild(st);
  const groups={};
  G.forEach(g=>{const el=document.createElement('section');el.className='gx';el.id=g.id;const bar=document.createElement('div');bar.className='gxt';bar.setAttribute('role','tablist');
    const bd=document.createElement('div');bd.className='gxb';const P={};
    g.t.forEach(([k,l,nodes,tt])=>{const b=document.createElement('button');b.type='button';b.dataset.gt=k;b.textContent=l;b.title=tt||l;b.setAttribute('role','tab');bar.appendChild(b);
      const p=document.createElement('div');p.className='gxp';p.dataset.gp=k;nodes.filter(Boolean).forEach(n=>p.appendChild(n));if(!p.children.length)p.innerHTML='<div class="gxe">Rien à régler ici.</div>';bd.appendChild(p);P[k]=p;
      b.onclick=()=>{if(b.classList.contains('on')&&!el.classList.contains('col')){el.classList.add('col');M[g.id+'c']=1;save();return}open(g.id,k,true)}});
    const c=document.createElement('button');c.type='button';c.className='gxc';c.title='Replier / déplier ce groupe';c.textContent='▾';c.onclick=()=>{const v=!el.classList.contains('col');el.classList.toggle('col',v);M[g.id+'c']=v?1:0;c.textContent=v?'▸':'▾';save()};bar.appendChild(c);
    el.append(bar,bd);groups[g.id]={el,bar,P,c,keys:g.t.map(t=>t[0])}});
  function open(gid,k,user){const g=groups[gid];if(!g||!g.P[k])return;if(k==='mob'){const mp=$g('pxmob');if(mp&&mp.fill)mp.fill()}g.bar.querySelectorAll('[data-gt]').forEach(b=>{b.classList.toggle('on',b.dataset.gt===k);b.setAttribute('aria-selected',b.dataset.gt===k)});
    Object.entries(g.P).forEach(([kk,p])=>p.classList.toggle('on',kk===k));g.el.classList.remove('col');g.c.textContent='▾';M[gid]=k;M[gid+'c']=0;save();
    if(k==='sl'){const ob=oldTabs&&oldTabs.querySelector('[data-pt="'+k+'"]');if(ob&&!ob.classList.contains('on'))ob.click()}
    if(!user)try{const r=g.el.getBoundingClientRect(),R=side.getBoundingClientRect();if(r.top<R.top||r.top>R.bottom-60)side.scrollTop+=r.top-R.top-4}catch(e){signale('défilement du panneau',e)}}
  window.pxTab=(k)=>{if(k==='pf')k='al';for(const id in groups)if(groups[id].P[k]){open(id,k,true);return true}return false};
  /* les anciens onglets Alignement / Pathfinder / Emplacements (cachés) restent utilisables par le code : ils ouvrent le bon onglet */
  if(oldTabs){oldTabs.hidden=true;oldTabs.style.display='none';groups.gxA.el.appendChild(oldTabs);oldTabs.querySelectorAll('[data-pt]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.pt==='pf'?'al':b.dataset.pt,id=k==='sl'?'gxC':'gxA';const g=groups[id];if(g&&!g.P[k].classList.contains('on'))open(id,k,true)}))}
  [his,cal,ord,al,prop].forEach(s=>{if(s&&s.parentNode)s.remove()});if(his){his.removeAttribute('id');groups.gxC.P.his.id='pxhis'}
  side.prepend(groups.gxA.el,groups.gxC.el,groups.gxB.el);
  open('gxA',M.gxA&&groups.gxA.P[M.gxA]?M.gxA:'prop',true);open('gxC',M.gxC&&groups.gxC.P[M.gxC]?M.gxC:'cal',true);open('gxB',M.gxB&&groups.gxB.P[M.gxB]?M.gxB:'ouv',true);
  for(const id in groups)if(M[id+'c']){groups[id].el.classList.add('col');groups[id].c.textContent='▸'}
  /* onglet ouvert selon l'outil ou la sélection */
  let last='';
  const auto=()=>{let k='';const W=window._winAPI;
    if(PX.tool==='win'||(W&&W.WS>=0))k='fen';else if(PX.tool==='nich')k='ren';else if(PX.tool==='door')k='ouv';else if(['slot','start','addw'].includes(PX.tool)||(PX.ss&&PX.ss.length&&!PX.ms.length))k='sl';
    else if(S.layer&&S.layer.src&&PX.lmv)k='fond';
    if(k&&k!==last){for(const id in groups)if(groups[id].P[k]){const p=groups[id].P[k];if(!p.classList.contains('on')||groups[id].el.classList.contains('col'))open(id,k,false)}}last=k};
  PXC.fiche.push(()=>{try{const mp=$g('pxmob');if(mp&&mp.fill&&mp.offsetParent)mp.fill()}catch(e){signale('fiche du mobilier',e)}try{auto()}catch(err){console.warn('[Galerie3D] onglets',err)}});
  const lb=$g('lyim');if(lb)lb.addEventListener('click',()=>{if(window.pxTab)pxTab('fond')});
}}

/* ===== 35. v186 : la cible du petit plan place la caméra au centre de la pièce ; si un meuble, un socle ou un mur gêne,
   on prend la place libre la plus proche du centre (spirale autour du centre) ===== */
{const DOWN=new BABYLON.Vector3(0,-1,0);
  const pred=m=>m&&m.isEnabled()&&m.isVisible&&m.getTotalVertices&&m.getTotalVertices()>0&&m!==selRing&&!(m.material&&m.material.alpha===0);
  const segD=(x,z,e)=>{const a=[e.m[0]-e.d[0]*e.len/2,e.m[1]-e.d[1]*e.len/2],t=Math.max(0,Math.min(e.len,(x-a[0])*e.d[0]+(z-a[1])*e.d[1]));return Math.hypot(x-(a[0]+e.d[0]*t),z-(a[1]+e.d[1]*t))};
  const solid=(x,z)=>{const r=scene.pickWithRay(new BABYLON.Ray(new BABYLON.Vector3(x,2.05,z),DOWN,1.9),pred);return !!(r&&r.hit)};
  const free=window.g3dFree=(x,z,cl)=>{cl=cl||.5;if(!inRoom(x,z))return false;if(GE.E.some(e=>segD(x,z,e)<cl))return false;
    for(const c of (typeof chairs!=='undefined'?chairs:[])){if(Math.hypot((+c.x)-x,(+c.z)-z)<.45)return false}
    if(solid(x,z))return false;for(let i=0;i<8;i++){const a=i/8*Math.PI*2;if(solid(x+Math.cos(a)*cl*.8,z+Math.sin(a)*cl*.8))return false}return true};
  window.g3dCenter=()=>{try{tour(0)}catch(e){signale('arrêt de la visite',e)}const c0=centerPoint();let p=null;
    for(let r=0;r<=6&&!p;r+=.25)for(let k=0,n=r?Math.max(8,Math.round(r*16)):1;k<n;k++){const a=k/n*Math.PI*2,x=c0.x+r*Math.cos(a),z=c0.z+r*Math.sin(a);if(free(x,z)){p={x,z};break}}
    if(!p)p=freeNear(c0.x,c0.z)||c0;
    goal=null;goalYaw=null;cam.position.x=p.x;cam.position.z=p.z;cam.cameraDirection.scaleInPlace(0);lastOK={x:p.x,z:p.z};viewY=1.7;viewPitch=0;
    try{SETTLE=0}catch(e){signale('cadrage',e)}try{if(typeof FOV0!=='undefined'){FOVB=FOV0;FOVT=FOV0}}catch(e){signale('champ de vision',e)}
    let ry=null;const k0=works.find(x=>x.wall>=0);if(k0){const q=pos(k0.wall,k0.a,k0.y);ry=Math.atan2(q[0]-p.x,q[2]-p.z);curW=k0}else if(S.start&&isFinite(S.start.ry))ry=S.start.ry;else{const e=[...GE.E].sort((a,b)=>b.len-a.len)[0];if(e)ry=Math.atan2(-e.n[0],-e.n[1])}
    if(ry!==null&&isFinite(ry))cam.rotation.y=ry;mmT=0;try{updNav()}catch(e){signale('navigation',e)}return p};
}

/* ===== 36. v186 : barre d'outils du plan regroupée par familles, façon Adobe — un bouton par famille (dernier outil choisi),
   petit triangle dans le coin : appui long, clic sur le coin ou clic droit = menu déroulant de la famille ; Alt+clic = outil suivant ===== */
{const bar=document.getElementById('pxtools');if(bar&&!bar.querySelector('.tgp')){
  const GR=[{id:'base',n:'Formes simples',t:['rect','circle','wall']},{id:'ang',n:'Formes à angles',t:['L','T','Lr']},
            {id:'ouv',n:'Ouvertures',t:['door','win','nich']},{id:'empl',n:'Emplacements',t:['slot','addw','start']}];
  let CUR={};try{CUR=JSON.parse(localStorage.getItem('g3dToolGrp')||'{}')||{}}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}
  const btn=t=>bar.querySelector('[data-tool="'+t+'"]');
  const st=document.createElement('style');st.textContent=
    '#pxtools .tgp{position:relative;flex:none;width:36px;height:36px}#pxtools .tgp>button.tgh{display:none}'+
    '#pxtools .tgp::after{content:"";position:absolute;right:2px;bottom:2px;border-style:solid;border-width:0 0 6px 6px;border-color:transparent transparent #333 transparent;pointer-events:none}'+
    '#pxtfly{position:fixed;z-index:120;background:#f4f4f4;border:1px solid #9a9a9a;border-radius:4px;box-shadow:0 4px 14px #0003;padding:3px;display:grid;gap:1px;min-width:220px;font:12.5px system-ui,sans-serif}'+
    '#pxtfly button{display:flex;align-items:center;gap:9px;height:32px;border:0;background:transparent;border-radius:3px;padding:0 9px 0 5px;text-align:left;cursor:pointer;color:#222}'+
    '#pxtfly button:hover{background:#c7d3fb}#pxtfly button.on{font-weight:600}#pxtfly button.on::before{content:"";width:4px;height:4px;border-radius:50%;background:#333;margin-right:-5px}#pxtfly svg{width:22px;height:22px;flex:none}#pxtfly span{flex:1}#pxtfly kbd{font:inherit;color:#666}'+
    '#pxtfly .h{font-size:11px;color:#666;padding:3px 9px 2px}';
  document.head.appendChild(st);
  const groups=GR.map(g=>{const bs=g.t.map(btn).filter(Boolean);if(!bs.length)return null;const w=document.createElement('div');w.className='tgp';w.dataset.g=g.id;w.title='';bs[0].before(w);bs.forEach(b=>w.appendChild(b));return Object.assign({w,bs},g)}).filter(Boolean);
  /* ordre : les formes simples puis à angles ; ouvertures et emplacements ensemble après le séparateur */
  {const hr=[...bar.querySelectorAll('hr')];const G=id=>groups.find(g=>g.id===id);const a=G('base'),b=G('ang'),o=G('ouv'),e=G('empl');
    if(a&&b)a.w.after(b.w);if(o&&hr[1]){hr[1].after(o.w);if(e)o.w.after(e.w)}}
  const show=(g,t)=>{if(!g.t.includes(t))return;g.cur=t;g.bs.forEach(b=>b.classList.toggle('tgh',b.dataset.tool!==t));CUR[g.id]=t;try{localStorage.setItem('g3dToolGrp',JSON.stringify(CUR))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};
  groups.forEach(g=>show(g,g.t.includes(CUR[g.id])&&btn(CUR[g.id])?CUR[g.id]:g.bs[0].dataset.tool));
  window.pxToolGroups=groups;
  let fly=null;const close=()=>{if(fly){fly.remove();fly=null}};
  const nameOf=b=>(b.title||b.dataset.tool).split(/ — | : /)[0].replace(/\s*\([^)]*\)\s*$/,'');
  const keyOf=b=>{const m=(b.title||'').match(/\(([A-Z]|Maj\+[A-Z])\)/);return m?m[1]:''};
  const open=g=>{close();fly=document.createElement('div');fly.id='pxtfly';fly.setAttribute('role','menu');
    fly.innerHTML='<div class="h">'+g.n+'</div>'+g.bs.map(b=>'<button type="button" role="menuitem" data-t="'+b.dataset.tool+'" class="'+(b.dataset.tool===g.cur?'on':'')+'">'+(b.querySelector('svg')?b.querySelector('svg').outerHTML:'')+'<span>'+nameOf(b)+'</span><kbd>'+keyOf(b)+'</kbd></button>').join('');
    document.body.appendChild(fly);const R=g.w.getBoundingClientRect();fly.style.left=(R.right+4)+'px';fly.style.top=Math.max(6,Math.min(innerHeight-fly.offsetHeight-6,R.top-24))+'px';
    fly.addEventListener('click',e=>{const it=e.target.closest('[data-t]');if(!it)return;show(g,it.dataset.t);close();setTool(it.dataset.t)})};
  window.pxToolFly=id=>{const g=groups.find(x=>x.id===id);if(g)open(g)};
  groups.forEach(g=>{let tm=0,lp=false,t0=0;
    g.w.addEventListener('pointerdown',e=>{if(e.button)return;lp=false;t0=performance.now();clearTimeout(tm);tm=setTimeout(()=>{lp=true;open(g)},380)});
    ['pointerup','pointerleave','pointercancel'].forEach(t=>g.w.addEventListener(t,()=>clearTimeout(tm)));
    g.w.addEventListener('click',e=>{const r=g.w.getBoundingClientRect(),corner=e.clientX-r.left>25&&e.clientY-r.top>25;
      if(!lp&&t0&&performance.now()-t0>=380&&!e.altKey){clearTimeout(tm);lp=true;open(g)}t0=0;
      if(lp){lp=false;e.stopPropagation();e.preventDefault();return}
      if(corner){e.stopPropagation();e.preventDefault();open(g);return}
      if(e.altKey){e.stopPropagation();e.preventDefault();const i=g.t.indexOf(g.cur),n=g.t[(i+1)%g.t.length];show(g,n);setTool(n)}},true);
    g.w.addEventListener('contextmenu',e=>{e.preventDefault();open(g)})});
  addEventListener('pointerdown',e=>{if(fly&&!fly.contains(e.target)&&!e.target.closest('.tgp'))close()},true);
  addEventListener('keydown',e=>{if(fly&&e.key==='Escape')close()},true);
  /* raccourcis clavier et autres changements d'outil : la famille affiche l'outil actif */
  PXC.outil.push(()=>{try{groups.forEach(g=>{if(g.t.includes(PX.tool)&&g.cur!==PX.tool)show(g,PX.tool)})}catch(e){signale('plan 2D',e)}});
}}

/* ===== 37. v187 : lignes fines nettes en 3D (pieds de chaises, cadres, plinthes) — lissage MSAA ×4 + FXAA, sans le filtre
   « netteté » qui accentuait les marches d'escalier ; pleine résolution dès que la caméra s'arrête (la baisse automatique de
   résolution ne joue plus qu'en mouvement) ===== */
{const FULL=()=>{try{return BASE}catch(_){return 1}};
  let lastMv=performance.now(),px=null;
  scene.onBeforeRenderObservable.add(()=>{const c=cam.position,r=cam.rotation,k=[c.x,c.y,c.z,r.x,r.y].map(v=>Math.round(v*1000)).join();if(k!==px){px=k;lastMv=performance.now()}});
  const moving=()=>performance.now()-lastMv<700;window._g3dMoving=moving;
  const set=eng.setHardwareScalingLevel.bind(eng);
  eng.setHardwareScalingLevel=function(v){if(!moving()&&v>FULL()+1e-3)return;return set(v)};
  setInterval(()=>{try{if(!moving()){try{hs=1}catch(e){signale('résolution',e)}if(eng.getHardwareScalingLevel()>FULL()+1e-3)set(FULL())}}catch(e){signale('résolution',e)}},300);
}

/* ===== 38. v188 : nouveaux meubles — fauteuil lounge (cadre bois en traîneau, bouclette), chaise coque (tissu ou laquée,
   pieds coniques), table de réfectoire (blanche, pieds carrés), table plateau bois (pieds acier fuselés) ===== */
{
  RZC.lf={v:'creme',vs:{creme:['#eee8dd','Bouclette crème'],taupe:['#a39388','Bouclette taupe'],sable:['#d6c6ad','Bouclette sable'],gris:['#8f8c88','Bouclette gris']},fr:{chene:'Chêne clair',fonce:'Chêne foncé',noyer:'Noyer',noir:'Bois noir'},L:.74};
  RZC.ct={v:'moutarde',vs:{moutarde:['#c9971c','Tissu moutarde'],cognac:['#8a5a2e','Tissu cognac'],gris:['#7a7b7e','Tissu gris'],jaune:['#dca83d','Laqué jaune'],rouge:['#c32f3a','Laqué rouge'],anthra:['#45474b','Laqué anthracite'],blanc:['#efede8','Laqué blanc']},fr:{hetre:'Hêtre naturel',assorti:'Assortis à la coque',noir:'Noir'},L:.555};
  RZC.tv={v:'blanc',vs:{blanc:['#f3f2ef','Plateau blanc'],gris:['#d9d8d4','Plateau gris clair'],chene:['#c8a27a','Plateau chêne']},fr:{blanc:'Pieds blancs',noir:'Pieds noirs',alu:'Pieds alu'},L:1.8};
  RZC.tb={v:'chene',vs:{chene:['#c8a27a','Chêne clair'],fonce:['#6b4a32','Chêne foncé'],blanc:['#f1efea','Blanc'],noir:['#2a2a2c','Noir']},fr:{anthra:'Acier anthracite',noir:'Acier noir',blanc:'Acier blanc'},L:1.8};
  RZT.lf=()=>[.74,.82,.76];RZT.ct=()=>[.555,.53,.79];RZT.tv=c=>[rzL(c),.8,.74];RZT.tb=c=>[rzL(c),.9,.75];
  const WOOD={chene:'#d9b285',fonce:'#6e4a30',noyer:'#4d3324',noir:'#1f1d1c',hetre:'#e6cfa8'};
  const wood=k=>rzMat('wd'+k,()=>{const q=rzP('#ffffff',.62,0);const t=PC.wood||(PC.wood=PRE.wood());q.albedoTexture=TT(t[0],1,4);q.albedoColor=col(WOOD[k]||WOOD.chene);return q});
  const boucle=hex=>rzMat('bcl'+hex,()=>{const q=rzP(hex,.97,0);q.bumpTexture=TT(nrm(grain('#808080',9000,.95,1.4),5),5,5);q.bumpTexture.level=.9;q.sheen.isEnabled=true;q.sheen.intensity=.35;q.sheen.color=new BABYLON.Color3(1,1,1);return q});
  const fabric=hex=>rzMat('fab'+hex,()=>{const q=rzP(hex,.92,0);q.bumpTexture=TT(nrm(grain('#808080',7000,.6,1),2),6,6);q.bumpTexture.level=.5;q.sheen.isEnabled=true;q.sheen.intensity=.3;return q});
  const laque=hex=>rzMat('laq'+hex,()=>{const q=rzP(hex,.34,0);q.clearCoat.isEnabled=true;q.clearCoat.intensity=.45;q.clearCoat.roughness=.25;return q});
  const metal=hex=>rzMat('mt'+hex,()=>rzP(hex,.38,.7));
  const box=(r,c,w,h,d,x,y,z,m,rx)=>{const b=Box({width:w,height:h,depth:d},'rzb');b.parent=r;b.position.set(x,y,z);if(rx)b.rotation.x=rx;b.material=m;b.metadata={chair:c};return b};
  /* pied entre deux points, section ronde (diamètres haut / bas) */
  const leg=(r,c,a,b,dt,db,m)=>{const d=b.subtract(a),L=d.length(),cy=BABYLON.MeshBuilder.CreateCylinder('rzl',{height:L,diameterTop:dt,diameterBottom:db,tessellation:20},scene);cy.parent=r;cy.position=a.add(b).scale(.5);
    const u=d.normalize().scale(-1),ax=BABYLON.Vector3.Cross(V(0,1,0),u);cy.rotationQuaternion=ax.length()<1e-6?BABYLON.Quaternion.Identity():BABYLON.Quaternion.RotationAxis(ax.normalize(),Math.acos(Math.max(-1,Math.min(1,u.y))));cy.material=m;cy.metadata={chair:c};return cy};
  /* barre de bois de section carrée entre deux points */
  const bar=(r,c,a,b,s,m)=>rzTube(r,c,a,b,s,m);
  /* --- fauteuil lounge : deux flancs en cadre (traîneau), assise et dossier inclinés en bouclette --- */
  function lounge(r,c){const W=.74,D=.82,s=.036,wm=wood(c.f||'chene'),cu=boucle((RZC.lf.vs[c.v]||RZC.lf.vs.creme)[0]),xa=W/2-s/2,ha=.6;
    [-1,1].forEach(k=>{const x=k*xa;bar(r,c,V(x,s/2,-D/2),V(x,s/2,D/2),s,wm);bar(r,c,V(x,0,-D/2+s/2),V(x,ha,-D/2+s/2),s,wm);bar(r,c,V(x,0,D/2-s/2),V(x,ha,D/2-s/2),s,wm);bar(r,c,V(x,ha-s/2,-D/2),V(x,ha-s/2,D/2),s,wm);
      /* cadre intérieur incliné qui porte les coussins */const xi=k*(xa-s);bar(r,c,V(xi,.37,-D/2+.04),V(xi,.30,D/2-.2),s*.8,wm);bar(r,c,V(xi,.30,D/2-.2),V(xi,.80,D/2-.04),s*.8,wm)});
    bar(r,c,V(-xa+s/2,.37,-D/2+.04),V(xa-s/2,.37,-D/2+.04),s*.8,wm);bar(r,c,V(-xa+s/2,.30,D/2-.2),V(xa-s/2,.30,D/2-.2),s*.8,wm);
    const cw=W-2*s-.03,F=[-D/2+.04,.37],B=[D/2-.2,.30],T=[D/2-.04,.80];
    {const a=Math.atan2(F[1]-B[1],B[0]-F[0]),L=Math.hypot(B[0]-F[0],B[1]-F[1])+.04,t=.15,mz=(F[0]+B[0])/2,my=(F[1]+B[1])/2;box(r,c,cw,t,L,0,my+t/2+.012,mz,cu,-a+0)}
    {const a=Math.atan2(T[0]-B[0],T[1]-B[1]),L=Math.hypot(T[0]-B[0],T[1]-B[1])-.05,t=.14,mz=(B[0]+T[0])/2-.07*Math.cos(a),my=(B[1]+T[1])/2+.02+.07*Math.sin(a);box(r,c,cw,L,t,0,my,mz,cu,a)}}
  /* --- chaise coque : profil assise + dossier extrudé, largeur variable (taille marquée), pieds coniques écartés --- */
  function shellChair(r,c){const vs=RZC.ct.vs[c.v]||RZC.ct.vs.moutarde,isLaq=/^Laqué/.test(vs[1]),sm0=isLaq?laque(vs[0]):fabric(vs[0]),f=c.f||'hetre';
    /* coque mince : faces visibles des deux côtés, éclairées du bon côté */const sm=rzMat((isLaq?'laq2':'fab2')+vs[0],()=>{const q=sm0.clone('rz2s');q.backFaceCulling=false;q.twoSidedLighting=true;return q});
    const lm=f==='assorti'?(isLaq?laque(vs[0]):fabric(vs[0])):f==='noir'?metal('#1d1d1f'):wood('hetre');
    /* profil (z, y) et largeur selon l'abscisse curviligne */
    const P=[];const seat=(z)=>[z,.445-.02*(z+.26)/.34];for(let i=0;i<=12;i++){P.push(seat(-.26+.34*i/12))}
    const C=[.08,.505],R=.08;for(let i=1;i<=10;i++){const th=(-90+78*i/10)*Math.PI/180;P.push([C[0]+R*Math.cos(th),C[1]+R*Math.sin(th)])}
    const E=P[P.length-1],dz=.208,dy=.978,Lb=(.79-E[1])/dy;for(let i=1;i<=14;i++){const t=Lb*i/14;P.push([E[0]+dz*t,E[1]+dy*t])}
    const n=P.length,ia=13,ib=23;const wid=i=>{if(i<ia)return .47-.03*i/ia;if(i<=ib){const u=(i-ia)/(ib-ia);return u<.5?.44-.24*u:.32+.16*(u-.5)}const u=(i-ib)/(n-1-ib);return Math.min(.452,.40+.15*u)-(u>.9?(u-.9)*.5:0)};
    const th=.014,M=14,top=[],bot=[];
    for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],tz=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tz,ty)||1,oz=ty/l*th,oy=-tz/l*th,w=wid(i);
      for(let j=0;j<=M;j++){const x=(j/M-.5)*w;top.push([x,P[i][1],P[i][0]]);bot.push([x,P[i][1]+oy,P[i][0]+oz])}}
    const AL=[0];for(let i=1;i<n;i++)AL.push(AL[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
    const sheet=(Q,flip)=>{const pos=[],ind=[],uv=[];Q.forEach((q,k)=>{pos.push(q[0],q[1],q[2]);uv.push(q[0]*2,AL[Math.floor(k/(M+1))]*2)});for(let i=0;i<n-1;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;if(flip)ind.push(a,a+1,b,a+1,b+1,b);else ind.push(a,b,a+1,a+1,b,b+1)}return rzMesh(r,c,pos,ind,sm,uv)};
    sheet(top,false);sheet(bot,true);
    {const pos=[],ind=[];let k=0;const strip=(A,B)=>{for(let s=0;s<A.length-1;s++){pos.push(...A[s],...A[s+1],...B[s],...B[s+1]);ind.push(k,k+2,k+1,k+1,k+2,k+3);k+=4}};
      const col0=[],col1=[],colb0=[],colb1=[];for(let i=0;i<n;i++){col0.push(top[i*(M+1)]);colb0.push(bot[i*(M+1)]);col1.push(top[i*(M+1)+M]);colb1.push(bot[i*(M+1)+M])}
      strip(col0,colb0);strip(col1,colb1);const f0=top.slice(0,M+1),fb=bot.slice(0,M+1),t0=top.slice((n-1)*(M+1)),tb=bot.slice((n-1)*(M+1));strip(f0,fb);strip(t0,tb);const uvr=[];for(let i=0;i<pos.length;i+=3)uvr.push(pos[i]*2+pos[i+2]*2,pos[i+1]*2);rzMesh(r,c,pos,ind,sm,uvr)}
    box(r,c,.30,.03,.26,0,.405,-.02,isLaq?sm:rzMat('ctw',()=>rzP('#f2f1ee',.5,0)));
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>leg(r,c,V(sx*.15,.40,sz>0?.10:-.14),V(sx*.262,.005,sz>0?.25:-.25),.034,.024,lm))}
  /* --- table de réfectoire : plateau, ceinture, pieds carrés --- */
  function canteen(r,c){const L=c.L||1.8,D=.8,H=.74,tp=c.v==='chene'?wood('chene'):rzMat('tvt'+c.v,()=>rzP((RZC.tv.vs[c.v]||RZC.tv.vs.blanc)[0],.5,0)),fm=metal(c.f==='noir'?'#1f1f21':c.f==='alu'?'#c3c6ca':'#eeeeec'),s=.04;
    box(r,c,L,.025,D,0,H-.0125,0,tp);[[1,0],[-1,0]].forEach(([k])=>{box(r,c,L-.12,.05,.02,0,H-.05,k*(D/2-.06),fm)});[1,-1].forEach(k=>box(r,c,.02,.05,D-.12,k*(L/2-.06),H-.05,0,fm));
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>box(r,c,s,H-.025,s,a*(L/2-.05),(H-.025)/2,b*(D/2-.05),fm))}
  /* --- table plateau bois : pieds acier fuselés en biais --- */
  function woodTable(r,c){const L=c.L||1.8,D=.9,H=.75,tp=['blanc','noir'].includes(c.v)?rzMat('tbt'+c.v,()=>rzP((RZC.tb.vs[c.v])[0],.45,0)):wood(c.v==='fonce'?'fonce':'chene'),fm=metal(c.f==='noir'?'#18181a':c.f==='blanc'?'#ececea':'#3b3c3f');
    box(r,c,L,.03,D,0,H-.015,0,tp);box(r,c,L-.5,.06,.03,0,H-.06,D/2-.16,fm);box(r,c,L-.5,.06,.03,0,H-.06,-(D/2-.16),fm);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>leg(r,c,V(a*(L/2-.26),H-.03,b*(D/2-.17)),V(a*(L/2-.1),.006,b*(D/2-.07)),.045,.026,fm))}
  RZK.lf=lounge;RZK.ct=shellChair;RZK.tv=canteen;RZK.tb=woodTable;
  /* tuiles d'ajout dans l'onglet Mobilier (familles « assises » et « tables ») */
  const ICO={lf:'<path d="M4 20V8h16v12M4 14h16M7 14l2-6h7l1 6M4 20h16"/>',ct:'<path d="M8 4h8l-1 7H9zM7 11h10M8 11l-2 9M16 11l2 9M10 11l-1 9M14 11l1 9"/>',tv:'<path d="M2 9h20M4 9v11M20 9v11M4 12h16"/>',tb:'<path d="M2 9h20M5 9l-2 11M19 9l2 11M7 9l1 3h8l1-3"/>'};
  const NMT={lf:'Fauteuil lounge',ct:'Chaise coque',tv:'Table réfectoire',tb:'Table bois'};
  window.g3dAddFurn=k=>{try{const VT=viewTarget(),e=VT.e,a=VT.a,dd=k==='tv'||k==='tb'?1.6:k==='lf'?1.4:1.1;let x=e.m[0]+e.d[0]*a+e.n[0]*dd,z=e.m[1]+e.d[1]*a+e.n[1]*dd;
      if(typeof rzFree==='function'&&!rzFree(x,z,.6)){const C=rzCenter();for(let i=0;i<40;i++){const X=C.cx+(Math.random()-.5)*5,Z=C.cz+(Math.random()-.5)*5;if(rzFree(X,Z,.8)){x=X;z=Z;break}}}
      const c={id:'c'+Date.now(),k,x,z,ry:Math.atan2(-e.n[0],-e.n[1]),v:RZC[k].v,f:Object.keys(RZC[k].fr)[0]};if(k==='tv'||k==='tb')c.L=RZC[k].L;chairs.push(c);buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}return c}catch(err){console.warn('[Galerie3D] ajout meuble',err)}};
  const addTiles=()=>{const fam=id=>document.querySelector('#fams .fam[data-f="'+id+'"] .tiles');if(!fam('assises')||document.getElementById('nf_lf'))return !!document.getElementById('nf_lf');
    [['lf','assises','Fauteuil cadre bois, assise et dossier en bouclette (couleurs et bois réglables)'],['ct','assises','Chaise coque tissu ou laquée, pieds coniques (55,5 × 53 cm, assise à 44 cm)'],['tv','tables','Table de réfectoire, plateau blanc et pieds carrés (longueur réglable)'],['tb','tables','Table plateau bois, pieds acier fuselés (longueur réglable)']].forEach(([k,f,t])=>{
      const b=document.createElement('button');b.type='button';b.className='tile';b.id='nf_'+k;b.title='Ajouter : '+t;b.dataset.kw=NMT[k]+' '+t;b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+ICO[k]+'</svg><span>'+NMT[k]+'</span>';b.onclick=()=>window.g3dAddFurn(k);fam(f).appendChild(b)});
    const q=document.getElementById('fsq');if(q)q.dispatchEvent(new Event('input'));return true};
  let tries=0;const tick=()=>{if(!addTiles()&&tries++<40)setTimeout(tick,250)};setTimeout(tick,60);
}

/* ===== 39. v189 : fiche à gauche pour chaque meuble (modèle, matière principale, structure : couleur, matière, texture importée),
   panneau « Couleurs du mobilier » retiré, cubes dessinés et déplaçables dans le plan 2D, coussins du fauteuil lounge arrondis ===== */
{
  /* -- a. l'ancien panneau global « Couleurs du mobilier » (bois / métal de toutes les chaises) disparaît : chaque meuble a sa fiche -- */
  try{const cc=document.getElementById('ccw'),cd=cc&&cc.closest('.cd2');if(cd){cd.hidden=true;cd.style.display='none'}}catch(e){signale('ancien panneau',e)}
  const $e=$;
  /* -- b. les réglages de modèle (Modèle, Structure, Longueur…) passent de la barre du bas à la fiche -- */
  const mvOp=()=>{const op=$e('rzop'),hm=$e('erz_m');if(op&&hm&&op.parentNode!==hm)hm.appendChild(op);return op};mvOp();
  /* -- c. rôles des pièces : « p » = matière principale (assise, coque, plateau…), « s » = structure (pieds, cadre) -- */
  const LAB={'':['Assise et dossier','Pieds'],c:['Assise et dossier','Pieds'],lf:['Coussins','Cadre bois'],ct:['Coque','Pieds'],tv:['Plateau','Pieds'],tb:['Plateau','Pieds'],
    bn:['Assise','Pieds'],bm:['Banc','Détails'],bk:['Cuir','Pieds'],sf:['Revêtement','Pieds'],pl:['Socle','Sculpture'],tr:['Pot','Plante'],po:['Cordon','Potelets'],dk:['Meuble','Plateau et détails'],vt:['Socle','Cadre']};
  const labs=c=>LAB[c.k||'']||['Matière principale','Structure'];
  const parts=c=>!c||!c._n?[]:c._n.getChildMeshes(false).filter(m=>m.metadata&&m.metadata.chair===c&&m.material&&m.isVisible!==false&&!(m.thinInstanceCount>0)&&!(m.material.alpha<1)&&m.name!=='cs'&&!/^sel/.test(m.name));
  const roleOf=(m,c)=>{const md=m.metadata;if(md.role)return md.role;const mt=md.origMat||m.material;if(!c.k||c.k==='c')return mt===chW?'p':'s';return (mt.metallic||0)>=.5?'s':'p'};
  const hexOf=mt=>{try{const k=mt.albedoColor||mt.diffuseColor;return k?k.toHexString().toLowerCase():'#cccccc'}catch(_){return '#cccccc'}};
  const TC=new Map();const tint=(mt,hex)=>{const key=mt.uniqueId+'|'+hex;let q=TC.get(key);if(q&&!q.isDisposed?.())return q;q=mt.clone('rztint');if(q.albedoColor)q.albedoColor=col(hex);else if(q.diffuseColor)q.diffuseColor=col(hex);TC.set(key,q);return q};
  const applyMo=c=>{const ms=parts(c);ms.forEach(m=>{if(!m.metadata.origMat)m.metadata.origMat=m.material});if(!c.mo)return;
    ['p','s'].forEach(x=>{const o=c.mo[x];if(!o)return;ms.filter(m=>roleOf(m,c)===x).forEach(m=>{const om=m.metadata.origMat;
      if(!o.t||o.t==='orig'){if(o.c)m.material=tint(om,o.c)}else m.material=fmMat(o.c||hexOf(om),o.t,false,o.i,o.s)})})};
  APRES.meubles.push(()=>chairs.forEach(c=>{try{applyMo(c)}catch(e){console.warn('[Galerie3D] matières meuble',e)}}));
  /* chaque couleur essayée (glisser le sélecteur) créait une matière et ses textures, gardées pour toujours en cache : après une pause, libérer celles qu'aucun objet n'utilise plus */
  {let pg=0;const purge=()=>{const used=new Set();scene.meshes.forEach(m=>{if(m.material){used.add(m.material);(m.material.subMaterials||[]).forEach(x=>used.add(x))}const o=m.metadata&&m.metadata.origMat;if(o)used.add(o)});
      try{Object.values(RZM).forEach(x=>used.add(x))}catch(e){signale('matières',e)}
      [TC,TBM].forEach(M=>M.forEach((mt,k)=>{if(used.has(mt))return;M.delete(k);try{if(!mt.isDisposed?.())mt.dispose(false,true)}catch(e){signale('libération de mémoire',e)}}))};
    APRES.meubles.push(()=>{clearTimeout(pg);pg=setTimeout(()=>{try{purge()}catch(e){console.warn('[Galerie3D] purge matières',e)}},1500)})}
  /* -- d. la fiche -- */
  const cur=()=>{try{return mode==='edit'&&selC&&selC.k!=='t'&&selC.k!=='f'?selC:null}catch(_){return null}};
  const tabs=()=>[...document.querySelectorAll('#erz>.ptabs>button')];
  const fill=()=>{const c=cur(),P=$e('erz');if(!P)return;P.hidden=!c;if(!c)return;mvOp();
    try{$e('erzt').lastChild.nodeValue=(window.pxFurnName?window.pxFurnName(c):'Meuble')}catch(e){signale('fiche du mobilier',e)}
    const op=$e('rzop'),hasM=!!op&&!op.hidden&&[...op.querySelectorAll('label')].some(l=>!l.hidden);$e('erz_none').hidden=hasM;
    const ms=parts(c),has={p:ms.some(m=>roleOf(m,c)==='p'),s:ms.some(m=>roleOf(m,c)==='s')},L=labs(c),T=tabs();
    if(T.length>=4){T[1].querySelector('span').textContent=L[0];T[2].querySelector('span').textContent=L[1];T[0].hidden=!hasM;T[1].hidden=!has.p;T[2].hidden=!has.s;
      const on=T.findIndex(b=>b.classList.contains('on'));if(on<0||T[on].hidden){const f=T.find(b=>!b.hidden);if(f)f.click()}}
    ['p','s'].forEach(x=>{const o=(c.mo&&c.mo[x])||{},m=ms.find(q=>roleOf(q,c)===x),om=m&&(m.metadata.origMat||m.material);
      const t=o.t||'orig';$e('erz_'+x+'t').value=t;if(document.activeElement!==$e('erz_'+x+'c'))$e('erz_'+x+'c').value=o.c||(om?hexOf(om):'#cccccc');
      $e('erz_'+x+'s').value=o.s||(t==='img'?2:t==='leather'?2.5:6);$e('erz_'+x+'sl').hidden=t==='orig'||t==='none';$e('erz_'+x+'r').hidden=!c.mo||!c.mo[x]})};
  window.pxFicheFill=fill;
  APRES.panneau.push(fill);
  const upd=(x,fn)=>{const c=cur();if(!c)return;c.mo=c.mo||{};c.mo[x]=c.mo[x]||{};fn(c.mo[x]);buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}};
  ['p','s'].forEach(x=>{const ci=$e('erz_'+x+'c'),ti=$e('erz_'+x+'t'),si=$e('erz_'+x+'s'),fi=$e('erz_'+x+'if');
    ci.addEventListener('input',()=>upd(x,o=>{o.c=ci.value;if(!o.t)o.t='orig'}));
    ti.onchange=()=>{const v=ti.value;upd(x,o=>{o.t=v});const c=cur();if(v==='img'&&c&&!(c.mo[x]&&c.mo[x].i))fi.click()};
    si.onchange=()=>upd(x,o=>{o.s=Math.max(.5,Math.min(40,+String(si.value).replace(',','.')||2))});
    $e('erz_'+x+'i').onclick=()=>fi.click();
    $e('erz_'+x+'r').onclick=()=>{const c=cur();if(!c||!c.mo)return;delete c.mo[x];if(!Object.keys(c.mo).length)delete c.mo;buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}};
    fi.onchange=e=>{const f=e.target.files[0];e.target.value='';fileImg(f,768,.88,src=>
      upd(x,o=>{o.i=src;o.t='img';if(!o.s)o.s=2;if(!o.c)o.c='#ffffff'}))}});
  $e('erz_del').onclick=()=>{const b=$e('cd');if(b)b.click()};
  $e('erz_dup').onclick=()=>{const c=cur();if(!c)return;const n=JSON.parse(JSON.stringify({...c,_n:undefined}));delete n._n;n.id='c'+Date.now();n.x=+c.x+.6;n.z=+c.z+.6;chairs.push(n);buildChairs();try{selChair(n)}catch(e){signale('fiche du meuble',e)}};
  /* -- e. cubes dans le plan 2D : dessinés à leur place et dans leur couleur ; flèche noire = choisir et déplacer, Suppr = retirer -- */
  const B={sel:null,hov:null,drag:null};window._PXB=B;
  const bvis=()=>PX.lv.mb!==0,blk=()=>!!PX.lk.mb;
  const bpoly=b=>{const w=b.w/200,d=b.d/200,r=+b.ry||0,co=Math.cos(r),si=Math.sin(r);return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,z])=>[b.x+x*co+z*si,b.z-x*si+z*co])};
  const bhit=(X,Y)=>{if(!bvis()||typeof blocks==='undefined')return null;const gx=wx(X),gz=wz(Y),tol=3/PX.v.ps;for(let i=blocks.length-1;i>=0;i--){const b=blocks[i],r=+b.ry||0,co=Math.cos(r),si=Math.sin(r),dx=gx-b.x,dz=gz-b.z,lx=dx*co-dz*si,lz=dx*si+dz*co;if(Math.abs(lx)<=b.w/200+tol&&Math.abs(lz)<=b.d/200+tol)return b}return null};
  const _pf=window.pxFurn;window.pxFurn=function(cx){const r=_pf?_pf.apply(this,arguments):undefined;try{if(typeof blocks==='undefined'||!blocks.length||!bvis())return r;if(!blocks.includes(B.sel))B.sel=null;
    const sh=window.pxFurnShade||{mix:(a)=>a,lum:()=>.5};cx.save();cx.setLineDash([]);cx.lineJoin='round';
    blocks.forEach(b=>{const P=bpoly(b).map(p=>[sx(p[0]),sz(p[1])]),F=b.c||'#d9d9d6',on=b===B.sel||b===selB,hv=b===B.hov;cx.beginPath();P.forEach((p,i)=>cx[i?'lineTo':'moveTo'](p[0],p[1]));cx.closePath();
      cx.fillStyle=F;cx.fill();cx.strokeStyle=sh.lum(F)>.78?'#5c636a':sh.mix(F,'#000',.45);cx.lineWidth=2;cx.stroke();
      /* diagonales légères : on lit « volume » et non « tapis » */cx.beginPath();cx.moveTo(P[0][0],P[0][1]);cx.lineTo(P[2][0],P[2][1]);cx.moveTo(P[1][0],P[1][1]);cx.lineTo(P[3][0],P[3][1]);cx.strokeStyle=sh.lum(F)>.5?'rgba(0,0,0,.18)':'rgba(255,255,255,.3)';cx.lineWidth=1;cx.stroke();
      if(on||hv){cx.beginPath();P.forEach((p,i)=>cx[i?'lineTo':'moveTo'](p[0],p[1]));cx.closePath();if(on){cx.fillStyle='rgba(25,113,194,.12)';cx.fill()}cx.setLineDash(on?[]:[4,3]);cx.strokeStyle='#1971c2';cx.lineWidth=on?2.4:1.8;cx.stroke();cx.setLineDash([])}
      if(on){const t='Cube · '+b.w+' × '+b.d+' × '+b.h+' cm',C=[sx(b.x),sz(b.z)];cx.font='600 11px system-ui,sans-serif';const tw=cx.measureText(t).width;cx.fillStyle='rgba(255,255,255,.9)';cx.fillRect(C[0]-tw/2-4,C[1]+10,tw+8,16);cx.fillStyle='#1971c2';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(t,C[0],C[1]+18)}});
    cx.restore()}catch(e){console.warn('[Galerie3D] cubes 2D',e)}return r};
  const XY=e=>{const r=pxc.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  const plxH=()=>{const p=$e('plx');return !p||p.hidden};
  const moveMesh=b=>{try{if(b._n){b._n.position.x=b.x;b._n.position.z=b.z}if(b._s){b._s.position.x=b.x;b._s.position.z=b.z}}catch(e){signale('cubes',e)}};
  pxc.parentNode.addEventListener('pointerdown',e=>{if(e.target!==pxc||PX.tool!=='sel'||e.button>0||PX.space||plxH())return;const [X,Y]=XY(e);
    try{if(window._PXF&&window._PXF.drag)return}catch(e){signale('sélection',e)}
    if(PX.sel&&PX.ms.length===1&&pxHandles(PX.sel).some(q=>Math.abs(q.X-X)<8&&Math.abs(q.Y-Y)<8))return;
    const b=bhit(X,Y);if(!b){if(B.sel){B.sel=null;pxDraw()}return}
    e.stopPropagation();e.preventDefault();B.sel=b;try{window._PXF.ms=[]}catch(e){signale('sélection',e)}PX.sel=null;PX.ms=[];PX.ss=[];
    if(blk()){try{pxMsg('Calque « Mobilier » verrouillé : ouvrez son cadenas (Calques) pour déplacer les cubes.',true)}catch(e){signale('message du plan',e)}pxDraw();return}
    B.drag={b,gx:wx(X),gz:wz(Y),x:b.x,z:b.z,moved:0};pxAct('Déplacer : cube');try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw()},true);
  addEventListener('pointermove',e=>{const D=B.drag;if(!D)return;e.stopPropagation();const [X,Y]=XY(e),r2=rd2;D.b.x=r2(D.x+wx(X)-D.gx);D.b.z=r2(D.z+wz(Y)-D.gz);D.moved=1;moveMesh(D.b);pxc.style.cursor='move';pxDraw()},true);
  addEventListener('pointerup',()=>{const D=B.drag;if(!D)return;B.drag=null;if(D.moved){try{buildBlocks()}catch(e){signale('cubes',e)}try{if(selB===D.b)fillBlock()}catch(e){signale('fiche du cube',e)}}pxDraw()},true);
  pxc.addEventListener('pointermove',e=>{if(B.drag||PX.mode)return;const b=bhit(e.offsetX,e.offsetY);let ch=null;try{ch=window._PXF&&window._PXF.hov}catch(e){signale('sélection',e)}
    const nb=ch?null:b;if(nb!==B.hov){B.hov=nb;pxDraw()}if(nb){const t=$e('pxftip');if(t){t.textContent='Cube '+nb.w+' × '+nb.d+' cm'+(blk()?' — verrouillé':'');t.style.left=(e.clientX+14)+'px';t.style.top=(e.clientY+16)+'px';t.style.display='block'}if(PX.tool==='sel')pxc.style.cursor=blk()?'not-allowed':'move'}});
  addEventListener('keydown',e=>{if(!B.sel||plxH()||inField(e)||e.ctrlKey||e.metaKey)return;const k=e.key,b=B.sel;
    if(k==='Delete'||k==='Backspace'){if(blk())return;pxAct('Supprimer : cube');blocks=blocks.filter(z=>z!==b);if(selB===b)selB=null;B.sel=null;buildBlocks();try{syncPanel()}catch(e){signale('panneau',e)}}
    else if(k.startsWith('Arrow')){if(blk())return;const s=e.shiftKey?.25:.05,r2=rd2;b.x=r2(b.x+(k==='ArrowLeft'?-s:k==='ArrowRight'?s:0));b.z=r2(b.z+(k==='ArrowUp'?s:k==='ArrowDown'?-s:0));buildBlocks()}
    else if(k==='Escape')B.sel=null;else return;e.preventDefault();e.stopPropagation();pxDraw()},true);
  /* -- f. fauteuil lounge : coussins aux arêtes arrondies (boîte « gonflée » : arrondi de 3,5 cm) -- */
  const rbox=(r,c,w,h,d,rad,x,y,z,mat,rx)=>{const s=BABYLON.MeshBuilder.CreateSphere('rzc',{segments:24,diameter:2,updatable:true},scene),P=s.getVerticesData('position'),N=[];
    const hx=Math.max(.001,w/2-rad),hy=Math.max(.001,h/2-rad),hz=Math.max(.001,d/2-rad);
    for(let i=0;i<P.length;i+=3){const nx=P[i],ny=P[i+1],nz=P[i+2],sg=v=>v>1e-6?1:v<-1e-6?-1:0;
      P[i]=sg(nx)*hx+nx*rad;P[i+1]=sg(ny)*hy+ny*rad;P[i+2]=sg(nz)*hz+nz*rad;N.push(nx,ny,nz)}
    s.setVerticesData('position',P);s.setVerticesData('normal',N);s.refreshBoundingInfo();s.parent=r;s.position.set(x,y,z);if(rx)s.rotation.x=rx;s.material=mat;s.metadata={chair:c,role:'p'};return s};
  const _lf=RZK.lf;RZK.lf=function(r,c){_lf(r,c);try{const ms=r.getChildMeshes(false).filter(m=>m.name==='rzb'&&m.metadata&&m.metadata.chair===c);
    ms.forEach(m=>{const bi=m.getBoundingInfo().boundingBox,e=bi.extendSize,w=e.x*2,h=e.y*2,d=e.z*2;rbox(r,c,w,h,d,Math.min(.035,h*.3),m.position.x,m.position.y,m.position.z,m.material,m.rotation.x);m.dispose()})}catch(e){console.warn('[Galerie3D] coussins',e)}
    r.getChildMeshes(false).forEach(m=>{if(m.metadata&&m.metadata.chair===c&&!m.metadata.role)m.metadata.role='s'})};
  /* rôles explicites des nouveaux meubles (v188) */
  const tagK=(k,pr)=>{const f=RZK[k];RZK[k]=function(r,c){f(r,c);r.getChildMeshes(false).forEach(m=>{if(m.metadata&&m.metadata.chair===c&&!m.metadata.role)m.metadata.role=pr(m,c)?'p':'s'})}};
  tagK('ct',m=>m.name==='rzm');tagK('tv',m=>m.name==='rzb'&&m.getBoundingInfo().boundingBox.extendSize.y<.02&&m.getBoundingInfo().boundingBox.extendSize.x>.3);tagK('tb',m=>m.name==='rzb'&&m.getBoundingInfo().boundingBox.extendSize.y<.02);
  setTimeout(()=>{try{syncPanel()}catch(e){signale('panneau',e)}},0);
}
/* ===== v190 : ouvrir un projet repart des réglages par défaut pour tout ce que le fichier ne précise pas
   (sinon titre, présentation, hauteur des murs, toit, mobilier… du projet précédent restaient) ===== */
{const S_DEF=JSON.stringify(S),SF_DEF=JSON.stringify(SF);
  /* fichier qui n'est pas une exposition (liste de nombres, de textes…) : refusé avant de toucher à l'exposition ouverte */
  const objs=a=>Array.isArray(a)&&a.every(x=>x&&typeof x==='object'&&!Array.isArray(x));
  OUVRIR.verifier=j=>{const nw=Array.isArray(j)?j:j&&j.works;if(!Array.isArray(nw))return null;
   if(!objs(nw)||(!Array.isArray(j)&&['chairs','blocks','texts'].some(k=>j[k]!=null&&!objs(j[k]))))throw 0;
   /* tout ou rien : si le chargement échoue en cours de route, l'exposition ouverte est remise comme avant */
   const bk={S:JSON.stringify(S),SF:JSON.stringify(SF),works,chairs,blocks,texts};
   return ()=>{try{Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,JSON.parse(bk.S));Object.keys(SF).forEach(k=>delete SF[k]);Object.assign(SF,JSON.parse(bk.SF));
     works=bk.works;chairs=bk.chairs;blocks=bk.blocks;texts=bk.texts;sel=null;rebuildAll();buildWorks();syncPanel()}catch(e){console.warn('[Galerie3D] retour à l’exposition précédente',e)}}};
  OUVRIR.completer=j=>{if(!j||Array.isArray(j)||!Array.isArray(j.works))return j;const d=JSON.parse(S_DEF);
    if(j.S)Object.keys(S).forEach(k=>{if(!(k in j.S)){if(k in d)S[k]=d[k];else delete S[k]}});
    if(!j.SF){Object.keys(SF).forEach(k=>delete SF[k]);Object.assign(SF,JSON.parse(SF_DEF))}
    return Array.isArray(j.chairs)?j:Object.assign({},j,{chairs:[]})}}
/* v190 : toit — les matières créées à chaque reconstruction sans servir (lumière, verrière, ciel, ombre, joints : options désactivées) restaient en mémoire ; on libère celles qu'aucun objet n'utilise, sauf celles gardées en cache */
TOIT.matieres=before=>{const keep=new Set(),add=o=>{try{if(o instanceof Map)o.forEach(x=>keep.add(x));else if(o)Object.values(o).forEach(x=>keep.add(x))}catch(e){signale('matières',e)}};
    [typeof WM!=='undefined'&&WM,typeof WFMs!=='undefined'&&WFMs,typeof WGMs!=='undefined'&&WGMs,typeof WAM!=='undefined'&&WAM,typeof IM2!=='undefined'&&IM2,typeof CM!=='undefined'&&CM,typeof NM!=='undefined'&&NM,typeof RZM!=='undefined'&&RZM,typeof CTM!=='undefined'&&CTM,typeof TBM!=='undefined'&&TBM].forEach(add);
    scene.meshes.forEach(m=>{const t=m.material;if(t){keep.add(t);(t.subMaterials||[]).forEach(x=>keep.add(x))}const md=m.metadata;if(md&&typeof md==='object')Object.values(md).forEach(v=>{if(v instanceof BABYLON.Material)keep.add(v)})});
    scene.materials.filter(m=>!before.has(m)&&!keep.has(m)).forEach(m=>{try{m.dispose(false,true)}catch(e){signale('libération de mémoire',e)}})};
/* Toits adaptés au plan : un toit en pente, une voûte ou des caissons demandent un plan simple (sans mur rentrant, 8 côtés au plus, assez proche d'un rectangle).
   Plafonds plats, verrière et puits de lumière suivent toutes les formes. Renvoie '' si le toit convient, sinon la raison, en clair. */
function toitRefuse(t){const LIB=['none','flat','light','glass','cat','catoct'];if(!GE||S.solid||LIB.includes(t))return '';const P=GE.pts,n=P.length,aire=Q=>Math.abs(aireP(Q)),
    xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),A=aire(P);
  if(t==='lantern'){const cx=(x0+x1)/2,cz=(z0+z1)/2;return P.every(p=>ptIn(cx+(p[0]-cx)*.52,cz+(p[1]-cz)*.52,P))?'':'le lanterneau central sortirait des murs'}
  const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),Q=[...P].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),demi=L=>{const h=[];L.forEach(p=>{while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)});h.pop();return h},env=[...demi(Q),...demi(Q.reverse())];
  if(A<aire(env)*.98)return 'le plan a des murs rentrants';
  const coins=P.filter((b,i)=>{const a=P[(i+n-1)%n],c=P[(i+1)%n],u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]];return Math.abs(Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]))>.05}).length;
  if(coins>8)return 'le plan a trop de côtés ou des murs arrondis';
  return A<(x1-x0)*(z1-z0)*(t==='coffer'?.97:.7)?'le plan est trop éloigné d’un rectangle':''}
/* Menu « Forme du toit » : les toits inadaptés n'y sont plus. Un toit déjà choisi (ancien fichier, plan modifié ensuite) est gardé, avec un avertissement. */
function limiterToits(){const e=document.getElementById('rft'),d=document.getElementById('rfdesc');if(!e||!GE)return;const t=(S.roof&&S.roof.t)||'none',abs=[];let pq='';
  [...e.options].forEach(o=>{const r=toitRefuse(o.value),cache=!!r&&o.value!==t;if(o.disabled!==cache)o.disabled=o.hidden=cache;if(r&&!o.value.match(/^(pyr|dome|vaultp)$/)){abs.push(o.textContent.trim());pq=pq||r}});
  let n=document.getElementById('rflim');if(!n&&d){n=document.createElement('p');n.id='rflim';n.style.cssText='margin:0 0 4px;font-size:12.5px;line-height:1.4;color:#8a5a00';d.after(n)}
  if(!n)return;const ici=toitRefuse(t);n.hidden=!abs.length;n.textContent=ici?'Ce toit convient mal : '+ici+'. Un plafond plat, une verrière ou un puits de lumière suivra mieux les murs.':abs.length?'Non proposés, car '+pq+' : '+abs.filter((x,i)=>abs.indexOf(x)===i).join(', ')+'.':''}
/* Raccord murs → toit : ce qui manque entre le haut des murs et la toiture. Une seule fonction pour toutes les formes de toit :
   1. pignons : le mur monte jusqu'à la pente (même matière, texture continue) ; au-dessus d'un bandeau vitré, le vitrage monte jusqu'à la pente ;
   2. rive : couvre l'épaisseur des murs et déborde de 6 cm dehors, bord de toit épais ;
   3. dedans : joint fin et ombre douce au lieu d'un trait noir ; cornière sous les toits en pente.
   Renvoie les objets créés ; matières gardées en cache (MT), murs exceptés (matière du mur). */
const MT={};
function raccord(){const R=Object.assign({t:'none',r:1.5,c:'#e8e8e6',st:'none',bd:0},S.roof||{}),t=R.t,out=[];if(!GE||S.solid||t==='none')return out;
  const pts=GE.pts,n=pts.length,xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),along=(x1-x0)>=(z1-z0),
    v0=along?z0:x0,v1=along?z1:x1,vc=(v0+v1)/2,T=(v1-v0)/2||1,rise=Math.max(.2,+R.r||1.5),hall=t==='cathall',cat=t==='cat'||t==='catoct';
  let base=h+(cat?0:Math.max(0,+R.bd||0)),Y=null;/* Y : dessous de la couverture en fonction de la position dans la largeur */
  if(hall){const k=HALW[R.hw||'f']||.48,H=2*T*Math.max(0,Math.min(.4,R.hr==null?.12:+R.hr));base=h+Math.max(0,Math.min(3,R.cl==null?1.2:+R.cl));const yo=.18*k+.04*k+(.08*k+.02)/2+.03;Y=v=>base+H*(1-Math.abs(v-vc)/T)+yo}
  else if(['gable','truss','gablegl'].includes(t))Y=v=>base+rise*(1-Math.abs(v-vc)/T);
  else if(t==='shed')Y=v=>base+rise*(v-v0)/(2*T);
  else if(t==='vault')Y=v=>base+rise*Math.sqrt(Math.max(0,1-((v-vc)/T)**2));
  const vitre=base>h+.05,plat=!Y;if(plat)Y=()=>base;
  /* contours décalés vers l'extérieur, angles en onglet */
  const N=pts.map((p,i)=>{const q=pts[(i+1)%n],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1;let a=(q[1]-p[1])/L,b=-(q[0]-p[0])/L;if(ptIn((p[0]+q[0])/2+a*.05,(p[1]+q[1])/2+b*.05,pts)){a=-a;b=-b}return [a,b]}),
    dec=o=>pts.map((p,i)=>{const a=N[(i+n-1)%n],b=N[i],d=1+a[0]*b[0]+a[1]*b[1],k=d>.2?o/d:o;return [p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]}),
    O1=dec(.2),O2=dec(.26),mix=mixP,at=(q,y)=>[q[0],y,q[1]];
  /* petit constructeur de surfaces : chaque face est tournée vers la direction D */
  const F=()=>{const ps=[],ix=[],nm=[],uv=[];return {f(P,D,U){const u=P[1].map((x,i)=>x-P[0][i]),w=P[2].map((x,i)=>x-P[0][i]);let c=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...c);
      if(l<1e-7){const w2=P[3].map((x,i)=>x-P[0][i]);c=[w[1]*w2[2]-w[2]*w2[1],w[2]*w2[0]-w[0]*w2[2],w[0]*w2[1]-w[1]*w2[0]];l=Math.hypot(...c);if(l<1e-7)return}
      const sg=c[0]*D[0]+c[1]*D[1]+c[2]*D[2]<0?-1:1,o=ps.length/3;P.forEach((p,i)=>{ps.push(...p);nm.push(...c.map(x=>x*sg/l));uv.push(...(U?U[i]:[0,0]))});ix.push(...(sg<0?[o,o+1,o+2,o,o+2,o+3]:[o,o+2,o+1,o,o+3,o+2]))},
    fin(nom,mat,ombre){if(!ps.length)return;const m=new BABYLON.Mesh(nom,scene),vd=new BABYLON.VertexData();vd.positions=ps;vd.indices=ix;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);m.material=mat;m.isPickable=false;m.receiveShadows=!!ombre;out.push(m)}}};
  const peint=c=>MT[c]||(MT[c]=(()=>{const m=pbr(c,.7,.1);m.maxSimultaneousLights=12;return m})()),stC=hall?(R.hc||'#2a2d31'):R.sc||defStC(R),
    ombre=MT.ombre||(MT.ombre=(()=>{const c=cnv(4,64),g=c.getContext('2d');for(let y=0;y<64;y++){g.fillStyle='rgba(0,0,0,'+Math.pow(1-y/63,1.8).toFixed(3)+')';g.fillRect(0,y,4,1)}const m=new BABYLON.StandardMaterial('rombre',scene),x=new BABYLON.Texture(c.toDataURL(),scene);x.hasAlpha=true;x.wrapU=x.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;
      m.diffuseTexture=x;m.useAlphaFromDiffuseTexture=true;m.diffuseColor=m.specularColor=m.emissiveColor=BABYLON.Color3.Black();m.disableLighting=true;m.alpha=.34;m.disableDepthWrite=true;return m})()),
    verre=hall&&CTM.cg||MT.verre||(MT.verre=(()=>{const m=new BABYLON.StandardMaterial('rverre',scene);m.disableLighting=true;m.emissiveColor=new BABYLON.Color3(.97,.98,1);m.backFaceCulling=false;return m})());
  const DC={},kh=SKH(),Hh=Math.max(.5,h-kh),V1=y=>(y-kh)/Hh,rive=F(),trait=F(),shade=F(),vit=F(),men=F();let cum=0;
  pts.forEach((p,i)=>{const j=(i+1)%n,q=pts[j],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.02)return;const nx=N[i][0],nz=N[i][1],D=[-nx,0,-nz],E=[nx,0,nz],d=[(q[0]-p[0])/L,(q[1]-p[1])/L],v=k=>{const m=mix(p,q,k);return along?m[1]:m[0]};
    /* découpe : faîtage, et 24 morceaux sous une voûte */
    const K=[0,1],va=v(0),vb=v(1);if(t==='vault'&&Math.abs(vb-va)>.05)for(let k=1;k<24;k++)K.push(k/24);if((va-vc)*(vb-vc)<0)K.push((vc-va)/(vb-va));K.sort((a,b)=>a-b);
    const y=k=>Y(v(k)),wi=GE.gapI>=0&&i>GE.gapI-1?i+1:i,wl=(GE.E[wi]||{}).wl||L,haut=Math.max(...K.map(y))-base,mur=!vitre&&haut>.03?F():null;
    for(let s=0;s+1<K.length;s++){const a=K[s],b=K[s+1];if(b-a<1e-5)continue;const ya=y(a),yb=y(b),A=mix(p,q,a),B=mix(p,q,b),ua=(cum+a*L)/wl,ub=(cum+b*L)/wl,Ao=mix(O1[i],O1[j],a),Bo=mix(O1[i],O1[j],b);
      if(mur){const U=[[ua,V1(h)],[ub,V1(h)],[ub,V1(yb)],[ua,V1(ya)]];mur.f([at(A,h),at(B,h),at(B,yb),at(A,ya)],D,U);mur.f([at(Ao,h),at(Bo,h),at(Bo,yb),at(Ao,ya)],E,U)}
      if(vitre&&haut>.03){const G=hall?dec1(.08):pts;vit.f([at(mix(G[i],G[j],a),base-.03),at(mix(G[i],G[j],b),base-.03),at(mix(G[i],G[j],b),yb),at(mix(G[i],G[j],a),ya)],D)}
      if(!plat){const Ar=mix(O2[i],O2[j],a),Br=mix(O2[i],O2[j],b),e=.06,r=.08,UP=[0,1,0],DN=[0,-1,0];
        rive.f([at(A,ya+e),at(B,yb+e),at(Br,yb+e),at(Ar,ya+e)],UP);rive.f([at(Ar,ya-r),at(Br,yb-r),at(Br,yb+e),at(Ar,ya+e)],E);rive.f([at(Ao,ya-r),at(Bo,yb-r),at(Br,yb-r),at(Ar,ya-r)],DN);
        if(vitre)rive.f([at(A,ya-.002),at(B,yb-.002),at(Bo,yb-.002),at(Ao,ya-.002)],DN)}
      /* dedans : cornière de 4 cm sous un toit en pente, joint d'ombre de 1,5 cm sous un plafond plat */
      const g=plat?.015:.04,I=o=>{const X=dec1(o);return [mix(X[i],X[j],a),mix(X[i],X[j],b)]},[Ai,Bi]=I(plat?-.006:-.04),[As,Bs]=I(-.004);
      trait.f([at(Ai,ya-g),at(Bi,yb-g),at(Bi,yb),at(Ai,ya)],D);trait.f([at(A,ya-g),at(B,yb-g),at(Bi,yb-g),at(Ai,ya-g)],[0,-1,0]);
      if(!vitre)shade.f([at(As,ya-g-.085),at(Bs,yb-g-.085),at(Bs,yb-g),at(As,ya-g)],D,[[0,0],[1,0],[1,1],[0,1]])}
    if(mur)mur.fin('pignon',wmat(wi),true);
    /* meneaux du vitrage de pignon, alignés sur ceux du bandeau */
    if(vitre&&haut>.03){const c=Math.max(1,Math.round(L/(hall?1.25:1.4))),w=.0175;for(let k=0;k<=c;k++){const u=Math.max(w/L,Math.min(1-w/L,k/c)),yt=y(u);if(yt-base<.06)continue;const M=mix(...(hall?[dec1(.08)[i],dec1(.08)[j]]:[p,q]),u),a=[M[0]-d[0]*w-nx*w*2,M[1]-d[1]*w-nz*w*2],b=[M[0]+d[0]*w-nx*w*2,M[1]+d[1]*w-nz*w*2],a2=[a[0]+nx*w*2,a[1]+nz*w*2],b2=[b[0]+nx*w*2,b[1]+nz*w*2];
      men.f([at(a,base),at(b,base),at(b,yt),at(a,yt)],D);men.f([at(a,base),at(a2,base),at(a2,yt),at(a,yt)],[-d[0],0,-d[1]]);men.f([at(b,base),at(b2,base),at(b2,yt),at(b,yt)],[d[0],0,d[1]])}}
    /* appui sous le bandeau vitré : couvre le dessus du mur */
    if(vitre&&!hall){rive.f([at(p,h+.02),at(q,h+.02),at(O2[j],h+.02),at(O2[i],h+.02)],[0,1,0]);rive.f([at(O2[i],h-.03),at(O2[j],h-.03),at(O2[j],h+.02),at(O2[i],h+.02)],E)}
    /* halle : poteau d'angle, ferme le jour entre deux bandeaux vitrés */
    if(hall&&vitre){const G=dec1(.02)[i],H=dec1(.12)[i],w=.05,q4=[[G[0]-w,G[1]-w],[G[0]+w,G[1]-w],[G[0]+w,G[1]+w],[G[0]-w,G[1]+w]].map(c=>[c[0]+(H[0]-G[0])/2,c[1]+(H[1]-G[1])/2]);[[0,-1],[1,0],[0,1],[-1,0]].forEach((dd,k)=>{const a=q4[k],b=q4[(k+1)%4];men.f([at(a,h),at(b,h),at(b,y(0)),at(a,y(0))],[dd[0],0,dd[1]])})}
    cum+=L});
  function dec1(o){return DC[o]||(DC[o]=dec(o))}
  rive.fin('rive',peint(stC),true);trait.fin('cornière',peint(plat?'#4a4a4c':stC));shade.fin('ombre-haut',ombre);vit.fin('pignon-vitre',verre);men.fin('meneaux',peint(stC));return out}
/* Finitions du toit : dernière étape de buildRoof (après chaque buildRoom et à chaque changement de toit).
   R5 (audit Babylon) : murs, sol, plinthes, gorges et toit sont reconstruits, jamais déplacés ; leur position est figée et Babylon ne la recalcule plus à chaque image. */
{const figer=n=>{if(!n.freezeWorldMatrix||n.isDisposed()||n.billboardMode)return;/* halos des lampes : ils se tournent vers la caméra, à ne pas figer */n.freezeWorldMatrix();n.getChildMeshes(false).forEach(figer)};
 /* Avec un toit, chaque ouverture garde 10 cm de mur au-dessus : linteau sur l'ouverture de la pièce ; les fenêtres s'arrêtent 10 cm sous le haut du mur (buildRoom).
    Le linteau a la matière du mur voisin, texture à la même échelle ; rangé dans room, il est reconstruit avec la salle. */
 let lint=[];
 const linteau=on=>{lint.forEach(m=>{if(!m.isDisposed())m.dispose()});room=room.filter(m=>!lint.includes(m));lint=on?raccord():[];room.push(...lint);const g=GE.gap;if(!on||!g||S.solid)return;
  const wi=Math.max(0,GE.gapI-1),L=(GE.E[wi]||{}).wl||g.W,Hh=Math.max(.5,h-SKH()),v0=1-.1/Hh,face=new BABYLON.Vector4(0,v0,g.W/L,1),bout=new BABYLON.Vector4(0,v0,.2/L,1),plat=new BABYLON.Vector4(0,0,g.W/L,.2/Hh);
  const b=Box({width:g.W,height:.1,depth:.2,faceUV:[face,face,bout,bout,plat,plat]},'linteau'),n=g.e.n;b.position.set(g.e.m[0]+g.e.d[0]*g.a-n[0]*.1,h-.05,g.e.m[1]+g.e.d[1]*g.a-n[1]*.1);b.rotation.y=Math.atan2(-n[0],-n[1]);
  b.material=wmat(wi);b.isPickable=false;b.receiveShadows=true;room.push(b);lint.push(b)};
 TOIT.finitions=()=>{if(!GE)return;try{limiterToits()}catch(e){console.warn('[Galerie3D] toits proposés',e)}
  const on=!!(S.roof&&S.roof.t&&S.roof.t!=='none');
  if(GE.rOn!==on&&(GE.WIN||[]).length){rebuildAll();return}/* toit mis ou enlevé : le haut des fenêtres change ; la salle refaite rappelle buildRoof */
  try{linteau(on);[...room,...roofN].forEach(figer)}catch(e){console.warn('[Galerie3D] raccord du toit',e)}}}

/* ===== 40. Grandes photos : la mémoire suit la distance, sans changer l'image =====
   Une texture contient l'image et ses niveaux réduits de moitié en moitié (mipmaps). De loin, la carte graphique ne lit que les
   petits niveaux : les grands occupent la mémoire pour rien (41 Mo pour une photo de 3200 × 2400). Ici on retire les niveaux
   qui ne peuvent pas être lus de là où l'on est. Les niveaux gardés sont recopiés tels quels, dans la carte graphique : aucune image
   n'est refabriquée. En s'approchant (ou en partant vers une œuvre), l'original est relu à l'avance, puis échangé en une fois.
   Niveau n = n moitiés retirées ; 0 = pleine définition.
   it.niv, it.plein : niveau et taille d'origine, notés sur la texture interne de Babylon. */
{const gl=eng._gl,ACTIF=eng.webGLVersion>=2&&!!gl,MIN=512,COTE=1024;/* on garde au moins 512 px ; une image de moins de 1024 px n'est pas touchée */
 let gen=0,arret=!ACTIF;const charge=new Set(),echec=new Map();
 /* une taille qui ne se divise pas exactement (3200 × 2133) décale le mélange entre deux niveaux : on accepte 0,1 % au plus */
 const juste=(v,n)=>1-(v>>n)*2**n/v<=.001;
 const nMax=it=>{const [w,h]=it.plein,g=Math.max(w,h);let n=0;while((g>>(n+1))>=MIN&&juste(w,n+1)&&juste(h,n+1))n++;return g<COTE?0:n};
 /* pose une texture WebGL dans la texture interne it, à la place de la sienne ; Babylon remet ensuite ses réglages (bords, finesse) */
 const poser=(it,tex,n)=>{const old=it._hardwareTexture.underlyingResource;eng.unbindAllTextures();it._hardwareTexture.set(tex);if(old&&old!==tex)gl.deleteTexture(old);
   it._cachedWrapU=it._cachedWrapV=it._cachedWrapR=it._cachedAnisotropicFilteringLevel=null;it.niv=n;it.width=Math.max(1,it.plein[0]>>n);it.height=Math.max(1,it.plein[1]>>n);
   /* une texture réduite ne doit pas servir à un autre objet qui demanderait la même image : elle n'est plus retrouvable par son adresse */
   it._originalUrl=it.adr;it.url=n?'reduite:'+it.uniqueId:it.adr};
 /* copie les niveaux n et suivants de it dans une nouvelle texture ; null si la carte graphique refuse */
 const copier=(it,n)=>{const de=it.niv,W=Math.max(1,it.plein[0]>>n),H=Math.max(1,it.plein[1]>>n),nb=Math.floor(Math.log2(Math.max(W,H)))+1,src=it._hardwareTexture.underlyingResource;
   const fb=gl.createFramebuffer(),lu=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING),t=gl.createTexture(),f=eng._getSamplingParameters(it.samplingMode,true);let bon=true;
   eng.unbindAllTextures();gl.bindTexture(gl.TEXTURE_2D,t);while(gl.getError()&&!gl.isContextLost());gl.texStorage2D(gl.TEXTURE_2D,nb,eng._getRGBABufferInternalSizedFormat(it.type,it.format,false),W,H);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f.mag);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f.min);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
   for(let i=0;i<nb&&bon;i++){gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,src,n-de+i);if(i===0)bon=gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
     if(bon)gl.copyTexSubImage2D(gl.TEXTURE_2D,i,0,0,0,0,Math.max(1,W>>i),Math.max(1,H>>i))}
   if(gl.getError())bon=false;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,lu);gl.deleteFramebuffer(fb);gl.bindTexture(gl.TEXTURE_2D,null);if(!bon){gl.deleteTexture(t);return null}return t};
 const reduire=(it,n)=>{const t=copier(it,n);if(t)poser(it,t,n);else if(!gl.isContextLost()){arret=true;console.warn('[Galerie3D] grandes photos : allègement impossible sur cet appareil')}};
 /* relit l'original et rend les niveaux manquants, jusqu'à n */
 const recharger=(it,n)=>{const g=gen,i=new Image;charge.add(it);BABYLON.Tools.SetCorsBehavior(it.adr,i);i.src=it.adr;
   i.decode().then(()=>{if(g!==gen||!it._hardwareTexture||!it.niv)return;const tmp=eng.createTexture(it.adr,false,it.invertY,null,it.samplingMode,null,null,i,null,it.format);
     tmp.niv=0;tmp.plein=[tmp.width,tmp.height];let t=null;if(tmp.width===it.plein[0]&&tmp.height===it.plein[1]){t=n?copier(tmp,n):tmp._hardwareTexture.underlyingResource;if(t&&!n)tmp._hardwareTexture.set(null)}
     tmp.dispose();if(t){poser(it,t,n);echec.delete(it)}else echec.set(it,performance.now())}).catch(e=>{if(g===gen){echec.set(it,performance.now());console.warn('[Galerie3D] photo non relue, nouvel essai dans 5 s',e)}}).finally(()=>charge.delete(it))};
 /* le plus petit niveau lisible à la distance d. À l'écran, un mètre vu à la distance d ne dépasse jamais f/(d·cos²θ) pixels, θ étant l'angle
    du coin de l'image : vrai quelle que soit la direction du regard. Le niveau n suffit tant qu'il a au moins autant de points ; 1,1 = marge */
 const optique=()=>{const T=Math.tan(Math.min(cam.fov,FOVT||cam.fov)/2),H=Math.max(eng.getRenderHeight(),$('c').clientHeight/BASE),a=eng.getAspectRatio(cam)||1.6;return 1.1*H/2/T*(1+T*T*(1+a*a))};
 const niveau=(dens,d,F)=>Math.max(0,Math.floor(Math.log2(dens*Math.max(.05,d)/F)));
 /* place la plus proche de l'œuvre, vue d'un point : distance à la boîte qui l'entoure */
 const dist=(b,x,y,z)=>Math.hypot(Math.max(b.minimumWorld.x-x,0,x-b.maximumWorld.x),Math.max(b.minimumWorld.y-y,0,y-b.maximumWorld.y),Math.max(b.minimumWorld.z-z,0,z-b.maximumWorld.z));
 const besoins=()=>{const F=optique(),c=cam.position,R=new Map();
   for(const k of works){const t=TX[k.id],it=t&&t._texture;if(!it||!it.isReady||!it._hardwareTexture||it._useSRGBBuffer||!it.url)continue;
     if(!it.plein){it.adr=it.url;it.plein=[it.width,it.height];it.niv=0;it.vu=0}
     let r=R.get(it);if(!r)R.set(it,r={it,nb:0,juste:99,vite:99,large:99});r.nb++;
     const m=k.wall>=0&&k._r&&!k._r.isDisposed()&&k._r.getChildMeshes(true).find(q=>q.material&&q.material.albedoTexture===t);if(!m)continue;/* pas accrochée : invisible */
     m.computeWorldMatrix();const b=m.getBoundingInfo().boundingBox,s=k.sc||1,dens=Math.min(it.plein[0]/(k.w/100*s),it.plein[1]/(k.h/100*s));
     let d=dist(b,c.x,c.y,c.z);if(goal)d=Math.min(d,dist(b,goal.x,viewY||c.y,goal.z));
     r.juste=Math.min(r.juste,niveau(dens,d,F));r.vite=Math.min(r.vite,niveau(dens,d*.8,F));r.large=Math.min(r.large,niveau(dens,d*.65,F))}
   /* image partagée avec un autre objet (chant d'une œuvre ronde…) : pleine définition */
   for(const r of R.values()){const x=r.it._references>r.nb?0:nMax(r.it);r.vite=Math.min(r.vite,x);r.large=Math.min(r.large,x)}return [...R.values()]};
 /* juste : niveau suffisant ici même ; vite et large : le même calcul 20 % et 35 % plus près, pour relire avant d'en avoir besoin */
 /* un échange au plus par passage, pour ne pas faire sauter l'image. vite : à relire dès que ce niveau manque ; large : réduit seulement après 4 s sans besoin */
 const passage=()=>{if(arret||gl.isContextLost())return;const n=performance.now(),L=besoins();let fait=false;
   L.filter(r=>r.it.niv>r.vite&&!charge.has(r.it)&&!(n-echec.get(r.it)<5000)).sort((a,b)=>(b.it.niv-b.vite)-(a.it.niv-a.vite)).slice(0,Math.max(0,2-charge.size)).forEach(r=>recharger(r.it,r.vite?r.large:0));
   for(const r of L){const it=r.it;if(it.niv>=r.large){it.t0=0;continue}if(charge.has(it))continue;if(!it.t0)it.t0=n;if(!fait&&(!it.vu||n-it.t0>4000)){reduire(it,r.large);it.vu=1;it.t0=0;fait=true}}};
 let der=0;scene.onAfterRenderObservable.add(()=>{const n=performance.now();if(n-der<100)return;der=n;passage()});
 /* carte graphique réinitialisée par le système : Babylon relit les originaux, on repart de la pleine définition */
 eng.onContextLostObservable.add(()=>{gen++;charge.clear()});
 eng.onContextRestoredObservable.add(()=>{for(const id in TX){const it=TX[id]._texture;if(it&&it.plein){it.url=it.adr;it.niv=0;it.vu=0;it.width=it.plein[0];it.height=it.plein[1]}}});
 window._photos={passage,besoins,etat:()=>Object.keys(TX).map(id=>{const it=TX[id]._texture;return it&&it.plein?{id,n:it.niv,w:it.width,h:it.height,plein:it.plein,mo:it.width*it.height*4*4/3/1e6}:{id}}),
   arreter:v=>{arret=v||!ACTIF},charge,reduire,recharger}}

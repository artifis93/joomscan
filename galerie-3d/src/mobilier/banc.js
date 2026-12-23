/* -- 7b. v144 : banc contemporain en cuir — longueur, profondeur, hauteur, épaisseur du coussin, revêtement, couleur et piètement réglables -- */
RZC.bk={v:'noir',vs:{noir:['#141414','Noir'],cognac:['#7a3f1d','Cognac'],taupe:['#7d7166','Taupe'],gris:['#55565a','Gris anthracite'],creme:['#dccfb8','Crème'],bleu:['#1e2a44','Bleu nuit'],vert:['#25402f','Vert bouteille'],bordeaux:['#5a1a22','Bordeaux']},fr:{noir:'Acier noir mat',laiton:'Laiton',chrome:'Chrome',inox:'Inox brossé'},L:1.6};
const BK_T={grain:'Cuir grainé',lisse:'Cuir lisse',nubuck:'Nubuck (daim)',tissu:'Tissu chiné',velours:'Velours'};
const BKD={D:.40,H:.47,T:.09};
/* grain de cuir : cellules irrégulières (Voronoï raccordable), plis doux ; relief et légères nuances de teinte */
function bkGrain(){return rzMat('bkGrain',()=>{const S=512,G=44,cs=S/G,R=rzRand(11),px=new Float32Array(G*G),py=new Float32Array(G*G);
  for(let i=0;i<G*G;i++){px[i]=((i%G)+.12+.76*R())*cs;py[i]=(((i/G)|0)+.12+.76*R())*cs}
  const W=rzN(S,3,4),F=rzN(S,4,40),H=new Float32Array(S*S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const k0=y*S+x,wx=x+(F[k0]-.5)*7,wy=y+(F[(k0+S*97)%(S*S)]-.5)*7,gx=Math.floor(wx/cs),gy=Math.floor(wy/cs);let f1=1e9,f2=1e9;
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){let cx=gx+i,cy=gy+j,ox=0,oy=0;if(cx<0){cx+=G;ox=-S}else if(cx>=G){cx-=G;ox=S}if(cy<0){cy+=G;oy=-S}else if(cy>=G){cy-=G;oy=S}
      const k=cy*G+cx,dx=px[k]+ox-wx,dy=py[k]+oy-wy,d=dx*dx+dy*dy;if(d<f1){f2=f1;f1=d}else if(d<f2)f2=d}
    const e=Math.min(1,(Math.sqrt(f2)-Math.sqrt(f1))/cs*2.4),t=e*e*(3-2*e),fold=Math.max(0,1-Math.abs(W[k0]-.5)*9);H[k0]=Math.max(0,Math.min(1,t*.85+(F[k0]-.5)*.12-fold*.22+.08))}
  return {a:gry(S,H,214,255),n:nrm(gry(S,H,0,255),2.4)}})}
function bkFine(){return rzMat('bkFine',()=>{const S=256,H=rzN(S,4,48);return {a:gry(S,H,226,255),n:nrm(gry(S,H,0,255),1.1)}})}
function bkMat(t,hex){return rzMat('bk|'+t+'|'+hex,()=>{const tile=.15,k=1/tile;
  if(t==='tissu')return fmMat(hex,'fabric',false,null,7);
  let m;
  if(t==='grain'||t==='lisse'){const g=bkGrain();m=rzP(hex,t==='grain'?.44:.3,0);m.albedoTexture=TT(g.a,k,k);m.bumpTexture=TT(g.n,t==='grain'?k:k*.6,t==='grain'?k:k*.6);m.bumpTexture.level=t==='grain'?.6:.12;
    m.clearCoat.isEnabled=true;m.clearCoat.intensity=t==='grain'?.28:.55;m.clearCoat.roughness=t==='grain'?.36:.18}
  else{const f=bkFine();m=rzP(hex,t==='nubuck'?.92:.8,0);m.albedoTexture=TT(f.a,k*2,k*2);m.bumpTexture=TT(f.n,k*3,k*3);m.bumpTexture.level=t==='nubuck'?.25:.35;
    m.sheen.isEnabled=true;m.sheen.intensity=t==='velours'?1:.45;const c=col(hex);m.sheen.color=new BABYLON.Color3(Math.min(1,c.r*1.6+.25),Math.min(1,c.g*1.6+.25),Math.min(1,c.b*1.6+.25))}
  return m})}
function bkFrame(f){return f==='noir'?rzMat('bkfn',()=>rzP('#19191b',.55,.55)):f==='inox'?rzMat('bkfi',()=>{const q=rzP('#c4c7cb',.34,1);const fn=bkFine();q.bumpTexture=TT(fn.n,40,1);q.bumpTexture.level=.15;return q}):rzFrame(f)}
const bkOak=()=>rzMat('bkoak',()=>{const q=rzP('#c69c6d',.5,0);const f=bkFine();q.albedoTexture=TT(f.a,30,2);return q});
/* pavé à bords arrondis : normales exactes, UV en mètres, léger bombé du dessus */
function bkRBox(r,c,W,Ht,D,R,mat,y0,crown){const hx=W/2,hy=Ht/2,hz=D/2;R=Math.min(R,hy*.98,hz*.98,hx*.98);const P=[],N=[],U=[],I=[],h=[hx,hy,hz],n=5;
  const ax=hh=>{const m=Math.max(1,Math.ceil(2*(hh-R)/.05)),a=[];for(let i=0;i<=n;i++)a.push(-hh+R*(1-Math.cos(i/n*Math.PI/2)));for(let i=1;i<m;i++)a.push(-(hh-R)+2*(hh-R)*i/m);for(let i=n;i>=0;i--)a.push(hh-R*(1-Math.cos(i/n*Math.PI/2)));return a};
  const A=[ax(hx),ax(hy),ax(hz)],cr=(x,z)=>crown*Math.max(0,1-Math.pow(x/(hx-R*.5),4))*Math.max(0,1-Math.pow(z/(hz-R*.5),4));
  [[0,1,1,2],[0,-1,2,1],[1,1,2,0],[1,-1,0,2],[2,1,0,1],[2,-1,1,0]].forEach(([f,sg,ua,va])=>{const b=P.length/3,au=A[ua],av=A[va];
    for(let j=0;j<av.length;j++)for(let i=0;i<au.length;i++){const v=[0,0,0];v[f]=sg*h[f];v[ua]=au[i];v[va]=av[j];
      const inn=v.map((q,k)=>Math.max(-(h[k]-R),Math.min(h[k]-R,q))),d=v.map((q,k)=>q-inn[k]),l=Math.hypot(...d);let nn,p;
      if(l>1e-9){nn=d.map(q=>q/l);p=inn.map((q,k)=>q+nn[k]*R)}else{nn=[0,0,0];nn[f]=sg;p=v}
      if(f===1&&sg>0)p[1]+=cr(p[0],p[2]);
      P.push(p[0],p[1]+y0+hy,p[2]);N.push(...nn);U.push(f===0?p[2]:p[0],f===1?p[2]:p[1])}
    const nu=au.length;for(let j=0;j<av.length-1;j++)for(let i=0;i<nu-1;i++){const a=b+j*nu+i;I.push(a,a+1,a+nu+1,a,a+nu+1,a+nu)}});
  const tmp=[];BABYLON.VertexData.ComputeNormals(P,I,tmp);let dot=0;for(let k=0;k<N.length;k+=3)dot+=tmp[k]*N[k]+tmp[k+1]*N[k+1]+tmp[k+2]*N[k+2];
  if(dot<0)for(let k=0;k<I.length;k+=3){const q=I[k+1];I[k+1]=I[k+2];I[k+2]=q}
  if(crown){const n2=[];BABYLON.VertexData.ComputeNormals(P,I,n2);for(let k=0;k<N.length;k+=3)if(N[k+1]>.999){N[k]=n2[k];N[k+1]=n2[k+1];N[k+2]=n2[k+2]}}
  const m=new BABYLON.Mesh('rzb',scene),vd=new BABYLON.VertexData();vd.positions=P;vd.indices=I;vd.normals=N;vd.uvs=U;vd.applyToMesh(m);m.parent=r;m.material=mat;m.metadata={chair:c};return {m,top:(x,z)=>y0+Ht+cr(x,z)}}
function bkHex(c){return c.cc||(RZC.bk.vs[c.v]||RZC.bk.vs.noir)[0]}
function bkThread(hex){const c=col(hex),l=.2126*c.r+.7152*c.g+.0722*c.b,t=l<.12?.035:-.07;return rzMat('bkth'+hex,()=>{const q=rzP('#000000',.85,0);q.environmentIntensity=.35;q.albedoColor=new BABYLON.Color3(Math.max(0,Math.min(1,c.r+t)),Math.max(0,Math.min(1,c.g+t)),Math.max(0,Math.min(1,c.b+t)));return q})}
function rzBenchK(r,c){const L=c.L||RZC.bk.L,D=c.D||BKD.D,H=c.H||BKD.H,T=c.T||BKD.T,wood=c.w!==0,pt=wood?.028:.006,hf=Math.max(.12,H-T-pt),e=.035,tb=.012,fm=bkFrame(c.f||'noir'),hex=bkHex(c),tx=c.t||'grain';
  [-1,1].forEach(s=>{const x=s*(L/2-tb/2),put=(w,hh,d,y,z)=>{const b=Box({width:w,height:hh,depth:d},'rzb');b.parent=r;b.position.set(x,y,z);b.material=fm;b.metadata={chair:c}};
    put(tb,e,D,e/2,0);put(tb,e,D,hf-e/2,0);put(tb,hf-2*e,e,hf/2,-(D/2-e/2));put(tb,hf-2*e,e,hf/2,D/2-e/2)});
  if(wood){const p=Box({width:L,height:pt,depth:D},'rzb');p.parent=r;p.position.y=hf+pt/2;p.material=bkOak();p.metadata={chair:c}}
  else{const p=Box({width:L-.004,height:.006,depth:D-.004},'rzb');p.parent=r;p.position.y=hf+.003;p.material=fm;p.metadata={chair:c}}
  const cu=bkRBox(r,c,L,T,D,Math.min(.024,T*.3),bkMat(tx,hex),hf+pt,Math.min(.008,T*.08));
  if(tx!=='velours'){const ins=.04,p=.008,M=[],q=BABYLON.Quaternion.Identity(),ln=Math.max(.002,p*.62),add=(x,z,rot)=>{const y=cu.top(x,z)+.0001;M.push(...BABYLON.Matrix.Compose(V(1,1,1),rot?BABYLON.Quaternion.RotationAxis(V(0,1,0),Math.PI/2):q,V(x,y,z)).m)};
    const lx=L/2-ins,lz=D/2-ins,nx=Math.floor(2*lx/p),nz=Math.floor(2*lz/p);for(let i=0;i<nx;i++){const x=-lx+(i+.5)*2*lx/nx;add(x,-lz,0);add(x,lz,0)}for(let j=0;j<nz;j++){const z=-lz+(j+.5)*2*lz/nz;add(-lx,z,1);add(lx,z,1)}
    const st=Box({width:ln,height:.0012,depth:.0013},'rzst');st.parent=r;st.material=bkThread(hex);st.isPickable=false;try{Object.defineProperty(st,'renderOutline',{get:()=>false,set:()=>{}});st._noOL=1/* déjà sans contour : ne pas le redéfinir */}catch(e){signale('contour',e)}st.thinInstanceSetBuffer('matrix',new Float32Array(M),16)}}
RZK.bk=rzBenchK;
/* v145 : déplacement des nouveaux objets : suit la souris sans aimantation contre un mur et reste toujours dans la salle */
RZT.bk=c=>[rzL(c),c.D||BKD.D,c.H||BKD.H];
/* réglages du banc dans la barre de l'objet sélectionné */
{const s=document.getElementById('rzop');if(s&&!document.getElementById('bkt')){const w=document.createElement('span');w.id='bkop';w.style.cssText='display:contents';
  w.innerHTML='<label id="bkdl">Profondeur (m)<input id="bkd" type="number" min="0.3" max="0.8" step="0.01" style="width:4.5em"></label><label id="bkhl">Hauteur d\'assise (m)<input id="bkh" type="number" min="0.35" max="0.65" step="0.01" style="width:4.5em"></label><label id="bkel">Épaisseur du coussin (cm)<input id="bke" type="number" min="3" max="15" step="1" style="width:4em"></label>'+
   '<label id="bktl">Revêtement<select id="bkt">'+Object.entries(BK_T).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')+'</select></label><label id="bkcl">Couleur libre<input id="bkc" type="color"><code id="bkcx" style="font-size:11px"></code></label><label id="bkwl">Liseré chêne<input id="bkw" type="checkbox"></label>';
  s.appendChild(w);const g=$,rb=buildChairs,K=()=>selC&&selC.k==='bk'?selC:null,num=(v,a,b,d)=>{const x=+String(v).replace(',','.');return isFinite(x)&&x>0?Math.max(a,Math.min(b,x)):d};
  g('bkd').onchange=e=>{const c=K();if(c){c.D=num(e.target.value,.3,.8,BKD.D);rb()}};
  g('bkh').onchange=e=>{const c=K();if(c){c.H=num(e.target.value,.35,.65,BKD.H);rb()}};
  g('bke').onchange=e=>{const c=K();if(c){c.T=num(e.target.value,3,15,9)/100;rb()}};
  g('bkt').onchange=e=>{const c=K();if(c){c.t=e.target.value;rb()}};
  g('bkc').oninput=e=>{g('bkcx').textContent=e.target.value};g('bkc').onchange=e=>{const c=K();if(c){c.cc=e.target.value;rb()}};
  g('bkw').onchange=e=>{const c=K();if(c){c.w=e.target.checked?1:0;rb()}};
  const _v=g('rzv').onchange;g('rzv').onchange=e=>{const c=K();if(c)delete c.cc;_v&&_v(e);bkSel()}}}
function bkSel(){const c=selC,on=!!(c&&c.k==='bk'),g=$;if(!g('bkop'))return;['bkdl','bkhl','bkel','bktl','bkcl','bkwl'].forEach(id=>g(id).hidden=!on);if(!on)return;
  g('rzll').hidden=false;g('rzl').value=c.L||RZC.bk.L;g('bkd').value=c.D||BKD.D;g('bkh').value=c.H||BKD.H;g('bke').value=Math.round((c.T||BKD.T)*100);g('bkt').value=c.t||'grain';const hx=bkHex(c);g('bkc').value=hx;g('bkcx').textContent=hx;g('bkw').checked=c.w!==0;if(!c.f)g('rzf').value='noir'}
RZF.push(bkSel);
/* tuile d'ajout */
{const tl=document.querySelector('section.tp[data-t="mobilier"] .tiles');if(tl&&!document.getElementById('bkab')){const b=document.createElement('button');b.className='tile';b.id='bkab';b.title='Ajouter : Banc cuir contemporain';
  b.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="8" width="19" height="4" rx="1.6"/><path d="M3 12h18M3.5 13v7M20.5 13v7M3.5 19h0M3.5 13h0"/></svg><span>Banc cuir</span>';
  b.onclick=()=>{const VT=viewTarget(),e=VT.e,a=VT.a,dd=2.2;const c={id:'c'+Date.now(),k:'bk',x:e.m[0]+e.d[0]*a+e.n[0]*dd,z:e.m[1]+e.d[1]*a+e.n[1]*dd,ry:Math.atan2(-e.n[0],-e.n[1]),v:'noir',f:'noir',t:'grain',w:1,L:1.6,D:BKD.D,H:BKD.H,T:BKD.T};chairs.push(c);buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}};tl.appendChild(b)}}


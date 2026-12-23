/* -- 4. Canapé (cuir, tissu ou velours ; pieds ; longueur ; couleur libre) -- */
function rbox(A,M,w,hh,d,r,bul){const hx=w/2,hy=hh/2,hz=d/2,ix=hx-r,iy=hy-r,iz=hz-r,n=7,tmp=V(0,0,0),F=[[0,1,2,1],[0,1,2,-1],[1,0,2,1],[1,0,2,-1],[2,0,1,1],[2,0,1,-1]],H=[hx,hy,hz],I=[ix,iy,iz];
  const cvv=ctConv();F.forEach(([ax,u1,u2,sg])=>{const base=A.P.length/3,e1=[0,0,0],e2=[0,0,0];e1[u1]=1;e2[u2]=1;const cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],fw=cvv*cr[ax]*sg>=0;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=i/n*2-1,b=j/n*2-1,p=[0,0,0];p[ax]=sg*H[ax];p[u1]=a*H[u1];p[u2]=b*H[u2];const qn=p.map((v,k)=>Math.max(-I[k],Math.min(I[k],v)));let dv=[p[0]-qn[0],p[1]-qn[1],p[2]-qn[2]],L=Math.hypot(...dv);if(L<1e-6){dv=[0,0,0];dv[ax]=sg;L=1}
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

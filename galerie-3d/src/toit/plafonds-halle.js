/* Toits détaillés 4/5 : halle métallique */
/* halle : portiques en acier peint (poteaux fuselés jusqu'au sol, jarrets, arbalétriers), couverture translucide lumineuse, bandeau vitré (d'après la photo de référence) */
const HALC='#cfcdc9';/* couleur de la halle tant qu'on ne l'a pas choisie : gris clair */
const HALW={tf:.32,f:.48,m:.7,l:1};
/* profilé H entre a et b : deux ailes et une âme */
function ctProfil(a,b,w,d,up){const dir=b.subtract(a),L=dir.length();if(L<.01)return [];dir.scaleInPlace(1/L);let sd=BABYLON.Vector3.Cross(dir,up);if(sd.length()<1e-4)sd=BABYLON.Vector3.Cross(dir,V(1,0,0));sd.normalize();
  const n=BABYLON.Vector3.Cross(dir,sd).normalize(),q=BABYLON.Quaternion.RotationQuaternionFromAxis(sd,n,dir),c=a.add(b).scale(.5),tf=Math.max(.009,d*.09),tw=Math.max(.007,w*.06);
  return [[w,tf,(d-tf)/2],[w,tf,-(d-tf)/2],[tw,d-2*tf,0]].map(([l,e,off])=>{const m=Box({width:l,height:e,depth:L},'ib');m.rotationQuaternion=q.clone();m.position=c.add(n.scale(off));return m})}
function ctHalle(R,add){const P=GE.pts,xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),
    k=HALW[R.hw||'f']||.48,CL=Math.max(0,Math.min(3,R.cl==null?1.2:+R.cl)),E=h+CL,sx=(x1-x0)>=(z1-z0),a0=sx?x0:z0,a1=sx?x1:z1,c0=sx?z0:x0,c1=sx?z1:x1,mid=(c0+c1)/2,RISE=(c1-c0)*Math.max(0,Math.min(.4,R.hr==null?.12:+R.hr)),
    P3=(al,ac,y)=>sx?V(al,y,ac):V(ac,y,al),rz=ac=>E+RISE*(1-Math.abs(ac-mid)/((c1-c0)/2)),sc=R.hc||HALC,Pc=P.map(p=>sx?p:[p[1],p[0]]),Pl=Pc.map(p=>[p[1],p[0]]),
    st=ctMat('steel'+sc,()=>{const lt=col(sc).r+col(sc).g+col(sc).b>1.6,m=pbr(sc,lt?.5:.55,lt?.1:.55);m.maxSimultaneousLights=12;const B=rzN(256,4,6);m.bumpTexture=TT(nrm(gry(256,B,0,255),.6),2,2);m.bumpTexture.level=.2;return m}),
    gl=ctMat('cg',()=>{const m=new BABYLON.StandardMaterial('cg',scene);m.diffuseColor=new BABYLON.Color3(.8,.86,.92);m.emissiveColor=new BABYLON.Color3(1.25,1.3,1.38);m.specularColor=new BABYLON.Color3(.6,.6,.6);m.backFaceCulling=false;return m});
  /* bandeau vitré au-dessus des murs (hauteur réglable, 0 = aucun), meneaux fins */
  const s=aireP(P)>0?1:-1,mul=[];if(CL>.05)P.forEach((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.1)return;const nout=[s*dz/L,-s*dx/L],c=[(a[0]+b[0])/2+nout[0]*.08,(a[1]+b[1])/2+nout[1]*.08],ry=Math.atan2(dx,dz);
    const g=BABYLON.MeshBuilder.CreatePlane('cl',{width:L,height:CL},scene);g.position.set(c[0],h+CL/2,c[1]);g.rotation.y=ry+Math.PI/2;g.material=gl;g.isPickable=false;add(g);
    const sill=Box({width:.16,height:.035,depth:L+.1},'sill');sill.position.set(c[0],h+.018,c[1]);sill.rotation.y=ry;mul.push(sill);const hd=Box({width:.09,height:.05,depth:L+.1},'sill');hd.position.set(c[0],E-.025,c[1]);hd.rotation.y=ry;mul.push(hd);
    const nm=Math.max(1,Math.round(L/1.25));for(let j=0;j<=nm;j++){const t=j/nm,m=Box({width:.03,height:CL,depth:.05},'mu');m.position.set(a[0]+dx*t+nout[0]*.08,h+CL/2,a[1]+dz*t+nout[1]*.08);m.rotation.y=ry;mul.push(m)}});
  /* portiques : poteaux et arbalétriers en profilés H (ailes + âme), platines d'about boulonnées, jarrets soudés, plaques de tête et de pied */
  const fr=[];const step=Math.max(2,Math.min(12,+R.bs||4.5));const nfr=Math.max(1,Math.round((a1-a0)/step));for(let i=0;i<nfr;i++)fr.push(a0+(a1-a0)*(i+.5)/nfr);
  const steel=[],ins=.12+.08*k,cw=.24*k,cd=.3*k,rw=.2*k,rd=.36*k,cv=sx?V(0,0,1):V(1,0,0),av=sx?V(1,0,0):V(0,0,1),UP=V(0,1,0),cs=Math.cos(Math.atan(RISE/((c1-c0)/2))),
    bx=(sa,sy,sc,p)=>{const b=Box({width:sx?sa:sc,height:sy,depth:sx?sc:sa},'jb');b.position=p;steel.push(b);return b},
    bolt=(p,ax)=>{const b=BABYLON.MeshBuilder.CreateCylinder('bo',{diameter:.022+.01*k,height:.028,tessellation:8},scene);b.position=p;if(ax==='y'){}else if((ax==='c')===sx)b.rotation.x=Math.PI/2;else b.rotation.z=Math.PI/2;steel.push(b)},
    IB=(a,b,w,d,up)=>steel.push(...ctProfil(a,b,w,d,up));
  /* chaque portique va d'un vrai mur à l'autre : les poteaux sont dans la salle, au pied des murs, même devant un renfoncement */
  const baies=al=>coupeP(Pc,al).filter(([a,b])=>b-a>1.2);
  fr.forEach(al=>baies(al).forEach(([m0,m1])=>{const faite=m0<mid-.6&&m1>mid+.6,F2=[[m0+ins,1],[m1-ins,-1]];F2.forEach(([ac,sg],bout)=>{const cp=ac+sg*(cd/2+.02),yT=rz(cp)+rd*.5/cs;
      IB(P3(al,ac,0),P3(al,ac,yT),cw,cd,cv);bx(cw*1.12,.016,cd*1.12,P3(al,ac,yT+.008));
      /* platine d'about + boulons */bx(cw*1.25,rd*1.75,.02,P3(al,ac+sg*(cd/2+.01),rz(cp)-rd*.3));[rd*.45,-rd*.2,-rd*.85].forEach(dy=>[-1,1].forEach(e=>bolt(P3(al+e*cw*.36,ac+sg*(cd/2+.03),rz(cp)+dy),'c')));
      /* raidisseurs dans le poteau au droit des ailes de la poutre */[rd*.5,-rd*1.15].forEach(dy=>bx(cw*.9,.012,cd*.85,P3(al,ac,rz(cp)+dy)));
      /* jarret soudé sous l'arbalétrier : âme triangulaire + aile inclinée */
      const Lh=Math.max(.5,rd*4.5),cb=cp+sg*Lh,A=P3(al,cp,rz(cp)-rd*.5/cs-rd*.8),B=P3(al,cb,rz(cb)-rd*.5/cs),T=P3(al,cp,rz(cp)-rd*.5/cs),tw=Math.max(.007,rw*.06),F=[];[1,-1].forEach(e=>{const o=av.scale(e*tw/2);F.push({P:[T,A,B].map(p=>{const v=p.add(o);return [v.x,v.y,v.z]}),T:[0,1,2],N:[av.x*e,0,av.z*e]})});const wm=ctMesh('jw',F,st);steel.push(wm);
      const fl=ctBeam(A,B,rw,Math.max(.009,rd*.09),st);fl&&steel.push(fl);
      /* arbalétrier jusqu'au faîtage, ou d'un poteau à l'autre si la travée n'a qu'une pente */
      if(faite)IB(P3(al,cp,rz(cp)),P3(al,mid-sg*.012,E+RISE-.002),rw,rd,UP);else if(!bout){const fin=F2[1][0]-(cd/2+.02);IB(P3(al,cp,rz(cp)),P3(al,fin,rz(fin)),rw,rd,UP)}
      if(R.hj){const hn=ctBeam(P3(al,ac,E-.7),P3(al,ac+sg*1.1,rz(ac+sg*1.1)-rd*.6),.035,.035,st);hn&&steel.push(hn)}
      /* platine de pied + tiges d'ancrage */bx(cw*1.6,.018,cd*1.5,P3(al,ac,.009));[-1,1].forEach(e=>[-1,1].forEach(f=>bolt(P3(al+e*cw*.62,ac+f*cd*.58,.03),'y')))});
    /* clé de faîtage : double platine boulonnée */if(faite){bx(rw*1.25,rd*1.5,.024,P3(al,mid,E+RISE-rd*.15));[rd*.3,-rd*.5].forEach(dy=>[-1,1].forEach(e=>bolt(P3(al+e*rw*.36,mid,E+RISE+dy),'c')))}
    if(R.tir){const t=ctBeam(P3(al,m0+ins,E-.02),P3(al,m1-ins,E-.02),.025,.025,st);t&&steel.push(t)}}));
  /* pannes et faîtière : coupées au droit des murs */
  const longue=(ac,y,w,hh)=>coupeP(Pl,ac).forEach(([a,b])=>{const m=ctBeam(P3(a,ac,y),P3(b,ac,y),w,hh,st);m&&steel.push(m)}),pannes=[mid];
  const np=Math.max(0,Math.min(8,R.np==null?2:Math.round(+R.np)));for(let j=1;j<=np;j++)[0,1].forEach(sd=>{const f=j/(np+1),ac=sd?mid+(c1-ins-mid)*f:mid-(mid-c0-ins)*f,y=rz(ac)+rd*.5+.04*k;pannes.push(ac);longue(ac,y,.05*k+.015,.08*k+.02)});
  longue(mid,E+RISE+rd*.5+.04,.08*k+.02,.1*k+.02);
  const sm=BABYLON.Mesh.MergeMeshes(steel.filter(m=>m&&m.getTotalVertices()>0),true,true);if(sm){sm.material=st;sm.receiveShadows=true;sm.material._cs=1;add(sm)}const mm=mul.length?BABYLON.Mesh.MergeMeshes(mul,true,true):null;if(mm){mm.material=st;add(mm)}
  /* couverture : toile/polycarbonate translucide qui diffuse la lumière du jour */
  const pm=ctMat('pan',()=>{const c=cnv(256,256),x=c.getContext('2d');x.fillStyle='#ffffff';x.fillRect(0,0,256,256);for(let i=0;i<256;i+=8){x.fillStyle='rgba(200,198,190,.18)';x.fillRect(i,0,2,256)}for(let i=0;i<500;i++){x.fillStyle=`rgba(225,222,214,${Math.random()*.2})`;x.fillRect(Math.random()*256,Math.random()*256,6,2)}
    const m=new BABYLON.StandardMaterial('pan',scene);m.disableLighting=true;m.emissiveTexture=TT(c,1,1);m.emissiveColor=BABYLON.Color3.Black();m.emissiveTexture.level=.66;/* sous le blanc pur, pour que les lanterneaux et les croix se détachent */m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.backFaceCulling=false;return m});
  const yo=rd*.5+.04*k+(.08*k+.02)/2+.03;[[c0-.15,mid],[mid,c1+.15]].forEach(([ca,cb])=>{const ya=rz(ca)+yo,yb=rz(cb)+yo,q=[P3(a0-.15,ca,ya),P3(a1+.15,ca,ya),P3(a1+.15,cb,yb),P3(a0-.15,cb,yb)];const m=ctMesh('roof',[{P:q.map(v=>[v.x,v.y,v.z]),T:[0,1,2,0,2,3],N:[0,-1,0]}],pm,.35);m.isPickable=false;add(m)});
  {const jour=ctMat('jour',()=>{const m=new BABYLON.StandardMaterial('jour',scene);m.disableLighting=true;m.emissiveColor=new BABYLON.Color3(1.6,1.68,1.8);m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.backFaceCulling=false;m.fogEnabled=false;return m}),croix=[],
      pt=(al,ac,dy)=>{const v=P3(al,ac,rz(ac)+dy);return [v.x,v.y,v.z]},pente=ac=>ac<mid?0:1;
    for(let i=0;i+1<fr.length;i++){const a=fr[i],b=fr[i+1],l=Math.min(1.1,(b-a)*.4),al=(a+b)/2;
      [.5,1.5].forEach(k=>{const ca=c0+(mid-c0)*(k<1?.42:0)+(k<1?0:(mid-c0)+(c1-mid)*.3),cb=ca+Math.min(2.2,(c1-c0)*.18);if(pente(ca)!==pente(cb-.01)||![[al-l/2,ca],[al+l/2,ca],[al-l/2,cb],[al+l/2,cb]].every(([u,v])=>ptIn(u,v,Pc)))return;
        const m=ctMesh('jour',[{P:[pt(al-l/2,ca,yo-.012),pt(al+l/2,ca,yo-.012),pt(al+l/2,cb,yo-.012),pt(al-l/2,cb,yo-.012)],T:[0,1,2,0,2,3],N:[0,-1,0]}],jour);m.isPickable=false;add(m);const q4=[[al-l/2,ca],[al+l/2,ca],[al+l/2,cb],[al-l/2,cb]].map(([u,v])=>V(...pt(u,v,yo-.03)));q4.forEach((p,i)=>{const c=ctBeam(p,q4[(i+1)%4],.05,.05,st);c&&croix.push(c)})});
      const A0=baies(a).find(([p,q])=>p<mid-.6&&q>mid+.6),B0=baies(b).find(([p,q])=>p<mid-.6&&q>mid+.6);
      if(i%2===0&&A0&&B0)[[Math.max(A0[0],B0[0])+ins,mid],[mid,Math.min(A0[1],B0[1])-ins]].forEach(([ca,cb])=>{const A=pt(a,ca,yo-.04),B=pt(b,cb,yo-.04),C=pt(a,cb,yo-.04),D=pt(b,ca,yo-.04);for(const [p,q] of [[A,B],[C,D]]){const m=ctBeam(V(...p),V(...q),.03,.03,st);m&&croix.push(m)}})}
    const f=croix.length&&BABYLON.Mesh.MergeMeshes(croix,true,true);if(f){f.material=st;add(f)}}
  /* luminaires suspendus aux arbalétriers et aux pannes, jamais à la couverture */
  const sous=(u,v)=>fr.some(al=>Math.abs(al-u)<rw*.4)?rz(v)-rd*.5/cs:pannes.some(p=>Math.abs(p-v)<.022)?rz(v)+rd*.5-.01:null;
  luminaires(P,add,{porteur:(x,z)=>sx?sous(x,z):sous(z,x),centre:(x,z)=>{const v=sx?z:x,p=pannes.find(q=>Math.abs(q-v)<.022);return p==null?[x,z]:sx?[x,p]:[p,z]},niv:h-.2})}

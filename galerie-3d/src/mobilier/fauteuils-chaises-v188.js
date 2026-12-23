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


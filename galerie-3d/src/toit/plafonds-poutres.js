/* Plafonds à structure apparente : poutres en béton coffré sur planches, ou charpente blanche à treillis sous une dalle en béton.
   Les poutres franchissent la petite portée et sont découpées au contour du plan. */
/* matière béton teintée ; les joints des planches de coffrage sont dans la texture */
function ctBeton(teinte,planches){return ctMat('bet'+teinte+planches,()=>{const c=cnv(512,512),x=c.getContext('2d'),q=PC.concrete||(PC.concrete=PRE.concrete());x.drawImage(q[0],0,0,512,512);
  if(planches){for(let j=0;j<512;j+=43){x.fillStyle='rgba(60,45,25,.22)';x.fillRect(0,j,512,2);x.fillStyle='rgba(80,60,30,'+(.04+(j%5)*.025)+')';x.fillRect(0,j+2,512,41);for(let k=0;k<26;k++){x.fillStyle='rgba(70,50,25,.09)';x.fillRect((k*97+j)%512,j+4+(k*13)%36,60+(k*31)%120,1)}}}
  const m=pbr(teinte,.86,0);m.albedoTexture=TT(c,1,1);m.albedoColor=col(teinte);m.emissiveColor=col(teinte).scale(.1);m.maxSimultaneousLights=12;m.backFaceCulling=false;m.twoSidedLighting=true;return m})}
/* prisme droit entre a et b (dessous à y0, dessus à y1), texture à l'échelle du monde */
function ctPoutre(a,b,larg,y0,y1,mat){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.05)return null;const nx=-dz/L*larg/2,nz=dx/L*larg/2,
    q=[[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]],N=[[nx,nz],[dx,dz],[-nx,-nz],[-dx,-dz]],
    F=[{P:q.map(p=>[p[0],y0,p[1]]),T:[0,1,2,0,2,3],N:[0,-1,0]}];
  q.forEach((p,i)=>{const s=q[(i+1)%4],l=Math.hypot(...N[i])||1;F.push({P:[[p[0],y0,p[1]],[s[0],y0,s[1]],[s[0],y1,s[1]],[p[0],y1,p[1]]],T:[0,1,2,0,2,3],N:[N[i][0]/l,0,N[i][1]/l]})});
  return ctMesh('poutre',F,mat,.6)}
function ctPoutres(mode,R,add){const P=GE.pts,y=h,xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),lx=(x1-x0)>=(z1-z0),
    /* u : le long de la salle ; v : en travers */
    Pu=P.map(p=>lx?p:[p[1],p[0]]),W=(u,v)=>lx?[u,v]:[v,u],u0=lx?x0:z0,u1=lx?x1:z1,treillis=mode==='treillis',pas=Math.max(1.2,Math.min(6,+R.pe||(treillis?2.3:3.2))),ht=Math.max(.15,Math.min(.7,(+R.ph||(treillis?42:34))/100)),n=Math.max(1,Math.round((u1-u0)/pas)),
    teinte=/^#[0-9a-f]{6}$/i.test(R.pc||'')?R.pc:treillis?'#f0efec':'#b7a582';
  const dalle=ctSlab(ctOff(P,.26),HL(),y,y+.4,treillis?ctBeton('#e2e0db',false):ctPlaster());[].concat(dalle).forEach(m=>{m.receiveShadows=true;add(m)});
  const pieces=[],lisses=[];let mat;
  if(!treillis){mat=ctBeton(teinte,true);
    for(let i=0;i<n;i++){const u=u0+(u1-u0)*(i+.5)/n;coupeP(Pu,u).forEach(([a,b])=>{const m=ctPoutre(W(u,a),W(u,b),.26,y-ht,y+.01,mat);m&&pieces.push(m)})}}
  else{mat=ctMat('trb'+teinte,()=>{const q=pbr(teinte,.5,.15);q.emissiveColor=col(teinte).scale(.2);q.maxSimultaneousLights=12;return q});
    const tube=(p,q,d)=>{const m=ctBeam(p,q,d,d,mat);m&&pieces.push(m)},pt=(u,v,yy)=>{const w=W(u,v);return V(w[0],yy,w[1])};
    for(let i=0;i<n;i++){const u=u0+(u1-u0)*(i+.5)/n;coupeP(Pu,u).forEach(([a,b])=>{const haut=y-.03,bas=y-.03-ht,k=Math.max(2,Math.round((b-a)/.6)),s=(b-a)/k;
      tube(pt(u,a,haut),pt(u,b,haut),.055);tube(pt(u,a,bas),pt(u,b,bas),.05);
      for(let j=0;j<k;j++){const v=a+s*j;tube(pt(u,v,haut),pt(u,v+s/2,bas),.024);tube(pt(u,v+s/2,bas),pt(u,v+s,haut),.024)}
      /* appuis : montant d'extrémité, platine boulonnée sur le mur ; goussets aux nœuds */
      [[a,1],[b,-1]].forEach(([m,e])=>{tube(pt(u,m+e*.03,bas),pt(u,m+e*.03,haut),.045);const bo=(w,hh,p,q,yy)=>{const c=W(u+p,m+e*q),x=Box({width:lx?w:.012,height:hh,depth:lx?.012:w},'pl');x.position.set(c[0],yy,c[1]);pieces.push(x)};bo(.17,ht+.1,0,.006,y-.03-ht/2);
        [-1,1].forEach(g=>[haut-.02,bas+.02].forEach(yy=>{const c=W(u+g*.06,m+e*.018),x=BABYLON.MeshBuilder.CreateCylinder('bo',{diameter:.022,height:.014,tessellation:6},scene);x.position.set(c[0],yy,c[1]);if(lx)x.rotation.x=Math.PI/2;else x.rotation.z=Math.PI/2;pieces.push(x)}))});
      for(let j=0;j<k;j++){const c=W(u,a+s*(j+.5)),x=Box({width:lx?.012:.13,height:.075,depth:lx?.13:.012},'pl');x.position.set(c[0],bas+.045,c[1]);pieces.push(x)}})}
    /* lisses qui relient les fermes, et une gaine claire sous la dalle */
    const Pv=Pu.map(p=>[p[1],p[0]]),vs=Pv.map(p=>p[0]),v0=Math.min(...vs),v1=Math.max(...vs);for(const f of [.2,.4,.6,.8]){const v=v0+(v1-v0)*f;lisses.push(v);coupeP(Pv,v).forEach(([a,b])=>tube(pt(a,v,y-.05),pt(b,v,y-.05),.028))}}
  const f=pieces.length&&BABYLON.Mesh.MergeMeshes(pieces,true,true);if(f){f.material=mat;f.receiveShadows=true;f._poutres=1;add(f)}
  /* éclairage : rails sous les poutres, tenus par elles et par la dalle ; spots dans la dalle ; néons entre les poutres */
  const poutre=(u,l=treillis?.12:.14)=>[...Array(n).keys()].some(i=>Math.abs(u-u0-(u1-u0)*(i+.5)/n)<l),des=treillis?y-.055-ht:y-ht;
  luminaires(P,add,{plein:1,encastre:1,yl:y,niv:des,nivN:treillis?y-Math.min(.3,ht):y,porteur:(x,z)=>poutre(lx?x:z,treillis?.02:.11)?des:poutre(lx?x:z)?false:y,porteurSpot:(x,z)=>poutre(lx?x:z)||treillis&&lisses.some(v=>Math.abs(v-(lx?z:x))<.12)?null:y,
    sens:lx,travees:n<2?[u0+(u1-u0)*.22,u0+(u1-u0)*.78]:[...Array(n-1).keys()].map(i=>u0+(u1-u0)*(i+1)/n)})}
/* Réglages des plafonds détaillés (verrière encaissée, poutres, treillis), dans le même panneau que ceux des autres toits.
   La couleur est rangée sous « pc » : « sc » est réécrit par les champs communs, qui auraient noirci les poutres. */
const PFCH={/* champ : [clé de S.roof, toits, défaut, mini, maxi] */
  pfl:['pl',['catpuits'],56,30,75],pfp:['pp',['catpuits'],1.1,.5,2.2],pfn:['pn',['catpuits'],0],
  pfh:['ph',['catbeton','cattreillis'],0,15,70],pfe:['pe',['catbeton','cattreillis'],0,1.2,6],pfc:['pc',['catbeton','cattreillis'],'']};
function reglagesPlafond(){const d=document.getElementById('pfop');if(!d)return;const R=S.roof||{},t=R.t,beton=t==='catbeton',actif=Object.values(PFCH).some(c=>c[1].includes(t));
  d.hidden=!actif;d.style.display=actif?'':'none';if(!actif)return;
  for(const [id,[cle,toits,def]] of Object.entries(PFCH)){const e=document.getElementById(id),l=e.closest('label'),oui=toits.includes(t);l.hidden=!oui;l.style.display=oui?'':'none';if(e===document.activeElement)continue;
    const d0=cle==='ph'?(beton?34:42):cle==='pe'?(beton?3.2:2.3):cle==='pc'?(beton?'#b7a582':'#f0efec'):def;e.value=R[cle]==null||R[cle]===''?d0:R[cle]}}
{const avant=document.getElementById('rfdesc');if(avant&&!document.getElementById('pfop')){const d=document.createElement('div');d.id='pfop';d.className='rfg';d.hidden=true;
  d.innerHTML='<b>Réglages du plafond</b>'+
   '<label title="Part de la salle occupée par la verrière">Taille de la verrière (%)<input id="pfl" type="number" min="30" max="75" step="1"></label>'+
   '<label title="Épaisseur du plafond autour de la verrière">Profondeur du puits (m)<input id="pfp" type="number" min="0.5" max="2.2" step="0.1"></label>'+
   '<label>Nombre de puits<select id="pfn"><option value="0">Automatique</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>'+
   '<label title="Hauteur des poutres ou des fermes">Hauteur des poutres (cm)<input id="pfh" type="number" min="15" max="70" step="1"></label>'+
   '<label title="Distance entre deux poutres ou deux fermes">Écartement (m)<input id="pfe" type="number" min="1.2" max="6" step="0.1"></label>'+
   '<label>Couleur des poutres<input id="pfc" type="color"></label>';
  avant.after(d);
  for(const [id,[cle,,def,mini,maxi]] of Object.entries(PFCH)){const e=document.getElementById(id);e.addEventListener('change',()=>{let v=e.value;
    if(cle!=='pc'){v=+String(v).replace(',','.');if(!isFinite(v)||String(e.value).trim()===''){reglagesPlafond();return}if(mini!==undefined)v=Math.max(mini,Math.min(maxi,v));e.value=v}
    applyRoofState({[cle]:v})})}
  reglagesPlafond()}}

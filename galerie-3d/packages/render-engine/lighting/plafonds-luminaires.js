/* Toits détaillés 2/5 : projecteurs, rails et autres luminaires */
/* projecteur sur rail (d'après les photos de référence) : adaptateur, bras, corps cylindrique noir mat, face avant en retrait, optique chaude */
function ctSpot(parts,glow,p,n,y,aim){const dir=(aim||V(-n[0],-.62,-n[1])).normalize(),yaw=Math.atan2(n[0],n[1]);
  const ad=Box({width:.045,height:.045,depth:.11},'sp');ad.position.set(p[0],y-.024,p[1]);ad.rotation.y=yaw;parts.push(ad);
  /* pièces de quelques millimètres : peu de facettes (les anneaux en avaient 1 150 et 1 570 chacun, soit 90 000 triangles pour une salle) */
  const B=BABYLON.MeshBuilder,st=B.CreateCylinder('sp',{diameter:.012,height:.04,tessellation:6,cap:BABYLON.Mesh.NO_CAP},scene);st.position.set(p[0],y-.06,p[1]);parts.push(st);
  const pv=V(p[0],y-.11,p[1]),/* du haut du cylindre vers la cible */q=BABYLON.Quaternion.FromUnitVectorsToRef(V(0,1,0),dir,new BABYLON.Quaternion()),body=pv.add(dir.scale(.01));
  /* lyre : un étrier qui passe au-dessus du corps et le tient des deux côtés */
  const lat=BABYLON.Vector3.Cross(V(0,1,0),dir).normalize(),yk=B.CreateTube('sp',{path:[...Array(8).keys()].map(i=>{const a=Math.PI*i/7;return pv.add(lat.scale(.044*Math.cos(a))).add(V(0,.044*Math.sin(a),0))}),radius:.004,tessellation:4},scene);parts.push(yk);
  const M=BABYLON.Mesh,tour=(o,l)=>{const m=B.CreateCylinder('sp',{tessellation:18,...o},scene);m.rotationQuaternion=q;m.position=body.add(dir.scale(l));return m};
  /* corps, fond arrondi et lentille : seulement les faces visibles */
  parts.push(tour({diameter:.078,height:.19,cap:M.CAP_END},0),tour({diameterTop:.078,diameterBottom:.06,height:.012,cap:M.CAP_START},-.101));
  glow.push(tour({diameter:.058,height:.003,tessellation:16,cap:M.CAP_END},.0955))}
const ctLum=(k,s,f)=>{const m=ctMat(k,f);m.emissiveColor=col(CTL.lc).scale(s);return m};
const ctLens=()=>ctLum('lens',3,()=>{const q=new BABYLON.StandardMaterial('ln',scene);q.disableLighting=true;return q});
/* corps des luminaires : couleur choisie (S.roof.rc), sinon noir pour les projecteurs, clair pour les néons et les collerettes */
/* '#1c1d20' : valeur que l'ancien panneau écrivait sans qu'on l'ait choisie */
const ctCorps=(k,def)=>ctTeinte('corps-'+k,CTL.rc==='#1c1d20'?def:teinteToit(CTL.rc,def),()=>{const m=pbr('#040405',.62,0);m.environmentIntensity=k==='noir'?.2:.6;m.specularIntensity=.4;m.maxSimultaneousLights=12;return m});
/* lueur des projecteurs sur le mur : un voile sans bord visible, plus long vers le bas, puisque la lumière vient d'en haut */
function ctLueurM(){return ctLum('lueur',.44,()=>{const W=128,c=cnv(W,W),x=c.getContext('2d'),id=x.createImageData(W,W);for(let j=0;j<W;j++)for(let i=0;i<W;i++){const u=i/(W-1)*2-1,v=j/(W-1)*2-1,r=Math.min(1,Math.hypot(u,v<-.15?(v+.15)/.85:(v+.15)/1.15)),e=Math.pow(1-r*r,1.7),k=(j*W+i)*4;id.data[k]=id.data[k+1]=id.data[k+2]=255;id.data[k+3]=e*255}x.putImageData(id,0,0);
  const t=new BABYLON.Texture(c.toDataURL(),scene);t.hasAlpha=true;t.wrapU=t.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;const m=new BABYLON.StandardMaterial('lueur',scene);m.disableLighting=true;m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.diffuseColor=BABYLON.Color3.Black();m.alphaMode=BABYLON.Engine.ALPHA_ADD;m.backFaceCulling=false;m.zOffset=-3;return m})}
/* éclairage du toit : type, couleur de la lumière et couleur des luminaires choisis dans « Éclairage du toit » */
let CTL={lt:'rail',lc:'#fff0d6',rc:''};const reglerLuminaires=o=>{CTL=o};
function ctHaloM(){return ctLum('halo',.13,()=>{const c=cnv(128,128),x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  const t=new BABYLON.Texture(c.toDataURL(),scene);t.hasAlpha=true;const m=new BABYLON.StandardMaterial('halo',scene);m.disableLighting=true;m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.emissiveTexture=t;m.diffuseColor=BABYLON.Color3.Black();m.alphaMode=BABYLON.Engine.ALPHA_ADD;m.backFaceCulling=false;m.disableDepthWrite=true;m.zOffset=-2;return m})}
/* rails du toit, pour y placer les projecteurs (gallery/artworks/spots-tableaux.js) : {rails, temoin, poser, y, barreau} ; temoin : pièce du toit, pour savoir s'il est encore là */
let RAMPE=null;
/* Luminaires de tous les toits (rails, spots, néons, gorge, lignes) : chacun est accroché à quelque chose de réel. o :
     porteur(x,z)  dessous de ce qui peut porter un luminaire à cet endroit (plafond, poutre, panne, meneau) ; null : rien à cet endroit (vide, vitrage, couverture) ;
                   false : une pièce passe là, mais trop sur le bord pour s'y accrocher
     centre(x,z)   ramène un point d'accroche dans l'axe de la barre qui le porte
     plein         le support est une surface continue (plafond), sinon des barres : il faut alors deux points d'accroche assez écartés
     niv, nivN     dessus des rails et des spots suspendus, dessus des néons ; plus bas que le support : tiges de suspension
     encastre      spots encastrés dans le support, sinon petits cylindres suspendus ;  yl : hauteur des gorges et des lignes
     travees, sens néons rangés entre les poutres : position de chaque rang, et sens des poutres
   Un luminaire qui ne trouve pas de support n'est pas posé. */
function luminaires(P,poser,o){const lt=CTL.lt;if(!lt||lt==='none')return;const add=m=>{m._commun=1;/* matières gardées en cache, à ne pas libérer avec l'objet */poser(m)};
  if(lt==='gorge'||lt==='lignes'){lumiereLineaire(lt,P,o.yl??o.niv,poser,CTL.lc);return}
  const trous=S.solid?[]:HL(),dans=(x,z)=>ptIn(x,z,P)&&!trous.some(q=>ptIn(x,z,q)),points=[],faits3d=[],noir=[],clair=[],verre=[],halo=[],rails=[],
    /* pièces d'une même matière réunies en un objet */
    M=(L,mat)=>{const m=L.length&&BABYLON.Mesh.MergeMeshes(L,true,true);L.length=0;if(!m)return;m.name='luminaire';m.material=mat;add(m);faits3d.push(m);return m},
    corpsNoir=()=>M(noir,ctCorps('noir','#040405')),fondu=(L,mat)=>{const m=M(L,mat);if(m)m.receiveShadows=false},
    cyl=(L,d,hh,x,yy,z,t=16,d2)=>{const m=BABYLON.MeshBuilder.CreateCylinder('lum',{diameterTop:d,diameterBottom:d2||d,height:hh,tessellation:t},scene);m.position.set(x,yy,z);L.push(m);return m},
    disque=(x,yy,z,r)=>{const m=BABYLON.MeshBuilder.CreateDisc('lum',{radius:r,tessellation:28},scene);m.rotation.x=yy<SALLE.hauteur/2?Math.PI/2:-Math.PI/2;m.position.set(x,yy,z);halo.push(m)},
    /* barre le long de d, dessus à la hauteur yy */
    barre=(L,c,d,lg,w,hh,yy)=>{const m=Box({width:w,height:hh,depth:lg},'lum');m.position.set(c[0],yy-hh/2,c[1]);m.rotation.y=Math.atan2(d[0],d[1]);L.push(m)},
    axe=(x,z)=>o.centre?o.centre(x,z):[x,z],
    /* fixation : platine contre le support, ou tige avec sa rosace en haut et son étrier en bas */
    fixer=(L,X,Z,yy,ys)=>{const [x,z]=axe(X,Z);points.push([x,ys,z]);if(ys-yy<.02){cyl(L,.05,.012,x,yy-.004,z);return}cyl(L,.011,ys-yy+.01,x,(ys+yy)/2,z,6);cyl(L,.055,.018,x,ys-.009,z,12);const e=Box({width:.026,height:.03,depth:.026},'lum');e.position.set(x,yy+.006,z);L.push(e)},
    /* points d'accroche d'une barre de centre c : [décalage, hauteur du support], ou null */
    accroches=(c,d,lg,yy)=>{const T=[],n=Math.round(lg/.02),A=[];for(let i=0;i<=n;i++)T.push(-lg/2+lg*i/n);
      for(const t of T){const x=c[0]+d[0]*t,z=c[1]+d[1]*t;if(!dans(x,z))return null;const s=o.porteur(x,z);if(s===false)continue;if(s!=null&&s>=yy-.006)A.push([t,s]);else if(o.plein||s!=null)return null}
      const pres=v=>A.reduce((m,a)=>!m||Math.abs(a[0]-v)<Math.abs(m[0]-v)-1e-9?a:m,null),a=pres(-lg*.38),b=pres(lg*.38);return a&&b&&b[0]-a[0]>=lg*.35?[a,b]:null};
  /* rails : un tronçon par cimaise, à la distance du mur où il trouve un support, interrompu devant l'ouverture de la pièce */
  if(lt==='rail'||lt==='galerie'){const s=aireP(P)>0?1:-1,G=!S.solid&&SALLE.geo.gap,poses=[],/* deux rails ne se croisent ni ne se touchent */
      gene=(c,d,lg)=>{for(let u=-lg/2;u<=lg/2;u+=.1)if(poses.some(q=>Math.hypot(q[0]-c[0]-d[0]*u,q[1]-c[1]-d[1]*u)<.35))return true;return false};
    P.forEach((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<2)return;const d=[dx/L,dz/L],n=[-s*dz/L,s*dx/L],pt=(t,w)=>[a[0]+d[0]*t+n[0]*w,a[1]+d[1]*t+n[1]*w];
      const mg=Math.min(1,L*.2);let libres=[[mg,L-mg]];if(G&&G.e&&Math.hypot((a[0]+b[0])/2-G.e.m[0],(a[1]+b[1])/2-G.e.m[1])<.05){const tc=L/2+G.a*(G.e.d[0]*d[0]+G.e.d[1]*d[1]>=0?1:-1);libres=[[mg,tc-G.W/2-.25],[tc+G.W/2+.25,L-mg]]}
      const essai=(w,max,nb)=>libres.flatMap(([t0,t1])=>{const av=t1-t0;if(av<.9)return [];const lg=Math.min(max,av*.9),GP=1.1,k=Math.min(nb,Math.max(1,Math.floor((av+GP)/(lg+GP)))),st=(t0+t1)/2-(k*lg+(k-1)*GP)/2;
        return [...Array(k).keys()].map(j=>{const t=st+j*(lg+GP)+lg/2,pas=[0,.15,-.15,.3,-.3,.45,-.45];for(const q of pas){if(t+q-lg/2<t0-.01||t+q+lg/2>t1+.01)continue;const c=pt(t+q,w),A=!gene(c,d,lg)&&accroches(c,d,lg,o.niv);if(A)return {t:t+q,c,lg,A}}return null})});
      /* distances au mur essayées, de la meilleure à la moins bonne ; puis plus finement (une panne ne passe qu'à un endroit précis) ; puis un seul rail au milieu, au besoin plus long (d'une poutre à l'autre) */
      let mieux=[],w=1.3;const larges=[1.3,1.2,1.4,1.1,1.5,1,1.6,.9,1.7,.8,1.8,.7,1.9,2],fines=[];for(let e=.02;e<1.5;e+=.02){fines.push(1.3+e);if(e<.6)fines.push(1.3-e)}
      for(const [E,max,nb] of [[larges,2.4,9],[fines,2.4,9],[larges,2.4,1],[larges,3.2,1]]){if(mieux.length)break;for(const e of E){const r=essai(e,max,nb),v=r.filter(Boolean);if(v.length>mieux.length){mieux=v;w=e}if(r.length&&v.length===r.length)break}}
      mieux.forEach(({t,c,lg,A})=>{const y=o.niv;for(let u=-lg/2;u<=lg/2;u+=.1)poses.push([c[0]+d[0]*u,c[1]+d[1]*u]);barre(noir,c,d,lg,.034,.034,y);[-1,1].forEach(e=>barre(noir,[c[0]+d[0]*e*lg/2,c[1]+d[1]*e*lg/2],d,.016,.042,.042,y+.002));
        A.forEach(([u,ys])=>fixer(noir,c[0]+d[0]*u,c[1]+d[1]*u,y,ys));barre(noir,[c[0]+d[0]*lg*.44,c[1]+d[1]*lg*.44],d,.14,.05,.03,y-.012);/* alimentation */
        /* un objet par rail : ceux qu'on ne regarde pas ne sont pas dessinés */const m=corpsNoir();if(m&&(!RAMPE||!rails.length))RAMPE={temoin:m};rails.push({m:c,d,n,lg,w})});});
    if(rails.length)Object.assign(RAMPE,{rails,poser:add,y:o.niv,cle:null,pieces:[],
      /* petit rail devant une cible qu'aucun rail n'éclaire ; null : rien ne peut le porter */
      barreau:(k,deja,L)=>{const d=[k.n[1],-k.n[0]],lg=Math.min(2.4,Math.max(.9,k.l*2+.3));/* en face, sinon glissé de côté : près d'un angle */for(const g of [0,.15,-.15,.3,-.3,.45,-.45,.6,-.6])for(const w of [1.3,1.2,1.4,1.1,1.5,1,1.6,.9,.8,.7,.6]){const c=[k.x+k.n[0]*w+d[0]*g,k.z+k.n[1]*w+d[1]*g];if(deja.some(q=>{for(let u=-q.lg/2;u<=q.lg/2;u+=.1){const X=q.m[0]+q.d[0]*u-c[0],Z=q.m[1]+q.d[1]*u-c[1];if(Math.abs(X*d[0]+Z*d[1])<lg/2+.2&&Math.abs(X*k.n[0]+Z*k.n[1])<.3)return true}return false}))continue;
        const A=accroches(c,d,lg,o.niv);if(!A)continue;barre(L,c,d,lg,.034,.034,o.niv);[-1,1].forEach(e=>barre(L,[c[0]+d[0]*e*lg/2,c[1]+d[1]*e*lg/2],d,.016,.042,.042,o.niv+.002));A.forEach(([u,ys])=>fixer(L,c[0]+d[0]*u,c[1]+d[1]*u,o.niv,ys));return {m:c,d,n:k.n,lg,w}}return null}})}
  const {x0,x1,z0,z1}=bboxOf(P),lx=(x1-x0)>=(z1-z0);
  if(lt==='spot'||lt==='galerie'){const sp=lt==='galerie'?2.8:2.2,nx=Math.max(1,Math.round((x1-x0)/sp)),nz=Math.max(1,Math.round((z1-z0)/sp)),r=o.encastre?.075:.012,faits=[],
      /* le point de support le plus proche de la place voulue, en tournant autour */
      cher=(x,z)=>{for(let R=0;R<=.95;R+=.03){const k=R?Math.max(8,Math.round(R*160)):1;for(let i=0;i<k;i++){const a=i/k*2*Math.PI,[X,Z]=axe(x+R*Math.cos(a),z+R*Math.sin(a));if(![[.35,0],[-.35,0],[0,.35],[0,-.35]].every(([p,q])=>dans(X+p,Z+q)))continue;
          const f=o.porteurSpot||o.porteur,s=f(X,Z);if(s==null||s===false||[[r,0],[-r,0],[0,r],[0,-r]].some(([p,q])=>{const v=f(X+p,Z+q);return o.encastre?v==null||Math.abs(v-s)>.004:false})||faits.some(q=>Math.hypot(q[0]-X,q[1]-Z)<1))continue;return [X,s,Z]}}return null};
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const q=cher(x0+(x1-x0)*(i+.5)/nx,z0+(z1-z0)*(j+.5)/nz);if(!q)continue;const [x,ys,z]=q;faits.push([x,z]);
      if(o.encastre){points.push([x,ys,z]);cyl(clair,.125,.012,x,ys-.004,z,24);cyl(noir,.09,.006,x,ys-.009,z,24);cyl(verre,.058,.004,x,ys-.0125,z,20)}
      else{const y=Math.min(o.niv,ys-.02);fixer(noir,x,z,y,ys);cyl(noir,.075,.17,x,y-.085,z,24,.085);cyl(verre,.062,.004,x,y-.171,z,20)}
      disque(x,.006,z,1.05)}}
  if(lt==='neon'){const y=o.nivN??o.niv,le=o.travees?!o.sens:lx,cA=le?[z0,z1]:[x0,x1],aA=le?[x0,x1]:[z0,z1],nr=Math.max(1,Math.round((cA[1]-cA[0])/2.6)),rangs=o.travees||[...Array(nr).keys()].map(r=>cA[0]+(cA[1]-cA[0])*(r+.5)/nr),d=le?[1,0]:[0,1],lg=1.8,GP=.9,
      k=Math.max(1,Math.floor((aA[1]-aA[0]-1.2+GP)/(lg+GP))),st=(aA[0]+aA[1])/2-(k*lg+(k-1)*GP)/2,lib=(c,a)=>le?[a,c]:[c,a],dec=[0];for(let e=.05;e<1.25&&!o.travees;e+=.05)dec.push(e,-e);
    rangs.forEach(rg=>{/* tout le rang garde le même alignement : celui qui porte le plus de néons */let mieux=[];for(const e of dec){const v=[];for(let j=0;j<k;j++){const c=lib(rg+e,st+j*(lg+GP)+lg/2),A=accroches(c,d,lg,y);if(A&&[-1,1].every(q=>dans(c[0]+d[1]*q*.35,c[1]+d[0]*q*.35)))v.push([c,A])}if(v.length>mieux.length)mieux=v;if(mieux.length===k)break}
      mieux.forEach(([c,A])=>{/* boîtier, joues d'extrémité et diffuseur opale : lisible même devant un vitrage lumineux */barre(clair,c,d,lg,.075,.045,y);[-1,1].forEach(e=>barre(clair,[c[0]+d[0]*e*lg/2,c[1]+d[1]*e*lg/2],d,.014,.081,.072,y+.002));barre(verre,c,d,lg-.02,.058,.024,y-.043);
        A.forEach(([u,ys])=>fixer(clair,c[0]+d[0]*u,c[1]+d[1]*u,y,ys));disque(c[0],.006,c[1],1.3);if(o.plein&&A[0][1]-y>.1&&A[0][1]-y<.6)disque(c[0],A[0][1]-.007,c[1],1.1)})})}
  corpsNoir();M(clair,ctCorps(o.plein?'clair':'gris',o.plein?'#f1f0ed':'#5d6268'));M(verre,ctLens());fondu(halo,ctHaloM());if(faits3d[0])faits3d[0].accroches=points;/* où ils tiennent : contrôlé par les tests */}

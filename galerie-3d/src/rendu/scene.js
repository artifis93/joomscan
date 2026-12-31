let h=3,B=.6;/* v136 : hauteur des murs variable (S.wh) */

/* Caméra : collisions intégrées */
const cam=new BABYLON.UniversalCamera('cam',V(0,1.7,-2.6),scene);
cam.setTarget(V(0,1.6,4));cam.attachControl($('c'),true);
cam.checkCollisions=true;cam.applyGravity=false;cam.ellipsoid=V(.3,.85,.3);cam.ellipsoidOffset=V(0,0,0);/* le volume de collision va du sol aux yeux ; Babylon le descend déjà de sa demi-hauteur (avant, compté deux fois : centré sur le sol, il butait sur le bas du mur et la marche contre un mur faisait plonger le regard jusqu'à 30 cm du sol) */cam.minZ=.15;cam.fov=1;/* v91 : plan proche reculé → profondeur 3× plus précise, fin du scintillement des pièces proches l'une de l'autre */
cam.speed=.1;cam.angularSensibility=4000;cam.inertia=.88;
cam.keysUp=[90,87,38];cam.keysDown=[83,40];cam.keysLeft=[65,37];cam.keysRight=[68,39];

/* Lumière d'ambiance + environnement réel (reflets) */
const hemi=new BABYLON.HemisphericLight('h',V(0,1,0),scene);hemi.intensity=.8;hemi.diffuse=new BABYLON.Color3(1,1,1);hemi.groundColor=new BABYLON.Color3(1,1,1);
/* Lumière des verrières (S.roof.lj, 0 à 1, 0 = éteinte) : la lumière ambiante, égale partout, vient d'en haut ; dessus plus clairs, côtés et dessous plus sombres. Aucune lampe en plus */
const laisseJour=R=>/^(cat|catoct|catpuits|cathall|glass|gablegl|vault|coffer|lantern)$/.test(R.t)||(!!R.t&&R.t!=='none'&&(!!R.sk||+R.rg>0||+R.bd>0||R.pm==='glass'));
function lumiereJour(){const R=S.roof||{},v=laisseJour(R)?Math.max(0,Math.min(1,+R.lj||0)):0,g=1-.8*v;const rr=rzRenforce(),d=rr?(laisseJour(R)?.36:.56):1;hemi.intensity=(rr?.74:RZ.on?.62:.8)*(1+.35*v);hemi.groundColor.set(g,g,g);
 /* « Réalisme renforcé » : moins d'ambiance sur ce qui regarde le ciel (le sol surtout), où elle effaçait l'ombre des meubles ; les murs gardent la lumière renvoyée par le sol */hemi.diffuse.set(d,d,d)}

/* Reflets : image écrite dans la page (moteur/reflets.env), posée quand elle est entièrement prête et seulement tant que l'écran de
   chargement est là. Absente ou trop longue à préparer : la salle elle-même, captée par rzEnv, sert de reflets pour toute la visite (aucun changement sous les yeux du visiteur) */
const REFLETS=(async()=>{const e=$('reflets3d'),avantVisite=()=>{const l=document.getElementById('ldr');return !!l&&!l.classList.contains('out')};if(!e||!e.textContent)return;
 /* adresse « data: » : lue par Babylon.js sans passer par le réseau, et relue telle quelle si la carte graphique est réinitialisée */
 const t=BABYLON.CubeTexture.CreateFromPrefilteredData('data:application/octet-stream;base64,'+e.textContent.trim(),scene,'.env');
 await new Promise(fini=>{const poser=()=>{if(avantVisite()){scene.environmentTexture=t;scene.environmentIntensity=.35}else t.dispose();fini()};
  if(t.isReady())poser();else t.onLoadObservable.addOnce(poser)})})().catch(e=>signale('reflets',e));

/* Salle : polygone (rectangle 12 × 8 m ou plan SVG), surfaces indépendantes, porte, chaises, cubes */
const sun=new BABYLON.DirectionalLight('sun',V(.5,-1,.3),scene);sun.position=V(0,9,0);sun.intensity=.22;
const sunSG=new BABYLON.ShadowGenerator(2048,sun);sunSG.useContactHardeningShadow=true;sunSG.contactHardeningLightSizeUVRatio=.2;sunSG.filteringQuality=BABYLON.ShadowGenerator.QUALITY_HIGH;sunSG.setDarkness(.65);sunSG.bias=.0006;sunSG.normalBias=.02;
const S={fc:'#141414',door:{e:1,a:0,c:'#d2d5da',w:3.5},chW:'#8a5a45',chM:'#16171a',plan:null,planW:12},SF={};
const sf=k=>SF[k]||(SF[k]=k==='f'?{c:'#f0f0f0',t:'none',z:4}:k==='d'?{c:'#d2d5da',t:'none',z:1}:{c:'#e2e2e2',t:'murblanc',z:2});
const cp=c=>{const o=cnv(c.width,c.height);o.getContext('2d').drawImage(c,0,0);return o},PC={},WM=[];
const MURB='{{images/mur-blanc.jpg}}';
const PRE={
 metal:()=>{const c=cnv(256,256),x=c.getContext('2d');x.fillStyle='#d4d6d9';x.fillRect(0,0,256,256);for(let i=0;i<500;i++){const v=Math.random()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${Math.random()*.12})`;x.fillRect(0,Math.random()*256,256,1+Math.random()*2)}return [c,c]},
 plaster:()=>[null,grain('#808080',5000,.5,1)],
 concrete:()=>{const c=grain('#f1f1f1',700,.03,2),x=c.getContext('2d');for(let i=0;i<160;i++){const px=Math.random()*256,py=Math.random()*256,r=20+Math.random()*60,d=Math.random()<.5;
   [-256,0,256].forEach(ox=>[-256,0,256].forEach(oy=>{const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,r);g.addColorStop(0,d?'rgba(110,110,110,.07)':'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px+ox-r,py+oy-r,2*r,2*r)}))}return [c,grain('#808080',4000,.5,1)]},
};
/* ---- Textures procédurales réalistes : bruit fractal tuilable (512 px), carte de relief dérivée ---- */
function tnoise(W,H,nx,ny){const t=cnv(nx+2,ny+2),tx=t.getContext('2d'),id=tx.createImageData(nx+2,ny+2),v=[];for(let i=0;i<nx*ny;i++)v.push(Math.random()*255);
  for(let j=0;j<ny+2;j++)for(let i=0;i<nx+2;i++){const k=((j-1+ny)%ny)*nx+((i-1+nx)%nx),p=(j*(nx+2)+i)*4;id.data[p]=id.data[p+1]=id.data[p+2]=v[k];id.data[p+3]=255}tx.putImageData(id,0,0);
  const c=cnv(W,H),x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';const sx=W/nx,sy=H/ny;x.drawImage(t,-sx,-sy,(nx+2)*sx,(ny+2)*sy);return x.getImageData(0,0,W,H).data}
function fbm(S,oct,base,ax,ay){ax=ax||1;ay=ay||1;const H=new Float32Array(S*S);let amp=1,tot=0;for(let o=0;o<oct;o++){const d=tnoise(S,S,Math.max(2,Math.round(base*ax*(1<<o))),Math.max(2,Math.round(base*ay*(1<<o))));for(let i=0;i<S*S;i++)H[i]+=d[i*4]/255*amp;tot+=amp;amp*=.55}for(let i=0;i<S*S;i++)H[i]/=tot;return H}
const toC=(S,f)=>{const c=cnv(S,S),x=c.getContext('2d'),id=x.createImageData(S,S);for(let i=0;i<S*S;i++){const r=f(i);id.data[i*4]=r[0];id.data[i*4+1]=r[1];id.data[i*4+2]=r[2];id.data[i*4+3]=255}x.putImageData(id,0,0);return c};
const gry=(S,H,lo,hi)=>toC(S,i=>{const v=Math.max(0,Math.min(255,lo+(hi-lo)*H[i]));return [v,v,v]});
Object.assign(PRE,{
 whitewall:()=>{const S=512,A=fbm(S,5,5),B=fbm(S,3,70);return [toC(S,i=>{const v=243+(A[i]-.5)*5;return [v,v,v-.6]}),gry(S,B,0,255)]},
 plaster:()=>{const S=512,A=fbm(S,5,4),B=fbm(S,4,26);return [toC(S,i=>{const v=238+(A[i]-.5)*12;return [v,v,v-1]}),gry(S,B,0,255)]},
 concrete:()=>{const S=512,A=fbm(S,5,3),B=fbm(S,6,14),P=new Float32Array(S*S);for(let k=0;k<1100;k++){const i=(Math.random()*S*S)|0;P[i]=1;P[(i+1)%(S*S)]=.6;P[(i+S)%(S*S)]=.6}
   return [toC(S,i=>{const v=214+(A[i]-.5)*44-P[i]*38;return [v,v,v+1]}),gry(S,B.map((x,i)=>x-P[i]*.35),0,255)]},
 brick:()=>{const S=512,N=fbm(S,5,16),col=[...Array(40).keys()].map(()=>[150+Math.random()*50,62+Math.random()*24,44+Math.random()*18]);
   const px=i=>{const x=i%S,y=(i/S)|0,row=(y/64)|0,bx=(x+(row%2)*64)%S,by=y%64,id=row*4+((bx/128)|0),m=(bx%128)<4||by<4;return {m,id}};
   return [toC(S,i=>{const q=px(i),f=.82+.36*N[i];if(q.m)return [186*f*.9,180*f*.9,168*f*.9];const c=col[q.id%40];return [c[0]*f,c[1]*f,c[2]*f]}),toC(S,i=>{const q=px(i),v=q.m?20:150+N[i]*90;return [v,v,v]})]},
 wood:()=>{const S=512,G=fbm(S,4,2,24,1),tint=[...Array(8).keys()].map(()=>.85+Math.random()*.3);
   return [toC(S,i=>{const x=i%S,pl=(x/64)|0,gap=(x%64)<1.5,f=tint[pl]*(.78+.44*G[i]);return gap?[40,28,18]:[176*f,122*f,78*f]}),toC(S,i=>{const x=i%S,v=(x%64)<1.5?0:110+G[i]*120;return [v,v,v]})]},
 metal:()=>{const S=512,G=fbm(S,4,2,1,60),F=fbm(S,3,8);return [toC(S,i=>{const v=192+(G[i]-.5)*40+(F[i]-.5)*14;return [v,v,v+2]}),gry(S,G,40,220)]},
 marble:()=>{const S=512,F=fbm(S,5,3),T=fbm(S,4,2);return [toC(S,i=>{const x=i%S,y=(i/S)|0,s=Math.abs(Math.sin(2*Math.PI*(2*x/S+3*y/S)+7*F[i])),vn=Math.pow(1-s,10),v=246-(T[i]-.5)*16;return [v-vn*120,v-vn*118,v-vn*108]}),gry(S,F,120,140)]}
});
const fm=Object.assign(pbr('#ffffff',.4),{environmentIntensity:0}),wmat=i=>WM[i]||(WM[i]=(()=>{const m=pbr('#ffffff',.9);m.maxSimultaneousLights=12;m.environmentIntensity=0;return m})());
const dk=pbr('#1c1c20',.5,.5),skD=(()=>{const m=new BABYLON.StandardMaterial('skd',scene);m.disableLighting=true;m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveColor=BABYLON.Color3.FromHexString('#707070');return m})(),skirt=(()=>{const m=new BABYLON.StandardMaterial('skm',scene);m.disableLighting=true;m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveColor=BABYLON.Color3.FromHexString('#d2d2d2');return m})(),doorM=pbr(S.door.c,.38,.7);
const glass=new BABYLON.StandardMaterial('g',scene);glass.diffuseColor=new BABYLON.Color3(.75,.88,1);glass.specularColor=new BABYLON.Color3(1,1,1);glass.specularPower=128;glass.alpha=.14;glass.backFaceCulling=false;
const sky=new BABYLON.StandardMaterial('sk',scene);sky.emissiveColor=new BABYLON.Color3(1,1,1);sky.disableLighting=true;sky.backFaceCulling=false;
const gm=new BABYLON.StandardMaterial('gm',scene);gm.emissiveColor=new BABYLON.Color3(.1,.8,.3);gm.disableLighting=true;
const mull=Box({width:.08,height:B,depth:.08},'mu');mull.material=dk;mull.isVisible=false;
/* sol extérieur, 1 cm sous celui de la salle. En carrés emboîtés : avec deux triangles de 3 km, la profondeur calculée était si imprécise qu'il passait
   devant le sol de la salle près du visiteur, et y cachait les ombres douces */
const gnd=(()=>{const P=[],I=[],U=[],R=[12,40,150,500,1500];R.forEach(r=>[[-r,-r],[r,-r],[r,r],[-r,r]].forEach(([x,z])=>{P.push(x,-.01,z);U.push(x,z)}));I.push(0,1,2,0,2,3);
  for(let k=0;k<R.length-1;k++)for(let c=0;c<4;c++){const a=4*k+c,b=4*k+(c+1)%4;I.push(a,b+4,b,a,a+4,b+4)}
  const m=new BABYLON.Mesh('gnd',scene),d=new BABYLON.VertexData();d.positions=P;d.indices=I;d.uvs=U;d.normals=P.map((_,i)=>i%3===1?1:0);d.applyToMesh(m);m.material=fm;return m})();gnd.isPickable=false;gnd.receiveShadows=true;
/* Ciel : dôme dont la couleur dépend de la hauteur du regard (couleurs par sommet, sans texture) : blanc à l'horizon, gris clair de plus en plus soutenu vers le haut de l'écran */
{const dome=BABYLON.MeshBuilder.CreateSphere('dome',{diameter:1600,segments:64,sideOrientation:BABYLON.Mesh.BACKSIDE},scene),dm=new BABYLON.StandardMaterial('dm',scene),
   pos=dome.getVerticesData(BABYLON.VertexBuffer.PositionKind),col=[],st=[[0,255,255,255],[8,241,241,243],[18,225,226,229],[28,210,212,217],[90,190,193,200]];
  for(let i=0;i<pos.length;i+=3){const e=Math.max(0,Math.asin(pos[i+1]/Math.hypot(pos[i],pos[i+1],pos[i+2]))*180/Math.PI);let k=0;while(k<st.length-2&&e>st[k+1][0])k++;
    const A=st[k],B=st[k+1],t=Math.min(1,(e-A[0])/(B[0]-A[0]));col.push((A[1]+(B[1]-A[1])*t)/255,(A[2]+(B[2]-A[2])*t)/255,(A[3]+(B[3]-A[3])*t)/255,1)}
  dome.setVerticesData(BABYLON.VertexBuffer.ColorKind,col);
  dm.emissiveColor=new BABYLON.Color3(1,1,1);dm.diffuseColor=dm.specularColor=BABYLON.Color3.Black();dm.disableLighting=true;dm.fogEnabled=false;dm.backFaceCulling=false;dome.material=dm;dome.infiniteDistance=true;dome.isPickable=false}

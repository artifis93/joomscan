/* -- Gorges lumineuses : bandeau LED caché au plafond qui lave le haut des murs -- */
const gorges={objets:[],matiere:null};
function rzCove(){gorges.objets.forEach(n=>{try{n.dispose(false,true)}catch(e){signale('libération de mémoire',e)}});const n0=room.length;rzGorge();gorges.objets=room.slice(n0)}/* libère l'ancienne gorge lumineuse avant de la refaire */
function rzGorge(){try{const C=S.cove;if(!C||!C.on||!SALLE.geo)return;const c=BABYLON.Color3.FromHexString(C.c||'#ffd6a0'),I=Math.max(.1,Math.min(1.5,C.i??.9)),dh=Math.min(1.6,SALLE.hauteur*.45);
  /* R2 : un seul matériau des gorges, réutilisé (avant : un de plus perdu à chaque reconstruction) */const mat=gorges.matiere&&scene.materials.includes(gorges.matiere)?gorges.matiere:(gorges.matiere=new BABYLON.StandardMaterial('rzcv',scene));mat.diffuseColor=mat.specularColor=BABYLON.Color3.Black();mat.emissiveColor=c;mat.disableLighting=true;mat.backFaceCulling=false;mat.zOffset=-3;mat.alphaMode=BABYLON.Engine.ALPHA_ADD;
  const led=new BABYLON.StandardMaterial('rzled',scene);led.disableLighting=true;led.emissiveColor=new BABYLON.Color3(c.r*3+1.5,c.g*3+1.5,c.b*3+1.5);
  const slot=pbr('#e9e7e3',.9);slot.environmentIntensity=0;
  SALLE.geo.E.forEach((e,i)=>{if(!e.ol||e.len<.3)return;const R=new BABYLON.TransformNode('rzc'+i,scene);R.position.set(e.m[0],0,e.m[1]);R.rotation.y=Math.atan2(-e.n[0],-e.n[1]);room.push(R);
    const L=e.len,nx=Math.max(2,Math.round(L/.5)),ny=10,P=[],Cc=[],Id=[];
    for(let j=0;j<=ny;j++){const t=j/ny,y=SALLE.hauteur-.12-dh*t,a=I*Math.pow(1-t,2.2)*(.55+.45*Math.exp(-t*7));for(let k=0;k<=nx;k++){const x=-L/2+L*k/nx,edge=Math.min(1,Math.min(x+L/2,L/2-x)/.35);P.push(x,y,-.009);Cc.push(1,1,1,a*(.35+.65*edge))}}
    for(let j=0;j<ny;j++)for(let k=0;k<nx;k++){const a=j*(nx+1)+k;Id.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
    const m=vaMesh(R,P,Cc,Id,mat);m.name='rzcove';
    /* retombée de faux plafond (caisson) et ruban LED visible en bas */
    const b=Box({width:L+.02,height:.1,depth:.22},'rzsl');b.parent=R;b.position.set(0,SALLE.hauteur-.05,-.11-.01);b.material=slot;b.isPickable=false;room.push(b);
    const l=Box({width:L,height:.012,depth:.02},'rzled');l.parent=R;l.position.set(0,SALLE.hauteur-.105,-.205);l.material=led;l.isPickable=false;room.push(l)})}catch(e){signale('gorges',e)}}

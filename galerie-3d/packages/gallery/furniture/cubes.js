/* Cubes de la salle : volume, motif ou image, ombre au sol */
/* motif à l'échelle : un mètre de cube = une fois le motif (× répétition), sans étirement, lu à l'endroit sur chaque face */
function uvMetres(m,b){const P=m.getVerticesData('position'),N=m.getVerticesData('normal'),U=[],k=b.s||1,W=b.w/200,H=b.h/200,D=b.d/200;
  for(let i=0;i<P.length;i+=3){const [x,y,z]=[P[i],P[i+1],P[i+2]],[nx,ny,nz]=[N[i],N[i+1],N[i+2]];U.push(k*(Math.abs(nx)>.5?D+z*nx:W+(Math.abs(ny)>.5?x:-x*nz)),k*(Math.abs(ny)>.5?D+z:H+y))}m.setVerticesData('uv',U)}
function buildBlocks(){cubes();etapes('cubes')}
function cubes(){bN.forEach(m=>m.dispose(false,m._propre));vider(bN);/* rend d'abord au cube son ombre d'origine : celle de « Réalisme renforcé » est partagée entre cubes identiques, et l'autre restait en mémoire */bS.forEach(m=>{MODULES.poserOmbre(m);m.dispose(false,true)});vider(bS);
  EXPO.cubes.forEach(b=>{const m=Box({width:b.w/100,height:b.h/100,depth:b.d/100},'blk');m.position.set(b.x,b.h/200,b.z);m.rotation.y=b.ry||0;if(b.t){uvMetres(m,b);m.material=fmMat(b.c,b.t,false,b.im,1)}else m.material=pbr(b.c,.8);
    m._propre=!b.t;/* matière à lui seul : libérée avec lui ; les matières partagées le sont par la fiche des meubles */
    m.checkCollisions=true;m.receiveShadows=true;m.metadata={block:b};b._n=m;bN.push(m);
    const W=b.w/100+1,D2=b.d/100+1,g=BABYLON.MeshBuilder.CreateGround('bs',{width:W,height:D2},scene);g.position.set(b.x,.004,b.z);g.rotation.y=b.ry||0;g.isPickable=false;
    g.material=shMat(softCv(Math.round(W*48),Math.round(D2*48),24,28));b._s=g;bS.push(g);
    if(b===CHOIX.cube){m.renderOutline=true;m.outlineColor=new BABYLON.Color3(.16,.24,.61);m.outlineWidth=.01}});sunList()}
APRES.choix.push((n,o)=>{if(n==='cube')buildBlocks();else if(n==='meuble'&&o)bN.forEach(m=>m.renderOutline=false)});

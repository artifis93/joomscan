/* Mur coupé par une fenêtre ou une ouverture : aucune bande ne doit se voir entre les morceaux du mur, et le bas des meubles posés près d'une ouverture garde sa couleur. */
const {ouvrir,ok}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:640,height:520},pause:800});
const r=await p.evaluate(()=>{S.rr=1;rzSet();S.solid=false;S.win=[];works.length=0;document.getElementById('fwadd').click();Object.assign(S.win[0],{a:0,w:.8,hh:1.2,y:1});
  const c=document.createElement('canvas');c.width=c.height=8;const img=c.toDataURL();buildRoom();const k=GE.WIN[0].wall,e=GE.E[k];
  works.push({id:'mc',title:'T',img,w:80,h:80,wall:k,a:-1.3,y:1.5,f:0,m:0});rebuildAll();
  const mt=wmat(k),murs=scene.meshes.filter(m=>m.material===mt&&m.isVisible&&m.isEnabled()&&WALLP[k].includes(m)),
    /* texture : au même point du mur, la même place dans l'image pour tous les morceaux (u = a·x + b, une seule droite) */
    pts=murs.flatMap(m=>{const P=m.getVerticesData('position'),N=m.getVerticesData('normal'),U=m.getVerticesData('uv'),W=m.computeWorldMatrix(true),L=[];
      for(let i=0;i<P.length/3;i++){const n=BABYLON.Vector3.TransformNormal(V(N[3*i],N[3*i+1],N[3*i+2]),W);if(n.x*e.n[0]+n.z*e.n[1]<.9)continue;const v=BABYLON.Vector3.TransformCoordinates(V(P[3*i],P[3*i+1],P[3*i+2]),W);L.push([(v.x-e.m[0])*e.d[0]+(v.z-e.m[1])*e.d[1],U[2*i]])}return L}),
    [x0,u0]=pts.reduce((a,q)=>q[0]<a[0]?q:a),[x1,u1]=pts.reduce((a,q)=>q[0]>a[0]?q:a),pente=(u1-u0)/(x1-x0),
    ecartTexture=Math.max(...pts.map(([x,u])=>Math.abs(u-u0-pente*(x-x0)))),
    projecteurs=lights.filter(l=>l._wi!==undefined),oublies=projecteurs.map(l=>murs.filter(m=>!l.includedOnlyMeshes.includes(m)).length);
  return {murs:murs.length,ecartTexture,projecteurs:projecteurs.length,oublies,ombres:murs.every(m=>m.receiveShadows)}});
ok('une fenêtre laisse quatre morceaux de mur : deux côtés, dessous, dessus',r.murs===4,r);
ok('la texture continue d\'un morceau à l\'autre',r.ecartTexture<1e-4,r.ecartTexture);
ok('les projecteurs du tableau éclairent tous les morceaux',r.projecteurs===2&&r.oublies.every(n=>n===0),r);
ok('tous les morceaux reçoivent les ombres',r.ombres);
/* même plan, de l'autre côté de l'ouverture principale : éclairé aussi si la lumière l'atteint, pas s'il est loin */
const o=await p.evaluate(()=>{const j=GE.gapI,i=j-1,e=GE.E[i],f=GE.E[j],bout=surMur(e,f.m[0],f.m[1])>0?e.len/2:-e.len/2;return {i,j,pres:mursEclaires(i,bout,GE.gap.W+.5),loin:mursEclaires(i,bout,GE.gap.W-.5)}});
ok('au-delà d\'une ouverture, le mur atteint par la lumière est éclairé',o.pres.includes(o.j),o);
ok('au-delà d\'une ouverture, un mur trop loin ne l\'est pas',!o.loin.includes(o.j),o);
/* pied noir au bord de l'ouverture : les pixels du bas du pied restent sombres */
await p.evaluate(()=>{if(mode==='edit')$('mode').click();const G=GE.gap,e=G.e,at=(a,n)=>[e.m[0]+e.d[0]*a+e.n[0]*n,e.m[1]+e.d[1]*a+e.n[1]*n],A=G.a,[x,z]=at(A,.25);
  chairs.length=0;chairs.push({id:'pied',k:'f',x,z,ry:Math.atan2(-e.n[0],-e.n[1]),uc:'#ffffff',wc:'#101010',wt:'wood'});rebuildAll();
  const [cx,cz]=at(A+.9,1.75),[tx,tz]=at(A,.05);goal=null;goalYaw=null;cam.position.set(cx,1.3,cz);cam.rotation.set(.65,Math.atan2(tx-cx,tz-cz),0);viewY=1.3;viewPitch=.65;cam.fov=FOVT=.6});
await p.waitForTimeout(3500);
const q=await p.evaluate(()=>new Promise(fin=>scene.onAfterRenderObservable.addOnce(()=>{const w=eng.getRenderWidth(),H=eng.getRenderHeight(),T=scene.getTransformMatrix(),vp=cam.viewport.toGlobal(w,H),gl=eng._gl,px=new Uint8Array(4),n=chN[0],L=[];n.computeWorldMatrix(true);
  [-1,1].forEach(s=>{/* pieds avant, milieu de la face visible, à 1,2 cm du sol */const c=BABYLON.Vector3.TransformCoordinates(V(s*.31,.012,-.30),n.getWorldMatrix()),v=cam.position.subtract(c);v.y=0;v.normalize();const a=BABYLON.Vector3.Project(c.add(v.scale(.02)),BABYLON.Matrix.Identity(),T,vp);
    gl.readPixels(Math.round(a.x),Math.round(H-a.y),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);L.push(Math.max(px[0],px[1],px[2]))});fin(L)})));
ok('le bas des pieds noirs reste noir près d\'une ouverture',q.every(v=>v<90),q);
ok('aucune erreur dans la page',!errs.length,errs.slice(0,3));await b.close()})();

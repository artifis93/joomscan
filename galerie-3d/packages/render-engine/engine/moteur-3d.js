/* Moteur 3D et scène (render-engine/engine/moteur.ts), et raccourcis utilisés par tout ce qui construit des objets */
const {moteur:eng,scene,echelle:BASE}=MODULES.creerMoteur($('c'),window.devicePixelRatio);
const V=(x,y,z)=>new BABYLON.Vector3(x,y,z),col=h=>BABYLON.Color3.FromHexString(h).toLinearSpace();
const pbr=(h,r=.9,m=0)=>{const x=new BABYLON.PBRMaterial('m',scene);x.albedoColor=col(h);x.roughness=r;x.metallic=m;return x};
const Box=(o,n='b')=>BABYLON.MeshBuilder.CreateBox(n,o,scene);
/* images calculées (render-engine/materials/bruit.ts et motifs.ts) : relief, mouchetis, bruit, suite de nombres fixe, et matières des sols et des murs */
const {relief:nrm,mouchete:grain,bruit:rzN,hasard:rzRand,borner:rzClamp,peindre:toC,gris:gry,MOTIFS:PRE,DIMENSIONS_MOTIFS:RZZ}=MODULES;
const URLC=new WeakMap(),TT=(c,u=1,v=1)=>{let d=URLC.get(c);if(!d)URLC.set(c,d=c.toDataURL());const t=new BABYLON.Texture(d,scene);t.uScale=u;t.vScale=v;return t};

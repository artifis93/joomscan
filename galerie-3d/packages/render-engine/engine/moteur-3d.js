/* Moteur 3D et scène (render-engine/engine/moteur.ts), et raccourcis utilisés par tout ce qui construit des objets */
const {moteur:eng,scene,echelle:BASE}=MODULES.creerMoteur($('c'),window.devicePixelRatio);
const V=(x,y,z)=>new BABYLON.Vector3(x,y,z),col=h=>BABYLON.Color3.FromHexString(h).toLinearSpace();
const pbr=(h,r=.9,m=0)=>{const x=new BABYLON.PBRMaterial('m',scene);x.albedoColor=col(h);x.roughness=r;x.metallic=m;return x};
const Box=(o,n='b')=>BABYLON.MeshBuilder.CreateBox(n,o,scene);
function nrm(c,st){const w=c.width,h=c.height,x=c.getContext('2d'),d=x.getImageData(0,0,w,h).data,o=x.createImageData(w,h),g=(i,j)=>d[(((j+h)%h)*w+((i+w)%w))*4];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const dx=(g(i+1,j)-g(i-1,j))*st/255,dy=(g(i,j+1)-g(i,j-1))*st/255,l=Math.hypot(dx,dy,1),k=(j*w+i)*4;
    o.data[k]=(.5-dx/l*.5)*255;o.data[k+1]=(.5+dy/l*.5)*255;o.data[k+2]=(.5+.5/l)*255;o.data[k+3]=255}
  x.putImageData(o,0,0);return c}
const URLC=new WeakMap(),TT=(c,u=1,v=1)=>{let d=URLC.get(c);if(!d)URLC.set(c,d=c.toDataURL());const t=new BABYLON.Texture(d,scene);t.uScale=u;t.vScale=v;return t};
function grain(base,n,a,sz){const c=cnv(256,256),x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);
  for(let i=0;i<n;i++){const v=Math.random()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${Math.random()*a})`;x.fillRect(Math.random()*256,Math.random()*256,sz*(1+Math.random()*3),sz*(1+Math.random()*3))}return c}

/* earcut 2.2.4 — (c) 2016 Mapbox, licence ISC — triangulation de polygones à trous */
!function(e){"object"==typeof exports&&"undefined"!=typeof module?module.exports=e():"function"==typeof define&&define.amd?define([],e):("undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof self?self:this).earcut=e()}(function(){return function r(x,i,u){function f(n,e){if(!i[n]){if(!x[n]){var t="function"==typeof require&&require;if(!e&&t)return t(n,!0);if(o)return o(n,!0);throw(e=new Error("Cannot find module '"+n+"'")).code="MODULE_NOT_FOUND",e}t=i[n]={exports:{}},x[n][0].call(t.exports,function(e){return f(x[n][1][e]||e)},t,t.exports,r,x,i,u)}return i[n].exports}for(var o="function"==typeof require&&require,e=0;e<u.length;e++)f(u[e]);return f}({1:[function(e,n,t){"use strict";function r(e,n,t){t=t||2;var r,x,i,u,f,o=n&&n.length,v=o?n[0]*t:e.length,p=s(e,0,v,t,!0),y=[];if(p&&p.next!==p.prev){if(o&&(p=function(e,n,t,r){var x,i,u,f,o=[];for(x=0,i=n.length;x<i;x++)f=n[x]*r,u=x<i-1?n[x+1]*r:e.length,(f=s(e,f,u,r,!1))===f.next&&(f.steiner=!0),o.push(function(e){var n=e,t=e;for(;(n.x<t.x||n.x===t.x&&n.y<t.y)&&(t=n),n=n.next,n!==e;);return t}(f));for(o.sort(c),x=0;x<o.length;x++)t=function(e,n){var t=function(e,n){var t,r=n,x=e.x,i=e.y,u=-1/0;do{if(i<=r.y&&i>=r.next.y&&r.next.y!==r.y){var f=r.x+(i-r.y)*(r.next.x-r.x)/(r.next.y-r.y);if(f<=x&&u<f&&(u=f,t=r.x<r.next.x?r:r.next,f===x))return t}}while(r=r.next,r!==n);if(!t)return null;var o,v=t,p=t.x,y=t.y,a=1/0;r=t;for(;x>=r.x&&r.x>=p&&x!==r.x&&D(i<y?x:u,i,p,y,i<y?u:x,i,r.x,r.y)&&(o=Math.abs(i-r.y)/(x-r.x),_(r,e)&&(o<a||o===a&&(r.x>t.x||r.x===t.x&&function(e,n){return E(e.prev,e,n.prev)<0&&E(n.next,e,e.next)<0}(t,r)))&&(t=r,a=o)),r=r.next,r!==v;);return t}(e,n);if(!t)return n;n=j(t,e);return q(n,n.next),q(t,t.next)}(o[x],t);return t}(e,n,p,t)),e.length>80*t){for(var a=r=e[0],l=x=e[1],h=t;h<v;h+=t)(i=e[h])<a&&(a=i),(u=e[h+1])<l&&(l=u),r<i&&(r=i),x<u&&(x=u);f=0!==(f=Math.max(r-a,x-l))?32767/f:0}O(p,y,t,a,l,f,0)}return y}function s(e,n,t,r,x){var i,u;if(x===0<d(e,n,t,r))for(i=n;i<t;i+=r)u=f(i,e[i],e[i+1],u);else for(i=t-r;n<=i;i-=r)u=f(i,e[i],e[i+1],u);return u&&N(u,u.next)&&(C(u),u=u.next),u}function q(e,n){if(!e)return e;n=n||e;var t,r=e;do{if(t=!1,r.steiner||!N(r,r.next)&&0!==E(r.prev,r,r.next))r=r.next;else{if(C(r),(r=n=r.prev)===r.next)break;t=!0}}while(t||r!==n);return n}function O(e,n,t,r,x,i,u){if(e){if(!u&&i){for(var f=e,o=r,v=x,p=i,y=f;0===y.z&&(y.z=k(y.x,y.y,o,v,p)),y.prevZ=y.prev,y.nextZ=y.next,(y=y.next)!==f;);y.prevZ.nextZ=null,y.prevZ=null;var a,l,h,s,c,d,Z,g,w=y,M=1;do{for(l=w,c=w=null,d=0;l;){for(d++,h=l,a=Z=0;a<M&&(Z++,h=h.nextZ);a++);for(g=M;0<Z||0<g&&h;)0!==Z&&(0===g||!h||l.z<=h.z)?(l=(s=l).nextZ,Z--):(h=(s=h).nextZ,g--),c?c.nextZ=s:w=s,s.prevZ=c,c=s;l=h}}while(c.nextZ=null,M*=2,1<d)}for(var b,m,z=e;e.prev!==e.next;)if(b=e.prev,m=e.next,i?function(e,n,t,r){var x=e.prev,i=e,u=e.next;if(0<=E(x,i,u))return;var f=x.x,o=i.x,v=u.x,p=x.y,y=i.y,a=u.y,l=f<o?f<v?f:v:o<v?o:v,h=p<y?p<a?p:a:y<a?y:a,s=o<f?v<f?f:v:v<o?o:v,c=y<p?a<p?p:a:a<y?y:a,d=k(l,h,n,t,r),Z=k(s,c,n,t,r),g=e.prevZ,w=e.nextZ;for(;g&&g.z>=d&&w&&w.z<=Z;){if(g.x>=l&&g.x<=s&&g.y>=h&&g.y<=c&&g!==x&&g!==u&&D(f,p,o,y,v,a,g.x,g.y)&&0<=E(g.prev,g,g.next))return;if(g=g.prevZ,w.x>=l&&w.x<=s&&w.y>=h&&w.y<=c&&w!==x&&w!==u&&D(f,p,o,y,v,a,w.x,w.y)&&0<=E(w.prev,w,w.next))return;w=w.nextZ}for(;g&&g.z>=d;){if(g.x>=l&&g.x<=s&&g.y>=h&&g.y<=c&&g!==x&&g!==u&&D(f,p,o,y,v,a,g.x,g.y)&&0<=E(g.prev,g,g.next))return;g=g.prevZ}for(;w&&w.z<=Z;){if(w.x>=l&&w.x<=s&&w.y>=h&&w.y<=c&&w!==x&&w!==u&&D(f,p,o,y,v,a,w.x,w.y)&&0<=E(w.prev,w,w.next))return;w=w.nextZ}return 1}(e,r,x,i):function(e){var n=e.prev,t=e,e=e.next;if(0<=E(n,t,e))return;var r=n.x,x=t.x,i=e.x,u=n.y,f=t.y,o=e.y,v=r<x?r<i?r:i:x<i?x:i,p=u<f?u<o?u:o:f<o?f:o,y=x<r?i<r?r:i:i<x?x:i,a=f<u?o<u?u:o:o<f?f:o,l=e.next;for(;l!==n;){if(l.x>=v&&l.x<=y&&l.y>=p&&l.y<=a&&D(r,u,x,f,i,o,l.x,l.y)&&0<=E(l.prev,l,l.next))return;l=l.next}return 1}(e))n.push(b.i/t|0),n.push(e.i/t|0),n.push(m.i/t|0),C(e),e=m.next,z=m.next;else if((e=m)===z){u?1===u?O(e=function(e,n,t){var r=e;do{var x=r.prev,i=r.next.next}while(!N(x,i)&&U(x,r,r.next,i)&&_(x,i)&&_(i,x)&&(n.push(x.i/t|0),n.push(r.i/t|0),n.push(i.i/t|0),C(r),C(r.next),r=e=i),r=r.next,r!==e);return q(r)}(q(e),n,t),n,t,r,x,i,2):2===u&&function(e,n,t,r,x,i){var u=e;do{for(var f,o=u.next.next;o!==u.prev;){if(u.i!==o.i&&function(e,n){return e.next.i!==n.i&&e.prev.i!==n.i&&!function(e,n){var t=e;do{if(t.i!==e.i&&t.next.i!==e.i&&t.i!==n.i&&t.next.i!==n.i&&U(t,t.next,e,n))return 1}while(t=t.next,t!==e);return}(e,n)&&(_(e,n)&&_(n,e)&&function(e,n){var t=e,r=!1,x=(e.x+n.x)/2,i=(e.y+n.y)/2;for(;t.y>i!=t.next.y>i&&t.next.y!==t.y&&x<(t.next.x-t.x)*(i-t.y)/(t.next.y-t.y)+t.x&&(r=!r),t=t.next,t!==e;);return r}(e,n)&&(E(e.prev,e,n.prev)||E(e,n.prev,n))||N(e,n)&&0<E(e.prev,e,e.next)&&0<E(n.prev,n,n.next))}(u,o))return f=j(u,o),u=q(u,u.next),f=q(f,f.next),O(u,n,t,r,x,i,0),O(f,n,t,r,x,i,0);o=o.next}}while(u=u.next,u!==e)}(e,n,t,r,x,i):O(q(e),n,t,r,x,i,1);break}}}function c(e,n){return e.x-n.x}function k(e,n,t,r,x){return(e=1431655765&((e=858993459&((e=252645135&((e=16711935&((e=(e-t)*x|0)|e<<8))|e<<4))|e<<2))|e<<1))|(n=1431655765&((n=858993459&((n=252645135&((n=16711935&((n=(n-r)*x|0)|n<<8))|n<<4))|n<<2))|n<<1))<<1}function D(e,n,t,r,x,i,u,f){return(e-u)*(i-f)<=(x-u)*(n-f)&&(t-u)*(n-f)<=(e-u)*(r-f)&&(x-u)*(r-f)<=(t-u)*(i-f)}function E(e,n,t){return(n.y-e.y)*(t.x-n.x)-(n.x-e.x)*(t.y-n.y)}function N(e,n){return e.x===n.x&&e.y===n.y}function U(e,n,t,r){var x=v(E(e,n,t)),i=v(E(e,n,r)),u=v(E(t,r,e)),f=v(E(t,r,n));return x!==i&&u!==f||(0===x&&o(e,t,n)||(0===i&&o(e,r,n)||(0===u&&o(t,e,r)||!(0!==f||!o(t,n,r)))))}function o(e,n,t){return n.x<=Math.max(e.x,t.x)&&n.x>=Math.min(e.x,t.x)&&n.y<=Math.max(e.y,t.y)&&n.y>=Math.min(e.y,t.y)}function v(e){return 0<e?1:e<0?-1:0}function _(e,n){return E(e.prev,e,e.next)<0?0<=E(e,n,e.next)&&0<=E(e,e.prev,n):E(e,n,e.prev)<0||E(e,e.next,n)<0}function j(e,n){var t=new u(e.i,e.x,e.y),r=new u(n.i,n.x,n.y),x=e.next,i=n.prev;return(e.next=n).prev=e,(t.next=x).prev=t,(r.next=t).prev=r,(i.next=r).prev=i,r}function f(e,n,t,r){e=new u(e,n,t);return r?(e.next=r.next,(e.prev=r).next.prev=e,r.next=e):(e.prev=e).next=e,e}function C(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function u(e,n,t){this.i=e,this.x=n,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function d(e,n,t,r){for(var x=0,i=n,u=t-r;i<t;i+=r)x+=(e[u]-e[i])*(e[i+1]+e[u+1]),u=i;return x}n.exports=r,(n.exports.default=r).deviation=function(e,n,t,r){var x=n&&n.length,i=x?n[0]*t:e.length,u=Math.abs(d(e,0,i,t));if(x)for(var f=0,o=n.length;f<o;f++){var v=n[f]*t,p=f<o-1?n[f+1]*t:e.length;u-=Math.abs(d(e,v,p,t))}for(var y=0,f=0;f<r.length;f+=3){var a=r[f]*t,l=r[f+1]*t,h=r[f+2]*t;y+=Math.abs((e[a]-e[h])*(e[1+l]-e[1+a])-(e[a]-e[l])*(e[1+h]-e[1+a]))}return 0===u&&0===y?0:Math.abs((y-u)/u)},r.flatten=function(e){for(var n=e[0][0].length,t={vertices:[],holes:[],dimensions:n},r=0,x=0;x<e.length;x++){for(var i=0;i<e[x].length;i++)for(var u=0;u<n;u++)t.vertices.push(e[x][i][u]);0<x&&(r+=e[x-1].length,t.holes.push(r))}return t}},{}]},{},[1])(1)});

/* ===== v146 : toits détaillés des espaces du catalogue (plafond à puits de lumière, lanterneau, halle métallique), fidèles aux images proposées ===== */
/* parquet de chêne à lames décalées (comme les images du catalogue) */
PRE.oak=()=>{const S=1024,RH=64,PL=512,G=rzN(512,4,2,18,1),N=rzN(512,3,6),R=rzRand(21),tn=[...Array(64).keys()].map(()=>[.86+R()*.24,R()*512|0,R()*512|0]);
  const at=i=>{const x=i%S,y=(i/S)|0,row=(y/RH)|0,xo=(x+(row%2)*PL/2+row*97)%S,pi=(xo/PL)|0,id=(row*2+pi)%64,yl=y%RH,xl=xo%PL,seam=yl<1.2||xl<1.5,t=tn[id];return {t,u:(xl+t[1])%512,v:((yl*3+t[2])|0)%512,seam}};
  return [toC(S,i=>{const q=at(i);if(q.seam)return [92,72,52];const g=G[q.v*512+q.u],n=N[q.v*512+q.u],f=q.t[0]*(.86+.22*g+.08*n);return [rzClamp(214*f),rzClamp(186*f),rzClamp(150*f)]}),
          toC(S,i=>{const q=at(i),v=q.seam?14:130+G[q.v*512+q.u]*90;return [v,v,v]})]};
RZZ.oak=3.2;RZG.oak=.22;
{const sel=$('sft');if(sel&&![...sel.options].some(o=>o.value==='oak')){const o=document.createElement('option');o.value='oak';o.textContent='Parquet chêne (lames)';sel.insertBefore(o,sel.querySelector('option[value="chevron"]'))}}
/* triangulation de polygones à trous (earcut) et normales orientées */
let CTconv=0;function ctConv(){if(CTconv)return CTconv;const n=[];BABYLON.VertexData.ComputeNormals([0,0,0,1,0,0,0,0,1],[0,1,2],n);CTconv=n[1]<0?1:-1;return CTconv}
function ctMesh(name,faces,mat,uvs){/* faces : [{P:[[x,y,z]...],T:[i,j,k,...],N:[nx,ny,nz]}] — enroulement corrigé selon la normale voulue */
  const pos=[],ind=[],nor=[],uv=[],cv=ctConv();faces.forEach(f=>{const o=pos.length/3;f.P.forEach(p=>{pos.push(p[0],p[1],p[2]);nor.push(f.N[0],f.N[1],f.N[2]);
    const a=Math.abs(f.N[1])>.5?[p[0],p[2]]:Math.abs(f.N[0])>Math.abs(f.N[2])?[p[2],p[1]]:[p[0],p[1]];uv.push(a[0]*(uvs||1),a[1]*(uvs||1))});
    for(let k=0;k<f.T.length;k+=3){const A=f.P[f.T[k]],B=f.P[f.T[k+1]],C=f.P[f.T[k+2]],e1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],e2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],d=cv*(cr[0]*f.N[0]+cr[1]*f.N[1]+cr[2]*f.N[2]);
      ind.push(...(d>=0?[o+f.T[k],o+f.T[k+1],o+f.T[k+2]]:[o+f.T[k],o+f.T[k+2],o+f.T[k+1]]))}});
  const m=new BABYLON.Mesh(name,scene),vd=new BABYLON.VertexData();vd.positions=pos;vd.indices=ind;vd.normals=nor;vd.uvs=uv;vd.applyToMesh(m);m.material=mat;return m}
function ctOff(p,d){const s=aireP(p)>0?1:-1;return p.map((a,i)=>{const pa=p[(i+p.length-1)%p.length],pb=p[(i+1)%p.length],n=(u,v)=>{const dx=v[0]-u[0],dz=v[1]-u[1],L=Math.hypot(dx,dz)||1;return [s*dz/L,-s*dx/L]},n1=n(pa,a),n2=n(a,pb),den=1+n1[0]*n2[0]+n1[1]*n2[1],k=den>.2?1/den:5;return [a[0]+(n1[0]+n2[0])*k*d,a[1]+(n1[1]+n2[1])*k*d]})}

/* dalle horizontale percée (dessous, dessus, chants extérieurs et parois des trémies) */
function ctSlab(outer,holes,y0,y1,mat,wmat){const flat=[],hi=[];outer.forEach(p=>flat.push(p[0],p[1]));holes.forEach(h=>{hi.push(flat.length/2);h.forEach(p=>flat.push(p[0],p[1]))});
  const T=earcut(flat,hi,2),pts=[];for(let i=0;i<flat.length;i+=2)pts.push([flat[i],flat[i+1]]);const F=[];
  F.push({P:pts.map(p=>[p[0],y0,p[1]]),T,N:[0,-1,0]});F.push({P:pts.map(p=>[p[0],y1,p[1]]),T,N:[0,1,0]});
  const side=(P,inward)=>{const s=aireP(P)>0?1:-1;P.forEach((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;let n=[s*dz/L,0,-s*dx/L];if(inward)n=[-n[0],0,-n[2]];F.push({P:[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],T:[0,1,2,0,2,3],N:n})})};
  side(outer,false);const n0=F.length;holes.forEach(h=>side(h,true));if(!wmat)return ctMesh('roof',F,mat,.5);const W=F.splice(n0);return [ctMesh('roof',F,mat,.5),ctMesh('well',W,wmat,.5)]}
function ctBeam(a,b,w,hh,mat,I){const d=b.subtract(a),L=d.length();if(L<.02)return null;let m;if(I){m=BABYLON.MeshBuilder.ExtrudeShape('ib',{shape:ish(w,hh),path:[a,b],closeShape:true,cap:BABYLON.Mesh.CAP_ALL},scene)}else{m=Box({width:w,height:hh,depth:L},'rfb');m.position=a.add(b).scale(.5);m.lookAt(b)}m.material=mat;return m}
const CTM={};const ctMat=(k,f)=>CTM[k]&&CTM[k].getScene&&CTM[k].getScene()?CTM[k]:(CTM[k]=f());
function ctPlaster(){return ctMat('pl',()=>{const m=pbr('#efeeeb',.92);m.environmentIntensity=.35;m.emissiveColor=new BABYLON.Color3(.36,.36,.355);m.maxSimultaneousLights=12;const q=PC.whitewall||(PC.whitewall=PRE.whitewall());m.albedoTexture=TT(q[0],.4,.4);m.albedoColor=new BABYLON.Color3(1.05,1.05,1.04);m.backFaceCulling=false;m.twoSidedLighting=true;return m})}
/* matières recolorées sur place : une seule par usage, même si l'on essaie cent couleurs */
const teinteToit=(c,def)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:def;
function ctTeinte(k,c,f){const m=ctMat(k,f);if(m._teinte!==c){m._teinte=c;m.albedoColor=col(c)}return m}
/* ferrures : platines, tirants, boulons, menuiseries (S.roof.fc) */
const FERRURE='#1d1f22',ctBlack=()=>ctTeinte('bk',teinteToit((S.roof||{}).fc,FERRURE),()=>{const m=pbr('#1b1c1f',.45,.6);m.maxSimultaneousLights=12;return m});
function ctGlowM(){return ctMat('gw',()=>{const m=new BABYLON.StandardMaterial('ctg',scene);m.disableLighting=true;m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveColor=new BABYLON.Color3(1,1,1);m.backFaceCulling=false;m.alphaMode=BABYLON.Engine.ALPHA_ADD;m.zOffset=-2;return m})}
/* verrière plate au sommet du puits : ciel bleu pâle et fine grille de métal clair */
function ctVerrierePlate(q,top,add){const gm=(()=>{const c=cnv(256,256),x=c.getContext('2d'),g=x.createLinearGradient(0,0,256,256);g.addColorStop(0,'#c4dcf5');g.addColorStop(.55,'#e9f3fd');g.addColorStop(1,'#cfe2f6');x.fillStyle=g;x.fillRect(0,0,256,256);
      const m=new BABYLON.StandardMaterial('ciel',scene);m.disableLighting=true;m.emissiveTexture=new BABYLON.Texture(c.toDataURL(),scene);m.emissiveColor=new BABYLON.Color3(.04,.05,.07);m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.backFaceCulling=false;m.fogEnabled=false;return m})(),
    metal=pbr('#b9bdc2',.4,.5);metal.maxSimultaneousLights=12;
  const [a,b,c,d]=q.P,ciel=ctMesh('sky',[{P:q.P.map(p=>[p[0],top,p[1]]),T:[0,1,2,0,2,3],N:[0,-1,0]}],gm,1/Math.max(q.w,q.d));ciel._propre=1;add(ciel);
  const barres=[],pose=(p1,p2,w,hh,y)=>{const m=ctBeam(V(p1[0],y,p1[1]),V(p2[0],y,p2[1]),w,hh,metal);m&&barres.push(m)},mix=mixP,
    nx=Math.max(2,Math.round(q.w/1.1)),nz=Math.max(2,Math.round(q.d/1.1));
  for(let i=1;i<nx;i++)pose(mix(a,b,i/nx),mix(d,c,i/nx),.035,.05,top-.03);
  for(let j=1;j<nz;j++)pose(mix(a,d,j/nz),mix(b,c,j/nz),.035,.046,top-.028);
  q.P.forEach((p,i)=>pose(p,q.P[(i+1)%4],.09,.07,top-.04));
  const f=BABYLON.Mesh.MergeMeshes(barres,true,true);if(f){f.material=metal;f._propre=1;add(f)}}
/* plan des puits de lumière (même règle que les images raytracées du catalogue) */
function ctSkies(P,holes,mode){const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),Lx=x1-x0,Lz=z1-z0,o=[];
  if(mode==='puits'){/* un grand puits au milieu, deux dans une salle très longue ; s'il sort des murs, on revient aux petits puits */
    const lx=Lx>=Lz,L=lx?Lx:Lz,Rt=S.roof||{},n=+Rt.pn?Math.min(3,+Rt.pn):L>16?2:1,f=Math.max(.3,Math.min(.75,(+Rt.pl||56)/100)),w=(lx?L/n:Lx)*f,d=(lx?Lz:L/n)*f;
    for(let i=0;i<n;i++){const cx=lx?x0+Lx*(i+.5)/n:(x0+x1)/2,cz=lx?(z0+z1)/2:z0+Lz*(i+.5)/n,R=[[cx-w/2,cz-d/2],[cx+w/2,cz-d/2],[cx+w/2,cz+d/2],[cx-w/2,cz+d/2]];
      const libre=R.every((a,k)=>{const b=R[(k+1)%4];return [0,.25,.5,.75].every(t=>{const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;return ptIn(x,z,P)&&!holes.some(h=>ptIn(x,z,h))})})&&!holes.some(h=>h.some(q=>ptIn(q[0],q[1],R)));
      if(libre)o.push({k:'rect',P:R,cx,cz,w,d})}
    if(o.length)return o}
  if(mode==='oct'){const r=Math.min(Lx,Lz)*.2,cx=(x0+x1)/2,cz=(z0+z1)/2;const OP=[...Array(8).keys()].map(k=>[cx+r*Math.cos(Math.PI/8+k*Math.PI/4),cz+r*Math.sin(Math.PI/8+k*Math.PI/4)]);if(!holes.some(hq=>OP.some(c=>ptIn(c[0],c[1],hq))||hq.some(q=>ptIn(q[0],q[1],OP)))){o.push({k:'oct',P:OP,cx,cz,r});return o}}
  const nx=Math.max(1,Math.round(Lx/7)),nz=Math.max(1,Math.round(Lz/9));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const sx=x0+Lx*(i+.5)/nx,sz=z0+Lz*(j+.5)/nz,w=Math.min(Lx/nx*.5,3.2),d=Math.min(Lz/nz*.55,4.5),m=.4;
    const cs=[[sx-w/2-m,sz-d/2-m],[sx+w/2+m,sz-d/2-m],[sx+w/2+m,sz+d/2+m],[sx-w/2-m,sz+d/2+m]];if(!cs.every(c=>ptIn(c[0],c[1],P)))continue;
    if(holes.some(hq=>cs.some(c=>ptIn(c[0],c[1],hq))||hq.some(q=>q[0]>sx-w/2-m&&q[0]<sx+w/2+m&&q[1]>sz-d/2-m&&q[1]<sz+d/2+m)))continue;
    o.push({k:'rect',P:[[sx-w/2,sz-d/2],[sx+w/2,sz-d/2],[sx+w/2,sz+d/2],[sx-w/2,sz+d/2]],cx:sx,cz:sz,w,d})}return o}
/* projecteur sur rail (d'après les photos de référence) : adaptateur, bras, corps cylindrique noir mat, face avant en retrait, optique chaude */
function ctSpot(parts,glow,p,n,y,aim){const dir=(aim||V(-n[0],-.62,-n[1])).normalize(),yaw=Math.atan2(n[0],n[1]);
  const ad=Box({width:.045,height:.045,depth:.11},'sp');ad.position.set(p[0],y-.024,p[1]);ad.rotation.y=yaw;parts.push(ad);
  /* pièces de quelques millimètres : peu de facettes (les anneaux en avaient 1 150 et 1 570 chacun, soit 90 000 triangles pour une salle) */
  const B=BABYLON.MeshBuilder,st=B.CreateCylinder('sp',{diameter:.012,height:.04,tessellation:6,cap:BABYLON.Mesh.NO_CAP},scene);st.position.set(p[0],y-.06,p[1]);parts.push(st);
  const pv=V(p[0],y-.11,p[1]),q=BABYLON.Quaternion.FromLookDirectionLH(dir,V(0,1,0)).multiply(BABYLON.Quaternion.RotationAxis(V(1,0,0),Math.PI/2)),body=pv.add(dir.scale(.01));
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
/* tache de lumière du projecteur sur le mur (lumière douce en ogive, comme un éclairage de musée) */
function ctScallopM(){return ctLum('scal',.46,()=>{const W=128,H=256,c=cnv(W,H),x=c.getContext('2d'),id=x.createImageData(W,H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=(i/(W-1))*2-1,v=j/(H-1),top=.08,cw=v<top?0:Math.min(1,Math.sqrt((v-top)/.5))*.92,e=cw>0?Math.max(0,1-Math.pow(Math.abs(u)/cw,2.4)):0,f=v<top?0:Math.pow(Math.min(1,(v-top)/.12),1.5)*Math.pow(1-v,1.2),a=e*f*255;const k=(j*W+i)*4;id.data[k]=255;id.data[k+1]=255;id.data[k+2]=255;id.data[k+3]=a}x.putImageData(id,0,0);
  const t=new BABYLON.Texture(c.toDataURL(),scene);t.hasAlpha=true;t.wrapU=t.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;const m=new BABYLON.StandardMaterial('scal',scene);m.disableLighting=true;m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.emissiveTexture=t;m.diffuseColor=BABYLON.Color3.Black();m.alphaMode=BABYLON.Engine.ALPHA_ADD;m.backFaceCulling=false;m.zOffset=-3;return m})}
/* éclairage du toit : type, couleur de la lumière et couleur des luminaires choisis dans « Éclairage du toit » */
let CTL={lt:'rail',lc:'#fff0d6',rc:''};
function ctHaloM(){return ctLum('halo',.13,()=>{const c=cnv(128,128),x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  const t=new BABYLON.Texture(c.toDataURL(),scene);t.hasAlpha=true;const m=new BABYLON.StandardMaterial('halo',scene);m.disableLighting=true;m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.emissiveTexture=t;m.diffuseColor=BABYLON.Color3.Black();m.alphaMode=BABYLON.Engine.ALPHA_ADD;m.backFaceCulling=false;m.disableDepthWrite=true;m.zOffset=-2;return m})}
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
  const trous=S.solid?[]:HL(),dans=(x,z)=>ptIn(x,z,P)&&!trous.some(q=>ptIn(x,z,q)),points=[],faits3d=[],noir=[],clair=[],verre=[],halo=[],taches=[],
    /* pièces d'une même matière réunies en un objet */
    M=(L,mat)=>{const m=L.length&&BABYLON.Mesh.MergeMeshes(L,true,true);L.length=0;if(!m)return;m.name='luminaire';m.material=mat;add(m);faits3d.push(m);return m},
    corpsNoir=()=>M(noir,ctCorps('noir','#040405')),fondu=(L,mat)=>{const m=M(L,mat);if(m)m.receiveShadows=false},
    cyl=(L,d,hh,x,yy,z,t=16,d2)=>{const m=BABYLON.MeshBuilder.CreateCylinder('lum',{diameterTop:d,diameterBottom:d2||d,height:hh,tessellation:t},scene);m.position.set(x,yy,z);L.push(m);return m},
    disque=(x,yy,z,r)=>{const m=BABYLON.MeshBuilder.CreateDisc('lum',{radius:r,tessellation:28},scene);m.rotation.x=yy<h/2?Math.PI/2:-Math.PI/2;m.position.set(x,yy,z);halo.push(m)},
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
  if(lt==='rail'||lt==='galerie'){const s=aireP(P)>0?1:-1,G=!S.solid&&GE.gap,poses=[],/* deux rails ne se croisent ni ne se touchent */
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
        const nsp=lg>2?3:2;for(let j=0;j<nsp;j++){const u=((j+.5)/nsp-.5)*lg*.82,p=[c[0]+d[0]*u,c[1]+d[1]*u],yy=y-.034;ctSpot(noir,verre,p,n,yy,V(-n[0]*w,-(yy-.13-h*.55),-n[1]*w));
          if(S.solid)continue;const m=pt(t+u,.012),baie=(GE.WIN||[]).some(f=>{const E=GE.E[f.wall];return E&&Math.hypot(E.m[0]+E.d[0]*f.a-m[0],E.m[1]+E.d[1]*f.a-m[1])<f.hw+.3});if(baie)continue;/* pas de tache de lumière sur une vitre */
          const sh=Math.min(h-.05,2.9),pl=BABYLON.MeshBuilder.CreatePlane('lum',{width:1.5,height:sh},scene);pl.position.set(m[0],h-.05-sh/2,m[1]);pl.rotation.y=Math.atan2(-n[0],-n[1]);taches.push(pl)}
        /* un objet par rail : ceux qu'on ne regarde pas ne sont pas dessinés */corpsNoir();M(verre,ctLens())});fondu(taches,ctScallopM());})}
  const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),lx=(x1-x0)>=(z1-z0);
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
  corpsNoir();M(clair,ctCorps(o.plein?'clair':'gris',o.plein?'#f1f0ed':'#5d6268'));M(verre,ctLens());fondu(halo,ctHaloM());fondu(taches,ctScallopM());if(faits3d[0])faits3d[0].accroches=points;/* où ils tiennent : contrôlé par les tests */}
/* verrière en pyramide tronquée au-dessus du puits : vitrage lumineux et menuiseries acier */
function ctLantern(q,top,add){const bk=ctBlack(),n=q.P.length,cx=q.cx,cz=q.cz,R0=q.k==='oct'?q.r:Math.min(q.w,q.d)/2,hp=Math.max(.45,R0*.55),inset=q.k==='oct'?.35:Math.min(.42,Math.min(q.w,q.d)*.3)/Math.min(q.w,q.d)*2,
    T=q.P.map(p=>[cx+(p[0]-cx)*(1-inset),cz+(p[1]-cz)*(1-inset)]),gm=ctMat('skyg',()=>{const c=cnv(256,256),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#dfe9f4');x.fillStyle=g;x.fillRect(0,0,256,256);for(let i=0;i<40;i++){x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(Math.random()*256,Math.random()*256,40,10,0,0,7);x.fill()}
      const m=new BABYLON.StandardMaterial('skyg',scene);m.disableLighting=true;m.emissiveTexture=TT(c);m.emissiveColor=new BABYLON.Color3(1.7,1.72,1.78);m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.backFaceCulling=false;return m}),F=[],bars=[];
  for(let i=0;i<n;i++){const a=q.P[i],b=q.P[(i+1)%n],c=T[(i+1)%n],d=T[i];F.push({P:[[a[0],top,a[1]],[b[0],top,b[1]],[c[0],top+hp,c[1]],[d[0],top+hp,d[1]]],T:[0,1,2,0,2,3],N:[0,-1,0]});
    for(let j=0;j<=4;j++){const f=j/4,A=V(a[0]+(b[0]-a[0])*f,top,a[1]+(b[1]-a[1])*f),B=V(d[0]+(c[0]-d[0])*f,top+hp,d[1]+(c[1]-d[1])*f),m=ctBeam(A,B,.035,.05,bk);m&&bars.push(m)}
    [.5].forEach(f=>{const A=V(a[0]+(d[0]-a[0])*f,top+hp*f,a[1]+(d[1]-a[1])*f),B=V(b[0]+(c[0]-b[0])*f,top+hp*f,b[1]+(c[1]-b[1])*f),m=ctBeam(A,B,.035,.05,bk);m&&bars.push(m)});
    const m1=ctBeam(V(a[0],top,a[1]),V(b[0],top,b[1]),.08,.08,bk),m2=ctBeam(V(d[0],top+hp,d[1]),V(c[0],top+hp,c[1]),.05,.06,bk);m1&&bars.push(m1);m2&&bars.push(m2)}
  F.push({P:T.map(p=>[p[0],top+hp,p[1]]),T:earcut(T.flat(),null,2),N:[0,-1,0]});const g=ctMesh('sky',F,gm);g.isPickable=false;add(g);
  if(q.k==='rect'){for(let j=1;j<4;j++){const f=j/4,A=V(T[0][0]+(T[1][0]-T[0][0])*f,top+hp,T[0][1]+(T[1][1]-T[0][1])*f),B=V(T[3][0]+(T[2][0]-T[3][0])*f,top+hp,T[3][1]+(T[2][1]-T[3][1])*f),m=ctBeam(A,B,.035,.05,bk);m&&bars.push(m)}}
  const mb=BABYLON.Mesh.MergeMeshes(bars,true,true);if(mb){mb.material=bk;add(mb)}}
function ctPlafond(mode,add){const P=GE.pts,holes=HL(),O=ctOff(P,.26),Tk=mode==='puits'?Math.max(.5,Math.min(2.2,+(S.roof||{}).pp||1.1)):mode==='oct'?1.1:.75,sk=ctSkies(P,holes,mode),y=h,pl=ctPlaster(),bk=ctBlack(),wm=ctMat('well',()=>{const m=pbr('#f3f2ef',.95);m.environmentIntensity=.6;m.maxSimultaneousLights=12;m.backFaceCulling=false;return m});
  const sl=ctSlab(O,sk.map(s=>s.P),y,y+Tk,pl,wm);sl.forEach(m=>{m.receiveShadows=true;add(m)});
  const gw=ctGlowM();sk.forEach(q=>{const top=y+Tk;if(mode==='puits')ctVerrierePlate(q,top,add);else ctLantern(q,top,add);
    /* lumière du jour qui descend le long des parois du puits */const n=q.P.length,PP=[],C=[],I=[];q.P.forEach((a,i)=>{const b=q.P[(i+1)%n],cx=q.cx,cz=q.cz,ia=[a[0]+(cx-a[0])*.004,a[1]+(cz-a[1])*.004],ib=[b[0]+(cx-b[0])*.004,b[1]+(cz-b[1])*.004],o=PP.length/3;
      [[ia,top,.5],[ib,top,.5],[ib,y,.04],[ia,y,.04]].forEach(([p,yy,al])=>{PP.push(p[0],yy,p[1]);C.push(1,.99,.97,al)});I.push(o,o+1,o+2,o,o+2,o+3)});
    const gm=new BABYLON.Mesh('wg',scene),vd=new BABYLON.VertexData(),nn=[];BABYLON.VertexData.ComputeNormals(PP,I,nn);vd.positions=PP;vd.indices=I;vd.normals=nn;vd.colors=C;vd.applyToMesh(gm);gm.hasVertexAlpha=true;gm.material=gw;gm.isPickable=false;add(gm);
    /* fine cornière d'acier au bas du puits */const fr=[];q.P.forEach((a,i)=>{const b=q.P[(i+1)%n],m=ctBeam(V(a[0],y+.012,a[1]),V(b[0],y+.012,b[1]),.012,.024,bk);m&&fr.push(m)});const fm2=BABYLON.Mesh.MergeMeshes(fr,true,true);if(fm2){fm2.material=ctMat('alu',()=>{const m=pbr('#c9cbcf',.35,.9);return m});add(fm2)}
    /* halo de lumière au sol sous la verrière */const r=q.k==='oct'?q.r*1.4:Math.max(q.w,q.d)*.75,P2=[],C2=[],I2=[],N=24;P2.push(q.cx,.004,q.cz);C2.push(1,1,1,.09);for(let k=0;k<=N;k++){const a=k/N*6.283;P2.push(q.cx+Math.cos(a)*r*(q.k==='rect'?q.w/Math.max(q.w,q.d):1)*1.2,.004,q.cz+Math.sin(a)*r*(q.k==='rect'?q.d/Math.max(q.w,q.d):1)*1.2);C2.push(1,1,1,0);if(k)I2.push(0,k,k+1)}
    const fp=new BABYLON.Mesh('fg',scene),v2=new BABYLON.VertexData(),n2=[];BABYLON.VertexData.ComputeNormals(P2,I2,n2);v2.positions=P2;v2.indices=I2;v2.normals=n2;v2.colors=C2;v2.applyToMesh(fp);fp.hasVertexAlpha=true;fp.material=gw;fp.isPickable=false;add(fp)});
  {const puits=sk.map(q=>ctOff(q.P,.12));luminaires(P,add,{porteur:(x,z)=>puits.some(q=>ptIn(x,z,q))?null:y,plein:1,niv:y,encastre:1,yl:y})}}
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
TOIT=TOIT||{};
TOIT.detaille=()=>{if(roofN.some(m=>m._ct)){roofN.forEach(m=>{try{m.dispose(false,!!m._propre)}catch(e){signale('libération de mémoire',e)}});roofN=[]}
  const R=S.roof||{};if(!R.t||!/^cat/.test(R.t))return false;
  S.roof=Object.assign({},R,{t:'none'});try{toitDeBase()}catch(e){signale('toit',e)}S.roof=R;try{if($('rft'))$('rft').value=R.t}catch(e){signale('toit',e)}
  roofN.forEach(m=>{try{m.dispose(false,!!m._propre)}catch(e){signale('libération de mémoire',e)}});roofN=[];if(!GE)return true;
  const add=m=>{m.isPickable=false;m.receiveShadows=true;m._ct=1;roofN.push(m);return m};CTL={lt:R.lt==null?'rail':R.lt,lc:teinteToit(R.lc,'#fff0d6'),rc:R.rc};
  try{if(R.t==='cathall')ctHalle(R,add);else if(R.t==='catbeton'||R.t==='cattreillis')ctPoutres(R.t==='cattreillis'?'treillis':'beton',R,add);else ctPlafond(R.t==='catoct'?'oct':R.t==='catpuits'?'puits':'sky',add)}catch(e){signale('toit détaillé',e)}
  try{sunList()}catch(e){signale('ombres',e)}return true};
{const sel=$('rft');if(sel&&![...sel.options].some(o=>o.value==='cat')){[['cat','Plafond de galerie à puits de lumière (détaillé)'],['catoct','Plafond à lanterneau octogonal (détaillé)'],['catpuits','Verrière encaissée dans un puits de lumière (détaillé)'],['catbeton','Poutres béton et bois, gorge chaude (détaillé)'],['cattreillis','Charpente blanche à treillis (détaillé)'],['cathall','Halle à charpente métallique (détaillée)']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;sel.appendChild(o)})}}
ROOFPRE.cat={};ROOFPRE.catoct={};ROOFPRE.catpuits={};ROOFPRE.cathall={};ROOFPRE.catbeton={lt:'gorge',lc:'#ffdfae'};ROOFPRE.cattreillis={lt:'rail'};
/* application d'un espace du catalogue : toit, sol et banc assortis à l'image */
window.rzSpaceApply=function(s,ix){try{const FL=['polished','oak','polished','oak','oak','polished','polished','oak','tiles','oak','polished','oak','tiles','polished'];
  if(s.neutral){S.roof={t:'none'};buildRoof();return}
  const rc=(S.roof||{}).rc;/* la couleur des rails reste celle de l'exposition */S.roof={...(rc?{rc}:{}),t:s.beams?'cathall':s.roof==='lantern'?'catoct':'cat',bs:Math.max(4.5,s.beams||4.5),lt:'rail',lc:'#fff0d6'};buildRoof();
  const f=FL[ix%FL.length],ff=sf('f');if(!ff.img){ff.t=f;ff.c=f==='polished'?'#dadada':'#ffffff';ff.z=RZZ[f]||ff.z;applySurf('f')}
  const A=Math.abs(aireP(GE.pts));if(A>90&&!chairs.some(c=>/^(bn|bm|bk)$/.test(c.k))){const C=rzCenter();if(rzFree(C.cx,C.cz,1.2)){chairs.push({id:'c'+Date.now(),k:'bm',v:'blanc',L:1.9,x:C.cx,z:C.cz,ry:C.ry});noterPoses(chairs.slice(-1));buildChairs()}}}catch(e){signale('espace',e)}};

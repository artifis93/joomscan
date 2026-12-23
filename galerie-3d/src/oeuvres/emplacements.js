const SL=()=>{let o=[];const G=Math.max(.3,Math.min(10,+S.slotGap||4));if(S.crosses&&S.crosses.length&&(!S.crosses.some(c=>GE.E[c.wall]&&Math.abs(c.a)<=GE.E[c.wall].len/2)||(S.crossN!==undefined&&S.crossN!==GE.E.length)))S.crosses=null;
  if(S.crosses)S.crosses.forEach(c=>{if(GE.E[c.wall])o.push({wall:c.wall,a:c.a,y:c.y||1.5})});
  else GE.E.forEach((e,i)=>{if(i===GE.gapI-1){const f=e.len>=2.4?e.len/2-1.2:0,c=e.len>=2.4?Math.max(1,Math.floor((e.len-1.8)/G)+1):1;for(let k=0;k<c;k++)o.push({wall:i,a:f-G*k,y:1.5});return}const c=(S.solid||!e.ol)&&e.len<1.2?0:Math.max(1,Math.floor(e.len/G));for(let k=0;k<c;k++)o.push({wall:i,a:(k-(c-1)/2)*G,y:1.5})});
  o.sort((p,q)=>q.wall-p.wall||q.a-p.a||q.y-p.y);const N=o.length;let ao=0;if(GE.gapI>=0){const j=o.findIndex(q=>q.wall<=GE.gapI-1);ao=j<0?0:j}SL.ao=ao;const off=N?((((S.off||ao))%N)+N)%N:0;o.forEach((q,i)=>q.n=((i-off+N)%N)+1);return o.sort((p,q)=>p.n-q.n)};
const slotMatch=(q,w)=>w.wall===q.wall&&Math.abs(w.a-q.a)<.9&&Math.abs((w.y||1.5)-q.y)<.4;
const xmat=()=>{if(!S.crosses)S.crosses=SL().map(q=>({wall:q.wall,a:q.a,y:q.y}));S.crossN=GE.E.length};
/* v71 : chaque tableau accroché a un numéro d'ordre (= ordre de la visite). Par défaut il suit l'ordre de gauche à droite vu depuis la salle, en partant de la croix n° 1 */
const ON=w=>works.filter(k=>k.wall>=0).indexOf(w)+1;
function autoOrder(){const H=works.filter(k=>k.wall>=0);if(H.length<2)return;const cmp=(p,q)=>q.wall-p.wall||q.a-p.a||(q.y||1.5)-(p.y||1.5);let q1=null;try{q1=SL().find(z=>z.n===1)}catch(e){signale('emplacements',e)}
  const arr=(q1?[{_m:1,wall:q1.wall,a:q1.a+.9,y:99}]:[]).concat(H).sort(cmp),m=arr.findIndex(o=>o._m),seq=m<0?arr:arr.slice(m+1).concat(arr.slice(0,m));
  works=seq.concat(works.filter(k=>k.wall<0))}
/* v75 : anti-chevauchement : deux tableaux d'un même mur gardent toujours au moins 5 cm entre leurs cadres */
const GAP=.05;
/* v100 : les fenêtres comptent comme des obstacles pour les tableaux (5 cm d'écart minimum) */
const winR=wi=>((typeof GE!=='undefined'&&GE&&GE.WIN)||[]).filter(o=>o.wall===wi);
function winHit(wi,a,y,A){const o=winR(wi).find(o=>Math.abs(o.a-a)<A.w+o.hw+GAP-1e-6&&Math.abs(o.y-y)<A.h+o.hh+GAP-1e-6);return o?{wall:wi,a:o.a,y:o.y,w:o.hw*200,h:o.hh*200,cont:1,sc:1,_win:1}:null}
function hx(k){const s=k.sc||1,fr=k.cont?0:2*((k.m||0)+(k.f||0));return {w:(k.w+fr)/200*s,h:(k.h+fr)/200*s}}
function hits(k,wi,a,y){if(wi<0)return null;const A=hx(k);return works.find(o=>{if(o===k||o.wall!==wi)return false;const B=hx(o);return Math.abs(o.a-a)<A.w+B.w+GAP-1e-6&&Math.abs((o.y||1.5)-y)<A.h+B.h+GAP-1e-6})||winHit(wi,a,y,A)}
function freeA(k,wi,a,y,lim){if(!hits(k,wi,a,y))return a;const A=hx(k),c=[];works.forEach(o=>{if(o===k||o.wall!==wi)return;const B=hx(o);if(Math.abs((o.y||1.5)-y)<A.h+B.h+GAP)c.push(o.a-A.w-B.w-GAP-1e-4,o.a+A.w+B.w+GAP+1e-4)});winR(wi).forEach(o=>{if(Math.abs(o.y-y)<A.h+o.hh+GAP)c.push(o.a-A.w-o.hw-GAP-1e-4,o.a+A.w+o.hw+GAP+1e-4)});
  c.sort((p,q)=>Math.abs(p-a)-Math.abs(q-a));for(const x of c)if(Math.abs(x)<=lim&&!hits(k,wi,x,y))return x;return null}
/* v75 : ajout sans limite de croix : on cherche une place libre (mur regardé d'abord, puis les autres, puis une 2e rangée) */
function freeSpot(k){let vt=0;try{vt=viewTarget().wi}catch(e){signale('mur visé',e)}const ord=[vt,...GE.E.map((_,i)=>i).filter(i=>i!==vt)],A=hx(k);
  for(const y of [1.5,2.3,.9]){if(y+A.h>h-.1||y-A.h<.15)continue;for(const wi of ord){const e=GE.E[wi];if(!e||e.circ)continue;const lim=e.len/2-.2-A.w;if(lim<0)continue;
    for(let d=0;d<=lim+1e-6;d+=.05)for(const a of d?[-d,d]:[0]){const r=Math.round(a*100)/100;if(!hits(k,wi,r,y))return {wall:wi,a:r,y}}}}return null}
function placeFree(k){const sp=freeSpot(k);if(sp){k.wall=sp.wall;k.a=sp.a;k.y=sp.y}else{k.wall=-1;notify('Plus aucune place libre sur les murs : le tableau est rangé dans le catalogue. Agrandissez la salle, ajoutez des murs ou réduisez les tableaux.')}}
/* v71 : pendant un déplacement, la croix du tableau le suit (elle ne se détache plus) */
const DX={w:null,c:null};
function dxBind(w){DX.w=w;DX.c=null;if(w.wall<0)return;try{xmat();let b=null,bd=9;S.crosses.forEach(c=>{if(slotMatch(c,w)){const d=Math.abs(c.a-w.a)+Math.abs((c.y||1.5)-(w.y||1.5));if(d<bd){bd=d;b=c}}});DX.c=b}catch(e){console.warn('[Galerie3D]',e)}}
function dxDrop(){const c=DX.c,w=DX.w;DX.w=DX.c=null;if(!c||!w||!S.crosses)return;c.wall=w.wall;c.a=w.a;c.y=w.y;
  S.crosses=S.crosses.filter(z=>z===c||!(z.wall===c.wall&&Math.abs(z.a-c.a)<.9&&Math.abs((z.y||1.5)-c.y)<.4&&!works.some(k=>k!==w&&k.wall>=0&&slotMatch(z,k))))}
const IM2={};function iconMat(t){return IM2[t]||(IM2[t]=(()=>{const c=cnv(64,64),x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(32,32,28,0,7);x.fill();x.strokeStyle='#2a3d9c';x.lineWidth=4;x.stroke();x.fillStyle='#2a3d9c';x.font='bold 44px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(t,32,34);
  const tx=new BABYLON.Texture(c.toDataURL(),scene),m=new BABYLON.StandardMaterial('ic',scene);tx.hasAlpha=true;m.diffuseTexture=tx;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=new BABYLON.Color3(1,1,1);m.disableLighting=true;m.backFaceCulling=false;return m})())}
function crossAct(a){xmat();const q=a.q,c=S.crosses.find(z=>z.wall===q.wall&&Math.abs(z.a-q.a)<1e-6&&Math.abs(z.y-q.y)<1e-6);if(!c)return;
  if(a.dir===0)S.crosses.splice(S.crosses.indexOf(c),1);else S.crosses.push({wall:q.wall,a:q.a,y:Math.max(.6,Math.min(h-.4,q.y+a.dir*.95))});buildWorks()}
const CM={};
function crossMatN(n){return CM[n]||(CM[n]=(()=>{const c=cnv(128,176),x=c.getContext('2d');x.strokeStyle='#27272a';x.lineWidth=4;x.setLineDash([10,7]);x.strokeRect(10,8,108,118);x.setLineDash([]);
  x.beginPath();x.moveTo(44,50);x.lineTo(84,86);x.moveTo(84,50);x.lineTo(44,86);x.stroke();x.fillStyle='#18181b';x.font='600 26px system-ui';x.textAlign='center';x.fillText(n,64,162);
  const t=new BABYLON.Texture(c.toDataURL(),scene);t.hasAlpha=true;const m=new BABYLON.StandardMaterial('cx',scene);m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=new BABYLON.Color3(1,1,1);m.disableLighting=true;m.backFaceCulling=false;return m})())}
const NM={};
function numMatN(n){return NM[n]||(NM[n]=(()=>{const c=cnv(96,40),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,96,40);x.strokeStyle='#27272a';x.lineWidth=3;x.setLineDash([6,4]);x.strokeRect(3,3,90,34);
  x.setLineDash([]);x.fillStyle='#18181b';x.font='600 24px system-ui';x.textAlign='center';x.fillText('✕ '+n,48,29);const t=new BABYLON.Texture(c.toDataURL(),scene),m=new BABYLON.StandardMaterial('nm',scene);
  m.diffuseTexture=t;m.emissiveColor=new BABYLON.Color3(1,1,1);m.disableLighting=true;m.backFaceCulling=false;return m})())}
/* v71 : l'étiquette « ✕ n » appartient au tableau : toujours présente, placée au moins 6 cm sous le cadre, et déplacée avec lui */
var LBM=new Map();
function lblY(w){const s=w.sc||1,hh=(w.cont?w.h/200:w.h/200+(w.m||0)/100+(w.f||0)/100)*s;return Math.max(.07,w.y-hh-.06-.0625)}
function placeLbl(w){const m=LBM.get(w);if(!m||w.wall<0)return;const e=GE.E[w.wall%GE.E.length],[px,,pz]=pos(w.wall,w.a,1.5);m.position.set(px+e.n[0]*.03,lblY(w),pz+e.n[1]*.03);m.rotation.y=Math.atan2(-e.n[0],-e.n[1])}
function buildCrosses(){crossN.forEach(n=>n.dispose());crossN=[];LBM=new Map();if(mode!=='edit'||T.hide)return;const HW=works.filter(k=>k.wall>=0);
  HW.forEach((w,i)=>{const m=BABYLON.MeshBuilder.CreatePlane('xs',{width:.3,height:.125},scene);m.material=numMatN(i+1);m.metadata={work:w};LBM.set(w,m);crossN.push(m);placeLbl(w)});
  SL().forEach(q=>{if(HW.some(z=>slotMatch(q,z))||texts.some(t=>t.wall>=0&&slotMatch(q,t)))return;const w=null,e=GE.E[q.wall];let y=q.y,mat=crossMatN(''),meta={slot:q},wd=.5,hd=.69,a=q.a;
    const m=BABYLON.MeshBuilder.CreatePlane('xs',{width:wd,height:hd},scene),[px,,pz]=pos(q.wall,a,1.5);
    m.position.set(px+e.n[0]*.03,y,pz+e.n[1]*.03);m.rotation.y=Math.atan2(-e.n[0],-e.n[1]);m.material=mat;m.metadata=meta;crossN.push(m);
    if(!w){const ic=(dy,dx,txt,add)=>{const p=BABYLON.MeshBuilder.CreatePlane('xi',{size:.13},scene);p.position.set(px+e.n[0]*.035+e.d[0]*dx,y+dy,pz+e.n[1]*.035+e.d[1]*dx);p.rotation.y=m.rotation.y;p.material=iconMat(txt);p.metadata={addx:add};crossN.push(p)};
      ic(.445,0,'+',{q,dir:1});ic(-.445,0,'+',{q,dir:-1});ic(0,.34,'−',{q,dir:0})}})}

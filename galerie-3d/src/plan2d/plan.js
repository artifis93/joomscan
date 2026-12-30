/* ===== Plan 2D (v66+) : éditeur façon Illustrator (outils, règles, repères, calques, alignement, Pathfinder) ===== */
const PT={rect:4,circle:24,L:6,T:8,Lr:22},pxN=q=>q.base?(q.t==='poly'?q.P.length+(GE&&GE.gapI>=0?1:0):PT[q.t||'rect']):(NUMEROS.get(q)||contourForme(q)).P.length;
const wallHolders=()=>[...blocs(),...texts,...(S.crosses||[])];
/* Indices d'arêtes de la forme de base : l'ouverture coupe une arête en deux (A1 / A2) */
const baseK=(j,di,gp)=>!gp||j<di?{k:j,pt:0}:j===di?{k:di,pt:0}:j===di+1?{k:di,pt:1}:{k:j-1,pt:0},baseE=(k,pt,di,gp)=>!gp?k:(k<di?k:k===di?di+pt:k+1);
/* déplacer l'ouverture : murs notés avant (null si la pièce n'a pas de forme de base), puis tout suit */
const doorBegin=()=>S.rects&&S.rects[0]&&S.rects[0].base?aretes().E:null;
function doorEnd(av){if(!av)return;suivreMurs(av,aretes().E);pxApply()}
const doorMut=(f)=>{const sn=doorBegin();f();doorEnd(sn)};
/* l'historique du plan (Annuler / Rétablir) est tenu par _PXH (plus bas) : plus de pile séparée ; pxSnap reste comme point d'appel */
const pxState=()=>JSON.stringify({r:S.rects||[],g:S.guides||[],d:S.door||null,c:S.crosses||null,o:S.off||0,sg:S.slotGap||0,w:works.map(w=>[w.wall,w.a,w.y,w.id,w.pile||null]),t:texts.map(t=>[t.wall,t.a,t.y]),m:chairs.map(({_n,...c})=>c)}),pxSnap=()=>{};
const PX={v:{x:0,z:0,ps:40},sel:null,ms:[],mode:null,st:null,dirty:0,tool:'sel',grid:true,mag:true,rul:true,space:false,mx:0,mz:0,mi:false,open:true,la:'sh',
  lv:{gd:1,sl:1,sh:1,or:1,mb:1},lk:{gd:0,sl:0,sh:0,im:0,or:1,mb:0},hv:null,ss:[],sw:-1},pxc=$('plxc'),pxx=pxc.getContext('2d');
const RUL=22,rd2=v=>Math.round(v*100)/100,fmN=v=>(Math.round(v*100)/100).toString().replace('.',','),
  W_=()=>pxc.clientWidth,H_=()=>pxc.clientHeight,
  sx=x=>W_()/2+(x-PX.v.x)*PX.v.ps,sz=z=>H_()/2-(z-PX.v.z)*PX.v.ps,wx=X=>(X-W_()/2)/PX.v.ps+PX.v.x,wz=Y=>-(Y-H_()/2)/PX.v.ps+PX.v.z;
const pxSize=()=>{const d=Math.min(2,devicePixelRatio||1);pxc.width=Math.round(pxc.clientWidth*d);pxc.height=Math.round(pxc.clientHeight*d)};
const TN={rect:'Rectangle',circle:'Rond',L:'Angle L',T:'Té',Lr:'L arrondi',poly:'Forme libre'},
  shName=q=>q.base?'Pièce (forme de base)':q.t==='rect'&&Math.min(q.w,q.d)<=.31?'Mur droit':TN[q.t||'rect'];
/* Contour (sens horaire) d'une forme dans sa boîte w × d, après rotation de r × 90° : les épaisseurs restent exactes quand on étire ; boîte plus étroite que l'épaisseur : elle est réduite (jamais de côté de longueur nulle) */
function shapeBase(q){const r=(q.r|0)%4,W=r%2?q.d:q.w,D=r%2?q.w:q.d,t=Math.max(.05,Math.min(q.th||.3,Math.min(W,D)-.02));let P;
  if(q.t==='poly')P=q.P.map(([u,v])=>[u*W,v*D]);
  else if(q.t==='circle')P=[...Array(24).keys()].map(i=>{const a=-2*Math.PI*i/24;return [W/2+W/2*Math.cos(a),D/2+D/2*Math.sin(a)]});
  else if(q.t==='L')P=[[0,0],[0,D],[t,D],[t,t],[W,t],[W,0]];
  else if(q.t==='Lr'){const ro=Math.min(Math.max(t+.05,Math.min(Math.max(t*3,.6),W-.02,D-.02)),W-.01,D-.01),ri=Math.max(.005,ro-t),N=8,arc=(cx,cz,r,a0,a1)=>[...Array(N+1).keys()].map(i=>{const a=(a0+(a1-a0)*i/N)*Math.PI/180;return [cx+r*Math.cos(a),cz+r*Math.sin(a)]});
    P=[[W,0],...arc(ro,ro,ro,-90,-180),[0,D],[t,D],...arc(t+ri,t+ri,ri,180,270),[W,t]]}
  else if(q.t==='T')P=[[0,D],[W,D],[W,D-t],[W/2+t/2,D-t],[W/2+t/2,0],[W/2-t/2,0],[W/2-t/2,D-t],[0,D-t]];
  else P=[[0,0],[0,D],[W,D],[W,0]];
  return P.map(([x,z])=>r===1?[D-z,x]:r===2?[W-x,D-z]:r===3?[z,W-x]:[x,z])}
const shapePoly=q=>shapeBase(q).map(([x,z])=>[q.x+x,q.z+z]);
const bboxOf=P=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;P.forEach(([x,z])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)});return {x0,x1,z0,z1}};
/* deux murs d'un même contour se croisent-ils ? */
const murCroise=P=>{const n=P.length,c=(a,b,p)=>Math.sign((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]));
  return P.some((a,i)=>{const b=P[(i+1)%n];for(let j=i+2;j<n;j++){if(!i&&j===n-1)continue;const p=P[j],q=P[(j+1)%n];if(c(a,b,p)*c(a,b,q)<0&&c(p,q,a)*c(p,q,b)<0)return true}return false})};
function setPts(q,P){const b=bboxOf(P);q.t='poly';q.r=0;q.x=b.x0;q.z=b.z0;q.w=Math.max(.01,b.x1-b.x0);q.d=Math.max(.01,b.z1-b.z0);q.P=P.map(([x,z])=>[(x-q.x)/q.w,(z-q.z)/q.d]);return q}
const toPoly=q=>(q.t==='poly'&&!(q.r|0))?q:setPts(q,shapePoly(q));
/* contour d'un pilier, d'une cloison ou d'un volume : sens horaire, pour que ses murs regardent la salle (dans l'autre sens, une œuvre accrochée dessus était cachée à l'intérieur) */
const enPilier=P=>aireP(P)>0?P.slice().reverse():P;
const newPoly=P=>{const q={x:0,z:0,w:1,d:1,t:'poly',th:.3,r:0,P:[]};return setPts(q,P)};

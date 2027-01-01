/* ===== Plan 2D (v66+) : éditeur façon Illustrator (outils, règles, repères, calques, alignement, Pathfinder) ===== */
/* déplacer l'ouverture : murs notés avant (null si la pièce n'a pas de forme de base), puis tout suit */
const doorBegin=()=>S.rects&&S.rects[0]&&S.rects[0].base?aretes().E:null;
function doorEnd(av){if(!av)return;suivreMurs(av,aretes().E);pxApply()}
const doorMut=(f)=>{const sn=doorBegin();f();doorEnd(sn)};
/* état du plan, pour l'historique Annuler / Rétablir (_PXH, plus bas) */
const pxState=()=>JSON.stringify({r:S.rects||[],g:S.guides||[],d:S.door||null,c:S.crosses||null,o:S.off||0,sg:S.slotGap||0,w:EXPO.tableaux.map(w=>[w.wall,w.a,w.y,w.id,w.pile||null]),t:EXPO.textes.map(t=>[t.wall,t.a,t.y]),m:EXPO.meubles.map(({_n,...c})=>c)});
/* direction perpendiculaire au mur g (milieu m, direction d), tournée vers l'intérieur du contour P */
function versDedans(P,g){const C=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);let n=[-g.d[1],g.d[0]];if((C[0]-g.m[0])*n[0]+(C[1]-g.m[1])*n[1]<0)n=[-n[0],-n[1]];return n}
/* mobilier vu dans le plan, rempli par mobilier.js : familles, teintes {mix, lum}, dessiner(cx) */
const MOBILIER2D={familles:[],teintes:null,dessiner(){}};
const PX={v:{x:0,z:0,ps:40},sel:null,ms:[],mode:null,st:null,dirty:0,tool:'sel',grid:true,mag:true,rul:true,space:false,mx:0,mz:0,mi:false,open:true,la:'sh',
  lv:{gd:1,sl:1,sh:1,or:1,mb:1},lk:{gd:0,sl:0,sh:0,im:0,or:1,mb:0},hv:null,ss:[],sw:-1},pxc=$('plxc'),pxx=pxc.getContext('2d');
const RUL=22,fmN=v=>(Math.round(v*100)/100).toString().replace('.',','),
  W_=()=>pxc.clientWidth,H_=()=>pxc.clientHeight,
  sx=x=>W_()/2+(x-PX.v.x)*PX.v.ps,sz=z=>H_()/2-(z-PX.v.z)*PX.v.ps,wx=X=>(X-W_()/2)/PX.v.ps+PX.v.x,wz=Y=>-(Y-H_()/2)/PX.v.ps+PX.v.z;
const pxSize=()=>{const d=Math.min(2,devicePixelRatio||1);pxc.width=Math.round(pxc.clientWidth*d);pxc.height=Math.round(pxc.clientHeight*d)};
const TN={rect:'Rectangle',circle:'Rond',L:'Angle L',T:'Té',Lr:'L arrondi',poly:'Forme libre'},
  shName=q=>q.base?'Pièce (forme de base)':q.t==='rect'&&Math.min(q.w,q.d)<=.31?'Mur droit':TN[q.t||'rect'];
/* autre exposition ouverte : rien n'y est encore choisi */
APRES.exposition.push(()=>{PX.ms=[];PX.sel=null;PX.ss=[];PX.sw=-1});

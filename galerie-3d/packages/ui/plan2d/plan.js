/* ===== Plan 2D (v66+) : éditeur façon Illustrator (outils, règles, repères, calques, alignement, Pathfinder) ===== */
const PT={rect:4,circle:24,L:6,T:8,Lr:22},pxN=q=>q.base?(q.t==='poly'?q.P.length+(SALLE.geo&&SALLE.geo.gapI>=0?1:0):PT[q.t||'rect']):(NUMEROS.get(q)||contourForme(q)).P.length;
const wallHolders=()=>[...blocs(),...EXPO.textes,...(S.crosses||[])];
/* Indices d'arêtes de la forme de base : l'ouverture coupe une arête en deux (A1 / A2) */
/* déplacer l'ouverture : murs notés avant (null si la pièce n'a pas de forme de base), puis tout suit */
const doorBegin=()=>S.rects&&S.rects[0]&&S.rects[0].base?aretes().E:null;
function doorEnd(av){if(!av)return;suivreMurs(av,aretes().E);pxApply()}
const doorMut=(f)=>{const sn=doorBegin();f();doorEnd(sn)};
/* l'historique du plan (Annuler / Rétablir) est tenu par _PXH (plus bas) : plus de pile séparée ; pxSnap reste comme point d'appel */
const pxState=()=>JSON.stringify({r:S.rects||[],g:S.guides||[],d:S.door||null,c:S.crosses||null,o:S.off||0,sg:S.slotGap||0,w:EXPO.tableaux.map(w=>[w.wall,w.a,w.y,w.id,w.pile||null]),t:EXPO.textes.map(t=>[t.wall,t.a,t.y]),m:EXPO.meubles.map(({_n,...c})=>c)}),pxSnap=()=>{};
const PX={v:{x:0,z:0,ps:40},sel:null,ms:[],mode:null,st:null,dirty:0,tool:'sel',grid:true,mag:true,rul:true,space:false,mx:0,mz:0,mi:false,open:true,la:'sh',
  lv:{gd:1,sl:1,sh:1,or:1,mb:1},lk:{gd:0,sl:0,sh:0,im:0,or:1,mb:0},hv:null,ss:[],sw:-1},pxc=$('plxc'),pxx=pxc.getContext('2d');
const RUL=22,fmN=v=>(Math.round(v*100)/100).toString().replace('.',','),
  W_=()=>pxc.clientWidth,H_=()=>pxc.clientHeight,
  sx=x=>W_()/2+(x-PX.v.x)*PX.v.ps,sz=z=>H_()/2-(z-PX.v.z)*PX.v.ps,wx=X=>(X-W_()/2)/PX.v.ps+PX.v.x,wz=Y=>-(Y-H_()/2)/PX.v.ps+PX.v.z;
const pxSize=()=>{const d=Math.min(2,devicePixelRatio||1);pxc.width=Math.round(pxc.clientWidth*d);pxc.height=Math.round(pxc.clientHeight*d)};
const TN={rect:'Rectangle',circle:'Rond',L:'Angle L',T:'Té',Lr:'L arrondi',poly:'Forme libre'},
  shName=q=>q.base?'Pièce (forme de base)':q.t==='rect'&&Math.min(q.w,q.d)<=.31?'Mur droit':TN[q.t||'rect'];

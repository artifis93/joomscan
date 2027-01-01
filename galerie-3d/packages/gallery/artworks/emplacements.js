const SL=()=>{let o=[];const G=Math.max(.3,Math.min(10,+S.slotGap||4));if(S.crosses&&S.crosses.length&&(!S.crosses.some(c=>SALLE.geo.E[c.wall]&&Math.abs(c.a)<=SALLE.geo.E[c.wall].len/2)||(S.crossN!==undefined&&S.crossN!==SALLE.geo.E.length)))S.crosses=null;
  if(S.crosses)S.crosses.forEach(c=>{if(SALLE.geo.E[c.wall])o.push({wall:c.wall,a:c.a,y:c.y||1.5})});
  else SALLE.geo.E.forEach((e,i)=>{if(i===SALLE.geo.gapI-1){const f=e.len>=2.4?e.len/2-1.2:0,c=e.len>=2.4?Math.max(1,Math.floor((e.len-1.8)/G)+1):1;for(let k=0;k<c;k++)o.push({wall:i,a:f-G*k,y:1.5});return}const c=(S.solid||!e.ol)&&e.len<1.2?0:Math.max(1,Math.floor(e.len/G));for(let k=0;k<c;k++)o.push({wall:i,a:(k-(c-1)/2)*G,y:1.5})});
  o.sort((p,q)=>q.wall-p.wall||q.a-p.a||q.y-p.y);const N=o.length;let ao=0;if(SALLE.geo.gapI>=0){const j=o.findIndex(q=>q.wall<=SALLE.geo.gapI-1);ao=j<0?0:j}SL.ao=ao;const off=N?((((S.off||ao))%N)+N)%N:0;o.forEach((q,i)=>q.n=((i-off+N)%N)+1);return o.sort((p,q)=>p.n-q.n)};
/* une pile occupe l'emplacement qui se trouve derrière elle, quelle que soit sa hauteur */
const slotMatch=(q,w)=>{const b=bloc(w);return b.wall===q.wall&&Math.abs(b.a-q.a)<.9&&Math.abs((b.y||1.5)-q.y)<(b instanceof Bloc?Math.max(.4,hx(b).h):.4)};
const xmat=()=>{if(!S.crosses)S.crosses=SL().map(q=>({wall:q.wall,a:q.a,y:q.y}));S.crossN=SALLE.geo.E.length};
/* v71 : chaque tableau accroché a un numéro d'ordre (= ordre de la visite). Par défaut il suit l'ordre de gauche à droite vu depuis la salle, en partant de la croix n° 1 */
const ON=w=>EXPO.tableaux.filter(k=>k.wall>=0).indexOf(w)+1;
function autoOrder(){const H=EXPO.tableaux.filter(k=>k.wall>=0);if(H.length<2)return;const cmp=(p,q)=>{const P=bloc(p),Q=bloc(q);return P===Q?q.y-p.y||0:Q.wall-P.wall||Q.a-P.a||(Q.y||1.5)-(P.y||1.5)};let q1=null;try{q1=SL().find(z=>z.n===1)}catch(e){signale('emplacements',e)}
  const arr=(q1?[{_m:1,wall:q1.wall,a:q1.a+.9,y:99}]:[]).concat(H).sort(cmp),m=arr.findIndex(o=>o._m),seq=m<0?arr:arr.slice(m+1).concat(arr.slice(0,m));
  EXPO.remplacer({tableaux:seq.concat(EXPO.tableaux.filter(k=>k.wall<0))})}
/* v75 : anti-chevauchement : deux tableaux d'un même mur gardent toujours au moins 5 cm entre leurs cadres */
const GAP=.05;
/* v100 : les fenêtres comptent comme des obstacles pour les tableaux (5 cm d'écart minimum) */
const winR=wi=>((SALLE.geo&&SALLE.geo.WIN)||[]).flatMap(o=>{const a=surSuite(wi,o.wall,o.a);return a===null?[]:[{...o,wall:wi,a}]});
/* ce qui est accroché au mur wi, sauf k : [œuvre ou pile, position le long de ce mur] */
const surMemeMur=(k,wi)=>blocs().flatMap(o=>{const a=o===k||o.wall<0?null:surSuite(wi,o.wall,o.a);return a===null?[]:[[o,a]]});
function winHit(wi,a,y,A){const o=winR(wi).find(o=>Math.abs(o.a-a)<A.w+o.hw+GAP-1e-6&&Math.abs(o.y-y)<A.h+o.hh+GAP-1e-6);return o?{wall:wi,a:o.a,y:o.y,w:o.hw*200,h:o.hh*200,cont:1,sc:1,_win:1}:null}
function hx(k){const s=k.sc||1,fr=k.cont?0:2*((k.m||0)+(k.f||0));return {w:(k.w+fr)/200*s,h:(k.h+fr)/200*s}}
function hits(k,wi,a,y){if(wi<0)return null;const A=hx(k);return surMemeMur(k,wi).find(([o,x])=>{const B=hx(o);return Math.abs(x-a)<A.w+B.w+GAP-1e-6&&Math.abs((o.y||1.5)-y)<A.h+B.h+GAP-1e-6})?.[0]||winHit(wi,a,y,A)}
function freeA(k,wi,a,y,lim){if(!hits(k,wi,a,y))return a;const A=hx(k),c=[];surMemeMur(k,wi).forEach(([o,x])=>{const B=hx(o);if(Math.abs((o.y||1.5)-y)<A.h+B.h+GAP)c.push(x-A.w-B.w-GAP-1e-4,x+A.w+B.w+GAP+1e-4)});winR(wi).forEach(o=>{if(Math.abs(o.y-y)<A.h+o.hh+GAP)c.push(o.a-A.w-o.hw-GAP-1e-4,o.a+A.w+o.hw+GAP+1e-4)});
  c.sort((p,q)=>Math.abs(p-a)-Math.abs(q-a));for(const x of c)if(Math.abs(x)<=lim&&!hits(k,wi,x,y))return x;return null}
/* Un tableau change de taille ou de hauteur : il reste en place, ce sont ses voisins qui s'écartent le long du mur, juste assez pour garder 5 cm.
   voisinsEcartes rend la liste [voisin, nouvelle position, mur] pour les dimensions q du tableau k, ou null si la place manque (bout du mur, fenêtre) */
function voisinsEcartes(k,q){const Q=hx(q),yo=o=>o.y||1.5,poses=winR(k.wall).map(o=>({a:o.a,y:o.y,A:{w:o.hw,h:o.hh}})),R=[];
  const gene=(a,y,A)=>poses.find(b=>Math.abs(b.a-a)<A.w+b.A.w+GAP-1e-6&&Math.abs(b.y-y)<A.h+b.A.h+GAP-1e-6);
  if(gene(q.a,yo(q),Q))return null;poses.push({a:q.a,y:yo(q),A:Q});
  const L=surMemeMur(k,k.wall).sort((o,p)=>Math.abs(o[1]-q.a)-Math.abs(p[1]-q.a));
  for(const s of [1,-1])for(const [o,x] of L){if((x>=q.a?1:-1)!==s)continue;const A=hx(o);let a=x,b;while((b=gene(a,yo(o),A)))a=b.a+s*(A.w+b.A.w+GAP+1e-4);
    if(a!==x){const c=calerSuite(k.wall,a);if(!c||s*c.a>bordMur(c.wall,A.w))return null;R.push([o,c.a,c.wall])}poses.push({a,y:yo(o),A})}
  return R}
const TAILLE={w:['largeur limitée à',1],h:['hauteur limitée à',1],f:['cadre limité à',.5],m:['marge limitée à',.5],sc:['facteur d’échelle limité à',.05],y:['hauteur du centre limitée à',.01]},
 taille=k=>Object.fromEntries(Object.keys(TAILLE).map(p=>[p,k[p]]));
/* av : les dimensions d'avant (taille(k)). Si la place manque : la plus grande valeur qui tient quand un seul réglage a changé, sinon les dimensions d'avant. Rend true dans ce cas */
/* cm → unité affichée dans la fiche du tableau */
const uv=v=>Math.round(v*(+$('e_un').value||1)*100)/100;
function ajusterTaille(k,av){const e=SALLE.geo.E[k.wall],B=bloc(k),forme=q=>B===k?q:B.si(q)/* dans une pile, c'est la pile entière qui doit tenir */,ch=Object.keys(TAILLE).filter(p=>k[p]!==av[p]&&!(p==='y'&&k.pile));if(k.wall<0||!e||!ch.length)return;
  const large=q=>!e.circ&&Math.abs(q.a)>bordMur(k.wall,hx(q).w,0)+1e-6,haut=q=>{const y=q.y||0,H=hx(q).h;return y-H<-1e-6||y+H>SALLE.hauteur+1e-6},q0=forme({...k,...av}),dl=large(q0),dh=haut(q0),
   essai=d=>{const q=forme({...k,...d});return (!dl&&large(q))||(!dh&&haut(q))?null:voisinsEcartes(B,q)};
  let R=essai({}),msg='';
  if(!R){if(!essai(av))return;const p=ch[0],[nom,pas]=TAILLE[p];
    if(ch.length===1){const plus=k[p]>(av[p]||0),bas=plus?'floor':'ceil';let n0=Math[bas]((av[p]||0)/pas),n1=Math[plus?'ceil':'floor'](k[p]/pas),v=av[p];while(Math.abs(n1-n0)>1){const n=Math.trunc((n0+n1)/2),x=Math.round(n*pas*100)/100;if(essai({[p]:x})){n0=n;v=x}else n1=n}
      k[p]=v;const u=$('e_un');msg=nom+' '+String(p==='w'||p==='h'?uv(v):p==='y'?Math.round(v*100):v??1).replace('.',',')+(p==='sc'?'':' '+(p==='w'||p==='h'?u.options[u.selectedIndex].text:'cm'))}
    else{Object.assign(k,av);msg='dimensions inchangées'}
    R=essai({})}
  R.forEach(([o,a,wall])=>{dxBind(o);o.wall=wall;o.a=a;dxDrop()});
  if(msg)notify('Pas assez de place sur ce mur : '+msg+'.');else if(R.length)notify(R.length>1?R.length+' tableaux voisins écartés pour garder 5 cm entre les cadres.':'Tableau voisin écarté pour garder 5 cm entre les cadres.');
  return !!msg}
/* v75 : ajout sans limite de croix : on cherche une place libre (mur regardé d'abord, puis les autres, puis une 2e rangée) */
function freeSpot(k,pris){let vt=0;try{vt=viewTarget().wi}catch(e){signale('mur visé',e)}const ord=[vt,...SALLE.geo.E.map((_,i)=>i).filter(i=>i!==vt)],A=hx(k);
  const pile=k instanceof Bloc;for(const y of pile?[bornerY(1.5,A.h)]:[1.5,2.3,.9]){if(!pile&&(y+A.h>SALLE.hauteur-.1||y-A.h<.15))continue;for(const wi of ord){const e=SALLE.geo.E[wi];if(!e||e.circ)continue;const lim=bordMur(wi,A.w);if(lim<0)continue;
    for(let d=0;d<=lim+1e-6;d+=.05)for(const a of d?[-d,d]:[0]){const r=Math.round(a*100)/100;if(!hits(k,wi,r,y)&&!(pris&&pris(wi,r,y)))return {wall:wi,a:r,y}}}}return null}
function placeFree(k){const sp=freeSpot(k);if(sp){k.wall=sp.wall;k.a=sp.a;k.y=sp.y}else if(k instanceof Bloc){/* aucune place pour la pile entière : ses tableaux sont accrochés séparément */const m=[...k.m];m.forEach(o=>{delete o.pile;o.wall=-1});m.forEach(placeFree)}else{k.wall=-1;notify('Plus aucune place libre sur les murs : le tableau est rangé dans le catalogue. Agrandissez la salle, ajoutez des murs ou réduisez les tableaux.')}}
/* Fichier numéroté : « 00-nom.jpg », « 01_nom.jpg », « 02 nom.jpg »… → {n:numéro, titre:nom sans le numéro}. Sans numéro : n = Infinity, titre = nom entier.
   Une date (« 24-12-2025 ») ou une année (« 2019-nom ») n'est pas un numéro ; « 12 roses » non plus : devant un simple espace, il faut un zéro (« 01 nom »),
   d'autres fichiers écrits ainsi dans le même lot (zero), ou le nom complet « 12 NOM, 2026 65x55cm » */
function nomNumerote(nom,zero){const t=nom.replace(/\.[^.]+$/,'').trim(),m=/^(\d{1,3})$/.exec(t)||(/^\d{1,2}[-_. ]\d{1,2}[-_. ]\d{2,4}(\D|$)/.test(t)?null:/^(\d{1,3})\s*[-–_.)]+\s*(.*)$/.exec(t)||(zero||(q=>q.year&&q.taille)(infosNom(t))?/^(\d{1,3})\s+(.+)$/:/^(0\d{0,2})\s+(.+)$/).exec(t));return {n:m?+m[1]:Infinity,...infosNom(m&&m[2]||t)}}
/* « NOM, 2026 65x55cm » → {titre, year, taille} ; aussi « NOM-65x55cm-2026 », « NOM_2026_65x55cm », et « NOM, 2026 65x55cm, Paris » (lieu rangé avec la taille).
   Sans taille ni année reconnue, le titre est le nom tel quel. « IMG_2019 » est un numéro d'appareil photo, pas une année */
function infosNom(brut){const t=brut.replace(/_+/g,' ').replace(/\s*\(\d+\)$/,'')/* « (1) » : copie du même fichier */,net=s=>s.replace(/^[\s,;–—-]+|[\s,;–—-]+$/g,''),AN='((?:1[4-9]|20)\\d\\d(?:\\s?[-–/]\\s?(?:1[4-9]|20)\\d\\d)?)',m=DIMENSIONS.exec(t);
  let av=m?t.slice(0,m.index):t,ap=m?t.slice(m.index+m[0].length):'',year='',lieu='',q=new RegExp('^[\\s,;–—-]*'+AN+'(?!\\d)').exec(ap);if(q){year=q[1];ap=ap.slice(q[0].length)}
  else if((q=new RegExp('^(.*?)[\\s,;–—-]+'+AN+'[\\s,;–—-]*$').exec(av))&&(m||/\p{L}/u.test(q[1])&&!/^(img|dsc[nf]?|pxl|photo|image|scan|mvi|vid|p)$/i.test(net(q[1])))){av=q[1];year=q[2]}
  if(!m&&!year)return {titre:brut,year:'',taille:''};q=/^\s*,\s*(.*\p{L}.*)$/u.exec(ap);if(q){lieu=net(q[1]);ap=''}
  return {titre:[net(av),net(ap)].filter(Boolean).join(' '),year,taille:m?m[0]+(lieu?', '+lieu:''):''}}
/* donne au nouveau tableau k (déjà aux proportions de son image) l'année et la taille lues dans le nom du fichier. Hauteur x largeur ; écrites dans l'autre sens, l'image permet de les remettre à l'endroit.
   Rend faux si la taille ne va pas avec l'image, ou si elle est trop haute pour la salle : elle est inscrite, mais le tableau garde sa taille de départ */
function appliquerNom(k,{year,taille}){k.year=year;if(!taille)return true;const m=DIMENSIONS.exec(taille),[H,L]=[m[1],m[2]].map(v=>+v.replace(',','.')),R=k.h/k.w,va=(a,b)=>Math.abs(a/b/R-1)<=.08,inverse=!va(H,L)&&va(L,H),[hh,ll]=inverse?[L,H]:[H,L];
  ecrireTaille(k,taille.replace(m[0],[hh,ll,...m[0].match(/[\d.,]+/g).slice(2)].join(' x ').replace(/\./g,',')+' cm'));if(!va(hh,ll)||Math.min(hh,ll)<1||hh>200*Math.min(1.5,SALLE.hauteur-1.5)-20)return false;k.h=hh;k.w=ll;return true}
/* rend les fichiers [{f, n, titre}] rangés par numéro (sans numéro : à la fin, dans l'ordre reçu), ou null si moins de deux sont numérotés */
function listeNumerotee(files){const zero=files.some(f=>/^0\d{0,2}\s/.test(f.name.trim())),L=files.map((f,i)=>({f,i,...nomNumerote(f.name,zero)}));
  if(L.filter(o=>o.n<Infinity).length<2)return null;
  return L.sort((p,q)=>p.n===q.n?(p.n<Infinity?p.f.name.localeCompare(q.f.name,'fr',{numeric:true}):0)||p.i-q.i:p.n-q.n)}
/* Accroche les tableaux L l'un après l'autre dans le sens de la visite, à partir de l'emplacement d (défaut : le n° 1) : sur les emplacements libres s'ils suffisent, sinon à intervalles réguliers le long des murs. Rend le nombre de tableaux qui n'ont pas tenu à la suite (posés où il reste de la place, ou rangés dans le catalogue) */
function accrocherSuite(L,d){const sl=SL(),i0=d?sl.findIndex(z=>z.wall===d.wall&&Math.abs(z.a-d.a)<.9):0,suite=i0>0?sl.slice(i0).concat(sl.slice(0,i0)):sl,libres=suite.filter(z=>!EXPO.tableaux.some(w=>slotMatch(z,w))),poser=(k,wall,a,y)=>{k.wall=wall;k.a=a;k.y=y};
  if(libres.length>=L.length){L.forEach((k,i)=>poser(k,libres[i].wall,libres[i].a,libres[i].y));if(L.every(k=>!hits(k,k.wall,k.a,k.y)&&(SALLE.geo.E[k.wall].circ||Math.abs(k.a)<=bordMur(k.wall,hx(k).w,0))))return 0;L.forEach(k=>k.wall=-1)}
  const s0=suite[0];let R=null;
  if(s0){/* morceaux de mur [mur, du bord a1 au bord a0], dans l'ordre de la visite : le mur de départ est coupé en deux à l'emplacement de départ */
    const N=SALLE.geo.E.length,M=[],coupe=s0.a+.9;for(let j=0;j<=N;j++){const w=((s0.wall-j)%N+N)%N,e=SALLE.geo.E[w],b=bordMur(w,0);if(e.circ||e.len<1.2||b<=0)continue;const hi=j===0?Math.min(b,coupe):b,lo=j===N?Math.max(-b,coupe):-b;if(hi>lo)M.push({w,hi,lo})}
    /* remplit les murs avec au moins g mètres entre deux cadres */
    const essai=g=>{const T=[];let n=0;for(const m of M){let bord=m.hi;const P=[];while(n<L.length){const k=L[n],A=hx(k),y=bornerY(1.5,A.h);let a=bord-A.w;while(a-A.w>=m.lo-1e-6&&hits(k,m.w,a,y))a-=.05;if(a-A.w<m.lo-1e-6)break;P.push({k,w:m.w,a,y,A});bord=a-A.w-g;n++}
        /* rien ne gêne sur ce mur : même vide entre les tableaux et aux deux bouts */
        const v=(m.hi-m.lo-P.reduce((s,q)=>s+2*q.A.w,0))/(P.length+1);let x=m.hi;const Q=P.map(q=>{const a=x-v-q.A.w;x=a-q.A.w;return {...q,a}});T.push(...(Q.every(q=>!hits(q.k,q.w,q.a,q.y))&&v>=GAP?Q:P))}return T};
    for(const g of [4,3,2.5,2,1.6,1.3,1,.8,.6,.45,.3,.2,.1,GAP+1e-3]){R=essai(g);if(R.length===L.length)break}
    R.forEach(q=>poser(q.k,q.w,Math.round(q.a*1000)/1000,q.y))}
  const reste=L.slice(R?R.length:0);reste.forEach(placeFree);return reste.length}
/* v71 : pendant un déplacement, la croix du tableau le suit (elle ne se détache plus) */
const DX={w:null,c:null};
function dxBind(w){DX.w=w;DX.c=null;if(w.wall<0)return;try{xmat();let b=null,bd=9;S.crosses.forEach(c=>{if(slotMatch(c,w)){const d=Math.abs(c.a-w.a)+Math.abs((c.y||1.5)-(w.y||1.5));if(d<bd){bd=d;b=c}}});DX.c=b}catch(e){signale('œuvres',e)}}
function dxDrop(){const c=DX.c,w=DX.w;DX.w=DX.c=null;if(!c||!w||!S.crosses)return;c.wall=w.wall;c.a=w.a;c.y=w.y;
  S.crosses=S.crosses.filter(z=>z===c||!(z.wall===c.wall&&Math.abs(z.a-c.a)<.9&&Math.abs((z.y||1.5)-c.y)<.4&&!blocs().some(k=>k!==w&&k.wall>=0&&slotMatch(z,k))));oterReperes(w,c)}
const IM2={};function iconMat(t){return IM2[t]||(IM2[t]=(()=>{const c=cnv(64,64),x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(32,32,28,0,7);x.fill();x.strokeStyle='#2a3d9c';x.lineWidth=4;x.stroke();x.fillStyle='#2a3d9c';x.font='bold 44px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(t,32,34);
  const tx=new BABYLON.Texture(c.toDataURL(),scene),m=new BABYLON.StandardMaterial('ic',scene);tx.hasAlpha=true;m.diffuseTexture=tx;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=new BABYLON.Color3(1,1,1);m.disableLighting=true;m.backFaceCulling=false;return m})())}
function crossAct(a){xmat();const q=a.q,c=S.crosses.find(z=>z.wall===q.wall&&Math.abs(z.a-q.a)<1e-6&&Math.abs(z.y-q.y)<1e-6);if(!c)return;
  if(a.dir===0)S.crosses.splice(S.crosses.indexOf(c),1);else S.crosses.push({wall:q.wall,a:q.a,y:Math.max(.6,Math.min(SALLE.hauteur-.4,q.y+a.dir*.95))});buildWorks()}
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
function placeLbl(w){const m=LBM.get(w);if(!m||w.wall<0)return;const e=SALLE.geo.E[w.wall%SALLE.geo.E.length],[px,,pz]=pos(w.wall,w.a,1.5);const r=.03+creuxMur(w.wall,w.a,.15);m.position.set(px+e.n[0]*r,lblY(w),pz+e.n[1]*r);
  /* dans une pile, le dessous est pris par le tableau suivant : l'étiquette passe à droite du cadre */
  if(w.pile&&bloc(w).m.at(-1)!==w){const d=hx(w).w+.2;m.position.set(px+e.n[0]*.03-e.d[0]*d,w.y,pz+e.n[1]*.03-e.d[1]*d)}m.rotation.y=Math.atan2(-e.n[0],-e.n[1])}
let crossN=[];
function buildCrosses(){crossN.forEach(n=>n.dispose());crossN=[];LBM=new Map();if(EDITION.mode!=='edit'||T.hide)return;const HW=EXPO.tableaux.filter(k=>k.wall>=0);
  HW.forEach((w,i)=>{const m=BABYLON.MeshBuilder.CreatePlane('xs',{width:.3,height:.125},scene);m.material=numMatN(i+1);m.metadata={work:w};LBM.set(w,m);crossN.push(m);placeLbl(w)});
  SL().forEach(q=>{if(HW.some(z=>slotMatch(q,z))||surMemeMur(null,q.wall).some(([o,a])=>o.wall!==q.wall&&Math.abs(a-q.a)<hx(o).w+.25&&Math.abs(o.y-q.y)<hx(o).h+.35)/* cachée par un tableau du pan voisin */||EXPO.textes.some(t=>t.wall>=0&&slotMatch(q,t)))return;const w=null,e=SALLE.geo.E[q.wall];let y=q.y,mat=crossMatN(''),meta={slot:q},wd=.5,hd=.69,a=q.a;
    const m=BABYLON.MeshBuilder.CreatePlane('xs',{width:wd,height:hd},scene),[px,,pz]=pos(q.wall,a,1.5);
    m.position.set(px+e.n[0]*.03,y,pz+e.n[1]*.03);m.rotation.y=Math.atan2(-e.n[0],-e.n[1]);m.material=mat;m.metadata=meta;crossN.push(m);
    if(!w){const ic=(dy,dx,txt,add)=>{const p=BABYLON.MeshBuilder.CreatePlane('xi',{size:.13},scene);p.position.set(px+e.n[0]*.035+e.d[0]*dx,y+dy,pz+e.n[1]*.035+e.d[1]*dx);p.rotation.y=m.rotation.y;p.material=iconMat(txt);p.metadata={addx:add};crossN.push(p)};
      ic(.445,0,'+',{q,dir:1});ic(-.445,0,'+',{q,dir:-1});ic(0,.34,'−',{q,dir:0})}})}

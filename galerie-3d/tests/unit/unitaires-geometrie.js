// Usage : node unit/unitaires-geometrie.js [../index.html]
// Calculs géométriques seuls, sans navigateur (quelques secondes). Pas de résultats recopiés : des propriétés toujours vraies, vérifiées sur des milliers de formes tirées au hasard (tirage fixe, donc reproductible)
const fs=require('fs'),path=require('path'),vm=require('vm');let raté=0;
const ok=(n,c,d)=>{if(!c)raté=1;console.log((c?'OK  ':'ÉCHEC ')+n+(d===undefined?'':' → '+JSON.stringify(d).slice(0,500)))};
/* la page livrée est compactée : les morceaux sont découpés dans le même assemblage non compacté (mêmes sources, construit à part) ;
   que index.html soit bien ce que scripts/assembler.sh produit est vérifié par lancer-express.sh */
const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'g3d-')),lisible=path.join(tmp,'page.html');
require('child_process').execFileSync('sh',[path.join(__dirname,'../../scripts/assembler.sh')],{env:{...process.env,G3D_LISIBLE:'1',G3D_SORTIE:lisible},stdio:['ignore','ignore','inherit']});
const html=fs.readFileSync(lisible,'utf8');fs.rmSync(tmp,{recursive:true,force:true});
/* morceau de cet assemblage : de « debut » à « fin » non compris */
const bout=(debut,fin)=>{const i=html.indexOf(debut),j=html.indexOf(fin,i+1);if(i<0||j<0)throw new Error('Introuvable dans la page : '+(i<0?debut:fin));return html.slice(i,j)};
/* works : ancien nom de la liste des tableaux, gardé dans ce test */
const EXPO={tableaux:[]},C=vm.createContext({console,S:{},EXPO,get works(){return EXPO.tableaux},set works(v){EXPO.tableaux=v},h:3,notify(){},RT0:null,SALLE:{hauteur:3,geo:{E:[],WIN:[]}}});
const ligne=d=>bout(d,'\n').replace(/,\s*$/,'').replace(/;\s*$/,'');
/* calculs déjà passés en TypeScript : les modules eux-mêmes, assemblés comme dans la page */
const {outputFiles:[modules]}=require(path.join(__dirname,'../../node_modules/esbuild')).buildSync({stdin:{contents:"export * from './packages/core/geometry/polygones.ts';export * from './packages/gallery/walls/suites.ts';export * from './packages/gallery/layout/pathfinder.ts';export * from './packages/gallery/artworks/placement.ts'",resolveDir:path.join(__dirname,'../..')},
  bundle:true,write:false,format:'iife',globalName:'MODULES',target:'es2022'});
vm.runInContext(modules.text.replace(/^"use strict";/,'')+';const {dansPolygone:ptIn,aire:aireP,trianguler:tri}=MODULES,PF={bool:MODULES.combinerDeux,run:MODULES.combiner},angleRentrant=i=>MODULES.angleRentrant(SALLE.geo.E,i);'
 +bout('const suiteMur=i=>','/* formes du plan (gallery')
 +bout('class Bloc{','/* avant chaque construction')+'const '+ligne('bornerY=')+';'
 +bout('const hx=MODULES','const TAILLE=')
 +';Object.assign(globalThis,{ptIn,aireP,tri,suiteMur,surSuite,calerSuite,bordMur,angleRentrant,creuxMur,PF,Bloc,blocs,bloc,hx,hits,freeA,voisinsEcartes,GAP,salle:P=>{SALLE.geo={WIN:[],E:P.map((a,i)=>{const b=P[(i+1)%P.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/len,(b[1]-a[1])/len];return {len,d,m:[(a[0]+b[0])/2,(a[1]+b[1])/2],n:[-d[1],d[0]]}})};return SALLE.geo}})',C);
const {ptIn,aireP,tri,PF,salle,suiteMur,calerSuite,surSuite,bordMur,angleRentrant,hx,hits,freeA,voisinsEcartes,blocs,GAP}=C;
let g=20261225;const al=()=>{g=(g+0x6D2B79F5)|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296},ent=(a,b)=>a+Math.floor(al()*(b-a+1));
/* formes : étoile quelconque ; rectangle, L ou triangle à coordonnées rondes (bords confondus, coins qui se touchent : les cas difficiles d'un plan) */
const etoile=()=>{const n=ent(3,12),x=al()*4,z=al()*4;return [...Array(n).keys()].map(i=>{const a=(i+al()*.8)/n*2*Math.PI,r=.6+al()*3;return [x+Math.cos(a)*r,z+Math.sin(a)*r]})};
const ronde=()=>{const x=ent(0,5),z=ent(0,5),w=ent(2,5),d=ent(2,5),k=ent(0,2);return k===0?[[x,z],[x+w,z],[x+w,z+d],[x,z+d]]:k===1?[[x,z],[x+w,z],[x+w,z+1],[x+1,z+1],[x+1,z+d],[x,z+d]]:[[x,z],[x+w,z],[x,z+d]]};
const simple=P=>{const n=P.length,cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(!i&&j===n-1)continue;const a=P[i],b=P[i+1],c=P[j],d=P[(j+1)%n];if(cr(a,b,c)*cr(a,b,d)<=0&&cr(c,d,a)*cr(c,d,b)<=0)return false}return Math.abs(aireP(P))>.05};
const tirer=f=>{let P;do P=f();while(!simple(P));return aireP(P)<0?P.reverse():P};
const essais=(N,f)=>{let n=0;const ex=[];for(let i=0;i<N;i++){const r=f(i);if(r){n++;if(ex.length<2)ex.push(r)}}return {essais:N,rates:n,ex}},R=(n,r)=>ok(n,!r.rates,r.rates?r:r.essais+' essais');
const aire=L=>L.reduce((s,P)=>s+aireP(P),0),pres=(a,b,e=1e-5)=>Math.abs(a-b)<e,court=P=>P.map(p=>p.map(v=>+v.toFixed(3)));

R('sols et plafonds : les triangles couvrent exactement la forme',essais(4000,()=>{const P=tirer(al()<.5?etoile:ronde),T=tri(P);let s=0;for(let i=0;i<T.length;i+=3)s+=Math.abs(aireP([P[T[i]],P[T[i+1]],P[T[i+2]]]));return T.length===3*(P.length-2)&&pres(s,aireP(P))?0:{P:court(P),s,a:aireP(P)}}));
for(const [nom,f] of [['formes quelconques',etoile],['bords et coins confondus',ronde]]){
 R('formes combinées ('+nom+') : A + B = réunion + partie commune',essais(3000,()=>{const A=tirer(f),B=tirer(f),t=o=>{const r=PF.bool(A,B,o);return aire(r.o)+aire(r.h)},u=t('u'),i=t('i'),d=t('d');return pres(u+i,aireP(A)+aireP(B))&&pres(d+i,aireP(A))?0:{A:court(A),B:court(B),u,i,d,a:aireP(A),b:aireP(B)}}));
 R('formes combinées ('+nom+') : chaque point est du bon côté',essais(600,()=>{const A=tirer(f),B=tirer(f),r=['u','i','d'].map(o=>PF.bool(A,B,o));for(let k=0;k<25;k++){const x=al()*11-3,z=al()*11-3,a=ptIn(x,z,A),b=ptIn(x,z,B),dans=q=>q.o.some(P=>ptIn(x,z,P))&&!q.h.some(P=>ptIn(x,z,P));if(dans(r[0])!==(a||b)||dans(r[1])!==(a&&b)||dans(r[2])!==(a&&!b))return {A:court(A),B:court(B),pt:[x,z]}}return 0}))}
R('exclure : réunion moins partie commune, trou fermé refusé',essais(2000,()=>{const A=tirer(ronde),B=tirer(ronde);let r;try{r=PF.run('x',[A,B])}catch(e){return e.message==='trou'?0:{err:e.message}}const q=PF.bool(A,B,'i');return pres(aire(r),aireP(A)+aireP(B)-2*(aire(q.o)+aire(q.h)))?0:{A:court(A),B:court(B)}}));

/* murs */
const cercle=(n,r)=>[...Array(n).keys()].map(i=>[Math.cos(i/n*2*Math.PI)*r,Math.sin(i/n*2*Math.PI)*r]);
salle([[-6,-4],[6,-4],[6,4],[-6,4]]);ok('salle rectangulaire : quatre murs séparés, 20 cm gardés aux coins',[0,1,2,3].every(i=>suiteMur(i).pans.length===1)&&pres(bordMur(0,1),4.8)&&pres(bordMur(1,1),2.8)&&bordMur(1,5)<0,[bordMur(0,1),bordMur(1,1)]);
const G=salle(cercle(36,6));R('salle ronde : une position le long du mur se retrouve sur le bon pan',essais(2000,()=>{const i=ent(0,35),x=al()*8-4,c=calerSuite(i,x);return c&&Math.abs(c.a)<=G.E[c.wall].len/2+1e-6&&pres(surSuite(i,c.wall,c.a),x)?0:{i,x,c}}));
salle([[-6,-4],[2,-4],[2,0],[6,0],[6,4],[-6,4]].reverse());const rent=[0,1,2,3,4,5].map(i=>angleRentrant(i));ok('salle en L : seuls les deux murs de l’angle rentrant sont reconnus',rent.map(Number).join()==='0,0,1,1,0,0',rent);

/* tableaux */
const toile=(id,a,y)=>({id,w:ent(20,160),h:ent(20,120),f:ent(0,6),m:ent(0,8),wall:0,a,y});
const poser=n=>{salle([[-8,-4],[8,-4],[8,4],[-8,4]]);C.works=[];vm.runInContext('works=globalThis.works',C);for(let i=0;i<n;i++){const k=toile('k'+i,0,1.2+al()*.6),a=freeA(k,0,al()*12-6,k.y,bordMur(0,hx(k).w));if(a!==null){k.a=a;C.works.push(k)}}return C.works};
const croise=L=>{for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=L[i],q=L[j],A=hx(p),B=hx(q);if(p.wall===q.wall&&Math.abs(p.a-q.a)<A.w+B.w+GAP-1e-5&&Math.abs(p.y-q.y)<A.h+B.h+GAP-1e-5)return [p.id,q.id]}return null};
R('accrochage : une place libre ne touche jamais un autre tableau',essais(1500,()=>{const L=poser(8),x=croise(L);return x||L.some(k=>Math.abs(k.a)>8-hx(k).w-.2+1e-6)?{x,L}:0}));
R('accrochage : s’il reste une place, elle est trouvée, au plus près',essais(800,()=>{poser(6);const k=toile('n',0,1.5),l=bordMur(0,hx(k).w),v=al()*12-6,a=freeA(k,0,v,k.y,l);let m=1e9;for(let x=-l;x<=l;x+=.01)if(!hits(k,0,x,k.y))m=Math.min(m,Math.abs(x-v));return a===null?(m<1e9?{perdue:m}:0):Math.abs(a-v)>m+1e-3?{trouvee:Math.abs(a-v),m}:0}));
R('tableau agrandi : les voisins s’écartent sans se toucher ni sortir du mur',essais(1500,()=>{const L=poser(7),k=L[ent(0,L.length-1)],q={...k,w:k.w+ent(5,120)};if(Math.abs(q.a)>bordMur(0,hx(q).w))return 0;const r=voisinsEcartes(k,q);if(!r)return 0;const N=L.map(o=>o===k?q:{...o});r.forEach(([o,a,w])=>{const n=N[L.indexOf(o)];n.a=a;n.wall=w});return croise(N)||N.some(o=>Math.abs(o.a)>8-hx(o).w+1e-5)?{x:croise(N)}:0}));
R('pile : espaces réguliers, bloc entier entre sol et plafond, bords alignés',essais(1000,()=>{const n=ent(2,4),P={id:'p',g:ent(5,30),al:'gcd'[ent(0,2)],a:al()*4-2,y:al()*3};C.works=[...Array(n).keys()].map(i=>({...toile('p'+i,0,n-i),h:ent(20,45),pile:P}));const b=blocs()[0];if(b.h>300)return 0;b.ranger();const m=b.m;for(let i=1;i<n;i++)if(!pres(m[i-1].y-hx(m[i-1]).h-(m[i].y+hx(m[i]).h),P.g/100))return {i};const s=P.al==='g'?1:P.al==='d'?-1:0;if(m.some(k=>!pres(k.a-P.a,s*(b.w/200-hx(k).w))))return {al:P.al};return m[0].y+hx(m[0]).h<=3+1e-6&&m[n-1].y-hx(m[n-1]).h>=-1e-6?0:{h:b.h}}));
process.exit(raté);

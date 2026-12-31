// Usage : node e2e-plan2d/salle-dehors.js ../index.html
// La salle se saisit aussi par le bord extérieur de ses murs : points de la flèche blanche, poignées de la flèche noire, côté entier, plume
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},pause:300,console:'avert'});
await p.evaluate(()=>{S.win=[];works=[];rebuildAll();$('plb').click()});await p.waitForTimeout(2000);
const choisir=t=>p.evaluate(t=>{const q=S.rects.find(q=>q.base);PX.ms=[q];PX.sel=q;setTool(t);PX.ms=[q];PX.sel=q;pxDraw();return shapePoly(q).map(a=>a.slice())},t);
const lire=()=>p.evaluate(()=>{const q=S.rects.find(q=>q.base);return {P:shapePoly(q).map(a=>a.map(v=>Math.round(v*1000)/1000)),x:q.x,z:q.z,w:q.w,d:q.d,mode3d:GE.E.length}});
const ecran=(x,z)=>p.evaluate(([x,z])=>{const r=pxc.getBoundingClientRect();return [r.left+sx(x),r.top+sz(z)]},[x,z]);
const tirer=async(a,c)=>{const A=await ecran(...a),C=await ecran(...c);await p.mouse.move(...A);await p.mouse.down();await p.mouse.move((A[0]+C[0])/2,(A[1]+C[1])/2,{steps:3});await p.mouse.move(...C,{steps:3});await p.mouse.up();await p.waitForTimeout(500)};
const boite=P=>({x0:Math.min(...P.map(a=>a[0])),x1:Math.max(...P.map(a=>a[0])),z0:Math.min(...P.map(a=>a[1])),z1:Math.max(...P.map(a=>a[1]))}),pres=(a,b)=>Math.abs(a-b)<.011;
/* les points se voient : un carré blanc au coin extérieur, sur le mur foncé */
let P=await choisir('dsel'),B=boite(P);
const blanc=(x,z)=>p.evaluate(([x,z])=>{const d=pxc.width/pxc.clientWidth,v=pxx.getImageData(Math.round(sx(x)*d),Math.round(sz(z)*d),1,1).data;return Math.min(v[0],v[1],v[2])},[x,z]);
const bleu=(x,z)=>p.evaluate(([x,z])=>{const d=pxc.width/pxc.clientWidth,X=Math.round(sx(x)*d),Y=Math.round(sz(z)*d),v=pxx.getImageData(X-8,Y-8,16,16).data;let n=0;for(let i=0;i<v.length;i+=4)if(v[i]<90&&v[i+1]<120&&v[i+2]>190)n++;return n},[x,z]);
const vus=[];for(const [x,z] of [[B.x0-.2,B.z0-.2],[B.x1+.2,B.z0-.2],[B.x1+.2,B.z1+.2],[B.x0-.2,B.z1+.2]])vus.push([await blanc(x,z),await bleu(x,z)]);
ok('flèche blanche : un point à chaque coin extérieur',vus.every(v=>v[0]>240&&v[1]>8),vus);
await p.screenshot({path:process.env.CAPTURE||'/dev/null',type:'png'}).catch(()=>{});
/* cadenas « Plan 3D d'origine » fermé (réglage de départ) : le coin extérieur ne bouge pas non plus */
await p.evaluate(()=>{PX.lk.or=1});await tirer([B.x0-.2,B.z0-.2],[B.x0-1.2,B.z0-.2]);
ok('cadenas de la pièce fermé : le point extérieur est protégé aussi',JSON.stringify((await lire()).P)===JSON.stringify(P));
await p.evaluate(()=>{PX.lk.or=0});
/* coin extérieur bas-gauche tiré d'un mètre en diagonale : le coin intérieur suit, le mur garde son épaisseur */
await tirer([B.x0-.2,B.z0-.2],[B.x0-1.2,B.z0-.2]);let r=await lire();
const loin=r.P.filter(a=>a[0]<B.x0-.5);
ok('tirer un coin extérieur déplace le coin de la salle',loin.length===1&&pres(loin[0][1],B.z0)&&Math.abs(loin[0][0]-(B.x0-1))<=.13,loin);
const remettre=async t=>{await p.evaluate(P=>{const q=S.rects.find(q=>q.base);setPts(q,P);pxApply()},P);return choisir(t)};
/* le coin extérieur suit la souris, même quand l'angle du mur change (aimant coupé) */
await remettre('dsel');await p.evaluate(()=>{PX.mag=false});await tirer([B.x1+.2,B.z1+.2],[B.x1+1,B.z1+.9]);
const suit=await p.evaluate(()=>{const D=pxDehors(shapePoly(S.rects.find(q=>q.base)));return D.reduce((m,a)=>a[0]+a[1]>m[0]+m[1]?a:m)});
ok('le coin extérieur reste sous la souris, l’épaisseur du mur ne change pas',Math.hypot(suit[0]-B.x1-1,suit[1]-B.z1-.9)<.04,suit);
await p.evaluate(()=>{PX.mag=true});
/* un mur entier saisi par son bord extérieur (loin des emplacements et de l'ouverture) */
await remettre('dsel');await tirer([B.x0-.2,.6],[B.x0-1.2,.6]);r=await lire();
ok('tirer un bord extérieur déplace tout le mur',boite(r.P).x0<=B.x0-.87&&r.P.filter(a=>pres(a[0],boite(r.P).x0)).length===2,r.P);
/* flèche noire : la poignée du bord extérieur agrandit la salle, et la salle en 3D suit */
await remettre('sel');await tirer([B.x0-.2,B.z0-.2],[B.x0-1.2,B.z0-1.2]);r=await lire();const T=await p.evaluate(()=>{const x=GE.E.flatMap(e=>[e.m[0]-e.d[0]*e.len/2,e.m[0]+e.d[0]*e.len/2]);return Math.min(...x)});
ok('flèche noire : la poignée du coin extérieur agrandit la salle, en 2D et en 3D',pres(r.x,B.x0-1)&&pres(r.z,B.z0-1)&&pres(T,B.x0-1),{r,T});
ok('les poignées du bord intérieur sont toujours là',await p.evaluate(()=>{const q=PX.sel;return pxHandles(q).length===16&&poigneeSous(q,sx(q.x),sz(q.z)).ext===0&&poigneeSous(q,sx(q.x-WALLT),sz(q.z-WALLT)).ext===WALLT}));
/* la rotation se prend toujours, juste après le coin extérieur */
await remettre('sel');{const e=await ecran(B.x0-.2,B.z0-.2);await p.mouse.move(e[0]-12,e[1]+12);await p.mouse.down();await p.mouse.move(e[0]-12,e[1]-60,{steps:5});await p.mouse.up();await p.waitForTimeout(500)}r=await lire();
ok('la rotation par le coin marche encore, juste après le point extérieur',r.P.every(a=>!pres(a[1],B.z0))&&r.P.length===P.length,r.P);
/* plume sur le bord extérieur : un point de plus, sur la ligne du mur */
await remettre('pen');{const e=await ecran(-1.1,B.z0-.2);await p.mouse.move(...e);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(500)}r=await lire();
ok('plume sur le bord extérieur : un point ajouté au mur',r.P.length===P.length+1&&r.P.some(a=>Math.abs(a[0]+1.1)<.2&&pres(a[1],B.z0)),r.P);
/* angle rentrant et sens inverse : l'écart est toujours l'épaisseur du mur, vers le dehors */
ok('le bord extérieur est juste sur une salle en L, dans les deux sens de tracé',await p.evaluate(()=>{const L=[[0,0],[4,0],[4,2],[2,2],[2,4],[0,4]],A=[[-.2,-.2],[4.2,-.2],[4.2,2.2],[2.2,2.2],[2.2,4.2],[-.2,4.2]],f=(P,Q)=>pxDehors(P).every((p,i)=>Math.hypot(p[0]-Q[i][0],p[1]-Q[i][1])<1e-9);return f(L,A)&&f(L.slice().reverse(),A.slice().reverse())}));
/* de loin, les points se toucheraient : seuls ceux du dedans restent */
ok('vu de très loin, seulement les points intérieurs',await p.evaluate(()=>{const v=PX.v.ps;PX.v.ps=20;const n=pxHandles(S.rects.find(q=>q.base)).length;PX.v.ps=v;return n===8}));
ok('un volume ordinaire garde ses 8 poignées',await p.evaluate(()=>pxHandles(pxCreate('rect',0,0,1,1)).length===8));
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,400));process.exit(1)});

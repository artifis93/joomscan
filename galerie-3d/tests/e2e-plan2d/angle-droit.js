// Usage : node e2e-plan2d/angle-droit.js ../index.html
// Plan 2D, flèche blanche : un point tiré près de l’aplomb d’un point voisin s’y aimante (angle droit), même hors de la grille
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},pause:300,console:'avert'});
await p.evaluate(()=>$('plb').click());await p.waitForTimeout(2000);
/* une forme dont un point est hors de la grille de 25 cm */
const avant=await p.evaluate(()=>{const q=pxCreate('rect',0,0,3,3);const P=shapePoly(q).map(a=>a.slice());toPoly(q);const R=[[0.1,0],[3.1,0],[3.1,3],[0.1,3]];setPts(q,R);PX.sel=q;PX.ms=[q];setTool('dsel');pxDraw();
  const r=pxc.getBoundingClientRect(),S0=shapePoly(q);return {P:S0,ecran:S0.map(a=>[r.left+sx(a[0]),r.top+sz(a[1])]),ps:PX.v.ps,mag:PX.mag}});
const tirer=async(i,x,y)=>{const e=await p.evaluate(i=>{const q=PX.sel,r=pxc.getBoundingClientRect(),a=shapePoly(q)[i];return [r.left+sx(a[0]),r.top+sz(a[1])]},i);await p.mouse.move(e[0],e[1]);await p.mouse.down();await p.mouse.move(x,y,{steps:4})};
/* le point 2 est lâché à 6 points d’écran de l’aplomb du point 1 et du niveau du point 3 */
await tirer(2,avant.ecran[1][0]+6,avant.ecran[3][1]-5);
const pendant=await p.evaluate(()=>{pxDraw();const P=shapePoly(PX.sel),o=P[2],d=pxc.width/pxc.clientWidth,c=pxc.getContext('2d').getImageData(0,0,pxc.width,pxc.height).data;let verts=0;for(let i=0;i<c.length;i+=4)if(c[i]<60&&c[i+1]>140&&c[i+1]<190&&c[i+2]>50&&c[i+2]<110)verts++;return {P,verts}});
await p.mouse.up();
const apres=await p.evaluate(()=>shapePoly(PX.sel));
ok('aimant activé par défaut',avant.mag===true);
ok('le point tiré se place exactement à l’aplomb et au niveau de ses voisins',apres[2][0]===apres[1][0]&&apres[2][1]===apres[3][1],apres);
ok('côtés droits montrés en vert pendant le geste',pendant.verts>50,pendant.verts);
/* loin des voisins : la grille comme avant */
await tirer(2,avant.ecran[1][0]+80,avant.ecran[3][1]-60);await p.mouse.up();
const loin=await p.evaluate(()=>shapePoly(PX.sel)[2]);
ok('loin des voisins, le point suit la grille comme avant',Math.abs(loin[0]/.25-Math.round(loin[0]/.25))<1e-6&&Math.abs(loin[1]/.25-Math.round(loin[1]/.25))<1e-6,loin);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,400));process.exit(1)});

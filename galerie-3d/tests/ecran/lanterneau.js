// Lanterneau zénital sur un plan à petit décrochement : plafond à plat (pas de triangles pliés),
// ouverture libre jusqu'au vitrage (la dalle ne la bouche pas).
// Le lanterneau fait 0,7 m de haut par défaut (il en faisait 2,2) : le toit est donc attendu à plus de 0,5 m.
// node ecran/lanterneau.js ../index.html
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{console:'avert'});
const r=await p.evaluate(async()=>{S.plan=[[-6,-4],[6,-4],[6,4],[3.9,4],[3.9,4.4],[1.9,4.4],[1.9,4],[-6,4]];S.rects=null;S.holes=null;rebuildAll();
  const e=$('rft');e.value='lantern';e.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(z=>setTimeout(z,900));
  const plats=[];let plis=0;for(const m of roofN.filter(m=>m.name==='roof')){const v=m.getVerticesData('position'),n=m.getVerticesData('normal');if(!v)continue;
    const ys=v.filter((_,i)=>i%3===1),y=ys[0];if(ys.every(a=>Math.abs(a-y)<.001)){plats.push(+y.toFixed(2));for(let i=1;i<n.length;i+=3)if(Math.abs(Math.abs(n[i])-1)>.001)plis++}}
  /* rayon vertical au centre : la première surface rencontrée est le toit du lanterneau */
  const touche=scene.multiPickWithRay(new BABYLON.Ray(new BABYLON.Vector3(0,1.6,0),BABYLON.Vector3.Up(),30),m=>roofN.includes(m)&&m.name==='roof')||[];
  return {h,plats,plis,premier:touche.length?+Math.min(...touche.map(t=>t.pickedPoint.y)).toFixed(2):null}});
ok('plafond et dessus de dalle à plat, sans pli',r.plats.length>=2&&r.plis===0,r);
ok('ouverture libre jusqu\'au toit du lanterneau',r.premier>r.h+.5,r);
ok('aucune erreur',!errs.length,errs);await b.close()})();

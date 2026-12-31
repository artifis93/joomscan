// Niveaux de qualité des ombres (économique, élevé, ultra), et cartes d'ombre recalculées seulement quand un objet bouge.
// Usage : node e2e/ombres-niveaux.js ../index.html
const {ouvrir,ok}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:500,height:350},pause:1000});
const r=await p.evaluate(async()=>{const w=ms=>new Promise(z=>setTimeout(z,ms)),R={},q=$('rzq'),lire=()=>[sunSG.mapSize,sunSG.filteringQuality,RZ.ao?RZ.ao.samples:0],choisir=async v=>{q.value=v;q.onchange({target:q});await w(250)};
  S.rr=1;S.roof={t:'flat',lt:'rail'};buildRoof();rzSet();chairs.push({id:'z',k:'c',x:0,z:0,ry:0});buildChairs();sunList();
  const image=()=>{const t=chN[chN.length-1].getChildMeshes(true).find(x=>x.name==='cs').material.diffuseTexture.getSize();return Math.max(t.width,t.height)};
  for(const n of ['low','mid','high']){await choisir(n);R[n]=[...lire(),image()]}
  S.roof={t:'glass',lt:'rail'};buildRoof();sunList();R.verriere=lire()[0];S.roof={t:'flat',lt:'rail'};buildRoof();
  await choisir('auto');R.auto=[S.q,DEVQ()];const d=DEV;DEV='phone';R.tel=DEVQ();DEV='tablet';R.tablette=DEVQ();DEV=d;
  S.rr=0;rzSet();R.sans={};for(const n of ['low','mid','high']){await choisir(n);R.sans[n]=lire()}await choisir('auto');S.rr=1;rzSet();sunList();
  /* attendre que les cartes se figent, puis compter les nouveaux calculs après chaque action */
  const m=sunSG.getShadowMap(),t0=performance.now();while(m.refreshRate!==0&&performance.now()-t0<25000)await w(200);R.fige=m.refreshRate===0;
  const compter=async f=>{let n=0;const o=m.onBeforeRenderObservable.add(()=>n++);f();await w(1300);m.onBeforeRenderObservable.remove(o);return n};
  R.touche=await compter(()=>dispatchEvent(new KeyboardEvent('keydown',{key:'a'})));R.clic=await compter(()=>document.body.dispatchEvent(new MouseEvent('click',{bubbles:true})));
  R.marche=await compter(()=>{cam.position.x+=.3});const n=chN[chN.length-1];R.meuble=await compter(()=>{n.position.x+=.3});R.tourne=await compter(()=>{n.rotation.y+=.3});R.cache=await compter(()=>n.setEnabled(false));
  return R});
ok('économique : petite carte, filtre léger, pas d’occlusion, petite image au sol',JSON.stringify(r.low.slice(0,3))==='[512,2,0]'&&r.low[3]<=110,r.low);
ok('élevé : carte de 1024, occlusion allégée',JSON.stringify(r.mid.slice(0,3))==='[1024,1,12]',r.mid);
ok('ultra : filtre fin, occlusion complète, 2048 quand le jour entre par le toit',JSON.stringify(r.high.slice(0,3))==='[1024,0,32]'&&r.verriere===2048&&r.high[3]>r.low[3],[r.high,r.verriere]);
ok('automatique : selon l’appareil',r.auto[0]===undefined&&r.auto[1]==='high'&&r.tel==='low'&&r.tablette==='mid',[r.auto,r.tel,r.tablette]);
ok('sans « Réalisme renforcé » : ombres d’avant, à tous les niveaux',JSON.stringify(r.sans)==='{"low":[2048,0,0],"mid":[2048,0,0],"high":[2048,0,16]}',r.sans);
ok('cartes figées au repos',r.fige);
ok('taper, cliquer ou marcher ne recalcule pas les ombres',!r.touche&&!r.clic&&!r.marche,[r.touche,r.clic,r.marche]);
ok('déplacer, tourner ou cacher un meuble les recalcule',r.meuble>0&&r.tourne>0&&r.cache>0,[r.meuble,r.tourne,r.cache]);
ok('aucune erreur',!errs.length,errs.slice(0,3));await b.close()})();

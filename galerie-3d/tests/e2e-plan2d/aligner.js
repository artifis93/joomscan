// Usage : node e2e-plan2d/aligner.js ../index.html
// Boutons « Aligner » et « Répartir » du plan : chacun range les formes choisies, et la 3D suit
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1400,height:1000},echelle:1,console:'avert'});
await p.evaluate(()=>{eng.stopRenderLoop();$('plb').click()});await p.waitForTimeout(1200);
const r=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),F=[[-3,-2,1,1],[-1.4,0,2,1],[2,1,1,2]],q=F.map(f=>pxCreate('rect',...f)),L=()=>q.map(a=>[a.x,a.z]);$('pxref').value='sel';
  const res={};for(const bt of document.querySelectorAll('#ptal [data-al]')){q.forEach((a,i)=>{[a.x,a.z]=F[i]});PX.ms=[...q];PX.sel=q[2];pxFill();bt.click();await W(20);res[bt.dataset.al]=L()}
  q.forEach((a,i)=>{[a.x,a.z]=F[i]});$('pxref').value='org';PX.ms=[...q];pxFill();document.querySelector('#ptal [data-al="l"]').click();res.origine=L();
  const t=S.holes.map(h=>Math.min(...h.map(c=>c[0])));return {res,trous:t}});
const x=k=>r.res[k]&&r.res[k].map(c=>c[0]).join(),z=k=>r.res[k]&&r.res[k].map(c=>c[1]).join();
ok('à gauche, au centre, à droite',x('l')==='-3,-3,-3'&&x('c')==='-0.5,-1,-0.5'&&x('r')==='2,1,2',[x('l'),x('c'),x('r')]);
ok('en haut, au milieu, en bas',z('t')==='2,2,1'&&z('m')==='0,0,-0.5'&&z('b')==='-2,-2,-2',[z('t'),z('m'),z('b')]);
ok('répartir l’espacement : même vide entre les formes, les bouts ne bougent pas',x('dh')==='-3,-1,2'&&z('dv')==='-2,-0.5,1',[x('dh'),z('dv')]);
ok('répartir les centres',x('dhc')==='-3,-1,2'&&z('dvc')==='-2,-0.25,1',[x('dhc'),z('dvc')]);
ok('sur l’origine',x('origine')==='0,0,0',x('origine'));
ok('la 3D suit le plan',r.trous.filter(v=>v===0).length===3,r.trous);
console.log('erreurs',JSON.stringify(errs));await b.close()})();

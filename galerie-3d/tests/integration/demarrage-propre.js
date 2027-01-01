// Usage : node integration/demarrage-propre.js ../index.html
// La galerie s'ouvre sans erreur ni avertissement : la salle est construite une première fois pendant que la page se lit encore, une donnée lue trop tôt ne se voit que là
const {ouvrir,ok}=require('../outils'),path=require('path');
(async()=>{const avis=[],{b,p,errs}=await ouvrir(process.argv[2],{charger:false,pile:true});
p.on('console',m=>{if(/Galerie3D/.test(m.text()))avis.push(m.text().slice(0,300))});
await p.goto('file://'+path.resolve(process.argv[2]));
const fini=await p.waitForFunction(()=>document.getElementById('ldr')?.classList.contains('out'),null,{timeout:60000}).then(()=>true,()=>false);await p.waitForTimeout(2500);
ok('la galerie s’ouvre',fini);ok('… sans erreur',!errs.length,errs);ok('… et sans avertissement',!avis.length,avis);
const s=await p.evaluate(()=>({objets:room.length,pans:GE.E.length,hauteur:h,meubles:[chairs.length,chN.length]}));
ok('salle de départ construite, avec ses meubles',s.objets>5&&s.pans>3&&s.hauteur===3&&s.meubles[0]>0&&s.meubles[1]>=s.meubles[0],s);await b.close()})();

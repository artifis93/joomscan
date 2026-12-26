// Usage : node performances/reflets-salle.js ../index.html
// Sans le fichier de reflets en ligne, la salle est captée pour les reflets : murs présents, bonne luminosité, aucune erreur graphique, et ce secours survit à un échec tardif
const {ok,ouvrir,pret}=require('../outils');const path=require('path');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:640,height:420},charger:false,console:'avert'});let gl=0;p.on('console',m=>{if(/GL_INVALID/.test(m.text()))gl++});
let lacher;await p.route(/environmentSpecular/,async r=>{await new Promise(f=>lacher=f);r.abort()});await p.goto('file://'+path.resolve(process.argv[2]));await pret(p);
const lire=()=>p.evaluate(async()=>{eng.stopRenderLoop();rzEnvRefresh();for(let i=0;i<12;i++){eng.beginFrame();scene.render();eng.endFrame();await new Promise(r=>setTimeout(r,20))}
 /* mur du fond, photo prise en linéaire : on cherche le mur au centre d'une face latérale */const f=[];for(const k of [0,1,4,5]){const d=await RZ.probe.cubeTexture.readPixels(k),n=Math.sqrt(d.length/4),i=(Math.floor(n/2)*n+Math.floor(n/2))*4;f.push(+d[i].toFixed(2))}return {f,env:scene.environmentTexture===RZ.probe.cubeTexture,gamma:RZ.probe.cubeTexture.gammaSpace,ie:scene.environmentIntensity}});
const a=await lire();ok('la salle captée sert de reflets',a.env,a);ok('les murs sont dans les reflets (le vide vaut 1)',a.f.filter(x=>x>.02&&x<.9).length>=3,a.f);ok('reflets lus dans la même échelle de lumière que la scène',a.gamma===false);
lacher();await p.waitForTimeout(800);const c=await p.evaluate(()=>[scene.environmentTexture===RZ.probe.cubeTexture,scene.environmentIntensity]);ok('échec tardif du fichier en ligne : les reflets restent',c[0]&&c[1]===.6,c);
ok('aucune erreur graphique',gl===0,gl);ok('aucune erreur',!errs.length,errs);await b.close()})();

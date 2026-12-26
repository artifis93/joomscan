// Usage : node enregistrement/fichier-incomplet.js ../index.html
// Ouvrir un projet incomplet (ancien ou modifié à la main) ne doit pas planter ni laisser la galerie à moitié reconstruite
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1500,height:950},pile:true,console:'tout',pause:1000});
const cases=[{works:[]},{S:{},works:[]},{works:[],S:{rects:[{t:'rect',x:0,z:0,w:'8',d:6}]}},{works:[{img:'data:image/png;base64,xx',w:60,h:40,wall:0,a:0,y:1.5}]},{works:[{img:'data:image/png;base64,xx',w:60,h:40}]},{works:[{img:'x',w:'a',h:null,wall:0}]},{works:[],chairs:[{x:1}],blocks:[{}],texts:[{}]},{works:[],S:{wh:'abc',title:5}}];
for(const c of cases){errs.length=0;const r=await p.evaluate(async c=>{try{loadProject(c)}catch(e){return 'throw '+(e&&e.stack||e).toString().slice(0,700)}await new Promise(z=>setTimeout(z,1500));try{$('plb').click()}catch(e){return 'plan '+e.message}await new Promise(z=>setTimeout(z,800));const ok=$('plx').hidden===false;try{$('pxok').click()}catch(e){return 'close '+e.message}await new Promise(z=>setTimeout(z,500));return 'ok plan='+ok},c);
 ok('ouvrir '+JSON.stringify(c).slice(0,60),r==='ok plan=true'&&!errs.length,r==='ok plan=true'?(errs.length?errs:undefined):[r,...errs])}
await b.close()})();

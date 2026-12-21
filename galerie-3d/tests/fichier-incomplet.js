// Usage : node fichier-incomplet.js ../index.html
// Ouvrir un projet incomplet (ancien ou modifié à la main) ne doit pas planter ni laisser la galerie à moitié reconstruite
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BJS=fs.readFileSync(process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js'));const ok=(n,c,x)=>{if(!c)process.exitCode=1;console.log((c?'OK  ':'ÉCHEC ')+n+(x!==undefined?' → '+JSON.stringify(x):''))};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1500,height:950}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,900)));p.on('console',m=>{if(/Galerie3D/.test(m.text()))errs.push(m.text().slice(0,300))});
await p.route('**/babylon.js',r=>r.fulfill({body:BJS,contentType:'application/javascript'}));await p.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForFunction(()=>document.getElementById('ldr').classList.contains('out'),null,{timeout:90000});await p.waitForTimeout(1000);
const cases=[{works:[]},{S:{},works:[]},{works:[],S:{rects:[{t:'rect',x:0,z:0,w:'8',d:6}]}},{works:[{img:'data:image/png;base64,xx',w:60,h:40,wall:0,a:0,y:1.5}]},{works:[{img:'data:image/png;base64,xx',w:60,h:40}]},{works:[{img:'x',w:'a',h:null,wall:0}]},{works:[],chairs:[{x:1}],blocks:[{}],texts:[{}]},{works:[],S:{wh:'abc',title:5}}];
for(const c of cases){errs.length=0;const r=await p.evaluate(async c=>{try{loadProject(c)}catch(e){return 'throw '+(e&&e.stack||e).toString().slice(0,700)}await new Promise(z=>setTimeout(z,1500));try{$('plb').click()}catch(e){return 'plan '+e.message}await new Promise(z=>setTimeout(z,800));const ok=$('plx').hidden===false;try{$('pxok').click()}catch(e){return 'close '+e.message}await new Promise(z=>setTimeout(z,500));return 'ok plan='+ok},c);
 ok('ouvrir '+JSON.stringify(c).slice(0,60),r==='ok plan=true'&&!errs.length,r==='ok plan=true'?(errs.length?errs:undefined):[r,...errs])}
await b.close()})();

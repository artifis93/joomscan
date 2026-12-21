// Usage : node fichier-piege.js ../index.html
// Exposition piégée (HTML dans la présentation, la police d'un texte, l'image d'une œuvre) : rien ne doit s'exécuter
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BJS=fs.readFileSync(process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js'));const ok=(n,c,x)=>{if(!c)process.exitCode=1;console.log((c?'OK  ':'ÉCHEC ')+n+(x!==undefined?' → '+JSON.stringify(x):''))};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1400,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/babylon.js',r=>r.fulfill({body:BJS,contentType:'application/javascript'}));await p.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForFunction(()=>document.getElementById('ldr').classList.contains('out'),null,{timeout:90000});await p.waitForTimeout(1500);
const X='x"><img src=x onerror="window.__pwn=(window.__pwn||0)+1">';
await p.evaluate(X=>{const j=JSON.parse(projectText());j.S=j.S||{};j.S.aboutH='<p>avant</p></div><p>après '+X+'</p><img src=x onerror="window.__pwn=9">';j.S.about='avant après';
  j.works=(j.works||[]);j.works.push({id:'wq',title:'T',h:'50" onerror="window.__pwn=5',w:40,img:'data:image/png;base64,iVBORw0KGgo="><img src=x onerror="window.__pwn=7">',wall:0,a:0,y:1.5});
  j.texts=[{id:'tq',kind:'text',text:'a',font:'Georgia',size:8,color:'#222',bg:'#fff',w:120,h:80,wall:0,a:0,y:1.6,lines:[{s:'ligne',font:X,color:X}]}];
  loadProject(j);try{fillUI()}catch(_){}},X);
await p.waitForTimeout(1500);
// éditeur : présentation
await p.evaluate(()=>{$('mode').click()});await p.waitForTimeout(800);
await p.evaluate(()=>{const e=document.getElementById('pae');e&&e.click()});await p.waitForTimeout(800);
const ed=await p.evaluate(()=>document.querySelector('#rte .ed').innerText);ok('présentation : le texte après </div> n’est plus perdu',/après/.test(ed),ed.slice(0,80));
await p.evaluate(()=>document.querySelector('#rte [data-c=save]').click());await p.waitForTimeout(300);
// texte mural : aperçu + éditeur
await p.evaluate(()=>{selText(texts[0])});await p.waitForTimeout(600);await p.evaluate(()=>{rtOpenText(texts[0])});await p.waitForTimeout(600);await p.evaluate(()=>document.querySelector('#rte [data-c=cancel]').click());
// plan : ordre des œuvres
await p.evaluate(()=>{$('plb').click()});await p.waitForTimeout(1500);await p.evaluate(()=>{window.pxTab&&pxTab('oeu')});await p.waitForTimeout(800);
const pw=await p.evaluate(()=>window.__pwn||0);ok('aucun code injecté exécuté',pw===0,pw);ok('aucune erreur',errs.length===0,errs.slice(0,5));await b.close()})();

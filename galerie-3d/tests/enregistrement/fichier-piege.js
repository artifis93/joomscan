// Usage : node enregistrement/fichier-piege.js ../index.html
// Exposition piégée (HTML dans la présentation, la police d'un texte, l'image d'une œuvre) : rien ne doit s'exécuter
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1400,height:900}});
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
// plan dont une coordonnée est illisible : refusé, l'exposition ouverte ne bouge pas
const rf=await p.evaluate(()=>{const j0=projectText(),r={};for(const [n,f] of [['mur',j=>j.S.plan=[[0,0],[5,'x'],[5,4],[0,4]]],['vide',j=>j.S.plan=[[0,0],null,[5,4]]],['forme',j=>j.S.holes=[[[1,1],[2,null],[2,2]]]]]){const j=JSON.parse(j0);f(j);try{loadProject(j);r[n]='ouvert'}catch(_){r[n]='refusé'}}
  return {...r,intact:projectText()===j0,mesures:GE.E.every(e=>isFinite(e.len))}});
ok('plan illisible refusé, exposition ouverte intacte',rf.mur==='refusé'&&rf.vide==='refusé'&&rf.forme==='refusé'&&rf.intact&&rf.mesures,rf);
const pw=await p.evaluate(()=>window.__pwn||0);ok('aucun code injecté exécuté',pw===0,pw);ok('aucune erreur',errs.length===0,errs.slice(0,5));await b.close()})();

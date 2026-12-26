// Usage : node ecran/navigateurs-anciens.js ../index.html
// Navigateur sans les fonctions récentes (structuredClone, at, roundRect, verrous) : copier, superposer et sauvegarder fonctionnent quand même
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:900,height:600},dialogues:true,pause:200,console:'avert',init:()=>{delete window.structuredClone;delete CanvasRenderingContext2D.prototype.roundRect;delete Array.prototype.at;Object.defineProperty(navigator,'locks',{value:undefined})}});
await p.evaluate(()=>{eng.stopRenderLoop();eng.setHardwareScalingLevel(4);if(mode!=='edit')$('mode').click();const im=n=>{const c=document.createElement('canvas');c.width=c.height=40;const x=c.getContext('2d');x.fillStyle='hsl('+n*90+',80%,50%)';x.fillRect(0,0,40,40);return c.toDataURL()};
 loadProject({S:{},works:[0,1].map(i=>({id:'w'+i,title:'O'+i,img:im(i),w:50,h:40,wall:0,a:i*1.5-1,y:1.5,f:0,m:0}))})});
let s=await p.evaluate(()=>{newText('text','Bonjour');dupText();const t=texts.length;chairs=[{id:'c1',k:'c',x:0,z:0,ry:0,mo:{a:{c:'#ff0000'}}}];buildChairs();dupliquerMeuble(chairs[0],.5);chairs[1].mo.a.c='#00ff00';return {t,ids:new Set(texts.map(x=>x.id)).size,m:chairs.length,c:chairs[0].mo.a.c}});
ok('copier un texte et un meuble : deux objets indépendants',s.t===2&&s.ids===2&&s.m===2&&s.c==='#ff0000',s);
s=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=60;c.height=40;const x=c.getContext('2d');x.beginPath();x.roundRect(5,5,50,30,10);x.fill();const a=(X,Y)=>x.getImageData(X,Y,1,1).data[3]>128;return {centre:a(30,20),bord:a(6,20),coin:a(6,6),dehors:a(2,20),at:[[1,2,3].at(-1),[1,2,3].at(0),[1].at(5)]}});
ok('rectangle arrondi et « dernier de la liste » : mêmes résultats que les fonctions d’origine',s.centre&&s.bord&&!s.coin&&!s.dehors&&s.at[0]===3&&s.at[1]===1&&s.at[2]==null,s);
await p.waitForFunction(()=>window._autoSave&&_autoSave.state().ready,null,{timeout:60000});s=await p.evaluate(async()=>{await _autoSave.tick(true);const r=await _autoSave.get();$('plb').click();await new Promise(r=>setTimeout(r,300));pxDraw();return {pret:_autoSave.state().ready,n:r&&r.j.works.length}});ok('sauvegarde automatique sans verrous, et plan 2D avec ses cotes',s.pret&&s.n===2,s);
ok('aucune erreur',!errs.length,errs.slice(0,5));await b.close()})();

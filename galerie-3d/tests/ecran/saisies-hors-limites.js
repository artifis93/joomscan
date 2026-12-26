// Usage : node ecran/saisies-hors-limites.js ../index.html
// Fenêtres, cubes et formes : une valeur absurde ne fait plus disparaître l'objet. Champs lisibles après un étirement. Coller dans le plan 2D n'ajoute rien en 3D
const {ok,ouvrir,attendre}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1200,height:760},dialogues:true,pause:300});await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000});
await p.context().grantPermissions(['clipboard-read','clipboard-write']);
await p.evaluate(()=>{eng.stopRenderLoop();eng.setHardwareScalingLevel(2);if(mode!=='edit')$('mode').click();
 window.__set=(id,v)=>{const e=$(id);e.focus();e.value=v;['input','change'].forEach(n=>e.dispatchEvent(new Event(n,{bubbles:true})));e.blur();return e.value};
 window.__base=()=>loadProject({S:{title:'E'},works:[],texts:[{id:'p',kind:'poster',text:'A',w:60,h:80,size:6,wall:0,a:0,y:1.6}],blocks:[{id:'b',x:2,z:0}],chairs:[]});
 /* vitrages visibles, et tout entiers dans la hauteur du mur */
 window.__vitres=()=>scene.meshes.filter(m=>m.metadata&&m.metadata.win!==undefined).length;__base()});
let r=await p.evaluate(()=>{$('fwadd').click();const w=S.win[0],e0=w.e,mur=__set('fwe','999'),v1=__vitres(),porte=GE.gapI-1,pm=__set('fwe',String(porte+1));return {e0,e:w.e,mur,v1,pm,v2:__vitres()}});
ok('fenêtre : mur inexistant ou mur de l’ouverture, elle reste où elle est',r.e===r.e0&&+r.mur===r.e0+1&&+r.pm===r.e0+1&&r.v1>0&&r.v2>0,r);
r=await p.evaluate(()=>{const w=S.win[0],L=GE.E.find((e,i)=>i===(GE.gapI>=0&&w.e>=GE.gapI-1?w.e+1:w.e)).len,c={a:+__set('fwa','999'),y:+__set('fwy','999'),v:__vitres(),vide:__set('fwa','')};c.dans=Math.abs(w.a)+w.w/2<=L/2+.001;c.bas=w.y;c.h=h;return c});
ok('fenêtre : position et hauteur ramenées dans le mur, le champ dit la valeur gardée',r.dans&&r.a<100&&r.bas<r.h&&r.y===r.bas&&r.v>0&&+r.vide===r.a,r);
r=await p.evaluate(()=>{const w=S.win[0];Object.assign(w,{a:0,y:.9});const c=[__set('fwa','1.5'),__set('fww','2'),__set('fwy','1')];return {c,w:[w.a,w.w,w.y]}});
ok('fenêtre : une valeur normale passe telle quelle',r.w+''==='1.5,2,1',r);
/* cube, au vrai clavier ; le champ est dans un onglet de la fiche */
const taper=async(id,v)=>{await p.evaluate(id=>{for(const o of $('eb').querySelectorAll('.ptabs button')){if($(id).offsetParent)break;o.click()}},id);await p.click('#'+id,{clickCount:3,timeout:8000});await p.keyboard.type(v);await p.keyboard.press('Tab')};
await p.evaluate(()=>{__base();selBlock(blocks[0])});await taper('eb_x','500');r=await p.evaluate(()=>[blocks[0].x,+$('eb_x').value]);ok('cube : « 500 » tapé, il reste où il était',r+''==='2,2',r);
await taper('eb_x','-3');r=await p.evaluate(()=>[blocks[0].x,+$('eb_x').value]);ok('cube : une position dans la salle est prise',r+''==='-3,-3',r);
r=await p.evaluate(()=>{blocks[0].x=30;buildBlocks();selBlock(blocks[0]);__set('eb_x','25');const a=blocks[0].x;__set('eb_x','1');return [a,blocks[0].x]});ok('cube déjà dehors : il reste libre et peut rentrer',r+''==='25,1',r);
r=await p.evaluate(()=>{const t=texts[0];selText(t);t.w=142.46912;t.size=14.246912;t.h=189.95;buildTexts();fillText();return ['et_w','et_hh','et_s'].map(i=>$(i).value)});ok('affiche étirée à la souris : une décimale au plus dans la fiche',r+''==='142.5,190,14.2',r);
/* plan 2D */
await p.evaluate(()=>{selText(texts[0]);[...document.querySelectorAll('button')].find(b=>/plan 2d/i.test(b.textContent+b.title)).click()});await attendre(p,()=>!$('plx').hidden&&window._PXH&&_PXH.cur>=0);
await p.evaluate(()=>navigator.clipboard.writeText('un mot copié'));await p.keyboard.press('Control+v');await p.waitForTimeout(300);r=await p.evaluate(()=>texts.length);ok('plan 2D : coller n’ajoute pas de texte derrière le plan',r===1,r);
r=await p.evaluate(()=>{$('pxf_w').value='99999';$('pxf_d').value='99999';$('pxfmgo').click();const q=S.rects[S.rects.length-1],P=shapePoly(q),x=P.map(p=>p[0]);return Math.round(Math.max(...x)-Math.min(...x))});ok('nouvelle forme : 500 m au plus, comme dans le plan',r>0&&r<=500,r);
ok('aucune erreur JavaScript',!errs.length,errs.slice(0,4));await b.close()})();

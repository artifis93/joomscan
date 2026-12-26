// Usage : node enregistrement/liste-numerotee.js ../index.html
// Images numérotées (« 00-nom.jpg », « 01-nom.jpg »…) : accrochées dans l'ordre
// des numéros, quel que soit l'ordre transmis par l'ordinateur, et sans le
// numéro dans le titre ; l'ordre tient aussi quand il y a plus de tableaux que
// d'emplacements. Les listes sans numéro gardent leur comportement.
const {ok,ouvrir,attendre}=require('../outils');const path=require('path');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:700,height:460},console:'avert'});
const jpg=require('fs').readFileSync(path.join(__dirname,'../oeuvre1.jpg')),F=name=>({name,mimeType:'image/jpeg',buffer:jpg});
await p.evaluate(()=>{eng.stopRenderLoop();if(mode!=='edit')$('mode').click()});
const vide=x=>p.evaluate(x=>{loadProject({S:{title:'E',...x},works:[],texts:[],blocks:[],chairs:[]});document.getElementById('g3dnote')?.remove()},x||{});
const ajouter=async(noms,n)=>{await p.setInputFiles('#f',noms.map(F));await attendre(p,n=>works.length===n&&nodes.length>=works.filter(k=>k.wall>=0).length,n,60000);await p.waitForTimeout(300);
  return p.evaluate(()=>{const D=[];works.forEach((k,i)=>{if(k.wall<0){D.push(k.title+' non accroché');return}const A=hx(k);if(Math.abs(k.a)>bordMur(k.wall,A.w,0)+.001)D.push(k.title+' dépasse');if(hits(k,k.wall,k.a,k.y))D.push(k.title+' chevauche')});
    return {ordre:works.filter(k=>k.wall>=0).map(k=>k.title),D,note:$('g3dnote')?.textContent||'',rang:works.map(k=>SL().find(z=>slotMatch(z,k))?.n),murs:new Set(works.map(k=>k.wall)).size,y:new Set(works.map(k=>k.y)).size}})};
await vide();
let r=await ajouter(['10-Dix.jpg','02_Deux.jpg','00-Zéro.jpg','01 - Un.jpg','03.jpg'],5);
ok('ordre des numéros (10 après 03), titres sans numéro',JSON.stringify(r.ordre)==='["Zéro","Un","Deux","03","Dix"]'&&!r.D.length,r);
ok('emplacements n° 1 à 5, et un message le dit',r.rang.join()==='1,2,3,4,5'&&/^5 tableaux accrochés dans l’ordre/.test(r.note),r);
r=await ajouter(['b.jpg','a.jpg'],7);
ok('sans numéro : comme avant, à la suite, dans l’ordre reçu',r.ordre.slice(5).join()==='b,a'&&!r.D.length,r.ordre);
r=await ajouter(['07-Seule.jpg'],8);ok('une seule image numérotée : le titre est repris sans le numéro',r.ordre.includes('Seule')&&!r.D.length,r.ordre);
/* une deuxième liste ne déplace pas la première */
const nb=40,noms=[...Array(nb).keys()].map(i=>String(i).padStart(2,'0')+'-T'+i+'.jpg').sort((x,y)=>x.at(-5)<y.at(-5)?1:-1),attendu=[...Array(nb).keys()].map(i=>'T'+i).join();
await vide();r=await ajouter(noms,nb);
ok('40 tableaux, plus que d’emplacements : dans l’ordre, une rangée, rien ne se touche',r.ordre.join()===attendu&&!r.D.length&&r.y===1&&r.murs>=4,{D:r.D,murs:r.murs,y:r.y,note:r.note,ordre:r.ordre.slice(0,6)});
await vide();await p.evaluate(()=>{const s=SL().find(z=>z.n===3);works=[{id:'x',title:'X',img:cnv(8,8).toDataURL(),w:200,h:100,f:2,m:0,wall:s.wall,a:s.a,y:1.5}];buildWorks()});const av=await p.evaluate(()=>[works[0].wall,works[0].a]);
r=await ajouter(noms.slice(0,24),25);const X=await p.evaluate(()=>{const k=works.find(k=>k.id==='x');return [k.wall,k.a]});
const nums=r.ordre.filter(t=>t!=='X').map(t=>+t.slice(1));
ok('un tableau déjà accroché ne bouge pas, la liste passe autour, dans l’ordre',X.join()===av.join()&&!r.D.length&&nums.length===24&&nums.every((v,i)=>!i||v>nums[i-1]),{D:r.D,nums});
const L=await p.evaluate(()=>{const f=a=>{const l=listeNumerotee(a.map(name=>({name})));return l&&l.map(o=>o.titre)};return [f(['2019-a.jpg','2020-b.jpg']),f(['24-12-2025 a.jpg','25-12-2025 b.jpg']),f(['12 roses.jpg','3 chats.jpg']),f(['01-a.jpg']),f(['2) b.jpg','x.jpg','1) a.jpg']),f(['01-b.jpg','01-a.jpg'])]});
ok('années, dates et « 12 roses » ne sont pas des numéros ; fichiers sans numéro à la fin',JSON.stringify(L)==='[null,null,null,null,["a","b","x"],["a","b"]]',L);
/* salle ronde, et salle avec fenêtres */
await vide({shape:'round'});r=await ajouter(noms.slice(0,8),8);ok('salle ronde : la liste est accrochée',!r.D.filter(d=>/non/.test(d)).length,{ordre:r.ordre,D:r.D});
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

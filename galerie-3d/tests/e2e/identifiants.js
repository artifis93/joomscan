// Aucun identifiant en double dans la page : deux réglages du même nom se masquent ou se remplissent l'un l'autre.
// Usage : node e2e/identifiants.js ../index.html
const {ouvrir,ok}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{});
const doubles=()=>p.evaluate(()=>{const n={};document.querySelectorAll('[id]').forEach(e=>{n[e.id]=(n[e.id]||0)+1});return Object.keys(n).filter(k=>n[k]>1)});
let d=await doubles();ok('visite : aucun identifiant en double',!d.length,d);
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();chairs.push({id:'a',k:'sf',x:0,z:0,ry:0,v:'noir',st:'box'});works.push({id:'q',title:'',img:cnv(8,8).toDataURL(),w:60,h:50,f:3,m:4,wall:0,a:0,y:1.5});buildChairs();buildWorks();selChair(chairs[0])});await p.waitForTimeout(400);
d=await doubles();ok('édition, canapé choisi : aucun identifiant en double',!d.length,d);
await p.evaluate(()=>{$('plb').click()});await p.waitForTimeout(900);d=await doubles();ok('plan 2D ouvert : aucun identifiant en double',!d.length,d);
/* la couleur du mur reste réglable alors qu'un canapé existe */
const c=await p.evaluate(()=>{const e=$('sfs');e.value='0';e.dispatchEvent(new Event('change',{bubbles:true}));const k=$('sfc');k.value='#336699';for(const t of ['input','change'])k.dispatchEvent(new Event(t,{bubbles:true}));return [k.closest('label').hidden,sf(0).c]});ok('couleur d’un mur : montrée et appliquée',!c[0]&&c[1]==='#336699',c);
/* recherche dans le catalogue, au clavier */
await p.evaluate(()=>{$('plx').hidden=true;document.querySelector('[data-rt=mobilier]').click()});await p.click('#fsq');await p.keyboard.type('Ficus');let n=await p.evaluate(()=>[...document.querySelectorAll('#fams .tile')].map(t=>t.textContent));ok('catalogue : recherche tapée au clavier',n.join()==='Figuier lyre,Caoutchouc',n);
await p.keyboard.press('Control+A');await p.keyboard.type('zzz');n=await p.evaluate(()=>[document.querySelectorAll('#fams .tile').length,$('fnone').hidden]);ok('catalogue : « Aucun objet ne correspond »',n[0]===0&&!n[1],n);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

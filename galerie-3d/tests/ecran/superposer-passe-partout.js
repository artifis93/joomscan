// Usage : node ecran/superposer-passe-partout.js ../index.html
// Onglet « Superposer » sur un tableau qui a un passe-partout : la fiche s'affiche, le dessin aussi, et on peut empiler
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1200,height:800},pause:300});
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();const c=document.createElement('canvas');c.width=40;c.height=30;const u=c.toDataURL();
 works=[0,1].map(i=>({id:'q'+i,title:'Toile '+i,img:u,w:60,h:40,f:2,m:5,wall:0,a:i*3-1.5,y:1.5}));rebuildAll();select(works.find(w=>w.id==='q0'));$('tab3').click()});
await p.waitForTimeout(300);
const vu=()=>p.evaluate(()=>{const c=$('sup_c'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let bleu=0;for(let i=0;i<d.length;i+=4)if(d[i]===26&&d[i+1]===95&&d[i+2]===214)bleu++;return {lignes:document.querySelectorAll('#sup_l .ci').length,texte:$('sup_t').textContent,bleu,nue:$('sup_o').hidden}});
let r=await vu();ok('un tableau seul : sa ligne et l’explication sont affichées',r.lignes===1&&/Ajoutez un tableau/.test(r.texte)&&!r.nue,r);ok('le mur est dessiné, le tableau choisi entouré',r.bleu>200,r.bleu);
await p.evaluate(()=>{if(!document.querySelector('#sup_v .ci'))$('sup_b').click();document.querySelector('#sup_v .ci[data-id="q1"] button').click()});await p.waitForTimeout(400);
r=await vu();ok('le second tableau se place dessous : deux lignes, hauteur totale annoncée',r.lignes===2&&/Hauteur totale/.test(r.texte),r);
const e=await p.evaluate(()=>{const [a,c]=['q0','q1'].map(i=>works.find(w=>w.id===i));return [a.pile&&a.pile===c.pile,Math.abs(a.y-c.y)>=hx(a).h+hx(c).h]});ok('même pile, sans se toucher (cadres et passe-partout compris)',e[0]&&e[1],e);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

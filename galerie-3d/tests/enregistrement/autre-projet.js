// Usage : node enregistrement/autre-projet.js ../index.html
// Passer d'un projet à un autre : l'historique du plan repart à zéro ; Ctrl+O et Ctrl+S pendant qu'une fenêtre est ouverte
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},dialogues:true,pause:300});
const plan=o=>p.evaluate(async o=>{if($('plx').hidden===o)$(o?'plb':'pxok').click();await new Promise(z=>setTimeout(z,900))},o);
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();loadProject({S:{title:'A',plan:[[0,0],[12,0],[12,9],[0,9]],planW:12,about:'Présentation de A'},works:[],blocks:[{id:'cubeA',x:2,z:2}]})});
await plan(true);await p.evaluate(()=>$('pxhsn').click());await plan(false);
await p.evaluate(()=>loadProject({S:{title:'B'},works:[],blocks:[{id:'cubeB',x:1,z:1}]}));await p.waitForTimeout(600);await plan(true);
const h=await p.evaluate(()=>{const r={etats:_PXH.L.length,instantanes:_PXH.snaps.length,annuler:$('pxhb').disabled};$('pxun').click();return {...r,cubes:blocks.map(x=>x.id)}});
ok('autre projet : « Annuler » ne remet rien du précédent',h.etats===1&&!h.instantanes&&h.annuler&&h.cubes.join()==='cubeB',h);
await p.evaluate(()=>{blocks[0].x=1.5;buildBlocks();dispatchEvent(new PointerEvent('pointerup'))});await p.waitForFunction(()=>_PXH.L.length===2,null,{timeout:20000}).catch(()=>{});
const n=await p.evaluate(()=>_PXH.L.length);await p.click('#pxun');await p.waitForFunction(()=>blocks[0].x===1,null,{timeout:20000}).catch(()=>{});const u=[n,await p.evaluate(()=>blocks[0].x)];ok('l’historique du nouveau projet fonctionne',u[0]===2&&u[1]===1,u);
/* projet ouvert pendant que le plan est affiché */
await p.evaluate(()=>loadProject({S:{title:'C'},works:[],blocks:[{id:'cubeC',x:0,z:1}]}));await p.waitForTimeout(1500);
const c=await p.evaluate(()=>{const r=[_PXH.L.length,_PXH.cur,!$('plx').hidden];$('pxun').click();return [...r,blocks.map(x=>x.id).join()]});ok('ouvert depuis le plan : même règle',c.join()==='1,0,true,cubeC',c);
await plan(false);
await p.evaluate(()=>{window.__o=0;window.__t=[];window.showOpenFilePicker=async()=>{__o++;throw new Error('annulé')};window.showSaveFilePicker=async()=>({name:'x.json',createWritable:async()=>({write:async d=>{__t.push(typeof d==='string'?d:await d.text())},close:async()=>{}})});loadProject({S:{title:'A',about:'Présentation de A'},works:[]});$('pae').click()});
await p.waitForSelector('#rte .ed',{state:'visible'});await p.click('#rte .ed');await p.keyboard.press('Control+End');await p.keyboard.type(' ajout');
await p.keyboard.press('Control+o');await p.waitForTimeout(200);const o=await p.evaluate(()=>[__o,!document.getElementById('rte').hidden]);ok('Ctrl+O : pas d’autre projet derrière l’éditeur ouvert',o[0]===0&&o[1],o);
await p.keyboard.press('Control+s');await p.waitForFunction(()=>__t.length,null,{timeout:15000}).catch(()=>{});
const s=await p.evaluate(()=>({fichier:__t.length?JSON.parse(__t[0]).S.about:null,ferme:document.getElementById('rte').hidden}));ok('Ctrl+S : le texte en cours d’écriture est dans le fichier',/ajout/.test(s.fichier||'')&&s.ferme,s);
await p.keyboard.press('Control+o');await p.waitForTimeout(200);ok('Ctrl+O sans fenêtre devant : fonctionne',await p.evaluate(()=>__o)===1);
ok('aucune erreur JavaScript',!errs.length,errs.slice(0,4));await b.close()})();

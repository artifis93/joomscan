// Usage : node ecran/touches.js ../index.html
// Vraies touches : elles n'agissent que sur ce que l'utilisateur voit, et laissent au navigateur ses raccourcis
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1200,height:760}});await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000});
const ev=(f,a)=>p.evaluate(f,a),libre=()=>ev(()=>document.activeElement.blur()),T=n=>p.waitForTimeout(n);let r;
await ev(()=>{window.__fs=0;document.documentElement.requestFullscreen=()=>{__fs++;return Promise.resolve()};window.__dev=()=>[...document.querySelectorAll('[aria-modal="true"]')].some(x=>x.getClientRects().length);
 window.__un=()=>{if(mode!=='edit')$('mode').click();const u=document.createElement('canvas').toDataURL();works=[{id:'b',title:'B',img:u,w:60,h:60,wall:0,a:2,y:1.5,f:1,m:0}];buildWorks();selC=null;selT=null;sel='b';syncPanel()}});
const suppr=async()=>{await libre();await p.keyboard.press('Delete');return ev(()=>works.length)},ouverte=()=>ev(()=>__dev());
/* derrière une fenêtre */
await ev(()=>{__un();$('pub').click()});await T(300);r=[await ouverte(),await suppr()];ok('fenêtre Publier : Suppr n’efface pas le tableau caché',r[0]&&r[1]===1,r);
await p.keyboard.press('Escape');ok('fenêtre Publier : Échap la ferme, même sans bouton actif',!await ouverte());
await ev(()=>{__un();$('spb').click()});await T(400);r=[await ouverte(),await suppr()];ok('choix d’un espace : Suppr n’efface pas le tableau caché',r[0]&&r[1]===1,r);
await p.keyboard.press('Escape');ok('choix d’un espace : Échap la ferme',!await ouverte());
await ev(()=>{texts=[];newText('text','Bonjour');window.__t=texts.length});await T(200);
r=await ev(()=>{const o=document.querySelector('.peb');if(o)o.click();return __dev()});if(r){await ev(()=>{selT=texts[0];document.querySelector('#rte button').focus()});await p.keyboard.press('Delete');r=await ev(()=>texts.length);ok('écriture d’un texte : Suppr sur un bouton n’efface pas le texte du mur',r===1,r);await libre();await p.keyboard.press('Escape');await T(100)}else ok('écriture d’un texte : la fenêtre s’ouvre',false);
r=[await ouverte()];await ev(()=>__un());r.push(await suppr());ok('sans fenêtre, Suppr efface toujours le tableau choisi',!r[0]&&r[1]===0,r);
/* raccourcis du navigateur */
const touche=(key,m)=>ev(([key,m])=>{document.body.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true,...m}))},[key,m||{}]);
await touche('f',{ctrlKey:true});await touche('f',{metaKey:true});r=await ev(()=>__fs);await touche('f');ok('Ctrl+F laisse la recherche du navigateur ; F seul met en plein écran',r===0&&await ev(()=>__fs)===1,r);
await ev(()=>{chairs=[{x:0,z:0,ry:0,k:'f'}];buildChairs();sel=null;selChair(chairs[0])});await touche('r',{ctrlKey:true});r=await ev(()=>selC.ry);await touche('r');ok('Ctrl+R ne tourne pas le meuble ; R seul le tourne',r===0&&await ev(()=>selC.ry)>.2,r);
/* touche restée enfoncée en changeant de fenêtre */
await touche('q');r=[await ev(()=>KR.q)];await ev(()=>dispatchEvent(new Event('blur')));r.push(await ev(()=>KR.q));ok('fenêtre quittée touche Q enfoncée : la vue ne tourne pas sans fin',r[0]===1&&r[1]===0,r);
/* bouton choisi au clavier */
await ev(()=>{const q=document.createElement('button');q.id='tB';q.onclick=()=>window.__clic=(window.__clic||0)+1;document.body.append(q);q.focus()});await p.keyboard.press('Space');await p.keyboard.press('Enter');r=await ev(()=>window.__clic);ok('Espace et Entrée actionnent le bouton choisi au clavier',r===2,r);
/* plan 2D */
await ev(()=>$('plb').click());await T(600);await libre();await p.keyboard.down('Space');r=[await ev(()=>PX.space)];await ev(()=>dispatchEvent(new Event('blur')));r.push(await ev(()=>PX.space));await p.keyboard.up('Space');ok('plan : la main ne reste pas active après un changement de fenêtre',r[0]===true&&r[1]===false,r);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

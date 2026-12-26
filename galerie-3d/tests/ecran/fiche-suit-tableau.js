// Usage : node ecran/fiche-suit-tableau.js ../index.html
// L'étiquette et la fiche d'un tableau ne restent pas à l'écran quand on passe à un autre (flèches, visite guidée, molette, clavier, toucher) ; en édition, le panneau montre toujours le tableau choisi
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:760,height:500},pause:800});
await p.evaluate(()=>{const im=cnv(20,16).toDataURL();if(mode!=='edit')$('mode').click();works=[['a','Alpha',0],['b','Bravo',2],['c','Charlie',1]].map(([id,title,wall])=>({id,title,img:im,w:90,h:70,f:2,m:0,wall,a:0,y:1.5}));buildWorks();$('mode').click();
 window.__va=t=>{const k=works.find(w=>w.title===t);toWork(k);cam.position.x=goal.x;cam.position.z=goal.z;cam.rotation.y=goalYaw;cam.rotation.x=viewPitch;cam.position.y=viewY;goal=null;goalYaw=null};
 window.__tip=()=>getComputedStyle($('tip')).display==='none'?'':$('tip').textContent;window.__fiche=()=>$('card').hidden?'':$('ct').textContent});
const va=async t=>{await p.evaluate(t=>__va(t),t);await p.waitForTimeout(500)},C=await p.evaluate(()=>{const r=$('c').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
const survol=async()=>{await p.mouse.move(C[0]-60,C[1]-30);await p.mouse.move(C[0]-50,C[1]-20,{steps:3});await p.waitForTimeout(200);return p.evaluate(()=>__tip())};
const tip=()=>p.evaluate(()=>__tip()),fiche=()=>p.evaluate(()=>__fiche());
await va('Alpha');let t0=await survol();ok('étiquette affichée au survol',/Alpha/.test(t0),t0);
const n=await p.evaluate(()=>{const r=$('wn').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});await p.mouse.move(...n);await p.waitForTimeout(300);let e=await tip();ok('souris partie sur un bouton : l’étiquette disparaît',e==='',e);
await p.mouse.click(...n);await p.waitForTimeout(700);e=await tip();ok('flèche « suivant » : l’étiquette de l’ancien tableau ne reste pas',!/Alpha/.test(e),e);
await va('Alpha');t0=await survol();await p.evaluate(()=>stepW(1));await p.waitForTimeout(600);e=await tip();ok('changement de tableau, souris immobile : l’étiquette ne reste pas',/Alpha/.test(t0)&&!/Alpha/.test(e),[t0,e]);
await va('Alpha');t0=await survol();const z0=await p.evaluate(()=>cam.position.z);for(let i=0;i<40&&await p.evaluate(z=>Math.abs(cam.position.z-z)<.3,z0);i++){await p.mouse.wheel(0,900);await p.waitForTimeout(120)}e=await tip();ok('molette : l’étiquette ne reste pas pendant qu’on s’éloigne',/Alpha/.test(t0)&&e==='',[t0,e]);
await va('Alpha');await p.evaluate(()=>tour(1));await p.waitForTimeout(300);await p.evaluate(()=>{showCard(works.find(w=>w.title==='Alpha'))});
await p.waitForTimeout(500);let f=await p.evaluate(()=>[__fiche(),!!tourT]);ok('fiche ouverte pendant la visite guidée : la visite s’arrête',f[0]==='Alpha'&&!f[1],f);
await p.keyboard.press('k');await p.waitForTimeout(400);f=await p.evaluate(()=>[__fiche(),curW.title]);ok('visite relancée au clavier : la fiche se ferme',f[0]==='',f);await p.evaluate(()=>tour(0));
await va('Alpha');await p.evaluate(()=>showCard(curW));await p.evaluate(()=>stepW(1));await p.waitForTimeout(200);f=await p.evaluate(()=>[__fiche(),curW.title]);ok('autre tableau : la fiche de l’ancien se ferme',f[0]===''&&f[1]!=='Alpha',f);
await va('Alpha');await p.evaluate(()=>{LT.ct=setTimeout(()=>showCard(works.find(w=>w.title==='Alpha')),450);stepW(1)});await p.waitForTimeout(700);f=await fiche();ok('toucher puis flèche aussitôt : la fiche de l’ancien ne s’ouvre pas',f==='',f);
await va('Alpha');await p.mouse.move(5,5);await p.evaluate(()=>document.activeElement.blur());await p.keyboard.press(' ');await p.waitForTimeout(200);await va('Bravo');await p.keyboard.press('Enter');await p.waitForTimeout(200);f=await fiche();ok('Espace sur l’un, passage à l’autre, Entrée : fiche du tableau regardé',f==='Bravo',f);
await p.keyboard.press('Escape');ok('Échap ferme la fiche',await fiche()==='');
/* édition : le panneau suit le tableau choisi */
await p.evaluate(()=>$('mode').click());await va('Alpha');await p.mouse.click(...C);await p.waitForTimeout(500);const pan=()=>p.evaluate(()=>[$('ed').hidden,$('e_t').value,(works.find(w=>w.id===sel)||{}).title]);f=await pan();ok('édition : clic sur un tableau, son panneau s’ouvre',!f[0]&&f[1]==='Alpha',f);
await p.fill('#e_t','Alpha 2');await va('Bravo');await p.mouse.click(...C);await p.waitForTimeout(500);f=await pan();ok('édition : clic sur un autre, le panneau montre le nouveau',!f[0]&&f[1]==='Bravo'&&f[2]==='Bravo',f);
f=await p.evaluate(()=>works.map(w=>w.title)+'');ok('édition : le titre saisi reste sur le bon tableau',f==='Alpha 2,Bravo,Charlie'||f.split(',').sort()+''==='Alpha 2,Bravo,Charlie',f);
await p.evaluate(()=>$('mode').click());await p.waitForTimeout(200);f=await p.evaluate(()=>['ed','ec','eb','et','ef'].filter(i=>!$(i).hidden));ok('retour à la visite : aucun panneau d’édition ne reste',f.length===0,f);
ok('aucune erreur',errs.length===0,errs);await b.close()})();

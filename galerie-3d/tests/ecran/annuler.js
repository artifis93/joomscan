// Bouton « Annuler » de la barre du haut (et Ctrl+Z) : la dernière action est défaite, une à une, sans toucher au visiteur
// node ecran/annuler.js ../index.html
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{console:'avert',viewport:{width:1300,height:800}});
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();const c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d');for(let i=0;i<400;i+=2){x.fillStyle='hsl('+i+' 80% 50%)';x.fillRect(i,0,2,400)}
  works=['a','b'].map((id,i)=>({id,img:c.toDataURL(),w:60,h:60,f:0,m:0,wall:0,a:i-.5,y:1.5,title:id}));rebuildAll();syncPanel()});
const place=await p.evaluate(()=>{const u=$('undo').getBoundingClientRect(),f=$('fs').getBoundingClientRect();return {u:[u.x,u.y,u.width],ecart:f.x-u.right,y:f.y-u.y,grise:$('undo').disabled}});
ok('bouton en haut, juste à côté du plein écran, grisé tant qu’il n’y a rien à annuler',place.u[2]>=36&&place.ecart>=0&&place.ecart<20&&Math.abs(place.y)<3&&place.grise,place);
/* un geste : la souris appuie (l'état de départ est noté), l'action se fait, la souris relâche */
const geste=async f=>{await p.mouse.move(400,400);await p.mouse.down();await p.mouse.up();await p.evaluate(f);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(900)};
const etat=()=>p.evaluate(()=>({titre:S.title||'',n:works.length,w:works[0]&&works[0].w,img:works.every(k=>k.img.startsWith('data:')),pos:[cam.position.x,cam.position.z].map(v=>+v.toFixed(2)).join()}));
await p.waitForTimeout(900);const e0=await etat();
await geste(()=>{works[0].w=90;buildWorks();etatModifie()});await geste(()=>{works.pop();buildWorks();etatModifie()});await geste(()=>{S.title='Autre';updTitle()});
const e3=await etat();await p.click('#undo');await p.waitForTimeout(1200);const e2=await etat();
ok('un clic annule la dernière action seulement',e3.titre==='Autre'&&e2.titre===e0.titre&&e2.n===1&&e2.w===90,[e3,e2]);
await p.click('#undo');await p.waitForTimeout(1200);const e1=await etat();ok('le tableau supprimé revient, avec son image',e1.n===2&&e1.w===90&&e1.img,e1);
await p.keyboard.press('Control+z');await p.waitForTimeout(1200);const r=await etat();ok('Ctrl+Z annule aussi ; le visiteur n’a pas bougé',r.n===2&&r.w===60&&r.pos===e3.pos,[r,e3.pos]);
ok('plus rien à annuler : bouton grisé',await p.evaluate(()=>$('undo').disabled));
ok('mode visite : pas de bouton',await p.evaluate(()=>{$('mode').click();etatModifie();const v=$('undo').getClientRects().length===0;$('mode').click();return v}));
ok('aucune erreur',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,400));process.exit(1)});

// Usage : node ecran/marche-murs.js ../index.html
// Visite : marcher contre un mur ne fait plus plonger le regard vers le sol, et l'on longe le mur au lieu d'y rester collé
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:700,height:500},dialogues:true,pause:200});await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000});
await p.evaluate(()=>{eng.stopRenderLoop();eng.setHardwareScalingLevel(4);loadProject({S:{title:'E',roof:{t:'verriere'}},works:[],texts:[],blocks:[],chairs:[]});if(mode==='edit')$('mode').click();
 /* une image rendue : les murs prennent leur place avant toute collision */scene.render();scene.render();
 window.__marche=(x,z,yeux,deg,pas,n)=>{const a=deg*Math.PI/180;cam.position.set(x,yeux,z);viewY=yeux;scene.onBeforeRenderObservable.notifyObservers(scene);let bas=9,haut=0;for(let i=0;i<n;i++){cam.cameraDirection.set(Math.sin(a)*pas,0,Math.cos(a)*pas);cam.update();bas=Math.min(bas,cam.position.y);haut=Math.max(haut,cam.position.y);scene.onBeforeRenderObservable.notifyObservers(scene)}return {x:+cam.position.x.toFixed(2),z:+cam.position.z.toFixed(2),bas:+bas.toFixed(2),haut:+haut.toFixed(2)}}});
let r=await p.evaluate(()=>{const o=[];for(const pas of [.05,.12,.4])for(let d=0;d<360;d+=15){const m=__marche(.5,-.5,1.7,d,pas,Math.min(200,Math.ceil(12/pas)));if(m.bas<1.65||m.haut>1.75||Math.abs(m.x)>6.05||Math.abs(m.z)>4.05)o.push([pas,d,m])}return o});
ok('marche contre les murs dans 24 directions, lente à rapide : les yeux restent à 1,70 m, dans la salle',r.length===0,[r.length,...r.slice(0,3)]);
r=await p.evaluate(()=>__marche(-4,2,1.7,45,.1,60));ok('mur abordé en biais : on le longe, sans y rester collé',r.x>-.2&&r.z>3.5,r);
r=await p.evaluate(()=>[.6,1,2.6].map(y=>({y,...__marche(-4,2,y,30,.12,60)})));ok('yeux baissés ou levés devant une œuvre : même résultat',r.every(m=>Math.abs(m.bas-m.y)<.05&&Math.abs(m.haut-m.y)<.05&&m.x>-1.5&&m.z<=3.8),r);
/* au vrai clavier, avec l'affichage en marche */
await p.evaluate(()=>{cam.position.set(0,1.7,1);viewY=1.7;cam.rotation.set(0,.6,0);viewPitch=0;goal=null;window.__bas=9;scene.onAfterRenderObservable.add(()=>{__bas=Math.min(__bas,cam.position.y)});eng.runRenderLoop(()=>scene.render());$('c').focus()});
await p.keyboard.down('ArrowUp');await p.waitForTimeout(6000);await p.keyboard.up('ArrowUp');r=await p.evaluate(()=>({x:cam.position.x,z:cam.position.z,bas:__bas}));ok('flèche « avancer » tenue contre un mur : le regard ne plonge pas',r.bas>1.65&&Math.hypot(r.x,r.z-1)>1,r);
ok('aucune erreur JavaScript',!errs.length,errs.slice(0,4));await b.close()})();

// Usage : node ecran/objets-souris.js ../index.html
// Vue 3D, vraie souris et vraies touches : un objet traîné ne traverse pas les murs ; Suppr efface l'objet choisi, quel que soit son type
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},dialogues:true,pause:300});await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000});
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();loadProject({S:{title:'E'},works:[],texts:[],blocks:[],chairs:[]});eng.stopRenderLoop();/* dessin à la demande : gestes rapides et caméra immobile */eng.setHardwareScalingLevel(2)});
/* un seul objet dans la salle, au même endroit, vu du même point */
const seul=n=>p.evaluate(n=>{goal=null;selB=selC=null;const o={id:n,x:0,z:-1,...(n==='cube'?{w:80,h:80,d:80,c:'#cccccc'}:{ry:0,...(n==='fauteuil'?{k:'f'}:{})})};blocks=n==='cube'?[o]:[];chairs=n==='cube'?[]:[o];buildBlocks();buildChairs();syncPanel();
 cam.position=new BABYLON.Vector3(0,1.7,3);cam.setTarget(new BABYLON.Vector3(0,.9,-3));scene.render()},n);
const O=n=>p.evaluate(n=>{const o=[...blocks,...chairs].find(q=>q.id===n);return o?{x:o.x,z:o.z,dans:dansPoly(GE.pts,o.x,o.z),choisi:(selB||selC||{}).id||null}:null},n);
/* point de l'écran où se trouve l'objet (ou un point du sol) */
const ecran=v=>p.evaluate(v=>{let P=v;if(typeof v==='string'){const o=[...blocks,...chairs].find(q=>q.id===v);P=[o.x,.42,o.z]}const r=$('c').getBoundingClientRect(),k=eng.getRenderWidth()/r.width,q=BABYLON.Vector3.Project(new BABYLON.Vector3(...P),BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(eng.getRenderWidth(),eng.getRenderHeight()));return [r.left+q.x/k,r.top+q.y/k]},v);
const tirer=async(a,z)=>{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move((a[0]+z[0])/2,(a[1]+z[1])/2);await p.mouse.move(...z);await p.mouse.up();await p.waitForTimeout(100)};
for(const n of ['cube','fauteuil','chaise']){
 /* le sol 14 m plus loin, bien derrière le mur du fond (à 4 m) */await seul(n);await tirer(await ecran(n),await ecran([0,0,-14]));const r=await O(n);ok(n+' traîné au-delà du mur : choisi, et il reste dans la salle',r&&r.choisi===n&&r.dans,r);
 await seul(n);await tirer(await ecran(n),await ecran([1.5,.42,-1.5]));const q=await O(n);ok(n+' : il se déplace toujours dans la salle',q&&q.dans&&q.x>.8,q);
 await p.keyboard.press('Delete');await p.waitForTimeout(100);ok(n+' : Suppr l’efface',await O(n)===null)}
/* derrière le plan 2D, rien ne s'efface */
await p.evaluate(()=>{chairs=[{id:'m',k:'f',x:0,z:0,ry:0}];buildChairs();$('plb').click();selC=chairs[0]});await p.waitForTimeout(500);await p.keyboard.press('Delete');ok('plan 2D ouvert : Suppr n’efface pas le meuble choisi en 3D',await p.evaluate(()=>!$('plx').hidden&&chairs.length===1));
ok('aucune erreur JavaScript',!errs.length,errs.slice(0,4));await b.close()})();

// Fenêtre déplacée à la souris dans la 3D : elle suit le pointeur, le panneau « Structure » montre ses nouvelles valeurs, la caméra ne tourne pas.
// Usage : node e2e/fenetre-souris.js ../index.html
const {ouvrir,ok}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:1200,height:760}});
await p.evaluate(()=>{loadProject({S:{title:'F'},works:[],chairs:[],blocks:[],texts:[]});if(mode!=='edit')$('mode').click();document.querySelector('[data-rt=structure]').click();$('fwadd').click();
 const w=S.win[0],e=GE.E[panDeFenetre(w.e)];w.a=0;buildRoom();cam.position.set(e.m[0]+e.n[0]*5,1.7,e.m[1]+e.n[1]*5);cam.setTarget(V(e.m[0],1.6,e.m[1]))});await p.waitForTimeout(900);
const ou=()=>p.evaluate(()=>{const w=S.win[0],e=GE.E[panDeFenetre(w.e)],q=BABYLON.Vector3.Project(V(e.m[0]+e.d[0]*w.a,w.y+w.hh/2,e.m[1]+e.d[1]*w.a),BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(eng.getRenderWidth(),eng.getRenderHeight())),r=$('c').getBoundingClientRect(),k=r.width/eng.getRenderWidth();
 return {x:r.left+q.x*k,y:r.top+q.y*k,a:w.a,champ:+$('fwa').value,hauteur:+$('fwy').value,w:w.y,cap:cam.rotation.y}});
const d=await ou();/* par le bord : au milieu, c'est la croix d'accrochage qui est saisie */await p.mouse.move(d.x+50,d.y+30);await p.mouse.down();await p.mouse.move(d.x+80,d.y,{steps:4});await p.mouse.move(d.x+130,d.y,{steps:6});await p.mouse.up();await p.waitForTimeout(500);
const f=await ou();ok('la fenêtre a suivi la souris',Math.abs(f.x-(d.x+130))<25,{d,f});ok('le panneau montre sa nouvelle place',f.a!==d.a&&f.champ===f.a&&f.hauteur===f.w,f);ok('la vue n’a pas tourné',Math.abs(f.cap-d.cap)<1e-6,[d.cap,f.cap]);
await p.evaluate(()=>{$('fwadd').click();const s=$('fwi');s.value='0';s.dispatchEvent(new Event('change',{bubbles:true}));$('fwdel').click()});ok('« Supprimer » retire la fenêtre choisie, l’autre reste',await p.evaluate(()=>S.win.length===1&&$('fwi').value==='0'));
await p.evaluate(()=>$('fwdel').click());ok('plus de fenêtre : champs vides et inactifs',await p.evaluate(()=>!S.win.length&&$('fwi').value==='-1'&&$('fwa').value===''&&$('fwa').disabled&&$('fwdel').disabled));
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

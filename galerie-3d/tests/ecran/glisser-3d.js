/* Glisser un tableau dans la salle : il suit la souris pendant le geste, pas seulement au relâchement ; et aucune fonction de l'éditeur n'en écrase une autre.
   Usage : NODE_PATH=$(npm root -g) BABYLON_JS=… node ecran/glisser-3d.js [index.html] */
const {ouvrir}=require('../outils');const page=process.argv[2]||require('path').join(__dirname,'../../index.html');
(async()=>{let ko=0;const ok=(n,c,x)=>{if(!c)ko++;console.log((c?'OK  ':'ÉCHEC ')+n+(x===undefined?'':' → '+JSON.stringify(x)))};
const {b,p,errs}=await ouvrir(page,{viewport:{width:1200,height:800},dialogues:true,pause:300});
/* le dessin 3D est coupé (rendu logiciel trop lent) : souris, calculs et positions sont réels */
await p.evaluate(()=>{eng.drawElementsType=eng.drawArraysType=eng.drawUnIndexed=()=>{};if(mode!=='edit')$('mode').click();const c=document.createElement('canvas');c.width=80;c.height=60;const x=c.getContext('2d');x.fillStyle='#c33';x.fillRect(0,0,80,60);const im=c.toDataURL();
  works=[0,1,2].map(i=>({id:'g'+i,title:'G'+i,w:60,h:50,f:2,m:2,fc:'#222222',mc:'#ffffff',a:0,y:1.5,wall:-1,img:im}));works.forEach(placeFree);buildWorks();T.snap=false;
  window.voir=id=>{const k=works.find(w=>w.id===id),n=nO(k.wall),q=pos(k.wall,k.a,1.6);goal=null;cam.position.set(q[0]+n[0]*3.6,1.6,q[2]+n[1]*3.6);lastOK={x:cam.position.x,z:cam.position.z};cam.rotation.set(0,Math.atan2(-n[0],-n[1]),0);scene.render()};
  window.ecran=id=>{const k=works.find(w=>w.id===id),q=pos(k.wall,k.a,k.y),r=$('c').getBoundingClientRect(),v=BABYLON.Vector3.Project(V(q[0],q[1],q[2]),BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(r.width,r.height));return [r.left+v.x,r.top+v.y]};
  /* écart entre ce que l'on voit et les données */window.ecart=id=>{const k=works.find(w=>w.id===id),q=pos(k.wall,k.a,k.y);return Math.hypot(k._r.position.x-q[0],k._r.position.y-q[1],k._r.position.z-q[2])}});
const glisser=async(id,dx,dy)=>{await p.evaluate(id=>{const k=works.find(w=>w.id===id);voir(id)},id);await p.waitForTimeout(400);const [x,y]=await p.evaluate(id=>ecran(id),id),av=await p.evaluate(id=>{const k=works.find(w=>w.id===id);return [k.a,k.y,k._r.position.asArray()]},id);
  await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=4;i++){await p.mouse.move(x+dx*i/4,y+dy*i/4);await p.waitForTimeout(60)}
  const r=await p.evaluate(([id,av])=>{const k=works.find(w=>w.id===id);return {donnees:+Math.hypot(k.a-av[0],k.y-av[1]).toFixed(3),vu:+Math.hypot(...k._r.position.asArray().map((v,i)=>v-av[2][i])).toFixed(3),ecart:+ecart(id).toFixed(3)}},[id,av]);await p.mouse.up();await p.waitForTimeout(150);r.apres=await p.evaluate(id=>+ecart(id).toFixed(3),id);return r};
let r=await glisser('g0',-110,30);ok('tableau glissé : il suit la souris pendant le geste',r.donnees>.1&&Math.abs(r.vu-r.donnees)<.03&&r.ecart<.03&&r.apres<.03,r);
await p.evaluate(()=>{const g=i=>works.find(w=>w.id===i);empiler(g('g1'),g('g2'))});
r=await glisser('g1',100,0);const s=await p.evaluate(()=>+ecart('g2').toFixed(3));ok('pile glissée : tous ses tableaux suivent',r.donnees>.2&&r.ecart<.03&&s<.03,{...r,s});
r=await p.evaluate(()=>['open','close','stop','print','focus','blur','find','scroll','fetch'].filter(n=>!/\[native code\]/.test(String(window[n]))));ok('aucune fonction du navigateur écrasée',!r.length,r);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close();process.exit(ko?1:0)})();

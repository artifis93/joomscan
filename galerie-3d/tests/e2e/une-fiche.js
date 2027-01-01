// Usage : node e2e/une-fiche.js ../index.html
// Vue 3D, vraie souris : un seul objet choisi à la fois, une seule fiche ouverte
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},dialogues:true,pause:300});await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000});
await p.evaluate(()=>{const im=(()=>{const c=document.createElement('canvas');c.width=c.height=8;return c.toDataURL()})();if(mode!=='edit')$('mode').click();
 loadProject({S:{title:'E'},works:[{id:'a',title:'A',img:im,w:120,h:120,f:2,m:3,wall:0,a:-2,y:1.5}],texts:[{id:'t',kind:'text',text:'Bonjour',wall:0,a:2.5,y:1.6}],blocks:[{id:'c',x:1.2,z:0}],chairs:[{id:'m',k:'f',x:-.8,z:0,ry:0}]});
 const w=works[0]._r.getAbsolutePosition(),t=texts[0]._r.getAbsolutePosition(),m=new BABYLON.Vector3((w.x+t.x)/2,1,(w.z+t.z)/2),d=m.scale(-1);d.y=0;d.normalize();cam.position=new BABYLON.Vector3(d.x*3.5,1.9,d.z*3.5);cam.setTarget(m);scene.render()});await p.waitForTimeout(1200);
/* centre de l'objet à l'écran */
const ou=n=>p.evaluate(n=>{const o={oeuvre:works[0]._r,texte:texts[0]._r,cube:blocks[0]._n,meuble:chairs[0]._n}[n],a=[1e9,1e9,1e9],z=[-1e9,-1e9,-1e9];[o,...o.getChildMeshes()].filter(m=>m.getTotalVertices&&m.getTotalVertices()&&!/^(cs|ds)$/.test(m.name)/* sans son ombre, plus large que lui */).forEach(m=>{const B=m.getBoundingInfo().boundingBox;B.minimumWorld.asArray().forEach((v,i)=>a[i]=Math.min(a[i],v));B.maximumWorld.asArray().forEach((v,i)=>z[i]=Math.max(z[i],v))});
 const r=$('c').getBoundingClientRect(),k=eng.getRenderWidth()/r.width,q=BABYLON.Vector3.Project(new BABYLON.Vector3((a[0]+z[0])/2,(a[1]+z[1])/2,(a[2]+z[2])/2),BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(eng.getRenderWidth(),eng.getRenderHeight()));return [r.left+q.x/k,r.top+q.y/k]},n);
const F={oeuvre:'ed',texte:'et',cube:'eb',meuble:'ef'};let av='rien';
for(const n of ['oeuvre','meuble','oeuvre','cube','texte','meuble','cube','oeuvre']){const q=await ou(n);await p.mouse.move(...q);await p.mouse.down();await p.mouse.up();
 await p.waitForFunction(i=>$(i).getClientRects().length>0,F[n],{timeout:20000}).catch(()=>{});await p.waitForTimeout(150);
 const r=await p.evaluate(()=>({fiches:['ed','et','eb','etb','ef','erz'].filter(i=>$(i)&&$(i).getClientRects().length),choisis:[sel,selT,selB,selC].filter(Boolean).length}));ok(n+' après '+av+' : une seule fiche, la sienne',r.fiches.join()===F[n]&&r.choisis===1,r);av=n}
/* clic très bref (appui et relâchement dans la même image) sur un cube : il est choisi, le visiteur ne se met pas à marcher */
{const q=await ou('cube'),r=await p.evaluate(([x,y])=>{const c=$('c'),e=(t,b)=>c.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:1,pointerType:'mouse',button:t==='pointermove'?-1:0,buttons:b,bubbles:true,isPrimary:true}));
  e('pointermove',0);e('pointerdown',1);e('pointerup',0);return {choisi:selB===blocks[0],marche:!!MODULES.visite.but}},q);ok('clic très bref sur un cube : il est choisi, le visiteur reste sur place',r.choisi&&!r.marche,r)}
ok('aucune erreur JavaScript',!errs.length,errs.slice(0,4));await b.close()})();

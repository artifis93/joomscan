// Usage : node e2e-plan2d/fenetre-et-reperes.js ../index.html
// Une fenêtre posée dans le plan décale un tableau : il garde un emplacement numéroté à lui, et Annuler / Rétablir redonnent exactement chaque état
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1200,height:800},pause:300});
const r=await p.evaluate(async()=>{eng.stopRenderLoop();const W=ms=>new Promise(z=>setTimeout(z,ms));if(mode!=='edit')$('mode').click();const u=document.createElement('canvas').toDataURL();
 const pose=t=>{setTool('win');const c=pxc,R=c.getBoundingClientRect(),e=GE.E[0],a=t,x=e.m[0]+e.d[0]*a,z=e.m[1]+e.d[1]*a,q={bubbles:true,pointerId:1,isPrimary:true,pointerType:'mouse',button:0,clientX:R.left+sx(x),clientY:R.top+sz(z)};c.setPointerCapture=()=>{};
  for(const [n,k] of [['pointermove',0],['pointerdown',1],['pointerup',0]])c.dispatchEvent(new PointerEvent(n,{...q,buttons:k}))};
 const seuls=()=>reperesAFaire().orph.length,etat=()=>JSON.stringify({p:JSON.parse(pxState()),w:S.win||[]}),res=[];
 S.win=[];S.crosses=null;works=[0,1].map(i=>({id:'q'+i,title:'',img:u,w:70,h:70,f:0,m:0,wall:0,a:SL().filter(s=>s.wall===0)[i]?.a??i*4,y:1.5}));rebuildAll();$('plb').click();await W(700);
 const a0=works.map(k=>k.a),n0=(S.win||[]).length,av=seuls();pose(a0[0]);await W(500);const fin=etat(),bouge=works.some((k,i)=>Math.abs(k.a-a0[i])>.05||k.wall!==0);
 res.push([(S.win||[]).length-n0,bouge],[av,seuls()]);const nums=slotsNow().filter(s=>slotMatches(s).w.length).length;res.push(nums);
 $('pxhb').click();await W(400);const debut=works.map(k=>k.a).join();$('pxhf').click();await W(400);res.push(etat()===fin,debut===a0.join());return res});
ok('la fenêtre est posée et le tableau se décale',r[0][0]===1&&r[0][1],r[0]);ok('le tableau décalé a son emplacement dans le plan',r[1][0]===0&&r[1][1]===0,r[1]);ok('les deux tableaux sont comptés',r[2]===2,r[2]);
ok('Annuler puis Rétablir : exactement le même état',r[3]===true,r[3]);ok('Annuler remet le tableau à sa place',r[4]===true,r[4]);ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

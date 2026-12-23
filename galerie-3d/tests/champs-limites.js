// Champs chiffrés : la limite annoncée (min, max) est appliquée à ce qui est tapé.
//   node champs-limites.js ../index.html
// Avant : « 1200 » (cm) dans « Largeur du plan (m) » donnait une salle de 1,2 km,
// et une valeur énorme faisait planter la page.
const {ok,ouvrir}=require('./outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1100,height:750},console:'avert'});
  await p.evaluate(()=>{$('mode').click();S.plan=[[0,0],[1,0],[1,.7],[0,.7]];S.planW=12;planChanged()});
  const saisir=(id,v,types=['input','change'])=>p.evaluate(([id,v,types])=>{const e=$(id);e.value=v;types.forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})));return e.value},[id,v,types]);
  const lire=()=>p.evaluate(()=>({w:S.planW,r:S.roof||{},murs:Math.max(...GE.E.map(e=>e.len))}));
  let v=await saisir('pw','1200'),s=await lire();
  ok('largeur du plan : 1200 ramené à 100 m',v==='100'&&s.w===100&&s.murs<=100.01,{v,...s,r:undefined});
  v=await saisir('pw','1');s=await lire();ok('largeur du plan : 1 ramené à 4 m',v==='4'&&s.w===4,{v,w:s.w});
  v=await saisir('pw','18.5');s=await lire();ok('une valeur permise n’est pas touchée',v==='18.5'&&s.w===18.5,{v,w:s.w});
  for(const [id,k,trop,max] of [['rfr','r','150',8],['rfb','bd','50',3],['rby','by','250',8],['rbw','bw','90',40],['rrg','rg','50',5],['rep','ep','30',1.5]]){
    v=await saisir(id,trop);s=await lire();ok('toit, '+id+' : '+trop+' ramené à '+max,+v===max&&s.r[k]===max,{v,garde:s.r[k]})}
  v=await saisir('dwe','9');s=await p.evaluate(()=>[S.door.e+1,PL().length]);ok('ouverture : mur 9 d’une salle de 4 murs ramené au mur 4',v==='4'&&s[0]===4&&s[1]===4,{v,s});
  /* une œuvre : échelle et inclinaison */
  await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=8;const u=c.toDataURL();works=[{id:'q0',title:'t',w:60,h:50,f:2,m:2,fc:'#222222',mc:'#ffffff',a:0,y:1.5,wall:0,img:u}];buildWorks();sel='q0';syncPanel()});
  for(const [id,k,trop,max] of [['e_sc','sc','50',5],['e_tr','tr','300',90]]){v=await saisir(id,trop);s=await p.evaluate(k=>works[0][k],k);ok('œuvre, '+id+' : '+trop+' ramené à '+max,+v===max&&s===max,{v,s})}
  /* le même tableau, plus haut : à l'échelle 5 il dépasserait le mur de 3 m */
  await p.evaluate(()=>{works[0].sc=1;works[0].h=70;buildWorks();syncPanel()});v=await saisir('e_sc','5');s=await p.evaluate(()=>works[0].sc);ok('œuvre, e_sc : 5 ramené à ce que le mur permet',+v===s&&s===3.8,{v,s});
  /* un champ qui a sa propre règle la garde : la plinthe refuse et reprend l'ancienne valeur */
  s=await p.evaluate(()=>$('pbh').value);v=await saisir('pbh','50');ok('plinthe : 50 refusé, ancienne valeur gardée',v===s,{v,s});
  await p.evaluate(()=>eng.stopRenderLoop()); // la 3D n'est pas regardée ici : page plus réactive
  /* vrai clavier : effacer puis écrire, le champ ne se remplit pas tout seul */
  await p.evaluate(()=>{$('rft').value='gable';$('rft').dispatchEvent(new Event('change',{bubbles:true}));let e=$('rfr');for(;e&&e!==document.body;e=e.parentElement){e.hidden=false;if(e.id!=='rfr'&&getComputedStyle(e).display==='none')e.style.display='block'}$('rfr').scrollIntoView()});
  for(const [t,att] of [['0.5',.5],['7',7],['25',8]]){await p.focus('#rfr');await p.keyboard.press('Control+A');await p.keyboard.press('Delete');await p.keyboard.type(t);await p.keyboard.press('Tab');
    v=await p.evaluate(()=>[+$('rfr').value,S.roof.r]);ok('au clavier : effacer puis taper '+t+' donne '+att,v[0]===att&&v[1]===att,v)}
  /* plan 2D : dimensions d'une forme */
  await p.evaluate(()=>$('plb').click());await p.waitForFunction(()=>!$('plx').hidden);
  await p.evaluate(()=>{PX.lk.or=false;PX.lk.sh=false;const q=S.rects[0];PX.ms=[q];PX.sel=q;pxFill()});
  v=await saisir('pxw','1e9',['change']);s=await p.evaluate(()=>S.rects[0].w);ok('plan 2D : largeur d’une forme limitée à 500 m',s===500,{v,s});
  v=await saisir('pxw','9.4',['change']);s=await p.evaluate(()=>S.rects[0].w);ok('plan 2D : une largeur normale passe',s===9.4,{v,s});
  ok('aucune erreur JavaScript',!errs.length,errs.slice(0,2));await b.close()})();

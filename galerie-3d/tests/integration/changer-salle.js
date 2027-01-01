// Usage : node integration/changer-salle.js ../index.html
// Changer d'espace, de forme ou de largeur garde le travail : meubles, cubes, textes et tableaux restent, dans la salle, sans se superposer
const {ok,ouvrir}=require('../outils');const fs=require('fs'),os=require('os'),path=require('path');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1100,height:760},dialogues:true,pause:300,console:'avert'});
const lot=await p.evaluate(()=>{eng.stopRenderLoop();if(mode!=='edit')$('mode').click();const val=(id,v)=>{const e=$(id);e.value=v;for(const t of ['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))};
 // 1. rien touché : les chaises de départ suivent la nouvelle salle
 const L=()=>chairs.map(c=>c.k||'chaise').join();const d0=L();val('pw',14);const E=GE.E.reduce((a,b)=>b.len>=a.len?b:a),aumur=chairs.every(c=>GE.E.some(e=>Math.abs((c.x-e.m[0])*e.n[0]+(c.z-e.m[1])*e.n[1]-.4)<.01));const depart={d0,d1:L(),aumur};
 // 2. salle pleine
 const im=(()=>{const c=document.createElement('canvas');c.width=60;c.height=40;return c.toDataURL()})();
 window.__plein=()=>{loadProject({S:{plan:[[-9,-7],[9,-7],[9,7],[-9,7]],planW:18},works:[],chairs:[],blocks:[],texts:[]});
  for(const [x,z] of [[-8,-6],[8,-6],[8,6],[-8,6],[0,0],[-8,0],[8,0],[0,6]])chairs.push({id:'c'+x+'_'+z,k:'t',sh:'round',tw:1,td:1,th:.75,bs:'ped',tc:'#ffffff',tt:'none',bc:'#ffffff',bt:'none',x,z,ry:0});
  chairs.push({id:'sf',k:'sf',v:'gris',L:2,x:4,z:4,ry:0},{id:'tr',k:'tr',v:'lyrata',seed:5,sz:1.9,pot:'cannele',x:-4,z:4,ry:0});
  blocks=[{id:'b1',x:-7,z:-3,w:80,h:80,d:80,ry:0,c:'#ffffff'},{id:'b2',x:7,z:3,w:80,h:80,d:80,ry:.5,c:'#ffffff'}];
  for(let k=0;k<8;k++){const w={id:'w'+k,title:'O'+k,w:70,h:50,wall:-1,a:0,y:1.5,f:0,m:0,img:im};works.push(w);placeFree(w)}texts=[];for(let k=0;k<5;k++)texts.push({id:'t'+k,kind:'poster',text:'A',font:'Georgia',size:6,color:'#222222',bg:'#f3efe4',w:60,h:80,wall:k,a:2.2,y:1.6});S.start={x:8,z:-5,ry:0};rebuildAll()};
 window.__etat=()=>{const O=[];if(chairs.length!==10||blocks.length!==2)O.push('meubles '+chairs.length+' cubes '+blocks.length);const h=[...chairs,...blocks].filter(o=>!inRoom(o.x,o.z)).map(o=>o.id);if(h.length)O.push('hors salle '+h);
  const T=[...chairs,...blocks];T.forEach((o,i)=>T.slice(i+1).forEach(q=>{if(Math.hypot(o.x-q.x,o.z-q.z)<.75)O.push('superposés '+o.id+' '+q.id)}));
  if(texts.length!==5||texts.some(t=>!GE.E[t.wall]||!t._r))O.push('textes '+texts.map(t=>t.wall));works.forEach(k=>{if(k.wall>=0&&hits(k,k.wall,k.a,k.y))O.push('tableau superposé '+k.id)});if(!inRoom(cam.position.x,cam.position.z))O.push('visite hors salle');
  if(chairs.some(c=>c._ok)||/"_ok"/.test(projectText()))O.push('marque restée');return O};
 const R={};__plein();val('pw',10);R['largeur 18 → 10 m']=__etat();__plein();const avant=JSON.stringify(chairs.map(c=>[c.x,c.z]));val('pw',24);R['largeur 18 → 24 m']=__etat();if(JSON.stringify(chairs.map(c=>[c.x,c.z]))!==avant)R['largeur 18 → 24 m'].push('meuble déplacé sans raison');
 for(const v of ['sq','round','half','pil']){__plein();val('shp',v);R['forme '+v]=__etat()}__plein();$('rc').click();R['salle rectangulaire']=__etat();return {depart,R}});
ok('salle neuve : les chaises de départ suivent les nouveaux murs',lot.depart.d0===lot.depart.d1&&lot.depart.aumur,lot.depart);
for(const [n,x] of Object.entries(lot.R))ok(n+' : tout est gardé, dans la salle',!x.length,x);
const n=await p.evaluate(()=>document.querySelectorAll('#sp3g .cd').length),mau=[];for(let i=0;i<n;i++){const r=await p.evaluate(i=>{__plein();spOpen();const c=document.querySelectorAll('#sp3g .cd')[i];c.click();$('sp3o').click();
 const banc=chairs.filter(c=>c.k==='bm'&&c.id!=='sf');chairs=chairs.filter(c=>!banc.includes(c));return [c.querySelector('b').textContent,__etat()]},i);if(r[1].length)mau.push(r)}
ok('les '+n+' espaces : tout est gardé, dans la salle',!mau.length,mau);
const f=path.join(os.tmpdir(),'g3d-plan-'+process.pid+'.svg');fs.writeFileSync(f,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><path d="M10 10H290V190H150V100H10Z"/></svg>');
for(const plein of [false,true]){await p.evaluate(v=>{__plein();$('solid').checked=v;$('solid').dispatchEvent(new Event('change',{bubbles:true}));window.__murs=GE},plein);await p.setInputFiles('#svf',f);await p.waitForFunction(()=>GE!==__murs,null,{timeout:15000});await p.waitForTimeout(300);
 const sv=await p.evaluate(()=>[__etat(),S.solid,GE.E.length]);ok('plan SVG '+(plein?'en formes pleines':'en salle')+' : tout est gardé, dans la salle',!sv[0].length&&sv[1]===plein,sv)}fs.unlinkSync(f);
ok('aucune erreur',!errs.length,errs);await b.close()})();

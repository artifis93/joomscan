// Un tableau agrandi reste en place, ses voisins s'écartent ; un message prévient quand la place manque.
//   node e2e/tableaux-ecartes.js ../index.html
// Avant : le chevauchement était accepté, puis un tableau bougeait à la réouverture du projet.
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1100,height:750},console:'avert',pause:200});
  await p.evaluate(()=>{$('mode').click();eng.stopRenderLoop();const c=document.createElement('canvas');c.width=c.height=8;window._u=c.toDataURL();
    window.poser=async(L,win)=>{S.win=win||[];S.crosses=null;S.ordAuto=true;works=L.map((q,i)=>({id:'q'+i,title:'t',w:80,h:70,f:2,m:2,fc:'#222222',mc:'#ffffff',y:1.5,wall:0,img:_u,...q}));sel=null;rebuildAll();await new Promise(r=>setTimeout(r,60));document.getElementById('g3dnote')?.remove();sel='q0';syncPanel()};
    /* l'ordre de la liste suit l'accrochage : on lit par nom */
    window.Q=i=>works.find(w=>w.id==='q'+i);const tri=()=>[...works].sort((a,b)=>a.id<b.id?-1:1);
    window.lire=()=>({a:tri().map(w=>+w.a.toFixed(3)),mur:tri().map(w=>w.wall),d:tri().map(w=>[w.w,w.h,w.f,w.m,w.sc||1,w.y]),msg:(document.getElementById('g3dnote')||{}).textContent||''});
    /* tous les couples d'un même mur gardent 5 cm */
    window.libre=()=>works.every(k=>k.wall<0||!hits(k,k.wall,k.a,k.y))});
  const poser=(L,w)=>p.evaluate(([L,w])=>poser(L,w),[L,w]),
   saisir=(id,v,types=['input','change'])=>p.evaluate(([id,v,types])=>{const e=$(id);e.value=v;types.forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})));return {...lire(),libre:libre()}},[id,v,types]),
   rouvrir=()=>p.evaluate(async()=>{const x=lire();x.msg='';loadProject(JSON.parse(projectText()));await new Promise(r=>setTimeout(r,250));const y=lire();y.msg='';return [JSON.stringify(x)===JSON.stringify(y),x,y]});
  const memes=async n=>{const r=await rouvrir();ok(n+' : rien ne bouge à la réouverture',r[0],r[0]?undefined:r)};
  const long=await p.evaluate(()=>GE.E[0].len);
  await poser([{a:0},{a:1},{a:-3}]);let r=await saisir('e_w','200');
  ok('agrandi : il ne bouge pas, le voisin s’écarte juste assez',r.a[0]===0&&Math.abs(r.a[1]-1.53)<.002&&r.a[2]===-3&&r.d[0][0]===200&&r.libre&&/^Tableau voisin écarté/.test(r.msg),r);await memes('agrandi');
  await poser([{a:0},{a:1},{a:2}]);r=await saisir('e_w','200',['input']);ok('pendant la frappe, les voisins attendent',r.a[1]===1&&!r.msg,r);
  r=await saisir('e_w','200');ok('voisin du voisin : écarté aussi',r.libre&&r.a[2]>r.a[1]&&r.a[2]>2&&/^2 tableaux/.test(r.msg),r);
  await poser([{a:0},{a:-1},{a:1}]);r=await saisir('e_sc','2.5');ok('échelle : un voisin de chaque côté',r.libre&&r.a[1]<-1&&r.a[2]>1&&r.a[0]===0,r);await memes('échelle');
  for(const [id,v,i] of [['e_f','15',2],['e_m','20',3]]){await poser([{a:0},{a:1}]);r=await saisir(id,v);ok({e_f:'cadre',e_m:'marge'}[id]+' : le voisin s’écarte',r.libre&&r.a[1]>1&&r.d[0][i]===+v,r)}
  await poser([{a:0,y:.8,h:40},{a:.1,y:2.2,h:40}]);r=await saisir('e_y','200');ok('hauteur du centre : le voisin s’écarte',r.libre&&r.a[0]===0&&r.a[1]>.1&&r.d[0][5]===2,r);await memes('hauteur du centre');
  /* place insuffisante */
  await poser([{a:0},{a:1},{a:-1}]);r=await saisir('e_w','1200');const max=r.d[0][0];
  ok('trop large : plus grande largeur qui tient, message',r.libre&&max>80&&max<1200&&r.msg==='Pas assez de place sur ce mur : largeur limitée à '+max+' cm.'&&r.mur.every(m=>m===0),{long,...r});
  ok('le champ affiche la largeur retenue',await p.evaluate(m=>+$('e_w').value===m,max));await memes('trop large');
  ok('1 cm de plus ne tenait pas',await p.evaluate(m=>voisinsEcartes(Q(0),{...Q(0),w:m+1})===null,max));
  await poser([{a:0}]);r=await saisir('e_w','5000');ok('seul sur son mur : limité au mur',Math.abs(r.d[0][0]+8-long*100)<1.01&&/limitée/.test(r.msg),r);
  await poser([{a:0,w:100}]);r=await saisir('e_w','150');ok('assez de place : aucun message',r.d[0][0]===150&&r.msg==='',r);
  await poser([{a:0}],[{wall:0,x:0,w:1,h:1,y:1.9}]);
  const fen=await p.evaluate(async()=>{works[0].a=1.4;works[0].y=1.5;buildWorks();return winR(0)});
  if(fen.length){r=await saisir('e_w','300');ok('à côté d’une fenêtre : limité, message',r.d[0][0]<300&&r.d[0][0]>=80&&r.libre&&r.a[0]===1.4&&/limitée/.test(r.msg),{fen,...r})}else ok('fenêtre posée pour le test',false,fen);
  await p.evaluate(()=>{S.win=[]});
  await poser([{a:0},{a:1}]);await p.evaluate(()=>{$('e_un').value='10';$('e_un').dispatchEvent(new Event('change'))});r=await saisir('e_w','99999');ok('message dans l’unité choisie',/ mm\.$/.test(r.msg)&&r.d[0][0]>80,r);await p.evaluate(()=>{$('e_un').value='1';$('e_un').dispatchEvent(new Event('change'))});
  /* boutons d'épaisseur et collage */
  await poser([{a:0},{a:.89}]);r=await p.evaluate(()=>{document.querySelector('#ed .chips [data-f="3.5"]').click();return {...lire(),libre:libre()}});ok('bouton « 3,5 cm » : le voisin s’écarte',r.libre&&r.d[0][2]===3.5&&r.a[1]>.89,r);
  await poser([{a:0,w:200},{a:2},{a:3,h:140}]);r=await p.evaluate(()=>{$('e_cp').click();$('e_pa').click();return {...lire(),libre:libre()}});ok('coller sur toutes les œuvres : aucun chevauchement',r.libre&&r.mur.every(m=>m===0),r);await memes('coller');
  await poser([{a:0,w:700},{a:0,wall:1},{a:-1.2,wall:1}]);r=await p.evaluate(()=>{$('e_cp').click();$('e_pa').click();return {...lire(),libre:libre()}});ok('coller sans place : dimensions gardées, message',r.libre&&r.d[1][0]===80&&r.d[2][0]===80&&r.msg==='Pas assez de place sur les murs : 2 tableaux gardent leurs dimensions.',r);
  await poser([{a:0,w:80},{a:0,w:900,wall:1,y:1.5}]);r=await p.evaluate(()=>{const w1=GE.E[1].len;Q(1).w=w1*100+100;buildWorks();sel='q1';syncPanel();const t=Q(1).w;const e=$('e_w');e.value=t-20;['input','change'].forEach(n=>e.dispatchEvent(new Event(n,{bubbles:true})));return {t,...lire()}});ok('déjà plus large que son mur : on peut le réduire',r.d[1][0]===r.t-20,r);
  /* croix d'accrochage : suit le voisin écarté */
  await poser([{a:0},{a:1}]);await p.evaluate(()=>{S.crosses=works.map(w=>({wall:0,a:w.a,y:w.y}));buildWorks()});r=await saisir('e_w','200');const cr=await p.evaluate(()=>S.crosses.map(c=>c.a));ok('la croix suit le tableau écarté',cr.some(a=>Math.abs(a-r.a[1])<.001),{cr,a:r.a});
  /* vrai clavier, puis sélection d'une autre œuvre sans valider */
  await poser([{a:0},{a:1}]);await p.evaluate(()=>{$('ed').hidden=false;for(let e=$('e_w');e&&e!==document.body;e=e.parentElement){e.hidden=false;if(getComputedStyle(e).display==='none')e.style.display='block'}$('e_w').scrollIntoView()});
  await p.focus('#e_w');await p.keyboard.press('Control+A');await p.keyboard.type('200');r=await p.evaluate(()=>lire());const avant=r.a[1];await p.keyboard.press('Tab');r=await p.evaluate(()=>({...lire(),libre:libre()}));ok('au clavier : écarté en quittant le champ',avant===1&&r.a[1]>1.5&&r.libre&&r.d[0][0]===200,r);
  await poser([{a:0},{a:1}]);await p.focus('#e_w');await p.keyboard.press('Control+A');await p.keyboard.type('200');r=await p.evaluate(()=>{select(Q(1));$('e_w').blur();return {...lire(),libre:libre(),sel}});ok('autre œuvre choisie pendant la saisie : la bonne œuvre est traitée',r.libre&&r.d[0][0]===200&&r.d[1][0]===80&&r.sel==='q1',r);
  ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();

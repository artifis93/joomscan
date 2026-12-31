// Usage : node e2e-plan2d/ouvertures.js ../index.html
// Outil Ouverture : un clic sur un mur AJOUTE une ouverture (l'ouverture principale ne bouge pas) ; on la déplace, l'élargit, la retire ; le mur est percé en 3D
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},pause:300,console:'avert'});
const r=await p.evaluate(async()=>{eng.stopRenderLoop();const W=ms=>new Promise(z=>setTimeout(z,ms));if(mode!=='edit')$('mode').click();S.win=[];S.roof={t:'none'};works=[];rebuildAll();$('plb').click();await W(800);setTool('door');
  const c=pxc,R=()=>c.getBoundingClientRect();c.setPointerCapture=()=>{};c.releasePointerCapture=()=>{};
  const ev=(t,x,z,k)=>c.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1,isPrimary:true,pointerType:'mouse',button:0,buttons:k,clientX:R().left+sx(x),clientY:R().top+sz(z)}));
  const clic=(x,z)=>{ev('pointermove',x,z,0);ev('pointerdown',x,z,1);ev('pointerup',x,z,0)},glisse=(a,b)=>{ev('pointermove',a[0],a[1],0);ev('pointerdown',a[0],a[1],1);for(let i=1;i<=6;i++)ev('pointermove',a[0]+(b[0]-a[0])*i/6,a[1]+(b[1]-a[1])*i/6,1);ev('pointerup',b[0],b[1],0)};
  const P=()=>shapePoly(S.rects.find(q=>q.base)),mur=(k,t)=>{const q=P(),a=q[k],z=q[(k+1)%q.length],L=Math.hypot(z[0]-a[0],z[1]-a[1]);return [(a[0]+z[0])/2+(z[0]-a[0])/L*t,(a[1]+z[1])/2+(z[1]-a[1])/L*t]};
  const porte=()=>[S.door.e,S.door.a,S.door.w].join(),libres=[0,1,2,3].filter(k=>k!==S.door.e),res={},p0=porte();
  const perces=()=>GE.WIN.filter(w=>w.o).length,morceaux=()=>GE.E.map((e,i)=>(WALLP[i]||[]).length).reduce((a,b)=>a+b,0),m0=morceaux();
  clic(...mur(libres[0],0));await W(900);clic(...mur(libres[1],-1.5));await W(900);
  res.ajout={n:S.win.length,o:S.win.every(w=>w.o===1),porte:porte()===p0,perces:perces(),morceaux:morceaux()-m0};
  clic(...mur(libres[0],.1));await W(500);res.surElle=S.win.length;
  const a0=S.win[0].a;glisse(mur(libres[0],a0),mur(libres[0],a0+1));await W(900);res.glisse={da:Math.round((S.win[0].a-a0)*100)/100,n:S.win.length,porte:porte()===p0};
  const w0=S.win[0].w;glisse(mur(S.win[0].e,S.win[0].a+w0/2),mur(S.win[0].e,S.win[0].a+w0/2+.5));await W(900);res.large=Math.round((S.win[0].w-w0)*100)/100;
  /* sur le mur de l'ouverture principale, à côté d'elle */
  const L=(()=>{const q=P(),k=S.door.e,a=q[k],z=q[(k+1)%q.length];return Math.hypot(z[0]-a[0],z[1]-a[1])})(),cote=S.door.a>0?-1:1;clic(...mur(S.door.e,cote*(L/2-.9)));await W(900);
  res.meme={L,n:S.win.length,perces:perces(),porte:porte()===p0,surMur:(S.win[2]||{}).e===S.door.e};
  /* un meuble posé dans une ouverture reste visible : même couleur juste à côté du trait vert que plus loin sur lui */
  {const w=S.win[0],q=P(),k=w.e,A=q[k],B=q[(k+1)%q.length],l=Math.hypot(B[0]-A[0],B[1]-A[1]),m=mur(k,w.a+w.w*.3);let n=[-(B[1]-A[1])/l,(B[0]-A[0])/l];if(!ptIn(m[0]+n[0]*.3,m[1]+n[1]*.3,q))n=[-n[0],-n[1]];const garde=chairs.slice();chairs.length=0;chairs.push({id:'dans',k:'bm',x:m[0],z:m[1],ry:0,v:'noir',L:1.2});pxDraw();
    const lu=t=>{const d=c.width/c.getBoundingClientRect().width,v=pxx.getImageData(Math.round(sx(m[0]+n[0]*t)*d),Math.round(sz(m[1]+n[1]*t)*d),1,1).data;return Math.round((v[0]+v[1]+v[2])/3)};res.dessous=[lu(.1),lu(.17),lu(-.1)];chairs.length=0;chairs.push(...garde);pxDraw()}
  dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true}));await W(900);res.suppr={n:S.win.length,perces:perces()};
  const j=JSON.parse(projectText());res.garde=(j.S||j).win?.filter(w=>w.o).length??JSON.stringify(j).split('"o":1').length-1;
  /* un tableau accroché là où l'on perce est déplacé */
  const u=document.createElement('canvas').toDataURL(),e3=libres[2],wi=GE.gapI>=0&&e3>=GE.gapI-1?e3+1:e3;works=[{id:'q',title:'',img:u,w:70,h:70,f:0,m:0,wall:wi,a:0,y:1.5}];buildWorks();clic(...mur(e3,0));await W(1500);
  res.tableau={n:S.win.length,parti:works[0].wall!==wi||Math.abs(works[0].a)>.7};
  res.carte=S.win.map(w=>[w.e,w.a,w.w]);return res});
ok('deux clics sur deux murs : deux ouvertures ajoutées, percées en 3D ; la principale ne bouge pas',r.ajout.n===2&&r.ajout.o&&r.ajout.porte&&r.ajout.perces===2,r.ajout);
ok('clic sur une ouverture existante : rien de plus',r.surElle===2,r.surElle);
ok('glisser une ouverture la déplace, sa poignée l’élargit',r.glisse.da>.8&&r.glisse.n===2&&r.glisse.porte&&r.large>.3,{g:r.glisse,large:r.large});
ok('sur le mur de l’ouverture principale aussi, à côté d’elle',r.meme.n===3&&r.meme.perces===3&&r.meme.porte&&r.meme.surMur,r.meme);
ok('un meuble posé dans une ouverture n’est pas caché par elle',r.dessous.every(v=>v<150),r.dessous);
ok('Suppr la retire ; les autres sont enregistrées avec le projet',r.suppr.n===2&&r.suppr.perces===2&&r.garde===2,{s:r.suppr,garde:r.garde});
ok('un tableau accroché à cet endroit est déplacé',r.tableau.n===3&&r.tableau.parti,r.tableau);
await p.screenshot({path:process.env.CAPTURE||'/dev/null',type:'png'}).catch(()=>{});
if(process.env.CAPTURE3D){await p.evaluate(()=>{setTool('sel');document.getElementById('plx').hidden=true;mode!=='visit'&&$('mode').click();$('card').hidden=true;eng.runRenderLoop(()=>scene.render())});await p.evaluate(()=>{const e=S.win[1],i=GE.E.findIndex((_,i)=>GE.WIN.some(w=>w.o&&w.wall===i)),w=GE.WIN.find(w=>w.o&&w.wall===i),E=GE.E[i],x=E.m[0]+E.d[0]*w.a,z=E.m[1]+E.d[1]*w.a;let n=E.n;if(!inRoom(x+n[0],z+n[1]))n=[-n[0],-n[1]];goal=null;cam.position.set(x+n[0]*4,1.7,z+n[1]*4);cam.setTarget(V(x,1.6,z))});await p.waitForTimeout(5000);await p.screenshot({path:process.env.CAPTURE3D})}
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,400));process.exit(1)});

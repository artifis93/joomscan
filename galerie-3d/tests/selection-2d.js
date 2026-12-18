// Usage : node selection-2d.js ../index.html
// v181 : sélection au rectangle (formes + meubles + emplacements), barre du haut, cadenas Mobilier / Formes, cotes des fenêtres
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BJS=fs.readFileSync(process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js'));
const ok=(n,c,x)=>{if(!c)process.exitCode=1;console.log((c?'OK  ':'ÉCHEC ')+n+(x!==undefined?' → '+JSON.stringify(x):''))};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1400,height:1000},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/Galerie3D/.test(m.text()))errs.push(m.text())});
await p.route('**/babylon.js',r=>r.fulfill({body:BJS,contentType:'application/javascript'}));await p.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForFunction(()=>document.getElementById('ldr').classList.contains('out'),null,{timeout:90000});await p.waitForTimeout(1500);
await p.evaluate(()=>{chairs.push({id:'qa',k:'f',x:-2,z:1,ry:0});chairs.push({id:'qb',x:-1,z:1.5,ry:0});chairs.push({id:'qc',x:3,z:-2,ry:0});buildChairs()});
await p.evaluate(()=>$('plb').click());await p.waitForTimeout(2000);await p.evaluate(()=>document.querySelector('[data-tool="sel"]').click());
const W=async(x,z)=>p.evaluate(([x,z])=>{const r=pxc.getBoundingClientRect();return [r.left+sx(x),r.top+sz(z)]},[x,z]);
const top=()=>p.evaluate(()=>$('pxsel').textContent+' | '+([...$('pxinfo').children].map(e=>{const i=e.querySelector&&e.querySelector('input,select');const lb=e.tagName==='LABEL'?e:e.querySelector('label');return i?lb.firstChild.textContent+' '+i.value+(e.querySelector('i')?' '+e.querySelector('i').textContent:''):e.textContent}).join(' · ')||$('pxinfo').textContent));
ok('calque « Mobilier » dans la liste',await p.evaluate(()=>[...document.querySelectorAll('#pxlist .lr b')].some(b=>/^Mobilier \(\d+\)/.test(b.textContent))));
// rectangle autour des 2 premiers meubles
let A=await W(-2.8,2.3),B=await W(-.5,.5);await p.mouse.move(A[0],A[1]);await p.mouse.down();await p.mouse.move(B[0],B[1],{steps:6});await p.mouse.up();await p.waitForTimeout(300);
let st=await p.evaluate(()=>_PXF.ms.map(c=>c.id));ok('rectangle : les 2 meubles sont choisis',st.length===2&&st.includes('qa')&&st.includes('qb'),st);
ok('barre du haut : objets choisis',/2 objets choisis \| 2 meubles/.test(await top()),await top());
// glisser l'un → les deux bougent
let P=await W(-2,1);await p.mouse.move(P[0],P[1]);await p.mouse.down();await p.mouse.move(P[0]+50,P[1],{steps:5});await p.mouse.up();await p.waitForTimeout(300);
st=await p.evaluate(()=>['qa','qb','qc'].map(i=>chairs.find(c=>c.id===i).x));ok('glisser : toute la sélection bouge ensemble',st[0]>-2&&Math.abs((st[1]+1)-(st[0]+2))<.02&&st[2]===3,st);
// rectangle autour d'un mur avec des emplacements
A=await W(-5.7,3.1);B=await W(5.7,4.3);await p.mouse.move(A[0],A[1]);await p.mouse.down();await p.mouse.move(B[0],B[1],{steps:6});await p.mouse.up();await p.waitForTimeout(300);
st=await p.evaluate(()=>({ss:PX.ss.length,ms:PX.ms.length,f:_PXF.ms.length}));ok('rectangle : emplacements de tableaux choisis aussi',st.ss>0,st);console.log('   barre :',await top(),await p.evaluate(()=>_PXF.ms.map(c=>[c.id,c.x,c.z])));
// un seul meuble : dimensions + orientation
await p.evaluate(()=>{PX.ms=[];PX.ss=[];PX.sel=null;pxFill()});P=await W(3,-2);await p.mouse.click(P[0],P[1]);await p.waitForTimeout(200);
let t=await top();ok('barre du haut : meuble seul → dimensions, orientation, X, Z',/^Chaise \d \| 0,5 × 0,5 m · Orientation 0 ° · X 3 m · Z -2 m/.test(t),t);
// forme seule : orientation
await p.evaluate(()=>{_PXF.ms=[];PX.ms=[S.rects.find(q=>q.base)];PX.sel=PX.ms[0];pxFill()});t=await top();ok('barre du haut : forme → orientation',/Orientation 0 °/.test(t)&&/verrouillée/.test(t),t);
// cadenas Mobilier
await p.evaluate(()=>{PX.ms=[];PX.sel=null;PX.lk.mb=1;pxFill();pxDraw()});P=await W(3,-2);await p.mouse.move(P[0],P[1]);await p.mouse.down();await p.mouse.move(P[0]+60,P[1]+30,{steps:5});await p.mouse.up();await p.waitForTimeout(200);
st=await p.evaluate(()=>{const c=chairs.find(c=>c.id==='qc');return [c.x,c.z]});ok('cadenas « Mobilier » : le meuble ne bouge pas',st[0]===3&&st[1]===-2,st);
await p.keyboard.press('ArrowRight');st=await p.evaluate(()=>chairs.find(c=>c.id==='qc').x);ok('cadenas « Mobilier » : flèches bloquées',st===3,st);
await p.evaluate(()=>{PX.lk.mb=0;_PXF.ms=[]});
// fenêtre + cadenas Formes du plan
const wi=await p.evaluate(()=>{const P=window._winAPI.poly();const di=S.door?Math.min(S.door.e|0,P.length-1):-1;let k=0;for(let i=0;i<P.length;i++){if(i===di)continue;const a=P[i],b=P[(i+1)%P.length];if(Math.hypot(b[0]-a[0],b[1]-a[1])>6){k=i;break}}S.win=S.win||[];S.win.push({e:k,a:0,w:1.2,hh:1.4,y:.9});pxDraw();const g=_winAPI.seg(S.win[S.win.length-1]);return {k,m:[(g.p0[0]+g.p1[0])/2,(g.p0[1]+g.p1[1])/2],d:g.d}});
P=await W(wi.m[0],wi.m[1]);
await p.evaluate(()=>{PX.lk.sh=1;PX.lk.or=0;pxFill()});await p.mouse.move(P[0],P[1]);await p.mouse.down();await p.mouse.move(P[0]+wi.d[0]*80,P[1]-wi.d[1]*80,{steps:5});await p.mouse.up();await p.waitForTimeout(200);
st=await p.evaluate(()=>S.win[S.win.length-1].a);ok('cadenas « Formes du plan » : la fenêtre ne bouge pas',st===0,st);
ok('barre du haut : fenêtre choisie',/^Fenêtre \d+ \| Largeur 1,2 m · Position 0 m · Hauteur 1,4 m · Allège 0,9 m · mur \d+ · orientation \d+°/.test(await top()),await top());
await p.evaluate(()=>{PX.ms=[S.rects.find(q=>q.base)];PX.sel=PX.ms[0];pxFill()});await p.keyboard.press('ArrowRight');st=await p.evaluate(()=>S.rects.find(q=>q.base).x);ok('cadenas « Formes du plan » : flèches bloquées sur la pièce',st===-6,st);
await p.evaluate(()=>{PX.ms=[];PX.sel=null;PX.lk.sh=0;pxFill()});
// cotes pendant le déplacement d'une fenêtre
await p.mouse.move(P[0],P[1]);await p.mouse.down();await p.mouse.move(P[0]+wi.d[0]*80,P[1]-wi.d[1]*80,{steps:5});await p.waitForTimeout(300);
const cot=await p.evaluate(()=>{const d=pxx.getImageData(0,0,pxc.width,pxc.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-0x0b)<8&&Math.abs(d[i+1]-0x72)<8&&Math.abs(d[i+2]-0x85)<8)n++;return n});
await p.mouse.up();await p.waitForTimeout(200);st=await p.evaluate(()=>S.win[S.win.length-1].a);
ok('fenêtre déplacée (cadenas ouvert) et cotes dessinées vers les voisins',st!==0&&cot>50,{a:st,pixels:cot});
console.log('erreurs',errs);await b.close()})();

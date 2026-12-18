// Usage : node couleurs-barre.js ../index.html   (SHOT=1 pour les captures)
// v182 : Aspect compact, nuancier TSL (double-clic), couleur courante sous les loupes, valeurs modifiables dans la barre du haut
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BJS=fs.readFileSync(process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js'));
const ok=(n,c,x)=>{if(!c)process.exitCode=1;console.log((c?'OK  ':'ÉCHEC ')+n+(x!==undefined?' → '+JSON.stringify(x):''))};
const SHOT=process.env.SHOT;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:1500,height:1000},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/Galerie3D/.test(m.text()))errs.push(m.text())});
await p.route('**/babylon.js',r=>r.fulfill({body:BJS,contentType:'application/javascript'}));await p.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForFunction(()=>document.getElementById('ldr').classList.contains('out'),null,{timeout:90000});await p.waitForTimeout(1500);
await p.evaluate(()=>{chairs.push({id:'qa',k:'f',x:-2,z:1,ry:0});chairs.push({id:'qt',k:'t',sh:'rect',tw:1.6,td:.8,th:.75,bs:'ped',tc:'#fff',tt:'none',bc:'#fff',bt:'none',x:2,z:-1,ry:0});buildChairs()});
await p.evaluate(()=>$('plb').click());await p.waitForTimeout(2000);await p.evaluate(()=>document.querySelector('[data-tool="sel"]').click());
const W=async(x,z)=>p.evaluate(([x,z])=>{const r=pxc.getBoundingClientRect();return [r.left+sx(x),r.top+sz(z)]},[x,z]);
// Aspect compact
let st=await p.evaluate(()=>({pip:!!$('pxcol').offsetParent,r:!!$('pxcr').offsetParent,hex:!!$('pxhex').offsetParent,hint:!!document.getElementById('pxswh')}));ok('Aspect : nuancier + Hex seulement (pipette et R/V/B retirés)',!st.pip&&!st.r&&st.hex&&st.hint,st);
// une forme à colorer
await p.evaluate(()=>{const q=pxCreate('rect',-4,-3,2,1.2);pxApply();PX.ms=[q];PX.sel=q;pxFill();pxDraw()});
// double-clic sur la 1re couleur
await p.evaluate(()=>{const s=document.getElementById('pxside');const i=document.querySelector('#pxsw i[data-p="0"]');i.scrollIntoView({block:'center'})});
let sw=await p.evaluate(()=>{const r=document.querySelector('#pxsw i[data-p="0"]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
await p.mouse.dblclick(sw[0],sw[1]);await p.waitForTimeout(300);
ok('double-clic : le sélecteur TSL s’ouvre',await p.evaluate(()=>!!document.getElementById('pxtsl')));
// glisser dans le carré
const q=await p.evaluate(()=>{const r=document.getElementById('tslq').getBoundingClientRect();return [r.left,r.top,r.width,r.height]});
await p.mouse.move(q[0]+q[2]*.9,q[1]+q[3]*.5);await p.mouse.down();await p.mouse.move(q[0]+q[2]*.3,q[1]+q[3]*.3,{steps:3});await p.mouse.up();
st=await p.evaluate(()=>[+document.getElementById('tslS').value,+document.getElementById('tslL').value]);ok('carré : saturation et luminosité suivent la souris',Math.abs(st[0]-30)<=2&&Math.abs(st[1]-70)<=2,st);
await p.fill('#tslT','200');await p.fill('#tslS','80');await p.fill('#tslL','50');await p.waitForTimeout(100);
const hx=await p.evaluate(()=>document.getElementById('tslX').value);
if(SHOT)await p.screenshot({path:'tsl182a.png'});
await p.click('#tslok');await p.waitForTimeout(300);
st=await p.evaluate(()=>({pal:JSON.parse(localStorage.getItem('g3dPal'))[0],sw:document.querySelector('#pxsw i[data-p="0"]').dataset.c,fill:PX.sel.fill,fc:localStorage.getItem('g3dFc'),chip:document.querySelector('#pxfc span').style.background}));
ok('OK : la couleur T200 S80 L50 est gardée dans le nuancier et appliquée à la forme',hx==='#19a1e6'&&st.pal===hx&&st.sw===hx&&st.fill===hx&&st.fc===hx,{hx,...st});
// pastille sous les loupes
st=await p.evaluate(()=>{const z=document.querySelector('#pxtools [data-tool=zoomout]');return z.nextElementSibling&&z.nextElementSibling.id});ok('pastille de couleur sous les loupes',st==='pxfc',st);
// nouvelle forme dessinée = couleur courante
await p.evaluate(()=>document.querySelector('[data-tool="rect"]').click());let A=await W(1,2.5),B=await W(3,1.5);await p.mouse.move(A[0],A[1]);await p.mouse.down();await p.mouse.move(B[0],B[1],{steps:5});await p.mouse.up();await p.waitForTimeout(300);
st=await p.evaluate(()=>{const q=S.rects[S.rects.length-1];return [S.rects.length,q.fill]});ok('nouvelle forme : couleur courante',st[1]==='#19a1e6',st);
// pastille : Par défaut
await p.evaluate(()=>{document.querySelector('[data-tool="sel"]').click();PX.ms=[];PX.sel=null;pxFill()});await p.click('#pxfc');await p.waitForTimeout(200);await p.click('#tsld');
st=await p.evaluate(()=>[window._pxFC(),document.querySelector('#pxfc span').className]);ok('pastille : « Par défaut » retire la couleur courante',st[0]===null&&st[1]==='none',st);
// barre du haut : meuble
let P=await W(-2,1);await p.mouse.click(P[0],P[1]);await p.waitForTimeout(200);
const setF=async(lbl,v)=>{const ok1=await p.evaluate(([lbl,v])=>{const l=[...document.querySelectorAll('#pxinfo .tf')].find(x=>x.firstChild.textContent===lbl);if(!l)return false;const el=l.querySelector('input,select');el.focus();el.select&&el.select();return true},[lbl,v]);if(ok1){await p.keyboard.type(String(v));await p.keyboard.press('Enter')}await p.waitForTimeout(250);return ok1};
st=await p.evaluate(()=>[...document.querySelectorAll('#pxinfo .tf')].map(x=>x.firstChild.textContent));ok('meuble : champs Orientation, X, Z',['Orientation','X','Z'].every(k=>st.includes(k)),st);
await setF('Orientation','45');await setF('X','-1,5');
st=await p.evaluate(()=>{const c=chairs.find(c=>c.id==='qa');return {ry:+(c.ry*180/Math.PI).toFixed(1),x:c.x,n:+c._n.position.x.toFixed(2),hist:_PXH.L.slice(-2).map(e=>e.l)}});ok('meuble : orientation 45° et X -1,5 saisis (3D suivie)',st.ry===45&&st.x===-1.5&&st.n===-1.5,st);
if(SHOT)await p.screenshot({path:'tsl182b.png',clip:{x:0,y:55,width:1500,height:50}});
// table : longueur
P=await W(2,-1);await p.mouse.click(P[0],P[1]);await p.waitForTimeout(200);await setF('L','2,2');st=await p.evaluate(()=>chairs.find(c=>c.id==='qt').tw);ok('table : longueur modifiée',st===2.2,st);
// cadenas mobilier → champs grisés
await p.evaluate(()=>{PX.lk.mb=1;pxFill()});st=await p.evaluate(()=>[...document.querySelectorAll('#pxinfo .tf input')].every(i=>i.disabled));ok('cadenas Mobilier : champs grisés',st);await p.evaluate(()=>{PX.lk.mb=0;_PXF.ms=[]});
// forme : L et orientation
await p.evaluate(()=>{const q=S.rects.find(q=>!q.base);PX.ms=[q];PX.sel=q;pxFill()});
await setF('L','3');st=await p.evaluate(()=>S.rects.find(q=>!q.base).w);ok('forme : largeur modifiée',st===3,st);
await p.evaluate(()=>{const l=[...document.querySelectorAll('#pxinfo .tf')].find(x=>x.firstChild.textContent==='Orientation');const s=l.querySelector('select');s.value='90';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);
st=await p.evaluate(()=>S.rects.find(q=>!q.base).r);ok('forme : orientation 90°',st===1,st);
// pièce verrouillée : champs grisés
await p.evaluate(()=>{const q=S.rects.find(q=>q.base);PX.ms=[q];PX.sel=q;pxFill()});st=await p.evaluate(()=>[...document.querySelectorAll('#pxinfo .tf input,#pxinfo .tf select')].every(i=>i.disabled));ok('pièce d’origine verrouillée : champs grisés',st);
// fenêtre : largeur
await p.evaluate(()=>{PX.ms=[];PX.sel=null;S.win=S.win||[];S.win.push({e:0,a:0,w:1.2,hh:1.4,y:.9});pxFill();pxDraw()});
const wm=await p.evaluate(()=>{const g=_winAPI.seg(S.win[S.win.length-1]);return [(g.p0[0]+g.p1[0])/2,(g.p0[1]+g.p1[1])/2]});P=await W(wm[0],wm[1]);await p.mouse.click(P[0],P[1]);await p.waitForTimeout(250);
await setF('Largeur','1,8');st=await p.evaluate(()=>S.win[S.win.length-1].w);ok('fenêtre : largeur modifiée depuis la barre du haut',st===1.8,st);
console.log('erreurs',errs);await b.close()})();

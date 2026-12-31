// Usage : node e2e-plan2d/murs-sens.js ../index.html
// Plan 2D : les murs regardent toujours la salle (piliers créés par « Formes » et « Percer », anciens projets), ne se croisent pas,
// et tout ce qui est attaché à un mur (œuvres, ouverture, couleurs, noms) le suit quand un point ou un pilier est ajouté ou retiré
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1200,height:760},dialogues:true,pause:200});await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000});
await p.evaluate(()=>{eng.stopRenderLoop();eng.setHardwareScalingLevel(4);if(mode!=='edit')$('mode').click();const c=document.createElement('canvas');c.width=c.height=8;window.__im=c.toDataURL();
 window.__tab=(id,wall,a,w=80)=>({id,title:id,img:__im,w,h:60,wall,a,y:1.5});
 /* murs qui ne regardent pas la salle */
 window.__envers=()=>{const H=GE.H||HL(),dans=(x,z)=>(S.solid||ptIn(x,z,GE.pts))&&!H.some(P=>ptIn(x,z,P));return GE.E.filter(e=>!dans(e.m[0]+e.n[0]*.03,e.m[1]+e.n[1]*.03)).length};
 window.__ou=id=>{const w=works.find(k=>k.id===id);if(!w||w.wall<0)return null;const q=pos(w.wall,w.a,0);return [q[0],q[2]].map(v=>+v.toFixed(2))+''}});
const neuf=()=>p.evaluate(async()=>{$('plx').hidden=true;loadProject({S:{title:'E',door:{e:1,a:0,w:3,c:'#d2d5da'}},works:[__tab('g',0,4),__tab('c',0,0),__tab('h',3,0)],texts:[],blocks:[],chairs:[]});$('plb').click();await new Promise(r=>setTimeout(r,500))});
const tirer=async(a,z)=>{const q=await p.evaluate(L=>{const r=pxc.getBoundingClientRect();return L.map(v=>[r.left+sx(v[0]),r.top+sz(v[1])])},[a,z]);await p.mouse.move(...q[0]);await p.mouse.down();for(let i=1;i<=8;i++)await p.mouse.move(q[0][0]+(q[1][0]-q[0][0])*i/8,q[0][1]+(q[1][1]-q[0][1])*i/8);await p.mouse.up();await p.waitForTimeout(150)};
let r;await neuf();
r=await p.evaluate(()=>{const o=[],vu=n=>{const k=__envers();if(k||GE.E.length<8)o.push([n,k,GE.E.length]);pxRemove(S.rects.filter(q=>!q.base));pxApply()};document.querySelectorAll('[data-ty]').forEach(e=>{e.click();$('pxfmgo').click();vu('forme '+e.dataset.ty)});
 for(const t of ['rect','ell','poly']){PX.sel=S.rects[0];PX.ms=[PX.sel];pxFill();$('pxf_ht').value=t;$('pxf_hg').checked=false;$('pxfmhgo').click();vu('percer '+t)}return o});
ok('« Formes » et « Percer » : les murs des piliers regardent la salle',!r.length,r);
r=await p.evaluate(()=>{const F=(P)=>({x:-1,z:-1,w:2,d:2,t:'poly',th:.3,r:0,P}),salle={x:-6,z:-4,w:12,d:8,t:'poly',th:.3,r:0,base:true,P:[[0,0],[1,0],[1,1],[0,1]]};$('plx').hidden=true;
 loadProject({S:{title:'V',rm:true,planW:12,plan:[[-6,-4],[6,-4],[6,4],[-6,4]],holes:[[[-1,-1],[1,-1],[1,1],[-1,1]]],rects:[salle,F([[0,0],[1,0],[1,1],[0,1]])],door:{e:1,a:0,w:3,c:'#d2d5da'}},SF:{5:{c:'#ff0000',t:'none',z:1,img:null}},works:[__tab('p',5,.4),__tab('m',0,2)],texts:[],blocks:[],chairs:[]});const w=works.find(k=>k.id==='p'),e=GE.E[w.wall];
 return {envers:__envers(),p:__ou('p'),m:__ou('m'),dehors:e.n[1]<-.9,rouge:sf(w.wall).c}});
ok('ancien projet avec un pilier à l’envers : redressé, l’œuvre est visible au même endroit, le mur garde sa couleur',r.envers===0&&r.p==='0.4,-1'&&r.m==='2,-4'&&r.dehors&&r.rouge==='#ff0000',r);
r=await p.evaluate(()=>{loadProject({S:{title:'V',planW:12,plan:[[-6,4],[6,4],[6,-4],[-6,-4]],door:{e:1,a:1,w:3,c:'#d2d5da'},win:[{e:0,a:2,w:1.2,hh:1.4,y:.9,c:'#2a2c30',f:5,li:60}]},works:[__tab('n',0,-3)],texts:[],blocks:[],chairs:[]});const g=GE.gap,q=GE.pts[S.win[0].e];return {envers:__envers(),n:__ou('n'),porte:g&&[g.e.m[0]+g.e.d[0]*g.a,g.e.m[1]+g.e.d[1]*g.a].map(v=>+v.toFixed(2))+'',fen:q[1]===4&&S.win[0].a===-2}});
ok('salle enregistrée à l’envers : redressée, œuvre, ouverture et fenêtre restent en place',r.envers===0&&r.n==='-3,4'&&r.porte==='6,-1'&&r.fen,r);
/* gestes : mur, puis coin, tirés par-dessus le mur d'en face */
for(const [n,a,z] of [['mur',[1,4],[1,-6]],['coin',[6,4],[-8,-7]]]){await neuf();await p.evaluate(()=>{PX.lk.or=0;setTool('dsel');PX.sel=S.rects[0];PX.ms=[PX.sel];pxDraw()});await tirer(a,z);r=await p.evaluate(()=>({envers:__envers(),pts:JSON.stringify(GE.pts.map(q=>q.map(v=>+v.toFixed(2)))),g:__ou('g')}));
 ok(n+' tiré par-dessus le mur d’en face : la salle garde sa forme',r.envers===0&&r.pts==='[[-6,-4],[6,-4],[6,4],[-6,4]]'&&r.g==='4,-4',r)}
await neuf();await p.evaluate(()=>{PX.lk.or=0;setTool('dsel');PX.sel=S.rects[0];PX.ms=[PX.sel];pxDraw()});await tirer([1,4],[1,5]);r=await p.evaluate(()=>Math.max(...GE.pts.map(q=>q[1])));ok('mur tiré normalement : il suit le geste',r===5,r);
/* point ajouté puis retiré */
await neuf();r=await p.evaluate(()=>{const coul=()=>GE.E.map((e,i)=>e.n.map(Math.round)+':'+sf(i).c+(S.wn&&S.wn[i]||'')).join(' '),porte=()=>[GE.gap.e.m[0]+GE.gap.e.d[0]*GE.gap.a,GE.gap.e.m[1]+GE.gap.e.d[1]*GE.gap.a].map(v=>+v.toFixed(2))+'',tout=()=>[__ou('g'),__ou('c'),__ou('h'),porte()].join(' ');
 GE.E.forEach((e,i)=>{sf(i).c=e.n[1]>.9?'#ff0000':e.n[1]<-.9?'#0000ff':'#00ff00'});S.wn={3:'nord'};pxApply();const o={c0:coul(),t0:tout()};
 addVertex({q:S.rects[0],i:0,pt:[-2,-4]});pxApply();o.c1=coul();o.t1=tout();addVertex({q:S.rects[0],i:2,pt:[6,3]});pxApply();o.t2=tout();delVertex(S.rects[0],3);pxApply();delVertex(S.rects[0],1);pxApply();o.c3=coul();o.t3=tout();return o});
ok('point ajouté sur un mur : œuvres et ouverture ne bougent pas, même sur le mur coupé en deux',r.t1===r.t0&&r.t2===r.t0,r);
ok('point ajouté : chaque mur garde sa couleur et son nom',(r.c1.match(/0,1:#ff0000/g)||[]).length===2&&(r.c1.match(/#00ff00/g)||[]).length===3&&/0,-1:#0000ffnord/.test(r.c1),r.c1);
ok('points retirés : tout est comme au départ',r.c3===r.c0&&r.t3===r.t0,r);
/* pilier retiré, puis annulé */
await neuf();r=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),c=()=>GE.E.slice(5).map((e,i)=>sf(i+5).c).join();pxCreate('rect',-3,-1,1,1);pxCreate('rect',2,1,1,1);pxApply();for(let i=5;i<9;i++)sf(i).c='#aa0000';for(let i=9;i<13;i++)sf(i).c='#0000aa';pxApply();_PXH.L.length=0;_PXH.cur=-1;$('plx').hidden=true;await W(60);$('plx').hidden=false;await W(700);
 window.__c=c;setTool('sel');PX.sel=S.rects[1];PX.ms=[PX.sel];pxFill();pxDraw();document.activeElement.blur();return {a:c()}});
await p.keyboard.press('Delete');await p.waitForTimeout(400);r.b=await p.evaluate(()=>__c());await p.evaluate(()=>$('pxhb').click());await p.waitForTimeout(200);r.c=await p.evaluate(()=>__c());await p.evaluate(()=>$('pxhf').click());await p.waitForTimeout(200);r.d=await p.evaluate(()=>__c());
const R4='#aa0000,#aa0000,#aa0000,#aa0000',B4='#0000aa,#0000aa,#0000aa,#0000aa';ok('pilier retiré : l’autre garde sa couleur ; annuler rend les deux, rétablir aussi',r.a===R4+','+B4&&r.b===B4&&r.c===r.a&&r.d===B4,r);
/* avancée plus profonde que la salle */
await neuf();r=await p.evaluate(async()=>{const q=S.rects[0];q.t='rect';delete q.P;Object.assign(q,{x:-2.5,z:-1.5,w:5,d:3});toPoly(q);q.P.reverse();pxApply();pxFill();pxDraw();setTool('nich');await new Promise(r=>setTimeout(r,200));const P=shapePoly(q),k=P.findIndex((a,i)=>{const c=P[(i+1)%4];return a[0]<-2&&c[0]<-2}),a=P[k],c=P[(k+1)%4],b=pxc.getBoundingClientRect();return {x:b.left+sx((a[0]+c[0])/2),y:b.top+sz((a[1]+c[1])/2)}});
await p.mouse.click(r.x,r.y);await p.waitForTimeout(150);r=await p.evaluate(()=>{const f=(id,v)=>{const e=$(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};f('pxns','-1');f('pxnd','6');const P=GE.pts;return {n:P.length,x:Math.max(...P.filter(q=>Math.abs(q[1])<1.2&&q[0]<2.4).map(q=>q[0])),champ:$('pxnd').value,envers:__envers()}});
ok('avancée plus profonde que la salle : arrêtée à 50 cm du mur d’en face',r.n===8&&r.x>1&&r.x<=2.001&&r.envers===0&&/^4,5/.test(r.champ),r);
ok('aucune erreur JavaScript',!errs.length,errs.slice(0,4));await b.close()})();

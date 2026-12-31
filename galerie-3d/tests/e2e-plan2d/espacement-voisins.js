// Usage : node e2e-plan2d/espacement-voisins.js ../index.html [dossier pour les images]
// Plan 2D : « Même espace à gauche et à droite » et l'aimant pendant le glissement. Le vide est mesuré de cadre à cadre dans la salle, pas lu dans le message.
const {ok,ouvrir}=require('../outils');const path=require('path');const img=process.argv[3];
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1200,height:800},console:'avert',pause:200});
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();eng.stopRenderLoop();const u=cnv(8,8).toDataURL();
  /* L : [a, largeur, hauteur du centre, mur] ; rend une fois le plan ouvert */
  window.poser=(L,cr)=>{S.crosses=null;S.slotGap=0;S.off=0;S.win=[];works=L.map(([a,w,y,wall],i)=>({id:'q'+i,title:'t'+i,w:w||80,h:60,f:2,m:0,fc:'#222222',y:y||1.5,wall:wall||0,a,img:u}));S.ordAuto=false;rebuildAll();if($('plx').hidden)$('plb').click();S.crosses=cr||works.map(w=>({wall:w.wall,a:w.a,y:w.y}));S.crossN=GE.E.length;pxApply();pxFit();pxDraw()};
  window.k=i=>works.find(w=>w.id==='q'+i);window.choisir=(...I)=>{PX.ms=[];PX.ss=I.map(i=>{const s=slotsNow().find(s=>slotMatches(s).w[0]===k(i));return {wall:s.wall,a:s.a,y:s.y}});pxFill();pxDraw()};
  window.vide=(i,j)=>+(Math.abs(k(i).a-k(j).a)-hx(k(i)).w-hx(k(j)).w).toFixed(3);window.msg=()=>document.querySelector('#pxmsg,#pxst')?.textContent||''});
const clic=()=>p.evaluate(()=>{$('pxsev').click()});
await p.evaluate(()=>{poser([[-4,60],[-1.2,100],[4,140]]);choisir(1)});ok('bouton visible et actif dès qu’un tableau est choisi',await p.evaluate(()=>!$('pxsev').disabled&&$('pxsev').getClientRects().length>0));
await p.click('#pxsev');let r=await p.evaluate(()=>[vide(0,1),vide(1,2),k(0).a,k(2).a]);ok('largeurs différentes : même vide des deux côtés, les voisins ne bougent pas',Math.abs(r[0]-r[1])<.003&&r[2]===-4&&r[3]===4,r);
r=await p.evaluate(()=>{const a=k(1).a;choisir(1);$('pxsev').click();const m=k(1)._r;return [a,k(1).a,PX.ss.length,!!m&&Math.hypot(m.position.x-pos(0,a,0)[0],m.position.z-pos(0,a,0)[2])]});ok('refaire ne change rien, le tableau reste choisi, la salle 3D suit',Math.abs(r[0]-r[1])<1e-6&&r[2]===1&&r[3]<.2,r);
await p.evaluate(()=>{poser([[-4,60],[-1.2,100],[4,140]]);$('pxhcl').click();choisir(1)});await p.click('#pxinfo button');await p.waitForTimeout(250);r=await p.evaluate(()=>{const a=[vide(0,1),vide(1,2),document.querySelector('#pxhl .on b').textContent];$('pxun').click();return [...a,k(1).a]});
ok('bouton de la barre du haut : même effet ; l’historique le nomme et « Annuler » remet le tableau',Math.abs(r[0]-r[1])<.003&&/^Même espace/.test(r[2])&&Math.abs(r[3]+1.2)<.011,r);
await p.evaluate(()=>{poser([[-5,60],[-4,60],[-3,100],[3,60]]);choisir(1,2)});await clic();r=await p.evaluate(()=>[vide(0,1),vide(1,2),vide(2,3)]);ok('plusieurs tableaux choisis : même vide partout',Math.max(...r)-Math.min(...r)<.004,r);
r=await p.evaluate(()=>{poser([[-3,60],[1,80]]);choisir(1);$('pxsev').click();return [vide(0,1),+(GE.E[0].len/2-k(1).a-hx(k(1)).w).toFixed(3)]});ok('pas de voisin d’un côté : jusqu’au bout du mur',Math.abs(r[0]-r[1])<.003,r);
r=await p.evaluate(()=>{poser([[-4,60,1.5],[-1,60,1.1],[-1,60,2.2],[4,60,1.5]]);choisir(1);$('pxsev').click();return [vide(0,1),vide(1,3),k(2).a]});ok('un tableau accroché au-dessus n’est pas un voisin et ne bouge pas',Math.abs(r[0]-r[1])<.003&&r[2]===-1,r);
r=await p.evaluate(()=>{poser([[-.75,60],[0,60],[.75,60]]);choisir(1);const a=k(1).a;$('pxsev').click();return [k(0).a,k(1).a,k(2).a,vide(0,1),vide(1,2)]});ok('petits tableaux serrés : seul celui choisi est concerné',Math.abs(r[0]+.75)<1e-6&&Math.abs(r[2]-.75)<1e-6&&Math.abs(r[3]-r[4])<.003,r);
/* repères vides entre les tableaux */
r=await p.evaluate(()=>{poser([[-4,60],[-1.2,100],[4,140]],[-4,-1.2,-.1,.9,2,4].map(a=>({wall:0,a,y:1.5})));choisir(1);$('pxsev').click();return [vide(0,1),vide(1,2),works.length]});ok('emplacements vides entre deux : ils ne gênent pas',Math.abs(r[0]-r[1])<.003,r);
/* salle arrondie : le mur est une suite de pans */
r=await p.evaluate(()=>{const T=S.rects;S.rects=[{x:-5,z:-5,w:10,d:10,t:'circle',th:.3,r:0,base:true}];pxApply();const n=GE.E.length;poser([[0,40,1.5,2],[0,40,1.5,4],[0,40,1.5,9]]);choisir(1);$('pxsev').click();const X=[0,1,2].map(i=>surSuite(k(1).wall,k(i).wall,k(i).a)),o=[n,Math.abs(X[0]-X[1]),Math.abs(X[2]-X[1])];S.rects=T;pxApply();return o});ok('mur courbe : même distance de chaque côté le long du mur',Math.abs(r[1]-r[2])<.01,r);
/* glisser avec l'aimant, vraie souris */
const glisser=async(mag,dec)=>{const q=await p.evaluate(([mag,dec])=>{poser([[-4,60],[-1.2,100],[4,140]]);PX.mag=mag;setTool('sel');pxDraw();const w=k(1),A=hx(w).w,g=k(0).a+hx(k(0)).w,d=k(2).a-hx(k(2)).w,but=(g+d)/2,R=pxc.getBoundingClientRect(),E=GE.E[0],P=a=>[R.left+sx(E.m[0]+E.d[0]*a),R.top+sz(E.m[1]+E.d[1]*a)];return {de:P(w.a),a:P(but+dec/PX.v.ps),but}},[mag,dec]);
  await p.mouse.move(...q.de);await p.mouse.down();await p.mouse.move((q.de[0]+q.a[0])/2,(q.de[1]+q.a[1])/2);await p.mouse.move(...q.a);await p.waitForTimeout(60);if(img&&mag)await p.screenshot({path:path.join(img,'glisser.png')});await p.mouse.up();return p.evaluate(b=>[vide(0,1),vide(1,2),b],q.but)};
r=await glisser(true,5);ok('glisser près du milieu : l’aimant égalise les deux vides',Math.abs(r[0]-r[1])<.003,r);r=await glisser(false,5);ok('aimant coupé : le tableau reste où il est lâché',Math.abs(r[0]-r[1])>.01,r);
r=await p.evaluate(()=>{PX.mag=true;poser([[-1.5,200],[1.5,200],[-.1,80,1.5,1]]);const a=JSON.stringify(works.map(w=>[w.wall,w.a]));PX.ss=[];$('pxsev').disabled=false;$('pxsev').click();slotEntre();return a===JSON.stringify(works.map(w=>[w.wall,w.a]))});ok('rien de choisi : rien ne bouge',r);
/* petits tableaux voisins : glisser l'un ne touche pas l'autre */
{const q=await p.evaluate(()=>{poser([[-.75,40],[0,40],[.75,40]]);PX.mag=false;setTool('sel');pxDraw();const R=pxc.getBoundingClientRect(),E=GE.E[0],P=a=>[R.left+sx(E.m[0]+E.d[0]*a),R.top+sz(E.m[1]+E.d[1]*a)];return [P(0),P(3)]});await p.mouse.move(...q[0]);await p.mouse.down();await p.mouse.move((q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2);await p.mouse.move(...q[1]);await p.mouse.up();
r=await p.evaluate(()=>[0,1,2].map(i=>k(i).a));ok('petits tableaux à 75 cm : glisser celui du milieu n’emporte pas ses voisins',Math.abs(r[0]+.75)<.011&&Math.abs(r[2]-.75)<.011&&Math.abs(r[1]-3)<.05,r)}
ok('aucune erreur',!errs.length,errs);await b.close();
/* téléphone : les onglets de droite n'y sont pas affichés */
{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:390,height:780},tactile:true,console:'avert',pause:200});
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();eng.stopRenderLoop();works=[[-4,60],[-1.2,100],[4,140]].map(([a,w],i)=>({id:'q'+i,title:'',w,h:60,f:2,m:0,fc:'#222222',y:1.5,wall:0,a,img:cnv(8,8).toDataURL()}));S.ordAuto=false;rebuildAll();$('plb').click();S.crosses=works.map(w=>({wall:0,a:w.a,y:1.5}));S.crossN=GE.E.length;pxApply();pxFit();pxDraw()});await p.waitForTimeout(400);/* le plan prend sa taille */
const q=await p.evaluate(()=>{const R=pxc.getBoundingClientRect(),E=GE.E[0],a=-1.2;return [R.left+sx(E.m[0]+E.d[0]*a),R.top+sz(E.m[1]+E.d[1]*a)]});
await p.touchscreen.tap(...q);await p.waitForTimeout(200);const z=await p.evaluate(()=>{const r=document.querySelector('#pxinfo button').getBoundingClientRect();return [r.left,r.right,r.top+r.height/2,r.height]});
ok('téléphone : toucher un tableau montre le bouton, entier à l’écran',z[0]>=0&&z[1]<=390&&z[3]>=30,z);await p.touchscreen.tap((z[0]+z[1])/2,z[2]);await p.waitForTimeout(200);if(img)await p.screenshot({path:path.join(img,'tel125.png')});
const e=await p.evaluate(()=>{const d=(i,j)=>Math.abs(works[i].a-works[j].a)-hx(works[i]).w-hx(works[j]).w;return [d(0,1),d(1,2)]});ok('téléphone : le toucher égalise les vides',Math.abs(e[0]-e[1])<.003,e);ok('téléphone : aucune erreur',!errs.length,errs);await b.close()}
})();

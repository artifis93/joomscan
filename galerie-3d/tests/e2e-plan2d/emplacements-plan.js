// Plan 2D, emplacements : l'espacement tient compte du cadre, de la marge et de l'échelle ;
// un emplacement disparu ne peut plus devenir le départ de la visite.
//   node e2e-plan2d/emplacements-plan.js ../index.html
// Avant : tableaux trop serrés, déplacés à la réouverture ; numéros de visite perdus.
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1200,height:760},console:'avert',pause:200});
  await p.evaluate(()=>{$('mode').click();eng.stopRenderLoop();const c=document.createElement('canvas');c.width=c.height=8;const u=c.toDataURL();window.W=ms=>new Promise(r=>setTimeout(r,ms));
    window.poser=async o=>{S.crosses=null;S.slotGap=0;S.off=0;works=[-4,-1.5,1.5,4].map((a,i)=>({id:'q'+i,title:'t'+i,w:80,h:70,f:2,m:2,fc:'#222222',mc:'#ffffff',y:1.5,wall:0,a,img:u,...o}));sel=null;rebuildAll();await W(80)};
    /* plus petit écart entre deux cadres voisins, en cm, et positions */
    window.ecart=()=>{let m=1e9;works.forEach(k=>works.forEach(o=>{if(o!==k&&o.wall===k.wall&&k.wall>=0&&Math.abs(o.y-k.y)<hx(o).h+hx(k).h)m=Math.min(m,Math.abs(o.a-k.a)-hx(o).w-hx(k).w)}));return Math.round(m*1000)/10};
    window.ou=()=>[...works].sort((a,b)=>a.id<b.id?-1:1).map(w=>w.wall+':'+w.a.toFixed(3)).join(' ')});
  await p.evaluate(()=>poser());await p.evaluate(()=>$('plb').click());await p.waitForFunction(()=>!$('plx').hidden);await p.waitForTimeout(300);
  for(const [n,o] of [['cadre et marge de 10 cm',{f:10,m:10}],['échelle 1,5',{sc:1.5}],['sans cadre',{f:0,m:0}]]){
    const r=await p.evaluate(async o=>{await poser(o);S.crosses=works.map(w=>({wall:0,a:w.a,y:1.5}));S.crossN=GE.E.length;PX.ss=S.crosses.map(c=>({...c}));S.slotGap=.5;slotSpaceSel();await W(120);const e=ecart(),a=ou();loadProject(JSON.parse(projectText()));await W(200);return {e,a,z:ou()}},o);
    ok('espacement serré, '+n+' : au moins 5 cm entre les cadres',r.e>=5-.11,r);ok('espacement serré, '+n+' : rien ne bouge à la réouverture',r.a===r.z,r.a===r.z?undefined:r)}
  for(const G of [.3,.5,4]){const r=await p.evaluate(async G=>{await poser();pxApply();xmat();S.slotGap=G;slotApply(true);const e=ecart(),a=ou();await W(60);loadProject(JSON.parse(projectText()));await W(350);return {e,a,z:ou()}},G);
    ok('« Appliquer » partout, espacement de '+G*100+' cm : pas de chevauchement, rien ne bouge à la réouverture',r.e>=5-.11&&r.a===r.z,r)}
  const bout=await p.evaluate(async()=>{await poser({w:200});works.length=1;pxApply();xmat();S.slotGap=.3;const s=slotsNow();S.crosses=null;works[0].a=5.85;S.crosses=[{wall:0,a:5.85,y:1.5}];S.off=0;slotApply(true);const r=works.map(w=>[w.wall,w.a,GE.E[w.wall].len/2-Math.abs(w.a)-hx(w).w]);S.crosses=[{wall:0,a:5.6,y:1.5}];S.crossN=GE.E.length;works[0].wall=0;works[0].a=5.6;slotSpread();return [...r,...works.map(w=>[w.wall,w.a,GE.E[w.wall].len/2-Math.abs(w.a)-hx(w).w])]});
  ok('grand tableau au bout du mur : ramené sur le mur',bout.every(x=>x[2]>=-.006),bout);
  /* ouvrir le plan, y toucher ou rouvrir le projet ne déplace aucun tableau */
  for(const [n,L] of [['entre deux repères',[[-3.3,1.5],[-.6,1.5],[2.7,1.5]]],['serrés',[[-1,1.5],[-.2,1.5],[.6,1.5]]],['l’un au-dessus de l’autre',[[0,1.1],[0,2]]],['hauteurs différentes',[[-3,1.3],[0,1.7],[3,1.55]]]])for(const G of [0,.5]){
    const r=await p.evaluate(async([L,G])=>{$('plx').hidden=true;S.crosses=null;S.slotGap=G;S.off=0;works=L.map(([a,y],i)=>({id:'q'+i,title:'t'+i,w:60,h:50,f:2,m:2,fc:'#222222',mc:'#ffffff',y,wall:0,a,img:works[0].img}));rebuildAll();await W(80);
      const lu=()=>[...works].sort((a,b)=>a.id<b.id?-1:1).map(w=>w.wall+':'+w.a.toFixed(2)+'@'+w.y.toFixed(2)).join(' '),R=[lu()];$('plb').click();await W(350);R.push(lu());pxApply();await W(60);R.push(lu());loadProject(JSON.parse(projectText()));await W(350);R.push(lu());
      return {R,num:works.every(w=>slotsNow().some(s=>slotMatch(s,w)&&Math.abs(s.a-w.a)<.006&&Math.abs(s.y-w.y)<1e-6))}},[L,G]);
    ok('ouvrir le plan, tableaux '+n+(G?', repères tous les 50 cm':'')+' : rien ne bouge, chacun a son repère',r.R.every(x=>x===r.R[0])&&r.num,r)}
  const pt=await p.evaluate(async()=>{const R=[];for(const L of [[[-5.85,1.5,20],[5.85,1.5,20]],[[0,1.5,20],[.3,1.5,20]],[[0,1.4,20],[0,1.7,20]]]){$('plx').hidden=true;S.crosses=null;S.slotGap=0;S.off=0;works=L.map(([a,y,w],i)=>({id:'q'+i,title:'',w,h:20,f:1,m:0,fc:'#222222',mc:'#ffffff',y,wall:3,a,img:works[0].img}));rebuildAll();await W(60);
    const lu=()=>[...works].sort((a,b)=>a.id<b.id?-1:1).map(w=>w.wall+':'+w.a.toFixed(2)+'@'+w.y.toFixed(2)).join(' '),a=lu();$('plb').click();await W(350);R.push([a,lu()])}return R});
  ok('ouvrir le plan : petits tableaux au bout du mur, voisins ou superposés, en place',pt.every(([a,z])=>a===z),pt);
  for(const auto of [false,true]){const dep=await p.evaluate(async auto=>{$('plx').hidden=true;S.slotGap=0;await poser();const t=slotsNow().filter(s=>s.wall===0)[1];xmat();slotDepart(slotsNow().find(z=>skm(z,t)));if(auto)S.crosses=null;works.length=1;works[0].a=t.a+.5;buildWorks();$('plb').click();await W(350);const u=slotsNow().find(z=>z.n===1);return {avant:works[0].a,apres:u.a,mur:u.wall}},auto);
  ok('ouvrir le plan : le départ de la visite reste sur le même repère'+(auto?' (repères automatiques)':''),dep.mur===0&&Math.abs(dep.avant-dep.apres)<.006,dep)}
  const r=await p.evaluate(async()=>{await poser();pxApply();const av=S.off,s=slotsNow()[0];const o={};slotStart({wall:s.wall,a:s.a+.37,y:s.y});o.disparu={av,ap:S.off,num:slotsNow().every(z=>Number.isFinite(z.n))};const t=slotsNow()[2];slotStart(t);o.bon=slotsNow().find(z=>z.wall===t.wall&&Math.abs(z.a-t.a)<1e-6).n;return o});
  ok('départ sur un emplacement disparu : refusé, numéros gardés',r.disparu.av===r.disparu.ap&&r.disparu.num,r);ok('départ sur un emplacement réel : il devient le n° 1',r.bon===1,r);
  /* « Réorganiser » : un repère par tableau, jamais sur un mur trop étroit, et la réouverture ne change rien */
  const rg=await p.evaluate(async()=>{const seul=()=>{const T=works.filter(w=>w.wall>=0),pris=new Set();return T.every(w=>{const s=slotsNow().find(s=>!pris.has(s.n)&&s.wall===w.wall&&Math.abs(s.a-w.a)<.006);if(s)pris.add(s.n);return !!s})},etat=()=>JSON.stringify([S.crosses,works.map(w=>[w.id,w.wall,w.a,w.y]).sort()]),rouvrir=async()=>{loadProject(JSON.parse(projectText()));await W(350)};const R={};
    /* deux petits tableaux serrés autour du même repère */
    await poser({w:40,h:30,f:1,m:0});works[0].a=0;works[1].a=-.6;works[2].a=.6;works[3].a=4;S.crosses=null;S.slotGap=4;slotApply(true);await W(80);R.memeRepere={hits:works.some(w=>hits(w,w.wall,w.a,w.y)),seul:seul(),poses:works.filter(w=>w.wall>=0).length};let a=etat();await rouvrir();R.memeRepere.pareil=a===etat();
    /* taper un espacement sans l'appliquer */
    await poser();S.crosses=null;S.slotGap=4;const n=slotsNow().map(s=>[s.wall,s.a]);$('pxsg').value='10';$('pxsg').dispatchEvent(new Event('change'));R.saisie=JSON.stringify(slotsNow().map(s=>[s.wall,s.a]))===JSON.stringify(n);
    /* une alcôve de 90 cm, entre deux coins, tableaux de 1,20 m */
    S.rects=[{...newPoly([[-6,-4],[6,-4],[6,4],[.45,4],[.45,6],[-.45,6],[-.45,4],[-6,4]]),base:true}];S.crosses=null;S.slotGap=4;pxApply();works.forEach((w,i)=>{w.w=120;w.wall=-1});works.length=4;const E=GE.E.map((e,i)=>i).filter(i=>GE.E[i].len>2);works.forEach((w,i)=>{w.wall=E[i%E.length];w.a=0});S.crosses=null;slotApply(true);await W(80);const et=()=>works.filter(w=>w.wall>=0&&GE.E[w.wall].len<1).length;
/* repères faits à la main, départ de la visite à chaque numéro : la réorganisation propose tour à tour le pan étroit */
    S.crosses=null;const N=slotsNow().length;R.etroit=0;R.change=0;for(let t=1;t<=N;t++){works.forEach((w,i)=>{w.wall=E[i%E.length];w.a=0;w.y=1.5});S.crosses=works.map(w=>({wall:w.wall,a:0,y:1.5}));S.crossN=GE.E.length;S.off=t;slotApply(true);R.etroit+=et();const x=etat();tenirSurMurs();if(x!==etat())R.change++}a=etat();await rouvrir();R.etroitPareil=a===etat();
    /* un mur du plan disparaît : ses tableaux restent utilisables */
    works.forEach(w=>{w.wall=GE.E.length-1});S.rects=[{x:0,z:0,w:10,d:6,t:'rect',th:.3,r:0,base:true}];pxApply();R.murOte=works.length===4&&works.every(w=>w.wall<GE.E.length);return R});
  ok('réorganiser : deux tableaux du même repère ne se retrouvent plus l’un sur l’autre',!rg.memeRepere.hits&&rg.memeRepere.seul&&rg.memeRepere.poses===4&&rg.memeRepere.pareil,rg.memeRepere);
  ok('taper un espacement sans « Appliquer » : les repères ne bougent pas',rg.saisie);
  ok('réorganiser : aucun tableau sur un mur plus étroit que lui, rien ne change à la réouverture',!rg.etroit&&!rg.change&&rg.etroitPareil,rg);
  /* « Largeur du plan » (panneau Salle) : la salle garde la nouvelle largeur quand on ouvre puis quitte le plan 2D */
  const la=await p.evaluate(async()=>{const R={},lg=()=>{const x=GE.E.flatMap(e=>[e.m[0]-e.d[0]*e.len/2,e.m[0]+e.d[0]*e.len/2]);return +(Math.max(...x)-Math.min(...x)).toFixed(2)};
    for(const plein of [false,true]){$('plx').hidden=true;S.rects=[{x:0,z:0,w:10,d:6,t:'rect',th:.3,r:0,...(plein?{}:{base:true})}];pxApply();const a=[lg()];$('pw').value=S.planW*1.5;$('pw').onchange({target:$('pw')});await W(80);a.push(lg());$('plb').click();await W(300);pxApply();a.push(lg());R[plein?'pleins':'piece']=a}return R});
  ok('largeur du plan changée : gardée à l’ouverture du plan 2D (pièce, murs pleins)',Object.values(la).every(a=>a+''==='10,15,15'),la);
  ok('mur supprimé du plan : ses tableaux vont ailleurs, sans erreur',rg.murOte);
  ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();

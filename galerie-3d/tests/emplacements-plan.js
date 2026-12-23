// Plan 2D, emplacements : l'espacement tient compte du cadre, de la marge et de l'échelle ;
// un emplacement disparu ne peut plus devenir le départ de la visite.
//   node emplacements-plan.js ../index.html
// Avant : tableaux trop serrés, déplacés à la réouverture ; numéros de visite perdus.
const {ok,ouvrir}=require('./outils');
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
  const r=await p.evaluate(async()=>{await poser();pxApply();const av=S.off,s=slotsNow()[0];const o={};slotStart({wall:s.wall,a:s.a+.37,y:s.y});o.disparu={av,ap:S.off,num:slotsNow().every(z=>Number.isFinite(z.n))};const t=slotsNow()[2];slotStart(t);o.bon=slotsNow().find(z=>z.wall===t.wall&&Math.abs(z.a-t.a)<1e-6).n;return o});
  ok('départ sur un emplacement disparu : refusé, numéros gardés',r.disparu.av===r.disparu.ap&&r.disparu.num,r);ok('départ sur un emplacement réel : il devient le n° 1',r.bon===1,r);
  ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();

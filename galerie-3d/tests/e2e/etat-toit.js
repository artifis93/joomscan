// Usage : node e2e/etat-toit.js ../index.html
// Réglages du toit : un seul contrôleur (applyRoofState), une seule reconstruction par geste, rien qui passe d'un projet à l'autre
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1100,height:760},dialogues:true,pause:500,console:'avert'});
await p.evaluate(()=>{eng.stopRenderLoop();if(mode!=='edit')$('mode').click();window.__n=0;const r=buildRoof;buildRoof=function(){window.__n++;return r.apply(this,arguments)};
 window.__img=()=>new Promise(z=>requestAnimationFrame(()=>requestAnimationFrame(z)));
 window.__toit=async t=>{S.roof={t,...ROOFPRE[t],lt:'rail',lc:'#fff0d6',lu:1};buildRoof();await __img();window.__n=0};
 window.__val=(id,v)=>{const e=$(id);if(e.type==='checkbox')e.checked=v;else e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}});
ok('plus aucun gestionnaire écrit dans la page',await p.evaluate(()=>![...document.querySelectorAll('*')].some(e=>[...e.attributes].some(a=>/^on/.test(a.name)))));
const G=await p.evaluate(async()=>{const o={};for(const [id,v,k,att] of [['rep','.5','ep',.5],['rrc','#aa2222','rc','#aa2222'],['rfc','#ddccbb','c','#ddccbb'],['rfr','2','r',2],['rfb','1','bd',1],['rfsc','#224466','sc','#224466'],['rby','3','by',3],['rbw','14','bw',14],['rlc','#ffeecc','lc','#ffeecc'],['rlt','none','lt','none'],['rlt','rail','lt','rail'],['rfl',false,'lu',0],['rlt','neon','lt','neon'],['rfs','wood','st','wood'],['rtx','wood','tx','wood'],['rft','gable','t','gable']]){await __toit('flat');__val(id,v);await __img();o[id+v]=[__n,S.roof[k],S.roof[k]===att]}
 await __toit('flat');$('rlx').click();await __img();o.rlx=[__n,S.roof.lt+S.roof.lu,S.roof.lt==='none'&&!S.roof.lu&&!$('rfl').checked&&$('rlt').value==='none'];return o});
ok('chaque réglage : la bonne valeur, une seule reconstruction',Object.values(G).every(v=>v[0]===1&&v[2]),G);
const F=await p.evaluate(async()=>{await __toit('gable');const e=$('rfr');for(let i=0;i<20;i++){e.value=1+i/10;e.dispatchEvent(new Event('input',{bubbles:true}))}const tout=S.roof.r;await __img();return {n:__n,r:S.roof.r,tout,h:+Math.max(...roofN.map(m=>{m.computeWorldMatrix(true);return m.getBoundingInfo().boundingBox.maximumWorld.y})).toFixed(2),mur:h}});
ok('20 changements dans la même image : état à jour tout de suite, un seul toit reconstruit',F.n===1&&F.r===2.9&&F.tout===2.9&&F.h>F.mur+2.5,F);
const R=await p.evaluate(async()=>{await __toit('flat');__val('rrc','#cc1111');await __img();const P={S:{plan:[[-5,-4],[5,-4],[5,4],[-5,4]],roof:{t:'flat',lt:'rail'}},works:[],chairs:[],blocks:[],texts:[]};loadProject(P);await new Promise(z=>setTimeout(z,900));const c=roofN.map(m=>m.material&&(m.material.albedoColor||m.material.diffuseColor)).filter(Boolean).some(k=>k.r>.4&&k.g<.1&&k.b<.1);return {champ:$('rrc').value,rouge:c}});
ok('couleur des rails : ne passe pas d’un projet à l’autre',R.champ==='#1c1d20'&&!R.rouge,R);
const K=await p.evaluate(async()=>{await __toit('flat');__val('rrc','#2255aa');await __img();__val('rft','gable');await __img();const a=S.roof.rc;const cd=document.querySelectorAll('#sp3g .cd')[0];spOpen();cd.click();window.__n=0;$('sp3o').click();await new Promise(z=>setTimeout(z,400));return [a,S.roof.rc,S.roof.t,__n]});
ok('dans la même exposition, la couleur des rails est gardée (forme du toit, espace)',K[0]==='#2255aa'&&K[1]==='#2255aa'&&K[2]==='cat',K);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

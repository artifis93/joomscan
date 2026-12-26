// Usage : node ecran/catalogue.js ../index.html
// Tableau du catalogue déposé sur un emplacement : jamais par-dessus un autre, ni dépassant du mur
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},dialogues:true,pause:300});await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000});
await p.evaluate(()=>{eng.stopRenderLoop();if(mode!=='edit')$('mode').click();const c=document.createElement('canvas');c.width=c.height=8;const img=c.toDataURL();
 window.__t=(id,wall,a,y,w,h,x)=>({id,title:id,img,w,h,f:2,m:3,wall,a,y,...x});loadProject({S:{title:'E'},works:[],texts:[],blocks:[],chairs:[]});
 /* dépôt de l'œuvre id sur l'emplacement q, comme la souris le fait depuis la liste */
 window.__depot=(id,q)=>{const vrai=scene.pick;scene.pick=()=>({hit:true,pickedMesh:{metadata:{slot:q}}});const e=new Event('drop');e.dataTransfer={getData:()=>id};e.clientX=e.clientY=300;$('c').ondrop(e);scene.pick=vrai;
  const D=[];works.forEach((k,i)=>{if(k.wall<0)return;const A=hx(k);if(Math.abs(k.a)>bordMur(k.wall,A.w,0)+.001)D.push(k.id+' dépasse');works.slice(i+1).forEach(o=>{const B=hx(o);if(o.wall===k.wall&&Math.abs(o.a-k.a)<A.w+B.w&&Math.abs(o.y-k.y)<A.h+B.h)D.push(k.id+' sur '+o.id)})});
  const k=works.find(w=>w.id===id);return {mur:k.wall,a:+k.a.toFixed(2),pile:!!k.pile,D}};
 /* le plus long mur */window.__m=GE.E.reduce((m,e,i)=>e.len>GE.E[m].len?i:m,0)});
let r=await p.evaluate(()=>{works=[__t('a',__m,-2,1.5,60,60),__t('b',-1,0,1.5,80,60)];buildWorks();return __depot('b',{wall:__m,a:1,y:1.5})});ok('place libre : exactement à l’endroit choisi',r.mur>=0&&r.a===1&&!r.D.length,r);
r=await p.evaluate(()=>{works=[__t('a',__m,-1,1.5,100,100),__t('b',-1,0,1.5,200,120)];buildWorks();const r=__depot('b',{wall:__m,a:0,y:1.5});r.m=__m;return r});ok('trop grand pour cet endroit : juste à côté, pas par-dessus',r.mur===r.m&&!r.D.length,r);
r=await p.evaluate(()=>{const c=GE.E.reduce((m,e,i)=>e.len<GE.E[m].len?i:m,0);works=[__t('b',-1,0,1.5,Math.min(700,GE.E[c].len*100+60),60)];buildWorks();const r=__depot('b',{wall:c,a:0,y:1.5});r.c=c;return r});ok('plus large que le mur : il va ailleurs, sans dépasser',!r.D.length&&r.mur!==r.c,r);
r=await p.evaluate(()=>{const P={id:'p1',g:10,al:'c',a:0,y:1.5};works=[__t('a',__m,0,2,60,40,{pile:P}),__t('b',__m,0,1.2,60,40,{pile:P})];buildWorks();const r=__depot('b',{wall:__m,a:2,y:1.5});r.reste=works.filter(k=>k.pile).length;return r});ok('tableau d’une pile déposé ailleurs : il la quitte',r.a===2&&!r.pile&&r.reste===0&&!r.D.length,r);
/* plinthe : « Image perso » ouvre le choix de l'image ; si l'on renonce, la matière reste */
r=await p.evaluate(()=>{let n=0;$('pbf').click=()=>n++;const c=$('pbt');c.value='wood';c.onchange({target:c});c.value='';c.onchange({target:c});return [n,c.value,S.pb.t]});ok('plinthe, « Image perso » : le choix d’image s’ouvre, la matière reste en attendant',r[0]===1&&r[1]==='wood'&&r[2]==='wood',r);
ok('aucune erreur JavaScript',!errs.length,errs.slice(0,4));await b.close()})();

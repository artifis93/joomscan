// Rails : deux projecteurs par tableau, qui visent vraiment ce tableau, et une lueur douce qui n'efface pas les textes du mur
// node e2e/spots-tableaux.js ../index.html
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:700,height:500}});
await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=60;c.getContext('2d').fillRect(0,0,60,60);const im=c.toDataURL();window.__w=(id,wall,a,y=1.5,w=60,h=80)=>({id,title:id,img:im,w,h,wall,a,y,f:2,m:5});
  /* salle de 10 x 8 m, avec une cloison au milieu (trou dans le plan) */
  loadProject({S:{title:'V',plan:[[-5,-4],[5,-4],[5,4],[-5,4]],planW:10,holes:[[[-1.5,-.1],[1.5,-.1],[1.5,.1],[-1.5,.1]]],roof:{t:'cat',lt:'rail'}},works:[],chairs:[],blocks:[],texts:[]});
  /* chaque projecteur, d'après sa lentille : où arrive son rayon ? → nombre de projecteurs par tableau */
  window.__vise=()=>{const n={},perdus=[];let total=0;roofN.filter(m=>m.name==='luminaire'&&m.material===ctLens()).forEach(m=>{m.computeWorldMatrix(true);const P=m.getVerticesData('position'),N=m.getVerticesData('normal'),W=m.getWorldMatrix(),un=52;if(P.length/3%un)throw Error('lentille : '+P.length/3+' sommets');
      for(let o=0;o<P.length/3;o+=un){total++;const c=V(0,0,0),d={};for(let i=o;i<o+un;i++){c.addInPlaceFromFloats(P[3*i],P[3*i+1],P[3*i+2]);const k=[N[3*i],N[3*i+1],N[3*i+2]].map(v=>v.toFixed(3)).join();d[k]=(d[k]||0)+1}c.scaleInPlace(1/un);
        const dir=V(...Object.entries(d).sort((a,b)=>b[1]-a[1])[0][0].split(',').map(Number)),O=BABYLON.Vector3.TransformCoordinates(c,W);
        const k=works.filter(k=>k.wall>=0).find(k=>{const e=GE.E[k.wall],den=dir.x*e.n[0]+dir.z*e.n[1];if(den>-.1)return false;const t=-((O.x-e.m[0])*e.n[0]+(O.z-e.m[1])*e.n[1])/den,q=O.add(dir.scale(t));return t>0&&Math.abs((q.x-e.m[0])*e.d[0]+(q.z-e.m[1])*e.d[1]-k.a)<k.w/200&&Math.abs(q.y-k.y)<k.h/200});
        if(k)n[k.id]=(n[k.id]||0)+1;else perdus.push(O.asArray().map(v=>+v.toFixed(2)))}});return {n,perdus,total}};
  window.__lueur=()=>roofN.filter(m=>m.material===ctLueurM())});
const poser=L=>p.evaluate(async L=>{works=L.map(a=>__w(...a));buildWorks();await new Promise(r=>setTimeout(r,80));return __vise()},L);
let r=await p.evaluate(()=>__vise());ok('salle sans tableau : les rails gardent des projecteurs',r.total>=8,r.total);
r=await poser([['a',0,-3],['b',0,.4],['c',0,3.9],['d',2,1]]);
ok('deux projecteurs par tableau, tous tournés vers un tableau',['a','b','c','d'].every(k=>r.n[k]===2)&&r.total===8&&!r.perdus.length,r);
r=await p.evaluate(async()=>{const avant=__vise().n;works[1].a=2;works[1].y=1.7;buildWorks();await new Promise(r=>setTimeout(r,80));const a=__vise();works.pop();buildWorks();await new Promise(r=>setTimeout(r,80));return {a,b:__vise()}});
ok('tableau déplacé : ses projecteurs le suivent',r.a.n.b===2&&!r.a.perdus.length,r.a);ok('tableau supprimé : ses projecteurs partent avec lui',r.b.total===6&&!r.b.perdus.length,r.b);
r=await p.evaluate(async()=>{const i=GE.E.findIndex(e=>Math.abs(e.len-3)<.1&&Math.hypot(...e.m)<.5);works.push(__w('e',i,0));buildWorks();await new Promise(r=>setTimeout(r,80));return {i,...__vise()}});
ok('tableau sur une cloison : il a aussi ses deux projecteurs',r.i>=0&&r.n.e===2&&!r.perdus.length,r);
r=await poser(['g','h','i','j','k','l'].map((id,i)=>[id,0,-1.6+i*.5,1.5,30,40]));ok('tableaux serrés : deux chacun, aucun ne vise à côté',Object.values(r.n).every(v=>v===2)&&Object.keys(r.n).length===6&&!r.perdus.length,r);
r=await poser([['m',0,0,1.5,80,100],['n',0,.05,1.52,40,50]]);ok('tableaux superposés : éclairés comme un seul',r.total===2&&!r.perdus.length,r);
/* lueur : pièces, place, et texte noir qui reste noir */
r=await p.evaluate(async()=>{works=[__w('a',0,0,1.3,30,30)];texts.length=0;buildWorks();await new Promise(r=>setTimeout(r,80));const L=__lueur(),P=L[0].getVerticesData('position'),e=GE.E[0];let hors=0;for(let i=0;i<P.length;i+=3){const u=(P[i]-e.m[0])*e.d[0]+(P[i+2]-e.m[1])*e.d[1];if(Math.abs(u)>e.len/2+.001||P[i+1]<-.001||P[i+1]>SALLE.hauteur+.001)hors++}
  const o={n:L.length,hors,ordre:L[0].alphaIndex,mats:scene.materials.length,toit:roofN.length};for(let i=0;i<15;i++){works[0].a=i*.1;buildWorks()}o.plus=[scene.materials.length-o.mats,roofN.length-o.toit,scene.meshes.filter(m=>m.name==='luminaire'&&!roofN.includes(m)).length];return o});
ok('lueur : une seule pièce, dans les limites du mur, dessinée avant les textes',r.n===1&&!r.hors&&r.ordre===0,r);ok('15 déplacements : ni matière ni pièce qui s’accumule',r.plus.every(v=>v<=0),r.plus);
r=await p.evaluate(async()=>{await new Promise(r=>setTimeout(r,60));S.roof.lt='none';buildRoof();const a=[__vise().total,__lueur().length];works[0].a=-2;buildWorks();const b=[__vise().total,__lueur().length];S.roof.lt='rail';buildRoof();return {a,b,c:__vise()}});
ok('éclairage retiré : plus de projecteur ni de lueur, même en déplaçant un tableau ; remis : ils reviennent',!r.a[0]&&!r.a[1]&&!r.b[0]&&!r.b[1]&&r.c.n.a===2,r);
ok('aucune erreur',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,500));process.exit(1)});

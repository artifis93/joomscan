// Usage : node mobilier-abime.js ../index.html
// Une valeur illisible dans un meuble, un cube, un tableau, un texte ou les réglages de la salle (fichier modifié à la main, abîmé) ne doit pas empêcher l'ouverture du projet ni perdre l'objet
const {ok,ouvrir}=require('./outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:900,height:600},dialogues:true,console:'tout',pause:300});
// meuble ou cube aux valeurs abîmées : le projet s'ouvre, l'objet est là, à une place et une taille valables, sa fiche s'ouvre ; les valeurs correctes sont gardées
const me=await p.evaluate(()=>{const mau=[];let n=0;eng.stopRenderLoop();if(!$('plx').hidden)$('pxok').click();if(mode!=='edit')$('mode').click();
 const T=[['blocks',{id:'q',x:0,z:0,w:80,h:80,d:80,ry:0,c:'#ffffff',t:'wood',s:1},['x','z','w','h','d','ry','c','t','s','im']],['chairs',{id:'q',k:'t',x:0,z:0,ry:0,sh:'round',tw:1.1,td:.8,th:.75,bs:'tulip',tc:'#ffffff',tt:'wood',bc:'#ffffff',bt:'none'},['x','z','ry','sh','tw','td','th','bs','tc','tt','trs','tim','bc','bt']],
  ['chairs',{id:'q',k:'f',x:0,z:0,ry:0,ut:'fabric',wt:'wood'},['uc','ut','us','ui','wc','wt','ws']],['chairs',{id:'q',k:'tr',v:'lyrata',x:0,z:0,ry:0,sz:1.9,pot:'cannele',seed:7},['v','sz','pot','mo']],['chairs',{id:'q',k:'sf',v:'gris',x:0,z:0,ry:0,L:2},['L','v','f','st']],['chairs',{id:'q',k:'pl',v:'vase',x:0,z:0,ry:0,ph:1},['ph','pf']]];
 for(const [l,o,K] of T)for(const k of K)for(const v of [null,'abc',{},1e9]){n++;const lab=(o.k||'cube')+'.'+k+'='+JSON.stringify(v);try{loadProject({S:JSON.parse(JSON.stringify(S)),works:[],texts:[],chairs:[],blocks:[],[l]:[{...o,[k]:v}]});const x=(l==='blocks'?blocks:chairs)[0];if(x.id!=='q')throw new Error('objet perdu');
   for(const m of l==='blocks'?[x._n]:x._n.getChildMeshes(false)){m.computeWorldMatrix(true);const w=m.getBoundingInfo().boundingBox;if([...w.minimumWorld.asArray(),...w.maximumWorld.asArray()].some(q=>!(Math.abs(q)<2e3)))throw new Error('place ou taille');const u=m.getVerticesData('uv');if(u&&u.some(q=>!isFinite(q)))throw new Error('motif')}
   if(l==='blocks'){selC=null;selB=x;syncPanel();fillBlock()}else selChair(x)}catch(e){mau.push(lab+' : '+(e.message||e))}}
 const bon=T.map(([l,o])=>{const c={...o,mo:{p:{t:'wood',c:'#aabbcc',s:3}}};loadProject({S:JSON.parse(JSON.stringify(S)),works:[],texts:[],chairs:[],blocks:[],[l]:[c]});const r=JSON.parse(projectText())[l][0];return JSON.stringify(r)===JSON.stringify(c)});return {n,mau,bon}});
ok('mobilier aux valeurs abîmées : tout s’ouvre ('+me.n+' cas)',!me.mau.length&&!errs.length,me.mau.slice(0,8).concat(errs));
ok('mobilier correct : aucune valeur modifiée à l’ouverture',me.bon.every(Boolean),me.bon);
const au=await p.evaluate(()=>{const mau=[];let n=0;const im=(()=>{const c=document.createElement('canvas');c.width=60;c.height=40;return c.toDataURL()})();chairs=[];blocks=[];texts=[];works=[{id:'w1',title:'A',w:90,h:60,wall:-1,a:0,y:1.5,img:im}];placeFree(works[0]);newText('poster','x');rebuildAll();const base=JSON.parse(projectText());
 const L=[['S','fc'],['S','door'],['S','chW'],['S','chM'],...Object.keys(base.SF).map(k=>['SF',k]),['works','img'],['works','w'],['works','y'],['works','a'],['texts','lines'],['texts','size'],['texts','color'],['texts','w']];
 for(const [g,k] of L)for(const v of [null,'abc',{},1e9]){n++;const j=JSON.parse(JSON.stringify(base));(g==='S'||g==='SF'?j[g]:j[g][0])[k]=v;try{loadProject(j);if(works.length!==1||texts.length!==1)throw new Error('objet perdu');sel=works[0].id;syncPanel();selText(texts[0])}catch(e){mau.push(g+'.'+k+'='+JSON.stringify(v)+' : '+(e.message||e))}}
 loadProject(JSON.parse(JSON.stringify(base)));const r=JSON.parse(projectText());return {n,mau,meme:['S','SF','works','texts'].filter(k=>JSON.stringify(r[k])!==JSON.stringify(base[k]))}});
ok('salle, surfaces, tableaux et textes abîmés : tout s’ouvre ('+au.n+' cas)',!au.mau.length&&!errs.length,au.mau.slice(0,8).concat(errs));
ok('projet correct : rien de modifié à l’ouverture',!au.meme.length,au.meme);
await b.close()})();

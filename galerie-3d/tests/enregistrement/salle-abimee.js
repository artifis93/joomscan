// Usage : node enregistrement/salle-abimee.js ../index.html
// Réglages de la salle abîmés dans un projet : il s'ouvre quand même, salle et caméra en place, plan 2D utilisable. Plan 2D abîmé : refusé sans rien changer
const {ok,ouvrir}=require('../outils');
const carre=[[0,0],[9,0],[9,9],[0,9]],CAS={'largeur : zéro':{planW:0,plan:carre},'largeur : négative':{planW:-8,plan:carre},'largeur : texte':{planW:'abc',plan:carre},'hauteur : texte':{wh:'x'},'hauteur : négative':{wh:-3},'ouverture : mur inexistant':{door:{e:99,a:0,w:3}},'ouverture : mur négatif':{door:{e:-1,a:0,w:3}},'ouverture : mur 1,5':{door:{e:1.5,a:0,w:3}},'fenêtre vide':{win:[null]},'fenêtre illisible':{win:[{e:'a',a:'b',w:'c'},{e:0,a:'b',w:'c',hh:{},y:null,c:5}]},'forme vide':{rm:true,rects:[null]},'polygone sans points':{rm:true,rects:[{t:'poly',base:true,x:0,z:0,w:5,d:5}]},'forme inconnue':{rm:true,rects:[{t:'??',x:0,z:0,w:'a',d:5}]},'emplacement vide':{crosses:[null,{wall:0,a:'x'}]},'repère vide':{rm:true,guides:[null]},'calque illisible':{layer:{src:5}},'pilier sans point':{plan:carre,holes:[[]]},'pilier d’un point':{plan:carre,holes:[[[1,1]]]},'départ illisible':{start:{x:'a',z:null}},'couleurs de murs':{we:5,weW:{0:5,1:'#aa0000'},wn:5},'toit illisible':{roof:{t:'gable',h:'x',ov:1e9,p:-5}},'plan plat':{plan:[[0,0],[5,0],[9,0]]}};
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:800,height:560},dialogues:true,pause:200,console:'avert'});
await p.evaluate(()=>{eng.stopRenderLoop();eng.setHardwareScalingLevel(4);if(mode!=='edit')$('mode').click()});
const essai=(n,s)=>Promise.race([p.evaluate(async([n,s])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));try{$('plx').hidden=true;loadProject({S:{title:n,...s},works:[{id:'w',title:'a',img:'',w:60,h:60,wall:0,a:0,y:1.5}],texts:[],blocks:[],chairs:[]});await W(20);scene.render();
  if(S.title!==n)return 'projet refusé';if(!GE.E.every(e=>[...e.m,...e.d,e.len].every(Number.isFinite)))return 'murs sans position';if(!Number.isFinite(cam.position.x+cam.position.y+cam.position.z))return 'caméra sans position';if(works.length!==1)return 'œuvre perdue';
  $('plb').click();await W(20);pxDraw();return $('plx').hidden?'plan 2D fermé':''}catch(e){return e.message}},[n,s]),new Promise(r=>setTimeout(()=>r('page bloquée'),20000).unref())]);
const ko=[];let bloque=false;for(const [n,s] of Object.entries(CAS)){const r=await essai(n,s);if(r)ko.push(n+' : '+r);if(r==='page bloquée'){bloque=true;break}}
ok(Object.keys(CAS).length+' réglages de salle abîmés : projet ouvert, salle et caméra en place, plan 2D utilisable',!ko.length,ko);if(bloque)process.exit(1);
ok('aucune erreur ni avertissement',!errs.length,errs.slice(0,6));errs.length=0;
let s=await p.evaluate(()=>{loadProject({S:{plan:[[0,0],[9,0],[9,9],[0,9]],planW:9,wh:4,win:[{e:0,a:1,w:2,hh:1.5,y:1,c:'#112233',f:5,li:60},null],weW:{0:5,1:'#aa0000'},guides:[{o:'v',v:2},{o:'x',v:1}]},works:[]});return {win:S.win,weW:S.weW,g:S.guides,wh:S.wh,w:GE.bw}});
ok('ce qui est lisible est gardé à l’identique',JSON.stringify(s.win)==='[{"e":0,"a":1,"w":2,"hh":1.5,"y":1,"c":"#112233","f":5,"li":60}]'&&JSON.stringify(s.weW)==='{"1":"#aa0000"}'&&JSON.stringify(s.g)==='[{"o":"v","v":2}]'&&s.wh===4,s);
/* plans 2D */
await p.evaluate(()=>{$('plx').hidden=true;loadProject({S:{planW:12},works:[{id:'w',title:'a',img:'',w:60,h:60,wall:0,a:0,y:1.5}]});$('plb').click()});await p.waitForTimeout(600);
const etat=()=>p.evaluate(()=>JSON.stringify([S.plan,S.planW,S.holes,S.rects,S.guides,S.crosses,S.door,S.layer,S.slotGap||0,S.off||0,S.rm,works.map(k=>[k.wall,k.a,k.y])]));
const importer=async j=>{await p.setInputFiles('#pxjf',{name:'p.json',mimeType:'application/json',buffer:Buffer.from(typeof j==='string'?j:JSON.stringify(j))});await p.waitForTimeout(350)};
const base={x:-5,z:-5,w:10,d:10,t:'rect',base:true},g=[{o:'v',v:1}],av=await etat();
const mauvais=[];for(const [n,j] of Object.entries({'forme vide':{rects:[base,null],guides:g},'polygone sans points':{rects:[{...base,t:'poly'}],guides:g},'sans formes':{guides:g,door:{e:0,a:0,w:2}},'liste de nombres':[1,2],'fichier coupé':'{"rects":[{'})){await importer(j);if(await etat()!==av)mauvais.push(n)}
ok('plan abîmé : refusé, rien n’a changé (formes, repères, ouverture, œuvres)',!mauvais.length,mauvais);ok('… avec un message',await p.evaluate(()=>/plan invalide/.test($('g3dnote').textContent)));errs.length=0;
await importer({rects:[base],door:{e:'a',a:'b'},crosses:[null,{wall:0,a:1,y:1.5}],guides:[null,{o:'h',v:2}]});s=await p.evaluate(()=>({d:S.door,g:S.guides,w:GE.bw,fini:GE.E.every(e=>Number.isFinite(e.len))}));
ok('plan utilisable dont un détail est illisible : ouvert, l’ouverture en place reste',s.d.w>0&&s.d.e>=0&&s.g.length===1&&Math.abs(s.w-10)<.01&&s.fini,s);
/* aller-retour : enregistrer puis rouvrir le même plan */
s=await p.evaluate(()=>{const q=S.rects[0];q.cr=[1,0,2,0];q.ck=['a','a','c','a'];pxApply();const n=GE.E.length;return {t:JSON.stringify({type:'plan2d',v:66,rects:S.rects,layer:null,guides:S.guides,door:S.door,slotGap:0,off:0,crosses:S.crosses}),n}});
await p.evaluate(()=>{S.rects=[{x:0,z:0,w:6,d:6,t:'rect',base:true,th:.3,r:0}];pxApply()});await importer(s.t);const r=await p.evaluate(()=>({n:GE.E.length,cr:S.rects[0].cr,ck:S.rects[0].ck}));
ok('plan enregistré puis rouvert : les coins arrondis reviennent',r.n===s.n&&r.n>4&&JSON.stringify([r.cr,r.ck])==='[[1,0,2,0],["a","a","c","a"]]',[s.n,r]);
ok('aucune erreur JavaScript',!errs.length,errs.slice(0,5));await b.close()})();

// Usage : node e2e/copies.js ../index.html
// Copier un réglage ou dupliquer un objet : la copie est complète, et modifier la copie ne touche jamais l'original
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1000,height:640},pause:300});
const r=await p.evaluate(async()=>{const W=ms=>new Promise(z=>setTimeout(z,ms));if(mode!=='edit')$('mode').click();const u=document.createElement('canvas').toDataURL(),o={};
 works=[{id:'a',title:'A',artist:'Anne',img:u,w:60,h:60,wall:0,a:-3,y:1.5,f:1,m:0,fc:'#111111'},{id:'b',title:'B',artist:'Bruno',year:'1999',img:u,w:60,h:60,wall:0,a:3,y:1.5,f:1,m:0,fc:'#ff0000',mc:'#00ff00',sc:2,tr:50,np:true,t:9}];texts=[];rebuildAll();select(works.find(w=>w.id==='a'));
 const ic=()=>$('e_cp').querySelectorAll('svg').length,i=[ic()];$('e_cp').click();o.dit=$('e_cp').textContent;i.push(ic());await W(1700);i.push(ic());o.icones=i;o.apres=$('e_cp').textContent.trim();
 const B=()=>works.find(w=>w.id==='b');select(B());$('e_pp').click();const {_r,img,...k}=B();o.colle=k;
 const lib=()=>{const {_r,...t}=texts[0];return JSON.stringify(t)};
 texts=[{id:'x',kind:'text',text:'Un\nDeux',lines:[{s:'Un',size:12},{s:'Deux',size:6}],font:'Georgia',size:8,color:'#222222',bg:'#fff',w:120,h:40,wall:0,a:0,y:1.6}];buildTexts();selText(texts[0]);const t0=lib();dupText();
 /* poignée de la copie, comme à la souris */const t=texts[1];TR={t,w0:t.w,h0:t.h,s0:t.size,ls:t.lines.map(l=>l.size||0)};const pk=scene.pick,E=GE.E[0];scene.pick=()=>({hit:true,pickedPoint:V(E.m[0]+E.d[0]*(t.a+1.2),1.6,E.m[1]+E.d[1]*(t.a+1.2))});trMove(TR);scene.pick=pk;TR=null;
 o.texte=[lib()===t0,t.lines.map(l=>l.size)];$('et_del').click();$('et_del').click();texts=[];buildTexts();
 /* objets ajoutés ou dupliqués au bord de la salle */o.dehors=[];const dehors=(nom,x)=>{if(!x||!inRoom(x.x,x.z))o.dehors.push(nom+(x?' '+x.x.toFixed(1)+','+x.z.toFixed(1):' rien'))};
 const xs=GE.pts.map(p=>p[0]),zs=GE.pts.map(p=>p[1]),cx=Math.max(...xs)-.45,cz=Math.max(...zs)-.45;
 for(const [k,b] of [['f','ef_dup'],['t','tb_dup'],['bn','erz_dup']]){chairs=[{id:'c0',k,x:cx,z:cz,ry:0,...(k==='t'?MODULES.TABLE_NEUVE:{}),mo:{s:{t:'none'}}}];buildChairs();selChair(chairs[0]);$(b).click();const n=chairs[1];dehors(b,n);if(n&&n.mo===chairs[0].mo)o.dehors.push(b+' partage ses matières')}
 cam.position.set(cx-.3,1.7,cz-.3);cam.setTarget(V(cx+3,1.7,cz+3));cam.getViewMatrix(true);blocks=[];$('ab').click();dehors('cube',blocks[0]);
 /* salle étroite : chaque bouton d'ajout */const e=$('shp');S.plan=[[-1,-4],[1,-4],[1,4],[-1,4]];S.planW=2;rebuildAll();cam.position.set(0,1.7,0);cam.setTarget(V(3,1.7,0));cam.getViewMatrix(true);scene.updateTransformMatrix(true);
 const L=[...document.querySelectorAll('section.tp[data-t="mobilier"] .tile')].filter(b=>b.id!=='ab');let nb=0;for(const q of L){chairs=[];blocks=[];buildChairs();q.click();const n=chairs[0]||blocks[0];if(!n)continue;nb++;dehors((q.title||q.textContent).trim(),n)}o.nb=nb;return o});
ok('« Copier les paramètres » garde son icône',r.icones.join()==='1,1,1',r.icones);ok('… le dit, puis reprend son nom',/copiés/.test(r.dit)&&r.apres==='Copier les paramètres',[r.dit,r.apres]);
const c=r.colle;ok('coller : le tableau reprend aussi les réglages laissés par défaut (transparence, échelle, épaisseur, couleur)',c.sc===undefined&&c.tr===undefined&&!c.np&&c.t===undefined&&c.mc===undefined&&c.fc==='#111111',c);
ok('coller : le titre reste, l’artiste est copié, une année absente ne s’efface pas',c.title==='B'&&c.artist==='Anne'&&c.year==='1999',[c.title,c.artist,c.year]);
ok('texte dupliqué puis agrandi : l’original ne change pas',r.texte[0]&&r.texte[1][0]===24,r.texte);
ok('objet ajouté ou dupliqué près d’un mur, ou dans une salle étroite : toujours dans la salle',!r.dehors.length&&r.nb>15,[r.nb,r.dehors]);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

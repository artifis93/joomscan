// Champs chiffrés : la limite annoncée (min, max) est appliquée à ce qui est tapé.
//   node e2e/champs-limites.js ../index.html
// Avant : « 1200 » (cm) dans « Largeur du plan (m) » donnait une salle de 1,2 km,
// et une valeur énorme faisait planter la page.
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1100,height:750},console:'avert'});
  await p.evaluate(()=>{$('mode').click();S.plan=[[0,0],[1,0],[1,.7],[0,.7]];S.planW=12;planChanged()});
  const saisir=(id,v,types=['input','change'])=>p.evaluate(([id,v,types])=>{const e=$(id);e.value=v;types.forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})));return e.value},[id,v,types]);
  const lire=()=>p.evaluate(()=>({w:S.planW,r:S.roof||{},murs:Math.max(...GE.E.map(e=>e.len))}));
  let v=await saisir('pw','1200'),s=await lire();
  ok('largeur du plan : 1200 ramené à 100 m',v==='100'&&s.w===100&&s.murs<=100.01,{v,...s,r:undefined});
  v=await saisir('pw','1');s=await lire();ok('largeur du plan : 1 ramené à 4 m',v==='4'&&s.w===4,{v,w:s.w});
  v=await saisir('pw','18.5');s=await lire();ok('une valeur permise n’est pas touchée',v==='18.5'&&s.w===18.5,{v,w:s.w});
  for(const [id,k,trop,max] of [['rfr','r','150',8],['rfb','bd','50',3],['rby','by','250',8],['rbw','bw','90',40],['rrg','rg','50',5],['rep','ep','30',1.5]]){
    v=await saisir(id,trop);s=await lire();ok('toit, '+id+' : '+trop+' ramené à '+max,+v===max&&s.r[k]===max,{v,garde:s.r[k]})}
  v=await saisir('dwe','9');s=await p.evaluate(()=>[S.door.e+1,PL().length]);ok('ouverture : mur 9 d’une salle de 4 murs ramené au mur 4',v==='4'&&s[0]===4&&s[1]===4,{v,s});
  /* une œuvre : échelle et inclinaison */
  await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=8;const u=c.toDataURL();works=[{id:'q0',title:'t',w:60,h:50,f:2,m:2,fc:'#222222',mc:'#ffffff',a:0,y:1.5,wall:0,img:u}];buildWorks();sel='q0';syncPanel()});
  for(const [id,k,trop,max] of [['e_sc','sc','50',5],['e_tr','tr','300',90]]){v=await saisir(id,trop);s=await p.evaluate(k=>works[0][k],k);ok('œuvre, '+id+' : '+trop+' ramené à '+max,+v===max&&s===max,{v,s})}
  /* le même tableau, plus haut : à l'échelle 5 il dépasserait le mur de 3 m */
  await p.evaluate(()=>{works[0].sc=1;works[0].h=70;buildWorks();syncPanel()});v=await saisir('e_sc','5');s=await p.evaluate(()=>works[0].sc);ok('œuvre, e_sc : 5 ramené à ce que le mur permet',+v===s&&s===3.8,{v,s});
  /* un champ qui a sa propre règle la garde : la plinthe refuse et reprend l'ancienne valeur */
  s=await p.evaluate(()=>$('pbh').value);v=await saisir('pbh','50');ok('plinthe : 50 refusé, ancienne valeur gardée',v===s,{v,s});
  await p.evaluate(()=>eng.stopRenderLoop()); // la 3D n'est pas regardée ici : page plus réactive
  /* vrai clavier : effacer puis écrire, le champ ne se remplit pas tout seul */
  await p.evaluate(()=>{$('rft').value='gable';$('rft').dispatchEvent(new Event('change',{bubbles:true}));let e=$('rfr');for(;e&&e!==document.body;e=e.parentElement){e.hidden=false;if(e.id!=='rfr'&&getComputedStyle(e).display==='none')e.style.display='block'}$('rfr').scrollIntoView()});
  for(const [t,att] of [['0.5',.5],['7',7],['25',8]]){await p.focus('#rfr');await p.keyboard.press('Control+A');await p.keyboard.press('Delete');await p.keyboard.type(t);await p.keyboard.press('Tab');
    v=await p.evaluate(()=>[+$('rfr').value,S.roof.r]);ok('au clavier : effacer puis taper '+t+' donne '+att,v[0]===att&&v[1]===att,v)}
  /* plan 2D : dimensions d'une forme */
  await p.evaluate(()=>$('plb').click());await p.waitForFunction(()=>!$('plx').hidden);
  await p.evaluate(()=>{PX.lk.or=false;PX.lk.sh=false;const q=S.rects[0];PX.ms=[q];PX.sel=q;pxFill()});
  v=await saisir('pxw','1e9',['change']);s=await p.evaluate(()=>S.rects[0].w);ok('plan 2D : largeur d’une forme limitée à 500 m',s===500,{v,s});
  v=await saisir('pxw','9.4',['change']);s=await p.evaluate(()=>S.rects[0].w);ok('plan 2D : une largeur normale passe',s===9.4,{v,s});
  /* textes, cubes et meubles : mêmes règles, et un champ vidé reprend sa valeur */
  await p.evaluate(()=>{$('plx').hidden=true;newText('text')});
  const clavier=async(id,v)=>{await p.evaluate(id=>$(id).dispatchEvent(new Event('beforeinput',{bubbles:true})),id);return +await saisir(id,v)};
  await p.evaluate(()=>{const k=works[0];sel=k.id;selB=selT=selC=null;syncPanel()});
  for(const [x,att] of [['9999',100],['-50',.1],['4',4],['',4]]){v=await clavier('e_k',x);s=await p.evaluate(()=>works[0].t);ok('œuvre, profondeur : « '+x+' » donne '+att,+v===att&&s===att,{v,s})}
  await p.evaluate(()=>selText(texts[texts.length-1]));
  /* largeur : 12 m au plus, et pas plus que le mur */const mur=await p.evaluate(()=>Math.min(1200,Math.round(GE.E[selT.wall].len*1e4)/100));
  for(const [id,k,trop,max,bas,min] of [['et_s','size','99999',200,'-7',1],['et_w','w','99999',mur,'-7',10]]){
    for(const [x,att] of [[trop,max],['40',40],['',40],[bas,min]]){v=await clavier(id,x);s=await p.evaluate(k=>selT[k],k);if(k==='size'&&x===trop){/* 200 au plus, et moins si le texte ne tient pas dans la hauteur du mur : les lettres prennent la plus grande taille qui tient */const H=await p.evaluate(()=>[selT.h/100,h]);ok('texte, et_s : « 99999 » donne 200 au plus, sans dépasser la hauteur du mur',v===s&&s<=max&&H[0]<=H[1]+.01&&(s===max||H[0]>H[1]*.85),{v,s,H});continue}ok('texte, '+id+' : « '+x+' » donne '+att,v===att&&s===att,{v,s})}}
  await saisir('et_w','120');v=+await saisir('et_y','9999');s=await p.evaluate(()=>[selT.y+selT.h/200,h]);ok('texte : hauteur du centre limitée au mur',s[0]<=s[1]+.001&&v<=300,{v,s});
  await p.evaluate(()=>{newText('poster');selT.w=60;selT.h=300;buildTexts();fillText()});v=+await saisir('et_w','1200');s=await p.evaluate(()=>[selT.w,selT.h]);ok('affiche : en gardant ses proportions, elle ne dépasse pas la hauteur du mur (3 m)',v===60&&Math.abs(s[0]-60)<.01&&Math.abs(s[1]-300)<.01,{v,s});
  await p.evaluate(()=>{selT=null;buildTexts();$('ab').click()});
  for(const [id,k,max] of [['eb_w','w',2000],['eb_h','h',1200],['eb_d','d',2000]])for(const [x,att] of [['99999',max],['60',60],['',60],['-7',5]]){v=await clavier(id,x);s=await p.evaluate(k=>selB[k],k);ok('cube, '+id+' : « '+x+' » donne '+att,v===att&&s===att,{v,s})}
  /* vrai clavier : vider puis quitter ; et la valeur d'un cube ne passe pas à un autre */
  s=await p.evaluate(()=>{const e=$('eb_h');return !!e.getClientRects().length});
  if(s){await p.focus('#eb_h');await p.keyboard.press('Control+A');await p.keyboard.type('75');await p.keyboard.press('Tab');await p.focus('#eb_h');await p.keyboard.press('Control+A');await p.keyboard.press('Delete');await p.keyboard.press('Tab')}
  v=await p.evaluate(()=>[selB.h,+$('eb_h').value]);ok('au clavier : cube, hauteur vidée, l’ancienne revient',s&&v[0]===75&&v[1]===75,{s,v});
  await p.focus('#eb_h');await p.evaluate(()=>{$('ab').click();selB.h=33;buildBlocks();fillBlock();$('eb_h').focus()});await p.keyboard.press('Control+A');await p.keyboard.press('Delete');await p.keyboard.press('Tab');v=await p.evaluate(()=>[selB.h,+$('eb_h').value]);ok('autre cube choisi, champ vidé : c’est bien sa valeur à lui qui revient',v[0]===33&&v[1]===33,v);
  await clavier('eb_x','1.5');v=await clavier('eb_x','');s=await p.evaluate(()=>selB.x);ok('cube : position vidée, l’ancienne revient',v===1.5&&s===1.5,{v,s});
  await p.evaluate(()=>{const c={id:'cbk',k:'bk',x:0,z:0,ry:0,v:RZC.bk.v,f:'noir',L:1.6};chairs.push(c);buildChairs();selChair(c)});
  for(const [id,k,trop,max,n] of [['rzl','L','99',4,1],['bkd','D','9',.8,1],['bkh','H','9',.65,1],['bke','T','90',15,100]]){v=await clavier(id,trop);s=await p.evaluate(k=>selC[k],k);ok('banc, '+id+' : le champ montre la valeur gardée',v===max&&Math.abs(s*n-max)<1e-9,{v,s});const w=await clavier(id,'');ok('banc, '+id+' vidé : l’ancienne valeur revient',w===max,{w})}
  /* couleur mal écrite, type de toit, projet suivant */
  v=await p.evaluate(()=>{sel='q0';syncPanel();const e=document.querySelector('#e_cl .cwh');e.focus();e.value='#22zz';e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return e.value});ok('couleur mal écrite : le champ reprend la vraie couleur',v==='#222222',v);
  s=await p.evaluate(()=>{delete S.roof;const e=$('rft');e.value='flat';e.dispatchEvent(new Event('change',{bubbles:true}));const a=[$('rlo').checked,$('rlt').value,$('rlc').value];loadProject(JSON.parse(projectText()));return [a,[$('rlo').checked,$('rlt').value,$('rlc').value]]});ok('type de toit changé : l’éclairage affiché est le vrai',JSON.stringify(s[0])===JSON.stringify(s[1])&&s[0][1]==='none',s);
  await p.evaluate(()=>{window.salle=()=>{const P=PL(),e=k=>Math.max(...P.map(p=>p[k]))-Math.min(...P.map(p=>p[k]));return [+e(0).toFixed(2),+e(1).toFixed(2)].join()}});
  /* nouveau projet : la largeur du plan agit sur la salle de départ, et tient à la réouverture et dans le plan 2D */
  s=await p.evaluate(()=>{S.plan=null;S.rects=null;S.rm=false;S.holes=null;S.solid=false;S.planW=12;S.door={e:1,a:0,w:3.5,c:'#d2d5da'};rebuildAll();return salle()});ok('salle de départ : 12 × 8 m',s==='12,8',s);
  await saisir('pw','18');s=await p.evaluate(()=>{const r=[salle(),works.every(w=>w.wall<0||Math.abs(w.a)<=GE.E[w.wall].len/2)];loadProject(JSON.parse(projectText()));r.push(salle());$('plb').click();r.push(salle(),$('pw').value);$('plx').hidden=true;return r});
  ok('salle de départ : la largeur tapée agit, et reste après réouverture et plan 2D',s[0]==='18,12'&&s[1]&&s[2]==='18,12'&&s[3]==='18,12'&&+s[4]===18,s);
  await saisir('pw','12');s=await p.evaluate(()=>salle());ok('… et revient à 12 × 8 m',s==='12,8',s);
  /* halle : tirants et image de plafond ne se mélangent plus ; ouverture limitée à son mur */
  s=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=8;const u=c.toDataURL();S.roof={t:'cathall',ti:u,tx:'img'};buildRoof();const a=$('hlti').checked;$('hlti').click();const garde=S.roof.ti===u&&S.roof.tir===true;const o=JSON.parse(projectText());delete o.v;/* un ancien fichier n'a pas de numéro */o.S.roof={t:'cathall',ti:true};loadProject(o);const vieux=[S.roof.tir,S.roof.ti,$('hlti').checked];S.roof={t:'none'};buildRoof();return {a,garde,vieux}});
  ok('halle : l’image du plafond ne coche pas « Tirants », et la case ne l’efface pas',!s.a&&s.garde,s);ok('ancien projet : ses tirants sont gardés',s.vieux[0]===true&&s.vieux[1]===undefined&&s.vieux[2],s);
  await p.evaluate(()=>{S.roof={t:'cathall'};buildRoof()});v=+await saisir('hlbs','99');s=await p.evaluate(()=>S.roof.bs);ok('halle : le champ montre la valeur gardée',v===12&&s===12,{v,s});
  await p.evaluate(()=>{S.roof={t:'none'};S.plan=null;S.planW=12;S.door={e:1,a:0,w:3.5,c:'#d2d5da'};rebuildAll()});
  v=+await saisir('dw','99999');s=await p.evaluate(()=>{const p=PL(),a=p[1],b=p[2];return [S.door.w,+(Math.hypot(b[0]-a[0],b[1]-a[1])-.6).toFixed(2),GE.gapI]});ok('ouverture : largeur limitée au mur',v===s[0]&&s[0]===s[1]&&s[2]>0,{v,s});
  await saisir('dw','2');v=+await saisir('dwa','-99999');s=await p.evaluate(()=>{const e=aretes();return [S.door.a,e.gap&&+e.gap.a.toFixed(2)]});ok('ouverture : décalage limité au mur',v===s[0]&&s[0]===s[1],{v,s});
  s=await p.evaluate(()=>{newText('text');const a=!!selT;loadProject(JSON.parse(projectText()));const e=$('et_s');return [a,selT===null,e.getClientRects().length]});ok('projet ouvert : la fiche du texte d’avant se ferme',s[0]&&s[1]&&!s[2],s);
  ok('aucune erreur JavaScript',!errs.length,errs.slice(0,2));await b.close()})();

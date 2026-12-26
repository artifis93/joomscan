// Ce qui est attaché à un mur le suit : tableaux, textes, croix, couleurs, noms, tranches.
//   node ecran/murs-suivis.js ../index.html
// Avant : changer l'ouverture de mur (panneau ou plan 2D) décalait les numéros des murs ;
// les tableaux sautaient ailleurs et les couleurs passaient sur le mur voisin.
// Et une salle rétrécie, des murs abaissés ou un champ mal rempli laissaient des tableaux hors du mur.
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1000,height:700},console:'avert',pause:200});
  await p.evaluate(()=>{$('mode').click();eng.stopRenderLoop();const c=document.createElement('canvas');c.width=c.height=8;const u=c.toDataURL();window.W=ms=>new Promise(r=>setTimeout(r,ms));
    const oe=(id,wall,a,o)=>({id,title:id,w:80,h:70,f:2,m:2,fc:'#222222',mc:'#ffffff',y:1.5,wall,a,img:u,...o});
    window.salle0=async()=>{S.plan=S.holes=S.rects=S.crosses=null;S.rm=S.solid=false;S.win=[];S.wh=3;S.planW=12;S.door={e:1,a:0,c:'#d2d5da',w:3.5};
      Object.keys(SF).forEach(k=>{if(+k>=0)delete SF[k]});['#ff0000','#00ff00','#00ff00','#888888','#0000ff'].forEach((c,i)=>SF[i]={c,t:'none',z:4});S.wn={0:'Rouge',1:'Vert',2:'Vert',3:'Gris',4:'Bleu'};S.weW={0:'#aa0000',4:'#0000aa'};
      works=[oe('q0',0,3),oe('q1',1,0),oe('q2',2,0),oe('q3',3,4),oe('q4',4,2)];texts=[{id:'t0',kind:'text',text:'Bonjour',wall:4,a:-2,y:1.6,w:80,h:20,size:8,font:'Arial',color:'#111111',al:'center',bg:'#ffffff'}];sel=null;rebuildAll();fillUI();await W(80)};
    window.saisir=async(id,v)=>{const e=$(id);e.value=v;['input','change'].forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})));await W(100)};
    /* où sont les choses dans la salle, et ce que porte chaque côté de la salle (n, e, s, o) */
    window.ou=()=>Object.fromEntries([...works,...texts].sort((a,b)=>a.id<b.id?-1:1).map(o=>{const P=pos(o.wall,o.a,o.y);return [o.id,[P[0],P[2]].map(v=>+v.toFixed(3)).join(' ')]}));
    window.cotes=()=>{const R={};GE.E.forEach((e,i)=>{const k=e.n.map(Math.round).map(v=>v||0).join(' ');(R[k]=R[k]||new Set()).add([sf(i).c,wallName(i),edgeCol(i)||'-'].join(' '))});return Object.keys(R).sort().map(k=>k+' : '+[...R[k]].join(' + '))};
    window.dehors=()=>works.filter(w=>{const e=GE.E[w.wall],A=hx(w);return !e||Math.abs(w.a)+A.w>e.len/2+.001||w.y-A.h<-.001||w.y+A.h>h+.001}).map(w=>w.id)});
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),etat=()=>p.evaluate(()=>({ou:ou(),cotes:cotes(),dehors:dehors()}));
  for(const [n,id,v,bouge] of [['ouverture sur le mur 1','dwe','1'],['ouverture sur le mur 3','dwe','3'],['ouverture sur le mur 4 : seuls ceux qu’elle touche s’écartent','dwe','4',['q4','t0']],['ouverture élargie : seuls ses voisins s’écartent','dw','5',['q1','q2']],['ouverture décalée','dwa','1',['q2']]]){
    await p.evaluate(()=>salle0());const a=await etat();await p.evaluate(([i,v])=>saisir(i,v),[id,v]);const z=await etat(),m=Object.keys(a.ou).filter(k=>a.ou[k]!==z.ou[k]);
    ok(n+' : tableaux et textes en place',m.every(k=>(bouge||[]).includes(k))&&!z.dehors.length,{bouge:m,dehors:z.dehors});
    ok(n+' : couleurs, noms et tranches en place',eq(a.cotes,z.cotes),eq(a.cotes,z.cotes)?undefined:{avant:a.cotes,apres:z.cotes})}
  await p.evaluate(()=>salle0());let a=await etat();for(const v of ['1','4','3','2'])await p.evaluate(v=>saisir('dwe',v),v);let z=await etat();ok('tour complet de l’ouverture : couleurs et noms revenus',eq(a.cotes,z.cotes)&&!z.dehors.length,eq(a.cotes,z.cotes)?undefined:z);
  /* croix d'accrochage */
  await p.evaluate(()=>salle0());let r=await p.evaluate(async()=>{S.crosses=works.map(w=>({wall:w.wall,a:w.a,y:w.y}));S.crossN=GE.E.length;buildWorks();await saisir('dwe','1');return works.every(w=>S.crosses.some(c=>c.wall===w.wall&&Math.abs(c.a-w.a)<.001))});ok('les croix suivent les tableaux',r);
  /* plan 2D : même règle, et Annuler remet tout ; le plan range ses repères au centimètre */
  const pres=(x,y)=>Object.keys(x).every(k=>{const u=x[k].split(' '),v=y[k].split(' ');return u.every((c,i)=>Math.abs(c-v[i])<=.01)});
  await p.evaluate(()=>salle0());await p.evaluate(()=>$('plb').click());await p.waitForFunction(()=>!$('plx').hidden);await p.waitForTimeout(300);a=await etat();
  r=await p.evaluate(async()=>{const j=pxState();doorMut(()=>{S.door.e=(S.door.e+1)%4});await W(80);const m={ou:ou(),cotes:cotes(),dehors:dehors()};pxRestore(j);await W(80);return {m,z:{ou:ou(),cotes:cotes()}}});
  ok('plan 2D, ouverture déplacée : tableaux et couleurs en place',pres(a.ou,r.m.ou)&&eq(a.cotes,r.m.cotes)&&!r.m.dehors.length,{avant:a,apres:r.m});
  ok('plan 2D, retour à l’état d’avant : tout revient',pres(a.ou,r.z.ou)&&eq(a.cotes,r.z.cotes),r.z);
  await p.evaluate(()=>{$('plx').hidden=true});
  /* salle rétrécie, forme changée, murs abaissés */
  r=await p.evaluate(async()=>{await salle0();poserPlan([[0,0],[1,0],[1,.7],[0,.7]]);works.find(w=>w.id==='q0').a=5;rebuildAll();await saisir('pw','9');return {d:dehors(),t:texts[0].wall}});ok('salle rétrécie de 12 à 9 m : rien hors des murs',!r.d.length&&r.t>=0,r);
  r=await p.evaluate(async()=>{await salle0();texts[0].wall=4;$('shp').value='sq';$('shp').dispatchEvent(new Event('change'));await W(100);return {d:dehors(),t:texts[0].wall}});ok('forme changée : rien hors des murs, texte gardé',!r.d.length&&r.t>=0,r);
  r=await p.evaluate(async()=>{await salle0();await saisir('pwh','5');works.find(w=>w.id==='q0').y=4;works.find(w=>w.id==='q3').y=1.8;buildWorks();await saisir('pwh','2.4');const y=id=>+works.find(w=>w.id===id).y.toFixed(3);return {d:dehors(),q0:y('q0'),q3:y('q3')}});ok('murs abaissés de 5 à 2,4 m : le tableau haut redescend, les autres ne bougent pas',!r.d.length&&r.q0<2.4&&r.q3===1.8,r);
  /* champs d'un tableau */
  const champ=(id,v)=>p.evaluate(async([id,v])=>{await salle0();sel='q0';syncPanel();document.getElementById('g3dnote')?.remove();await saisir(id,v);const w=works.find(w=>w.id==='q0');return {d:dehors(),w:[w.w,w.h,w.f,w.m,w.sc||1,w.y],champ:$(id).value,msg:(document.getElementById('g3dnote')||{}).textContent||''}},[id,v]);
  r=await champ('e_y','1000');ok('hauteur du centre 1000 : au plus haut du mur, message',!r.d.length&&r.w[5]>2.5&&/hauteur du centre limitée à 261 cm/.test(r.msg),r);
  r=await champ('e_y','-50');ok('hauteur du centre −50 : au plus bas du mur, message',!r.d.length&&r.w[5]<.5&&/hauteur du centre limitée à 39 cm/.test(r.msg),r);
  r=await champ('e_h','900');ok('hauteur 900 : limitée à celle du mur, message',!r.d.length&&r.w[1]===292&&/hauteur limitée à 292 cm/.test(r.msg),r);
  for(const [id,i] of [['e_f',2],['e_m',3]]){r=await champ(id,'-10');ok(id+' négatif : ramené à 0',r.w[i]===0&&r.champ==='0',r)}
  for(const [id,i] of [['e_f',2],['e_m',3]]){r=await champ(id,'12');ok(id+' à 12 cm : accepté (pas de maximum)',r.w[i]===12&&r.champ==='12',r)}
  r=await champ('e_sc','-2');ok('échelle négative : ramenée à 0,1, dans le champ et sur le tableau',r.w[4]===.1&&r.champ==='0.1',r);
  for(const [id,i,v] of [['e_y',5,1.5],['e_w',0,80],['e_f',2,2]]){r=await champ(id,'');ok(id+' laissé vide : l’ancienne valeur revient',r.w[i]===v&&r.champ!=='',r)}
  ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();

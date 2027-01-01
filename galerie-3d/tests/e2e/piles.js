// Tableaux superposés (piles) : construction, réglages, déplacement, limites, plan 2D, annulation, enregistrement.
// Après chaque action, etat() vérifie les règles d'une pile : même mur, espace exact, aucun chevauchement, tout tient sur le mur.
const {ok,ouvrir,attendre}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1400,height:900},dialogues:true,console:'avert',pause:300});
const W=ms=>p.waitForTimeout(ms);
/* le dessin 3D est coupé (rendu logiciel trop lent) : tout le reste est réel */
await p.evaluate(()=>{eng.drawElementsType=eng.drawArraysType=eng.drawUnIndexed=()=>{}});
const clic=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||!e.getClientRects().length||e.disabled)throw Error('bouton invisible : '+s);e.click()},s),
 saisir=(s,v)=>p.evaluate(([s,v])=>{const e=document.querySelector(s);if(!e.getClientRects().length)throw Error('champ invisible : '+s);e.value=v;for(const t of ['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))},[s,v]);
await p.evaluate(()=>{$('mode').click();
 const c=document.createElement('canvas');c.width=60;c.height=60;const x=c.getContext('2d'),im=v=>{x.fillStyle=v;x.fillRect(0,0,60,60);return c.toDataURL()};
 window.depart=n=>{works=[];S.crosses=null;S.off=0;S.win=[];S.ordAuto=true;S.wh=3;S.plan=null;S.rects=[];S.rm=false;S.holes=null;S.solid=false;S.planW=12;S.slotGap=4;rebuildAll();
  const T=[[80,60],[60,50],[50,70],[90,60],[40,40]];T.slice(0,n).forEach(([w,h],i)=>works.push({id:'q'+i,title:'T'+i,w,h,wall:-1,a:0,y:1.5,f:2,m:0,fc:'#141414',img:im(['#c33','#3a3','#33c','#aa3','#3aa'][i])}));
  works.forEach(placeFree);sel=null;buildWorks();syncPanel()};
 window.oeu=id=>works.find(w=>w.id===id);
 window.etat=()=>{const f=[],B=blocs();works.forEach(k=>{if(k.wall<0){if(k.pile)f.push(k.id+' décroché mais en pile');return}const A=hx(k),e=GE.E[k.wall];if(k.y-A.h<-1e-6||k.y+A.h>h+1e-6)f.push(k.id+' hors hauteur');if(Math.abs(k.a)+A.w>e.len/2+1e-6)f.push(k.id+' hors mur');if(k._r&&Math.abs(k._r.position.y-k.y)>1e-6)f.push(k.id+' 3D ≠ données')});
  works.forEach((k,i)=>works.slice(i+1).forEach(o=>{if(k.wall<0||k.wall!==o.wall)return;const A=hx(k),D=hx(o);if(Math.abs(k.a-o.a)<A.w+D.w-1e-6&&Math.abs(k.y-o.y)<A.h+D.h-1e-6)f.push(k.id+' sur '+o.id)}));
  const P=B.filter(q=>q instanceof Bloc).map(q=>{if(q.m.length<2)f.push('pile de 1');q.m.slice(1).forEach((k,i)=>{const o=q.m[i],g=o.y-hx(o).h-k.y-hx(k).h;if(Math.abs(g-q.P.g/100)>1e-6)f.push('espace '+g);if(k.wall!==o.wall)f.push('deux murs')});return q.m.map(k=>k.id).join()});
  return {f,P,n:$('g3dnote')?$('g3dnote').textContent:''}}});
const etat=()=>p.evaluate(()=>etat()),bon=(n,e,c=true,x)=>ok(n,!e.f.length&&c,x===undefined?(e.f.length||!c?e:undefined):x);
/* 1. le menu */
await p.evaluate(()=>depart(5));let e;
await clic('#csup');await attendre(p,()=>!$('p3').hidden);
let m=await p.evaluate(()=>({sel,choix:$('sup_v').querySelectorAll('.ci').length,r:$('sup_r').hidden}));ok('bouton « Superposer » : ouvre l’onglet avec les autres tableaux',!!m.sel&&m.choix===4&&m.r,m);
await p.evaluate(()=>{select(oeu('q0'))});await clic('#sup_v .ci[data-id=q1] button');await clic('#sup_v .ci[data-id=q2] button');e=await etat();bon('ajouter deux tableaux : pile de trois, dans l’ordre',e,e.P[0]==='q0,q1,q2');
m=await p.evaluate(()=>({c:S.crosses?S.crosses.filter(c=>c.wall===oeu('q0').wall&&Math.abs(c.a-oeu('q0').a)<.5).length:-1,n:['q0','q1','q2'].map(i=>ON(oeu(i))),y:$('e_y').disabled}));ok('un seul emplacement, numéros qui se suivent, hauteur propre bloquée',m.c<=1&&m.n[1]===m.n[0]+1&&m.n[2]===m.n[1]+1&&m.y,m);
await clic('#sup_l .ci[data-id=q2] button[data-s="-1"]');e=await etat();bon('monter un tableau',e,e.P[0]==='q0,q2,q1');
await saisir('#sup_g','20');e=await etat();bon('espace de 20 cm',e,(await p.evaluate(()=>oeu('q0').pile.g))===20);
await saisir('#sup_g','1');e=await etat();m=await p.evaluate(()=>[oeu('q0').pile.g,$('sup_g').value]);bon('espace de 1 cm : ramené à 5 cm',e,m[0]===5&&m[1]==='5',m);
const cad0=await p.evaluate(()=>works.map(k=>k.f));await clic('#sup_a [data-al=g]');e=await etat();m=await p.evaluate(()=>['q0','q1','q2'].map(i=>+(oeu(i).a+hx(oeu(i)).w).toFixed(4)));bon('aligner à gauche',e,new Set(m).size===1,m);
await clic('#sup_a [data-al=d]');m=await p.evaluate(()=>['q0','q1','q2'].map(i=>+(oeu(i).a-hx(oeu(i)).w).toFixed(4)));ok('aligner à droite',new Set(m).size===1,m);await clic('#sup_a [data-al=c]');{const c=await p.evaluate(()=>works.map(k=>k.f));ok('aligner une pile ne touche pas aux cadres',JSON.stringify(c)===JSON.stringify(cad0)&&c.every(v=>v!==null),{cad0,c})}
await saisir('#sup_y','900');e=await etat();bon('hauteur de 9 m demandée : la pile reste sur le mur',e);
m=await p.evaluate(()=>{const c=$('sup_c'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>180&&d[i+1]<80&&d[i+2]<80)n++;return n});ok('dessin du mur : le tableau rouge y est',m>300,m);
m=await p.evaluate(()=>{const v=$('e_vr'),k=cur(),r=[v.getClientRects().length];k.video=true;syncPanel();r.push(v.getClientRects().length);delete k.video;syncPanel();return r});ok('« Charger la vidéo » : seulement pour une vidéo',!m[0]&&m[1]===1,m);
/* 2. trop haut */
const T0=await p.evaluate(()=>JSON.stringify(works.map(({_r,...k})=>k)));
await p.evaluate(()=>{oeu('q3').h=200;const t=JSON.stringify(blocs().length);empiler(oeu('q0'),oeu('q3'));return t});e=await etat();bon('pile plus haute que le mur : refusée, avec la raison',e,e.P[0]==='q0,q2,q1'&&/trop haute/i.test(e.n),e.n);
m=await p.evaluate(()=>{oeu('q3').h=60;return JSON.stringify(works.map(({_r,...k})=>k))});ok('… et rien n’a bougé',m===T0);
/* 3. glisser dans la salle */
m=await p.evaluate(()=>{const k=oeu('q2'),B=bloc(k),a0=['q0','q1','q2'].map(i=>[oeu(i).a-B.a,oeu(i).y-B.y]);select(k);const E=GE.E[k.wall],[px,,pz]=pos(k.wall,k.a+.4,k.y),pk=scene.pick;scene.pick=()=>({hit:true,pickedMesh:{metadata:{wall:k.wall}},pickedPoint:new BABYLON.Vector3(px,k.y,pz)});const a=B.a;drag=k;for(let i=0;i<4;i++)dragMove();dxDrop();drag=null;scene.pick=pk;buildWorks();const C=bloc(oeu('q2'));return {d:C.a-a,s:['q0','q1','q2'].every((i,j)=>Math.abs(oeu(i).a-C.a-a0[j][0])<1e-6&&Math.abs(oeu(i).y-C.y-a0[j][1])<1e-6)}});e=await etat();bon('glisser un tableau : toute la pile suit',e,m.d>.3&&m.s,m);
/* 4. taille */
await p.evaluate(()=>{const k=oeu('q1');retailler(k,k=>{k.w=300;k.h=30});buildWorks();syncPanel()});e=await etat();bon('un tableau de la pile s’élargit : les voisins s’écartent',e,e.P[0]==='q0,q2,q1');
await p.evaluate(()=>{const k=oeu('q1');retailler(k,k=>{k.h=900});buildWorks();syncPanel()});e=await etat();bon('hauteur excessive : limitée à ce qui tient',e,(await p.evaluate(()=>oeu('q1').h))<200,await p.evaluate(()=>oeu('q1').h));
await p.evaluate(()=>{retailler(oeu('q1'),k=>{k.w=60;k.h=50});buildWorks()});e=await etat();bon('retour à la taille normale',e);
m=await p.evaluate(()=>{select(oeu('q1'));$('tab1').click();const e=$('e_h');for(const v of ['9','90','900']){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}const n=blocs().find(b=>b instanceof Bloc).m.length;e.dispatchEvent(new Event('change',{bubbles:true}));return n});e=await etat();bon('taper « 900 » dans la hauteur : la pile reste entière, la valeur est limitée',e,m===3&&e.P[0]==='q0,q2,q1',m);
await p.evaluate(()=>{retailler(oeu('q1'),k=>{k.h=50});buildWorks()});
/* 5. fenêtre et mur abaissé */
await p.evaluate(()=>{const B=bloc(oeu('q0'));S.win=[{e:B.wall,a:B.a,w:1,hh:1,y:1.5,f:5,li:0,t:'fix',c:'#222'}];buildRoom()});await W(400);m=await p.evaluate(()=>{const B=bloc(oeu('q0'));return vitres(B.wall).some(v=>MODULES.seGenent({...hx(B),x:B.a,y:B.y},v))});e=await etat();bon('fenêtre ouverte à sa place : la pile entière s’écarte',e,!m&&e.P[0]==='q0,q2,q1');
await p.evaluate(()=>{S.win=[];S.wh=2.4;rebuildAll(true);for(const i of ['q3','q4'])empiler(oeu('q0'),oeu(i))});await W(300);e=await etat();bon('murs de 2,40 m',e,!!e.P[0],e.P);
await p.evaluate(()=>{S.wh=4;rebuildAll();for(const i of ['q3','q4','q1','q2'])empiler(oeu('q0'),oeu(i))});m=(await etat()).P;await p.evaluate(()=>{S.wh=2.4;rebuildAll(true)});await W(300);e=await etat();bon('mur abaissé sous une grande pile : les tableaux en trop en sortent',e,m[0].split(',').length===5&&e.P[0].split(',').length<5,[m,e.P]);
/* 6. sortir, décrocher, supprimer */
/* les tableaux vont d'abord sur le mur regardé : on regarde un mur de 12 m, sinon la place manque à côté de la pile */
await p.evaluate(()=>{const m=GE.E.find(e=>e.len>11).m;cam.position.x=cam.position.z=0;cam.rotation.x=0;cam.rotation.y=Math.atan2(m[0],m[1]);depart(5);window.__premier=oeu('q0').wall===GE.E.findIndex(e=>e.len>11);empiler(oeu('q0'),oeu('q1'));empiler(oeu('q0'),oeu('q2'));select(oeu('q1'));$('tab3').click()});await clic('#sup_l .ci[data-id=q1] button[data-s="0"]');e=await etat();bon('sortir un tableau : il va à côté',e,e.P[0]==='q0,q2'&&await p.evaluate(()=>oeu('q1').wall===oeu('q0').wall));ok('salle reconstruite : le premier tableau va bien sur le mur regardé',await p.evaluate(()=>__premier));
await p.evaluate(()=>{select(oeu('q0'));$('e_u').click()});e=await etat();bon('décrocher : la pile de deux redevient un tableau seul',e,!e.P.length&&await p.evaluate(()=>oeu('q0').wall<0&&!oeu('q2').pile));
await p.evaluate(()=>{empiler(oeu('q2'),oeu('q3'));empiler(oeu('q2'),oeu('q4'));select(oeu('q3'));del()});e=await etat();bon('supprimer celui du milieu : la pile se resserre',e,e.P[0]==='q2,q4');
await p.evaluate(()=>{select(oeu('q2'));$('sup_s').click()});e=await etat();bon('séparer',e,!e.P.length);
/* 7. plan 2D */
await p.evaluate(()=>{depart(5);empiler(oeu('q0'),oeu('q1'));empiler(oeu('q0'),oeu('q2'))});const pos0=await p.evaluate(()=>works.map(k=>[k.id,k.wall,+k.a.toFixed(3),+k.y.toFixed(3)]).sort()+'');
await p.evaluate(()=>$('plb').click());await attendre(p,()=>!$('plx').hidden);await W(300);e=await etat();m=await p.evaluate(()=>works.map(k=>[k.id,k.wall,+k.a.toFixed(3),+k.y.toFixed(3)]).sort()+'');bon('ouvrir le plan 2D : rien ne bouge',e,m===pos0&&e.P[0]==='q0,q1,q2');
m=await p.evaluate(()=>{const B=bloc(oeu('q0'));return {n:slotsNow().filter(s=>slotMatches(s).w.includes(B)).length,t:numeros(B)}});ok('plan : un seul repère pour la pile, « n–n »',m.n===1&&/[–+]/.test(m.t),m);
await p.evaluate(()=>{const s=slotsNow().find(s=>slotMatches(s).w.includes(bloc(oeu('q0'))));PX.ss=[{wall:s.wall,a:s.a,y:s.y}];$('pxsa').value=1;$('pxsa').onchange({target:$('pxsa')})});await W(200);e=await etat();bon('plan : décaler le repère décale toute la pile',e,Math.abs(await p.evaluate(()=>bloc(oeu('q0')).a)-1)<.02&&e.P[0]==='q0,q1,q2');
await p.evaluate(()=>{$('pxsy').value=9;const s=PX.ss[0]||slotsNow().find(s=>slotMatches(s).w.includes(bloc(oeu('q0'))));PX.ss=[{wall:s.wall,a:s.a,y:s.y}];$('pxsy').onchange({target:$('pxsy')})});e=await etat();bon('plan : hauteur excessive, la pile reste sur le mur',e);
for(const g of [.3,1,4]){await p.evaluate(g=>{$('pxsg').value=g;S.slotGap=g;slotReorg()},g);await W(150);e=await etat();bon('plan : espacement '+g+' m partout',e,e.P[0]==='q0,q1,q2')}
await p.evaluate(()=>{const q=S.rects[0],P=shapePoly(q);toPoly(q);remapEdges(q,j=>j>0?j+1:j,P.length+1);const a=P[0],c=P[1];P.splice(1,0,[(a[0]+c[0])/2,(a[1]+c[1])/2]);setPts(q,P);pxApply()});await W(300);e=await etat();bon('plan : un point ajouté au mur',e,e.P[0]==='q0,q1,q2');
/* 8. annuler */
m=await p.evaluate(()=>{const j=pxState(),B=bloc(oeu('q0')),a=B.a;sortirDePile([oeu('q1')]);pxRestore(j);return {a,b:bloc(oeu('q0')).a}});await W(200);e=await etat();bon('annuler dans le plan : la pile revient',e,e.P[0]==='q0,q1,q2'&&Math.abs(m.a-m.b)<.02,m);
await p.evaluate(()=>{$('plx').hidden=true});
/* 9. enregistrer, rouvrir, fichier abîmé */
m=await p.evaluate(()=>{const f=()=>works.map(k=>[k.id,k.wall,+k.a.toFixed(3),+k.y.toFixed(3),k.pile&&k.pile.id]).sort()+'',a=f();loadProject(JSON.parse(projectText()));return [a,f()]});await W(300);e=await etat();bon('enregistrer puis rouvrir : identique',e,m[0]===m[1]&&e.P[0]==='q0,q1,q2');
for(const [n,v] of [['texte','x'],['vide',{}],['nul',null],['sans centre',{id:'z',g:10,al:'c'}],['espace fou',{id:'z',g:-50,al:7,a:0,y:1.5}]]){await p.evaluate(v=>{const o=JSON.parse(projectText());o.works.forEach(k=>{if(k.wall>=0&&k.id!=='q4')k.pile=v});loadProject(o)},v);await W(200);e=await etat();bon('fichier abîmé, pile « '+n+' » : ouvert sans erreur',e)}
await p.evaluate(()=>loadProject([]));e=await etat();ok('projet suivant : aucune pile ne reste',!e.P.length);
/* 10. visite */
m=await p.evaluate(async()=>{depart(3);empiler(oeu('q0'),oeu('q1'));$('mode').click();const r=[];for(const i of ['q0','q1']){toWork(oeu(i));r.push(viewY.toFixed(2)+'/'+!!goal)}return r});ok('visite : on va à chaque tableau de la pile, à sa hauteur',m[0]!==m[1]&&m.every(x=>/true/.test(x)),m);
/* 11. hasard : 400 actions, les règles vérifiées à chaque fois */
m=await p.evaluate(()=>{$('mode').click();depart(5);let g=7;const R=n=>(g=(g*48271)%2147483647)%n,F=[()=>empiler(K(),K()),()=>echanger(K(),R(2)?1:-1),()=>{const k=K();if(k.pile)sortirDePile([k])},()=>retailler(K(),k=>{k.w=20+R(150);k.h=20+R(150)}),()=>{const k=K();k.wall=-1},()=>{const k=K();if(k.wall<0)placeFree(k)},()=>{const k=K();if(k.pile)changerPile(k,()=>{k.pile.g=5+R(30);k.pile.al='gcd'[R(3)];k.pile.y=R(4)})},()=>{S.wh=[2.4,3,4][R(3)];rebuildAll(true)},()=>{S.slotGap=[.3,1,2,4][R(4)];slotReorg()},()=>slotAdopt()],K=()=>works[R(works.length)],mal=[];
 for(let i=0;i<400&&mal.length<3;i++){const n=R(F.length);F[n]();winRelocate();buildWorks();const e=etat();if(e.f.length)mal.push([i,F[n].toString().slice(0,60),e.f])}return mal});ok('400 actions au hasard : aucune règle enfreinte',!m.length,m);
ok('aucune erreur JavaScript',!errs.length,errs.slice(0,4));await b.close()})();

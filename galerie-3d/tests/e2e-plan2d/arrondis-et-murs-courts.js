// Usage : node e2e-plan2d/arrondis-et-murs-courts.js ../index.html
// 1. coins arrondis au maximum : aucun mur de longueur nulle, la visite reste possible (avant : toute la salle comptait comme « hors des murs »)
// 2. salle rétrécie dans le plan : les tableaux en trop vont là où il y a de la place, sans dépasser du mur ni se toucher
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{console:'avert'});
await p.evaluate(()=>{eng.stopRenderLoop();if(mode!=='edit')$('mode').click();$('plb').click()});await p.waitForFunction(()=>_PXH.L.length);
for(const [k,nom] of [['a','arrondis'],['i','inversés'],['c','en chanfrein']]){const r=await p.evaluate(k=>{const L=[['rect',-4,-3],['L',-1,-3],['Lr',2,-3]].map(([t,x,z])=>{const q=pxCreate(t,x,z,1,1),n=shapePoly(q).length;q.cr=Array(n).fill(9);q.ck=Array(n).fill(k);return q});pxApply();
  const o={nuls:GE.E.filter(e=>e.len<1e-4).length,dedans:inRoom(0,2),pilier:inRoom(-3.5,-2.5),formes:S.holes.length};PX.ms=L;PX.sel=L[0];pxDelete();return o},k);
 ok('coins '+nom+' au maximum : pas de mur de longueur nulle, la salle reste ouverte à la visite',!r.nuls&&r.dedans&&!r.pilier&&r.formes===3,r)}
// ancien fichier : pilier enregistré avec un point en double
ok('ancien fichier avec un point en double : la visite reste possible',await p.evaluate(()=>{const a=S.holes,s=S.plan,w=S.planW;S.plan=[[-6,-4],[6,-4],[6,4],[-6,4]];S.planW=12;S.holes=[[[1,1],[1,2],[1,2],[2,2],[2,1]]];S.rm=false;buildRoom();const r=inRoom(0,-2)&&!inRoom(1.5,1.5)&&GE.E.some(e=>e.len<1e-4);S.plan=s;S.planW=w;S.holes=a;S.rm=true;buildRoom();return r}));
const r=await p.evaluate(()=>{const im=cnv(20,16).toDataURL();works=[1.4,1.1,.9,1,1.3,.8].map((w,i)=>({id:'w'+i,title:'T'+i,img:im,w:w*100,h:80,f:2,m:0,wall:0,a:-4.6+i*1.7,y:1.5}));buildWorks();const q=S.rects[0];
  const etat=()=>({mur0:works.filter(k=>k.wall===0).length,poses:works.filter(k=>k.wall>=0).length,depasse:works.filter(k=>k.wall>=0&&Math.abs(k.a)>bordMur(k.wall,hx(k).w,0)+.011).map(k=>k.id),touche:works.filter(k=>k.wall>=0&&hits(k,k.wall,k.a,k.y)).map(k=>k.id),reperes:works.filter(k=>k.wall>=0&&!S.crosses.some(c=>c.wall===k.wall&&Math.abs(c.a-k.a)<.02)).map(k=>k.id)});
  pxApply();slotCommit();/* sans repère vide ailleurs : c'est là qu'ils se tassaient */S.crosses=S.crosses.filter(c=>works.some(k=>slotMatch(c,k)));const av=etat();PX.ms=[q];PX.sel=q;PX.lk.or=0;pxFill();$('pxw').value='5';$('pxw').dispatchEvent(new Event('change',{bubbles:true}));return {av,ap:etat()}});
ok('avant : six tableaux sur le mur du fond',r.av.mur0===6,r.av);
ok('salle rétrécie à 5 m : aucun tableau ne dépasse du mur',!r.ap.depasse.length,r.ap);
ok('… aucun n’en touche un autre',!r.ap.touche.length,r.ap.touche);
ok('… les six restent accrochés, chacun sur son repère',r.ap.poses===6&&!r.ap.reperes.length,r.ap);
{const z=await p.evaluate(()=>{const o=[];['rect','circle','L','T','Lr'].forEach(t=>[[.25,4],[4,.25],[.1,.1],[1,3],[4,3]].forEach(([w,d])=>[0,1].forEach(r=>{const P=shapePoly({x:0,z:0,w,d,t,th:.3,r});P.forEach((v,i)=>{const n=P[(i+1)%P.length];if(Math.hypot(n[0]-v[0],n[1]-v[1])<1e-3)o.push(t+' '+w+'×'+d)})})));return [...new Set(o)]});ok('formes très étroites (Té, L arrondi) : aucun mur de longueur nulle',z.length===0,z)}
ok('aucune erreur',!errs.length,errs);await b.close()})();

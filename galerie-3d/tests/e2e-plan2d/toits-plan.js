// Toits proposés selon la forme des murs : les toits complexes disparaissent du menu sur un plan compliqué.
// node e2e-plan2d/toits-plan.js ../index.html
const {ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html');let ko=0;const T=(n,c,d)=>{console.log((c?'OK ':'ÉCHEC')+' '+n+(d!==undefined?' → '+JSON.stringify(d):''));if(!c)ko=1};
const plan=(P,toit)=>p.evaluate(async([P,toit])=>{S.plan=P;S.rects=null;S.holes=null;S.solid=false;S.rm=false;S.planW=12;S.door={...S.door,e:0};S.roof={...S.roof,t:toit};rebuildAll();await new Promise(z=>setTimeout(z,300));
  const o=[...$('rft').options];return {ok:o.filter(q=>!q.disabled).map(q=>q.value),non:o.filter(q=>q.disabled&&q.hidden).map(q=>q.value),texte:$('rflim')&&!$('rflim').hidden?$('rflim').textContent:'',choisi:$('rft').value,toit:S.roof.t}},[P,toit]);
const tour=(n,rx,rz)=>Array.from({length:n},(_,i)=>{const a=2*Math.PI*(i+.5)/n;return [rx*Math.cos(a),rz*Math.sin(a)]});
const PENTE=['gable','gablegl','truss','shed','vault','cathall','coffer'],LIB=['none','flat','light','glass','cat','catoct','catpuits','catbeton','cattreillis'];
let r=await plan([[-6,-4],[6,-4],[6,4],[-6,4]],'flat');T('rectangle : tous les toits proposés, aucun message',!r.non.length&&!r.texte,r);
for(const [n,P] of [['L',[[-6,-4],[6,-4],[6,0],[0,0],[0,4],[-6,4]]],['U',[[-6,-4],[6,-4],[6,4],[3,4],[3,-1],[-3,-1],[-3,4],[-6,4]]],['croix',[[-2,-6],[2,-6],[2,-2],[6,-2],[6,2],[2,2],[2,6],[-2,6],[-2,2],[-6,2],[-6,-2],[-2,-2]]]]){r=await plan(P,'flat');
  T('plan en '+n+' : pentes, voûte et caissons retirés',PENTE.every(t=>r.non.includes(t)),r.non);T('plan en '+n+' : plafonds plats, verrière et puits toujours là',LIB.every(t=>r.ok.includes(t)));T('plan en '+n+' : aucun message, le menu s’adapte seul',!r.texte,r.texte)}
r=await plan(tour(24,6,6),'flat');T('salle ronde : retirés, sans message',PENTE.every(t=>r.non.includes(t))&&!r.texte,r.texte);
r=await plan(tour(4,6,6),'flat');T('carré droit : tous proposés',!r.non.length,r.non);
r=await plan([[0,-6],[6,0],[0,6],[-6,0]],'flat');T('carré posé en losange : pentes retirées, sans message',PENTE.every(t=>r.non.includes(t))&&!r.texte,r.texte);
r=await plan([[-6,-4],[6,-4],[6,4],[3.9,4],[3.9,4.4],[1.9,4.4],[1.9,4],[-6,4]],'flat');T('rectangle avec un petit renfoncement de 40 cm : tous les toits proposés',!r.non.length&&!r.texte,r.non);
r=await plan([[-6,-4],[6,-4],[4,4],[-4,4]],'flat');T('trapèze : pentes gardées, caissons retirés',r.ok.includes('gable')&&r.ok.includes('vault')&&r.non.includes('coffer'),r.non);
r=await plan([[-6,-4],[0,-4],[6,-4],[6,4],[0,4],[-6,4]],'flat');T('rectangle avec points au milieu des murs : tous proposés',!r.non.length,r.non);
r=await plan([[-6,-4],[6,-4],[6,0],[0,0],[0,4],[-6,4]],'gable');T('ancien projet en L à deux pentes : toit gardé, avertissement',r.toit==='gable'&&r.choisi==='gable'&&/convient mal/.test(r.texte),r);
r=await p.evaluate(async()=>{const e=$('rft');e.value='flat';e.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(z=>setTimeout(z,400));const o=e.querySelector('[value=gable]');return {t:S.roof.t,cache:o.disabled&&o.hidden}});T('une fois quitté, il n’est plus proposé',r.t==='flat'&&r.cache,r);
r=await plan([[-6,-4],[6,-4],[6,4],[-6,4]],'flat');T('retour au rectangle : tout est de nouveau proposé',!r.non.length&&!r.texte,r.non);
T('aucune erreur JavaScript',!errs.length,errs);await b.close();process.exit(ko)})();

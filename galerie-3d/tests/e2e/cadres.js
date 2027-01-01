// Cadres des tableaux : 20 modèles dans la fiche, finitions, reflets, copie, enregistrement, anciens projets inchangés
// node e2e/cadres.js ../index.html
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:1100,height:760}});
const pause=n=>p.waitForTimeout(n||120);
await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=60;c.getContext('2d').fillRect(0,0,60,60);const im=c.toDataURL();
  const w=(id,a,plus)=>({id,title:id,img:im,w:50,h:60,wall:0,a,y:1.5,f:2,m:0,...plus});
  loadProject({S:{title:'C',plan:[[-5,-4],[5,-4],[5,4],[-5,4]],planW:10,roof:{t:'cat',lt:'rail'}},works:[w('a',-3),w('b',0),w('c',3,{m:4,fc:'#aa2200'})],chairs:[],blocks:[],texts:[]});
  window.__t=id=>EXPO.tableaux.find(k=>k.id===id);window.__c=id=>{const k=__t(id),m=k._r.getChildMeshes().find(m=>/^f\d/.test(m.name)),cv=k._r.getChildMeshes().find(m=>/^c\d/.test(m.name)),x=m.material,B=m.getBoundingInfo().boundingBox;
    return {mat:x.name,metal:x.metallic,rug:x.roughness,env:x.environmentIntensity,coul:x.albedoColor.toGammaSpace().toHexString(),alpha:x.alpha,sommets:m.getTotalVertices(),larg:+(B.maximum.x-B.minimum.x).toFixed(3),toile:+cv.position.z.toFixed(4),f:k.f,t:k.t,cd:k.cd}}});
await pause(300);let r=await p.evaluate(()=>[__c('a'),__c('c')]);
ok('tableaux d’avant : toujours le cadre simple',r.every(x=>x.mat==='m'&&!x.cd&&x.sommets===24)&&r[0].larg===.54&&r[0].toile===-.029&&/^#A[9AB]2[123]00$/.test(r[1].coul),r);
await p.evaluate(()=>{if(EDITION.mode!=='edit')$('mode').click();select(__t('a'));$('tab2').click()});await pause();
r=await p.evaluate(()=>({n:document.querySelectorAll('#e_cd .cdr[data-cadre]:not([data-cadre=""])').length,g:[...document.querySelectorAll('#e_cd [role=group]')].map(g=>[g.getAttribute('aria-label'),g.querySelectorAll('button').length]),img:[...document.querySelectorAll('#e_cd img')].every(i=>/^data:image/.test(i.src)),on:document.querySelector('#e_cd .cdr.on').dataset.cadre,re:!!$('cd_rf')}));
ok('fiche : 10 modernes, 10 anciens, avec vignette ; cadre simple choisi',r.n===20&&r.g.every(g=>g[1]===10)&&r.img&&r.on===''&&!r.re,r);
const choisir=c=>p.evaluate(c=>document.querySelector(`#e_cd [data-cadre="${c}"]`).click(),c),regler=(id,v)=>p.evaluate(([id,v])=>{const e=$(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);
await choisir('louis15');await pause();r=await p.evaluate(()=>({...__c('a'),on:document.querySelector('#e_cd .cdr.on').dataset.cadre,champ:$('e_f').value}));
ok('Louis XV : moulure sculptée, dorée, à ses dimensions, opaque en édition',r.mat==='cadre'&&r.metal>.7&&r.sommets>2000&&r.f===11&&r.t===6&&Math.abs(r.larg-.72)<.01&&r.on==='louis15'&&r.champ==='11'&&r.alpha===1,r);
const av=r;await regler('cd_rf',200);const fort=await p.evaluate(()=>__c('a'));await regler('cd_rf',0);const nul=await p.evaluate(()=>__c('a'));
ok('reflets : de rien au double',fort.env>av.env*1.8&&nul.env===0,[nul.env,av.env,fort.env]);await regler('cd_rf',100);
await regler('cd_br',100);const poli=await p.evaluate(()=>__c('a'));await regler('cd_br',0);const mat=await p.evaluate(()=>__c('a'));ok('brillance : de mat à poli',poli.rug<.15&&mat.rug>.6,[mat.rug,poli.rug]);
r={};for(const f of ['or','argent','bronze','noir']){await regler('cd_fi',f);await pause(60);r[f]=await p.evaluate(()=>__c('a'))}
ok('or, argent, bronze : trois métaux ; laque : pas un métal',new Set(['or','argent','bronze'].map(f=>r[f].coul)).size===3&&r.or.metal>.7&&r.argent.metal>.5&&r.bronze.metal>.9&&r.noir.metal===0,r);
await regler('cd_fi','argent');await regler('cd_re',50);await p.evaluate(()=>{const e=$('e_f');e.value='8';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});await pause();r=await p.evaluate(()=>__c('a'));
ok('largeur changée à la main : le cadre choisi suit',Math.abs(r.larg-.66)<.01&&r.cd.t==='louis15'&&r.cd.fi==='argent'&&r.cd.re===50,r);
await p.evaluate(()=>{$('e_cp').click();select(__t('b'));$('e_pp').click()});await pause();r=await p.evaluate(()=>[__c('a').cd,__c('b').cd]);ok('copier, coller : le cadre suit',JSON.stringify(r[0])===JSON.stringify(r[1])&&!!r[1],r);
await choisir('');await pause();r=await p.evaluate(()=>[__c('a').cd,__c('b')]);ok('retour au cadre simple, sans toucher l’autre tableau',!!r[0]&&!r[1].cd&&r[1].mat==='m',r);
await choisir('caisse');await p.evaluate(()=>$('cd_tous').click());await pause();r=await p.evaluate(()=>['a','b','c'].map(i=>__c(i).cd?.t));ok('un bouton met le cadre à tous les tableaux',r.every(x=>x==='caisse'),r);
/* chaque modèle, et rien qui s'accumule */
r=await p.evaluate(async()=>{const k=__t('a'),mal=[];const un=()=>{for(const m of MODULES.MODELES_CADRES){k.cd={t:m.cle};k.f=m.f;k.t=m.t;buildWorks();const c=__c('a');if(c.mat!=='cadre'||Math.abs(c.larg-(.5+m.f/50))>.01||!(-c.toile<m.t/100))mal.push([m.cle,c.larg,c.toile])}};un();await new Promise(r=>setTimeout(r,80));const n=[scene.materials.length,scene.textures.length,scene.meshes.length];un();await new Promise(r=>setTimeout(r,80));return {mal,n,p:[scene.materials.length,scene.textures.length,scene.meshes.length]}});
ok('les 20 modèles à leur taille, toile au fond de la moulure',!r.mal.length,r.mal);ok('deux tours des 20 modèles : ni matière, ni image, ni pièce qui s’accumule',r.p.every((v,i)=>v<=r.n[i]),[r.n,r.p]);
await p.evaluate(()=>{__t('a').cd={t:'oves',fi:'argentanc',rf:150,br:40,pa:90,re:120};__t('b').cd={t:'futur'};__t('c').cd={t:'jonc',rf:'x',br:900};});
r=await p.evaluate(()=>{const L=JSON.parse(JSON.stringify(EXPO.tableaux,(c,v)=>c==='_r'?undefined:v));loadProject({S:JSON.parse(JSON.stringify(S)),works:L,chairs:[],blocks:[],texts:[]});return ['a','b','c'].map(__c)});
ok('projet rouvert : réglages gardés, modèle inconnu montré en cadre simple, valeurs fausses ramenées',JSON.stringify(r[0].cd)==='{"t":"oves","fi":"argentanc","rf":150,"br":40,"pa":90,"re":120}'&&r[1].mat==='m'&&r[1].cd.t==='futur'&&r[2].cd.br===100&&!('rf' in r[2].cd),r.map(x=>x.cd));
ok('aucune erreur dans la page',!errs.length,errs);await b.close()})();

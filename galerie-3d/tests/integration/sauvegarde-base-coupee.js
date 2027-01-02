// Usage : node integration/sauvegarde-base-coupee.js ../index.html
// Base de sauvegarde du navigateur coupée (appareil mis en veille) ou illisible à l'ouverture : on rouvre la base, et rien de ce qui s'y trouve n'est écrasé
const {ok,ouvrir,pret}=require('../outils');
(async()=>{const {b,p}=await ouvrir(process.argv[2],{viewport:{width:700,height:460},dialogues:true});
const pretAuto=()=>p.waitForFunction(()=>window._autoSave&&_autoSave.state().ready,null,{timeout:60000});await pretAuto();
/* la coupure : chaque base ouverte est notée, puis fermée sans prévenir la page */
await p.addInitScript(()=>{const t=IDBDatabase.prototype.transaction;window.__bases=new Set();
  IDBDatabase.prototype.transaction=function(...a){__bases.add(this);if(sessionStorage.__lecture==='non'&&(a[1]||'readonly')==='readonly')throw new DOMException('coupée','InvalidStateError');return t.apply(this,a)};
  window.__durable=0;if(navigator.storage)navigator.storage.persist=async()=>{window.__durable++;return true}});
const rouvrir=async()=>{await p.reload();await pret(p);await p.waitForTimeout(1000)},ecrire=t=>p.evaluate(async t=>{S.title=t;await _autoSave.tick(true)},t);
await rouvrir();await pretAuto();await ecrire('Premier travail');
const r=await p.evaluate(async()=>{__bases.forEach(d=>d.close());const n=__bases.size;S.title='Après la coupure';await _autoSave.tick(true);const v=await _autoSave.get();return {n,t:v&&v.j.S.title,local:Object.keys(localStorage).filter(k=>/^g3dAuto/.test(k)),d:__durable}});
ok('connexion coupée : la base est rouverte et la sauvegarde continue',r.n>0&&r.t==='Après la coupure'&&!r.local.length,r);
ok('le stockage durable est demandé une fois, à la première sauvegarde d’un travail modifié',r.d===1,r.d);
/* ouverture suivante : la base refuse d'être lue, mais accepte d'écrire */
await p.evaluate(()=>{sessionStorage.__lecture='non'});await rouvrir();await pretAuto();
const dit=await p.evaluate(()=>$('g3dnote')?$('g3dnote').textContent:'');ok('base illisible : l’auteur le sait',/n’a pas pu être lue/.test(dit),dit);
await ecrire('Travail pendant la panne');await p.evaluate(()=>{delete sessionStorage.__lecture});await rouvrir();
await p.waitForSelector('#g3drec',{timeout:60000}).catch(()=>{});const txt=await p.evaluate(()=>$('g3drec')?$('g3drec').textContent:'');
ok('les deux travaux sont proposés ensuite : aucun n’a été écrasé',/« Après la coupure »/.test(txt)&&/« Travail pendant la panne »/.test(txt),txt.slice(0,300));
await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,300));process.exit(1)});

// Usage : node ecran/raccord-mur-toit.js ../index.html
// Raccord mur / toit réglable : il suit la forme du toit tant qu'on n'y touche pas ; joint d'ombre, cornière, trait fin ou aucun ; couleur ; gardé à l'enregistrement
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1100,height:760},pause:300,console:'avert'});
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();
  window.__toit=t=>{$('rft').value=t;$('rft').dispatchEvent(new Event('change',{bubbles:true}))};
  window.__lire=()=>{const m=n=>room.concat(roofN).filter(x=>x.name===n&&!x.isDisposed());const c=m('cornière'),o=m('ombre-haut'),haut=x=>{if(!x)return 0;x.computeWorldMatrix(true);const bb=x.getBoundingInfo().boundingBox;return +(bb.maximumWorld.y-bb.minimumWorld.y).toFixed(4)},
    vu=id=>{const l=$(id).closest('label');return !!l&&!l.hidden&&getComputedStyle(l).display!=='none'};
    return {t:S.roof.t,jt:S.roof.jt,jc:S.roof.jc,champ:$('rjt').value,couleur:$('rjc').value,vuT:vu('rjt'),vuC:vu('rjc'),corniere:c.length,h:haut(c[0]),coul:c[0]&&c[0].material&&c[0].material.albedoColor?c[0].material.albedoColor.toGammaSpace().toHexString().toLowerCase():'',ombre:o.length}};
  window.__choix=v=>{$('rjt').value=v;$('rjt').dispatchEvent(new Event('change',{bubbles:true}))}});
const att=()=>p.waitForTimeout(250);
await p.evaluate(()=>__toit('flat'));await att();let r=await p.evaluate(()=>__lire());
ok('plafond plat, sans réglage : joint d’ombre gris de 1,5 cm et ombre douce',r.champ==='ombre'&&r.couleur==='#4a4a4c'&&r.vuT&&r.vuC&&r.corniere===1&&Math.abs(r.h-.015)<.002&&r.ombre===1&&r.jt===undefined,r);
await p.evaluate(()=>__choix('fin'));await att();r=await p.evaluate(()=>__lire());
ok('« Trait fin » : joint de 6 mm, sans ombre',r.jt==='fin'&&r.corniere===1&&Math.abs(r.h-.006)<.002&&r.ombre===0,r);
await p.evaluate(()=>__choix('corniere'));await att();r=await p.evaluate(()=>__lire());
ok('« Cornière » : 4 cm, avec ombre',r.jt==='corniere'&&Math.abs(r.h-.04)<.002&&r.ombre===1,r);
await p.evaluate(()=>{$('rjc').value='#aa2200';$('rjc').dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(400);r=await p.evaluate(()=>__lire());
ok('couleur du raccord appliquée',r.jc==='#aa2200'&&r.coul==='#aa2200',r);
await p.evaluate(()=>__choix('aucun'));await att();r=await p.evaluate(()=>__lire());
ok('« Aucun » : ni joint ni ombre, couleur masquée',r.jt==='aucun'&&r.corniere===0&&r.ombre===0&&r.vuT&&!r.vuC,r);
await p.evaluate(()=>__toit('gable'));await att();r=await p.evaluate(()=>__lire());
ok('autre forme de toit : le raccord redevient automatique (cornière de la couleur de la structure)',r.t==='gable'&&r.jt===undefined&&r.champ==='corniere'&&r.corniere===1&&r.couleur===r.coul,r);
await p.evaluate(()=>__toit('none'));await att();r=await p.evaluate(()=>__lire());
ok('sans toit : réglage masqué, aucun raccord',!r.vuT&&!r.vuC&&r.corniere===0,r);
r=await p.evaluate(async()=>{S.roof={t:'flat',jt:'fin',jc:'#123456'};buildRoof();const txt=projectText();S.roof={t:'none'};buildRoof();loadProject(JSON.parse(txt));for(let i=0;i<100&&!roofN.length;i++)await new Promise(z=>setTimeout(z,50));await new Promise(z=>setTimeout(z,300));return __lire()});
ok('enregistré puis rouvert : réglage et couleur gardés',r.jt==='fin'&&r.jc==='#123456'&&r.champ==='fin'&&r.coul==='#123456'&&Math.abs(r.h-.006)<.002,r);
r=await p.evaluate(()=>{S.roof={t:'flat',jt:'n’importe quoi',jc:'rouge'};buildRoof();rfVis();return __lire()});
ok('valeurs abîmées dans un fichier : raccord automatique',r.champ==='ombre'&&r.couleur==='#4a4a4c'&&Math.abs(r.h-.015)<.002&&r.ombre===1,r);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

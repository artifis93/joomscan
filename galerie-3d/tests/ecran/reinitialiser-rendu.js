/* Carte « Ambiance & rendu photo » : le bouton Réinitialiser remet les réglages de départ, sans toucher au sol, aux murs ni au toit. */
const {ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:900,height:900}});let ko=0;
const t=(n,ok,d)=>{if(!ok)ko++;console.log((ok?'OK  ':'ÉCHEC ')+n+(ok||d===undefined?'':' : '+JSON.stringify(d)))};
const r=await p.evaluate(async()=>{const att=()=>new Promise(z=>setTimeout(z,250)),lire=()=>({on:$('rzon').checked,q:$('rzq').value,rf:$('rzrf').value,ex:$('rzex').value,cv:$('rzcv').checked,cc:$('rzcc').value,ci:$('rzci').value,expo:+(window._PP?window._PP.imageProcessing.exposure:0).toFixed(2),gorges:scene.meshes.filter(m=>/cove|gorge/i.test(m.name)).length}),
    mettre=(id,v,ev)=>{const e=$(id);if(e.type==='checkbox')e.checked=v;else e.value=v;e.dispatchEvent(new Event(ev,{bubbles:true}))};
  if(mode!=='edit')$('mode').click();rzUI();await att();const depart=lire(),deco=()=>JSON.stringify([S.roof,sf('f').t,sf('f').c,sf(0).t,sf(0).c]);rzAmb('luxe');await att();const decor=deco();
  mettre('rzrf','180','input');mettre('rzex','90','input');mettre('rzq','low','change');mettre('rzcv',true,'change');mettre('rzcc','#ff0000','input');mettre('rzci','150','change');mettre('rzon',false,'change');await att();const change=lire();
  $('rzreset').click();await att();return {depart,change,apres:lire(),meme:decor===deco()}});
t('les réglages ont bien été changés',r.change.rf==='180'&&r.change.q==='low'&&!r.change.on&&r.change.cv,r.change);
t('Réinitialiser : tout revient au départ',JSON.stringify(r.apres)===JSON.stringify(r.depart),r);t('sol, murs et toit gardés',r.meme);t('aucune erreur',!errs.length,errs);
if(process.env.IMG){await p.evaluate(()=>{const s=$('rzcard').closest('section');document.querySelectorAll('#rtabs button').forEach(x=>{if(x.dataset.rt===s.dataset.t)x.click()});$('rzreset').scrollIntoView({block:'end'})});await p.waitForTimeout(400);await p.screenshot({path:process.env.IMG})}
await b.close();process.exit(ko?1:0)})();

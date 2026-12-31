/* Carte « Ambiance & rendu photo » : Réinitialiser revient à la version enregistrée, sans effacer les autres modifications. */
const {ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:900,height:900}});let ko=0;
const t=(n,ok,d)=>{if(!ok)ko++;console.log((ok?'OK  ':'ÉCHEC ')+n+(ok||d===undefined?'':' : '+JSON.stringify(d)))};
await p.waitForFunction(()=>window._autoSave&&_autoSave.state().ready,null,{timeout:60000});
const r=await p.evaluate(async()=>{const att=()=>new Promise(z=>setTimeout(z,250)),mettre=(id,v,ev)=>{const e=$(id);if(e.type==='checkbox')e.checked=v;else e.value=v;e.dispatchEvent(new Event(ev,{bubbles:true}))},
    lire=()=>({on:$('rzon').checked,q:$('rzq').value,rf:$('rzrf').value,ex:$('rzex').value,cv:$('rzcv').checked,cc:$('rzcc').value,ci:$('rzci').value,expo:+(window._PP?window._PP.imageProcessing.exposure:0).toFixed(2)}),
    enregistrer=async()=>{const x=JSON.stringify(projet());APRES.enregistre.forEach(f=>f(x,'Galerie 3D'));await att()},
    casser=()=>{mettre('rzrf','180','input');mettre('rzex','90','input');mettre('rzq','low','change');mettre('rzcc','#ff0000','input');mettre('rzci','150','change');mettre('rzcv',false,'change');mettre('rzon',false,'change')},o={};
  if(mode!=='edit')$('mode').click();rzUI();await att();
  /* version enregistrée : des réglages choisis, différents de ceux de départ */
  mettre('rzrf','60','input');mettre('rzex','150','input');mettre('rzcv',true,'change');mettre('rzcc','#aaccff','input');sf('f').c='#ccbbaa';applyAll();await enregistrer();
  o.voulu=lire();o.net0=!_autoSave.state().dirty;
  casser();await att();o.casse=lire();$('rzreset').click();await att();o.un=lire();o.net1=!_autoSave.state().dirty;
  /* une ambiance change aussi le sol, les murs, le toit et le mobilier */
  const n=chairs.length;rzAmb('luxe');await att();casser();await att();o.ajout=chairs.length-n;$('rzreset').click();await att();o.deux=lire();o.net2=!_autoSave.state().dirty;o.sol=sf('f').c;
  /* sans ambiance, une couleur de mur changée et pas encore enregistrée reste */
  sf(0).c='#123456';applyAll();casser();$('rzreset').click();await att();o.mur=sf(0).c;return o});
const eg=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
t('les réglages ont bien été changés',r.net0&&!eg(r.casse,r.voulu),r);
t('Réinitialiser : réglages de la version enregistrée',eg(r.un,r.voulu)&&r.net1,r);
t('après une ambiance : sol, murs, toit et mobilier reviennent aussi',r.ajout>0&&eg(r.deux,r.voulu)&&r.net2&&r.sol==='#ccbbaa',r);
t('une autre modification non enregistrée n’est pas effacée',r.mur==='#123456',r.mur);t('aucune erreur',!errs.length,errs);
await b.close();process.exit(ko?1:0)})();

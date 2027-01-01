// Menu « Ambiance » : 17 ambiances par famille, chacune appliquée en entier, annulée par « Annuler », et qui ne laisse rien de la précédente.
// Usage : node e2e/ambiances.js ../index.html
const {ouvrir,ok}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:900,height:700},pause:1000});
await p.evaluate(()=>{loadProject({S:{title:'Ambiances'},works:[],chairs:[],blocks:[],texts:[]});if(mode!=='edit')$('mode').click();etapes('surfaces');eng.stopRenderLoop()});await p.waitForTimeout(600);
const menu=await p.evaluate(()=>({n:[...$('rzam').options].filter(o=>o.value).length,noms:new Set([...$('rzam').options].map(o=>o.textContent)).size,familles:[...$('rzam').querySelectorAll('optgroup')].map(g=>g.label),courante:$('rzam').value,tuiles:document.querySelectorAll('[data-rza]').length}));
ok('un seul menu, 17 ambiances rangées par famille, aucune choisie au départ',menu.n===17&&menu.noms===18&&menu.familles.length===4&&menu.courante===''&&!menu.tuiles,menu);
/* choisie dans le menu : chaque réglage est bien celui de l'ambiance */
const tout=await p.evaluate(async()=>{const R={};for(const k of Object.keys(RZA)){const A=RZA[k];$('rzam').value=k;$('rzam').dispatchEvent(new Event('change'));await new Promise(z=>setTimeout(z,160));
  R[k]=[sf('f').t===A.f[0]&&!!MODULES.MOTIFS[A.f[0]],sf(0).t===A.w[0]&&!!MODULES.MOTIFS[A.w[0]],S.roof.t===A.roof,S.roof.lt===A.lt,S.roof.lc===(A.lc||'#fff0d6'),S.ex===(A.ex||1.35),+_PP.imageProcessing.exposure.toFixed(2)===S.ex,S.pb.c===(A.pb||'#d2d2d2'),!!S.cove.on===!!A.cove,$('rzam').value===k,+$('rzex').value===Math.round(S.ex*100)]}return R});
ok('chaque ambiance est appliquée en entier et reste affichée dans le menu',Object.values(tout).every(l=>l.every(Boolean)),Object.fromEntries(Object.entries(tout).filter(([,l])=>l.includes(false))));
/* le résultat ne dépend pas de l'ambiance d'avant */
const suite=await p.evaluate(()=>{const etat=()=>JSON.stringify([S.roof,S.cove.on,S.rf,S.ex,S.pb,sf('f'),sf(0)]);rzAmb('cube');const a=etat();rzAmb('noir');rzAmb('cube');return [a,etat()]});ok('revenir à une ambiance redonne exactement le même décor',suite[0]===suite[1],suite);
/* couleur changée à la main : le menu ne prétend plus que l'ambiance est en place */
ok('réglage changé à la main : plus d’ambiance affichée',await p.evaluate(()=>{sf('f').c='#123456';applyAll();etapes('surfaces');return $('rzam').value===''}));
/* annuler */
await p.evaluate(()=>loadProject({S:{title:'Retour',ex:1.5,pb:{c:'#aabbcc',t:'none'}},SF:{f:{t:'tiles',c:'#ddeeff',z:1}},works:[],chairs:[],blocks:[],texts:[]}));await p.waitForTimeout(2500);
const lire=()=>p.evaluate(()=>{const j=JSON.parse(projectText());return JSON.stringify([j.S.roof??null,j.S.cove??null,j.S.rf??null,j.S.ex,j.S.pb,j.SF.f,j.SF[0]??null,j.chairs.length])});
/* comme l'utilisateur : toucher le menu, puis choisir ; puis la flèche de la barre du haut */
await p.getByText('Murs',{exact:true}).first().click();await p.locator('#rzam').scrollIntoViewIfNeeded({timeout:8000});
const avant=await lire();await p.click('#rzam',{timeout:8000});await p.keyboard.press('Escape');await p.selectOption('#rzam','japon');await p.waitForTimeout(2500);const pendant=await lire();await p.click('#undo',{timeout:8000});await p.waitForTimeout(1500);const apres=await lire();
ok('« Annuler » défait toute l’ambiance d’un coup, meubles compris',avant!==pendant&&apres===avant,{avant,apres});
ok('image : l’exposition affichée est revenue aussi',await p.evaluate(()=>+_PP.imageProcessing.exposure.toFixed(2)===1.5&&$('rzex').value==='150'&&$('rzam').value===''));
ok('aucune erreur',!errs.length,errs.slice(0,3));await b.close()})();

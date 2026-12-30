// Case « Réalisme renforcé » : décochée par défaut, réglages appliqués puis retirés, gardée dans le projet.
// Usage : node ecran/realisme.js ../index.html
const {ouvrir,ok}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:900,height:600},pause:2000});
const lire=()=>p.evaluate(()=>({coche:$('rzrr').checked,soleil:sun.intensity,ambiante:+hemi.intensity.toFixed(3),contraste:_PP.imageProcessing.contrast,rr:S.rr}));
const cocher=v=>p.evaluate(v=>{$('rzrr').checked=v;$('rzrr').onchange({target:$('rzrr')})},v);
const a=await lire();ok('décochée par défaut, rendu inchangé',!a.coche&&a.soleil===.5&&a.contraste===1.18,a);
await cocher(true);const c=await lire();ok('cochée : soleil plus fort, lumière ambiante plus faible, plus de contraste',c.rr===1&&c.soleil===.6&&c.ambiante<a.ambiante&&c.contraste===1.34,c);
await p.evaluate(()=>{$('rzon').checked=false;$('rzon').onchange({target:$('rzon')})});const d=await p.evaluate(()=>({soleil:sun.intensity,grise:$('rzrr').disabled}));ok('« Rendu photo » décoché : sans effet, case grisée',d.soleil===.22&&d.grise,d);
await p.evaluate(()=>{$('rzon').checked=true;$('rzon').onchange({target:$('rzon')})});ok('« Rendu photo » recoché : de nouveau appliqué',(await lire()).soleil===.6);
await cocher(false);const e=await lire();ok('décochée : retour exact au rendu de départ',e.soleil===a.soleil&&e.ambiante===a.ambiante&&e.contraste===a.contraste,e);
ok('aucune erreur',!errs.length,errs.slice(0,3));await b.close()})();

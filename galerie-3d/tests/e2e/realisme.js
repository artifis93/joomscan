// Case « Réalisme renforcé » : cochée dans une exposition neuve et dans un projet enregistré avant elle, décochée si on l'a voulu ; réglages appliqués puis retirés.
// Usage : node e2e/realisme.js ../index.html
const {ouvrir,ok}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:900,height:600},pause:2000});
const lire=()=>p.evaluate(()=>({coche:$('rzrr').checked,soleil:sun.intensity,ambiante:+(hemi.intensity*hemi.diffuse.r).toFixed(3)/* celle que reçoit le sol */,contraste:_PP.imageProcessing.contrast,rr:S.rr}));
const cocher=v=>p.evaluate(v=>{$('rzrr').checked=v;$('rzrr').dispatchEvent(new Event('change',{bubbles:true}))},v);
const n=await lire();ok('exposition neuve : cochée et appliquée',n.coche&&n.rr===1&&n.soleil===1.3&&n.contraste===1.34,n);
await p.evaluate(()=>{$('rzrr').checked=false;$('rzrr').dispatchEvent(new Event('change',{bubbles:true}));rzReset()});const r=await lire();ok('exposition neuve : « Réinitialiser » la recoche',r.coche&&r.soleil===1.3,r);
const ouvre=rr=>p.evaluate(rr=>{loadProject({S:{title:'Ancien',...(rr===undefined?{}:{rr})},works:[],chairs:[],blocks:[],texts:[]})},rr);
await ouvre(1);ok('projet enregistré avec la case cochée : cochée',(await lire()).coche);
await ouvre();const s=await lire();ok('projet enregistré avant ce réglage : cochée et appliquée',s.coche&&s.rr===1&&s.soleil===1.3&&s.contraste===1.34,s);
await ouvre(0);const a=await lire();ok('projet enregistré avec la case décochée : elle le reste, aussi une fois réenregistré',!a.coche&&a.soleil===.5&&a.contraste===1.18&&await p.evaluate(()=>projet().S.rr===0),a);
await cocher(true);const c=await lire();ok('cochée : soleil plus fort, lumière ambiante plus faible, plus de contraste',c.rr===1&&c.soleil===1.3&&c.ambiante<a.ambiante&&c.contraste===1.34,c);
await p.evaluate(()=>{$('rzon').checked=false;$('rzon').onchange({target:$('rzon')})});const d=await p.evaluate(()=>({soleil:sun.intensity,grise:$('rzrr').disabled}));ok('« Rendu photo » décoché : sans effet, case grisée',d.soleil===.22&&d.grise,d);
await p.evaluate(()=>{$('rzon').checked=true;$('rzon').onchange({target:$('rzon')})});ok('« Rendu photo » recoché : de nouveau appliqué',(await lire()).soleil===1.3);
await cocher(false);const e=await lire();ok('décochée : retour exact au rendu de départ',e.soleil===a.soleil&&e.ambiante===a.ambiante&&e.contraste===a.contraste,e);
const matieres=()=>p.evaluate(()=>scene.materials.filter(m=>m instanceof BABYLON.PBRMaterial).map(m=>[m.uniqueId,m.roughness,m.environmentIntensity,m.metallic,m.alpha]));
await p.evaluate(()=>{window.essai=pbr('#888888',.3,1);window.essaiBois=pbr('#8a5a45',.8,0)});const m0=await matieres();await cocher(true);
const p1=await p.evaluate(()=>[+essai.roughness.toFixed(4),+essai.environmentIntensity.toFixed(4),essaiBois.roughness,essaiBois.environmentIntensity]);ok('profils : un métal lisse reflète davantage, le bois ne change pas',p1[0]===.255&&p1[1]===1.35&&p1[2]===.8&&p1[3]===1,p1);
const p2=await p.evaluate(()=>{const n=pbr('#888888',.3,1);scene.render();const r=+n.roughness.toFixed(4);n.dispose();return r});ok('profils : une matière créée après coup le reçoit à l’image suivante',p2===.255,p2);
await cocher(false);const m1=await matieres();ok('profils : décochée, toutes les matières reviennent à leurs valeurs',JSON.stringify(m0)===JSON.stringify(m1),m0.length);
// la porte change de matière avec son style : le réglage suit, et décocher redonne les valeurs de la nouvelle matière
const porte=t=>p.evaluate(t=>{sf('d').t=t;applySurf('d');scene.render();return [+doorM.roughness.toFixed(4),+doorM.environmentIntensity.toFixed(4),PROFILS.a(doorM)]},t);
const e0=await p.evaluate(()=>doorM.environmentIntensity);await porte('metal');await cocher(true);await p.evaluate(()=>scene.render());
const pm=await porte('metal'),pb=await porte('wood');ok('profils : la porte passée en bois perd le réglage du métal',pm[2]&&!pb[2]&&pb[0]===.55&&pb[1]===+e0.toFixed(4),{pm,pb,e0});
await porte('metal');await cocher(false);const pf=await porte('metal');ok('profils : porte métal, case décochée : valeurs de la matière',pf[0]===.4&&pf[1]===+e0.toFixed(4)&&!pf[2],pf);
ok('aucune erreur',!errs.length,errs.slice(0,3));await b.close()})();

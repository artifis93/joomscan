// Ouvrir un projet au doigt, en format téléphone : menu à trois traits, choix du fichier (même sans nom en .json), puis « Dernier projet » après rechargement.
// Usage : node e2e/ouvrir-telephone.js ../index.html
const {ouvrir,ok}=require('../outils'),fs=require('fs'),path=require('path');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:390,height:844},tactile:true});
const pret=()=>p.waitForFunction(()=>window._autoSave&&_autoSave.state().ready,null,{timeout:60000}),menu=async id=>{await p.evaluate(()=>eng.stopRenderLoop());await p.locator('#mhb').tap();await p.locator(id).tap()};
const lu=t=>p.waitForFunction(t=>S.title===t,t,{timeout:30000}).then(()=>true,()=>false),projet=fs.readFileSync(path.join(__dirname,'../projets-anciens/v190.json'));
await pret();
const choix=p.waitForEvent('filechooser');await menu('#op');const c=await choix;
ok('le choix du fichier ne grise rien',!await c.element().getAttribute('accept'));
await c.setFiles({name:'mon projet.json.txt',mimeType:'text/plain',buffer:projet});ok('un projet s’ouvre, même rangé sous un autre type de fichier',await lu('Projet v190'));
await p.waitForTimeout(900);await p.reload();await pret();await menu('#opd');ok('« Dernier projet » le rouvre après rechargement',await lu('Projet v190'));
ok('aucune erreur',!errs.length,errs.slice(0,3));await b.close()})();

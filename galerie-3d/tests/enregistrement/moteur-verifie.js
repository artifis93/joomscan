// Usage : node enregistrement/moteur-verifie.js ../index.html
// Moteur 3D : un fichier modifié est refusé et le site suivant prend le relais ; l'empreinte écrite dans la page est bien celle du fichier
const {ok,ouvrir,BJS}=require('../outils');const crypto=require('crypto'),fs=require('fs'),path=require('path');
(async()=>{const f=path.resolve(process.argv[2]),src=fs.readFileSync(f,'utf8'),emp='sha512-'+crypto.createHash('sha512').update(BJS).digest('base64');ok('empreinte de la page : celle de Babylon.js 6.49.0',src.includes("SCEAU='"+emp+"'"));
const {b,p}=await ouvrir(f,{viewport:{width:700,height:460},charger:false});const vus=[];
await p.route('**/babylon.js',r=>{const h=new URL(r.request().url()).hostname;vus.push(h);r.fulfill({body:vus.length===1?'window.__PIRATE=1;'+BJS:BJS,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}})});
await p.goto('file://'+f);const va=await p.waitForFunction(()=>typeof scene!=='undefined'&&document.getElementById('ldr')?.classList.contains('out'),null,{timeout:60000}).then(()=>true,()=>false);const s=await p.evaluate(()=>({pirate:!!window.__PIRATE,version:BABYLON.Engine.Version}));
ok('fichier modifié sur le premier site : pas exécuté, le deuxième site prend le relais',va&&!s.pirate&&vus.length===2&&vus[0]!==vus[1]&&s.version==='6.49.0',{vus,...s});await b.close()})();

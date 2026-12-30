// Usage : node enregistrement/moteur-verifie.js ../index.html
// Moteur 3D : il est dans la page, à l'octet près, avec le lecteur de formes 3D, et rien n'est demandé à internet.
// Galerie publiée dont le dossier moteur/ manque : un site de secours prend le relais, et un fichier modifié est refusé
const {ok,ouvrir,pret,sansMoteur,BJS}=require('../outils');const crypto=require('crypto'),fs=require('fs'),path=require('path');
const sceau=x=>'sha512-'+crypto.createHash('sha512').update(x).digest('base64');
(async()=>{const f=path.resolve(process.argv[2]),src=fs.readFileSync(f,'utf8'),bloc=id=>(src.match(new RegExp('<script id="'+id+'"[^>]*>([\\s\\S]*?)</script>'))||[])[1]||'';
ok('empreinte de la page : celle de Babylon.js 9.40.0',src.includes("SCEAU='"+sceau(BJS)+"'"));
ok('moteur écrit dans la page : le fichier officiel, à l’octet près',bloc('moteur3d')===BJS.toString('utf8'),bloc('moteur3d').length);
const lec=bloc('lecteur3d');ok('lecteur de formes 3D écrit dans la page : celui dont l’empreinte est dans le code',lec.length>1e5&&[`'${sceau(lec)}'`,`"${sceau(lec)}"`].some(e=>src.includes(e))/* page compactée : le compactage change les guillemets et les noms */,lec.length);
/* sans réseau : tout ce qui n'est pas la page elle-même est noté et refusé */
{const {b,p,errs}=await ouvrir(f,{viewport:{width:700,height:460},charger:false,console:'avert'});const vus=[];await p.route(/^https?:/,r=>{vus.push(r.request().url());r.abort()});await p.goto('file://'+f);await pret(p);
const tri={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],buffers:[{byteLength:36,uri:'data:application/octet-stream;base64,'+Buffer.from(new Float32Array([0,0,0,1,0,0,0,1,0]).buffer).toString('base64')}],bufferViews:[{buffer:0,byteLength:36}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,1,0]}]};
const s=await p.evaluate(async g=>{const c={mx:'gltf',mdl:'data:application/octet-stream;base64,'+btoa(g)},n=new BABYLON.TransformNode('essai',scene);const pose=await m3Load(c),m=pose(n);const r={sommets:m.reduce((a,x)=>a+x.getTotalVertices(),0),version:BABYLON.Engine.Version};n.dispose();return r},JSON.stringify(tri)).catch(e=>({err:e.message}));
ok('sans internet : la galerie s’ouvre et une forme glTF se charge',s.version==='9.40.0'&&s.sommets===3,s);ok('… sans une seule demande à un autre site',!vus.length,vus);ok('… et sans erreur',!errs.length,errs);await b.close()}
/* galerie publiée, dossier moteur/ oublié */
const page=sansMoteur(src).replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="g3d-visiteur" content="1">');
const {b,p}=await ouvrir(f,{viewport:{width:700,height:460},charger:false});const vus=[];
await p.route('http://galerie.test/**',q=>/index/.test(q.request().url())?q.fulfill({body:page,contentType:'text/html; charset=utf-8'}):/expo\.json/.test(q.request().url())?q.fulfill({body:JSON.stringify({S:{title:'Été'},works:[],chairs:[],blocks:[],texts:[]})}):q.fulfill({status:404,body:''}));
await p.route('**/babylon.js',r=>{const h=new URL(r.request().url()).hostname;vus.push(h);r.fulfill({body:vus.length===1?'window.__PIRATE=1;'+BJS:BJS,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}})});
await p.goto('http://galerie.test/index.html');const va=await p.waitForFunction(()=>typeof scene!=='undefined'&&document.getElementById('ldr')?.classList.contains('out'),null,{timeout:60000}).then(()=>true,()=>false);const s=await p.evaluate(()=>({pirate:!!window.__PIRATE,version:BABYLON.Engine.Version}));
ok('dossier moteur/ absent, fichier modifié sur le premier site : pas exécuté, le deuxième site prend le relais',va&&!s.pirate&&vus.length===2&&vus[0]!==vus[1]&&s.version==='9.40.0',{vus,...s});await b.close()})();

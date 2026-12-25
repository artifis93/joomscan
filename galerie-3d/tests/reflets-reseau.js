// Usage : node reflets-reseau.js ../index.html
// Fichier de reflets en ligne : téléchargé une fois, posé avant l'ouverture ; s'il est en retard, plus rien ne change en cours de visite. Carte graphique interrompue : dit à l'écran, puis image retrouvée à l'identique
const {ok,ouvrir,pret}=require('./outils');const path=require('path');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:640,height:420},charger:false,console:'avert'});let mode='absent',n=0,lacher=null,env=null;
await p.route(/environmentSpecular/,async r=>{n++;if(mode==='absent')return r.abort();if(mode==='retard')await new Promise(z=>lacher=z);r.fulfill({body:env,headers:{'access-control-allow-origin':'*'}}).catch(()=>{})});
const aller=async()=>{n=0;await p.goto('file://'+path.resolve(process.argv[2]));await pret(p);await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000})};
const image=()=>p.evaluate(async()=>{eng.stopRenderLoop();for(let i=0;i<14;i++){eng.beginFrame();scene.render();eng.endFrame();await new Promise(r=>setTimeout(r,10))}const d=await eng.readPixels(0,0,eng.getRenderWidth(),eng.getRenderHeight()),a=new Uint8Array(d.buffer.slice(0)),v=window.__av;window.__av=a;let e=0;if(v)for(let i=0;i<a.length;i++)if(Math.abs(a[i]-v[i])>3)e++;return {env:scene.environmentTexture===(RZ.probe&&RZ.probe.cubeTexture)?'salle':scene.environmentTexture?'fichier':'rien',force:scene.environmentIntensity,ecart:v?e/a.length:null}});
await aller();const a=await image();ok('hors ligne : la salle captée sert de reflets',a.env==='salle'&&a.force===.6,a);
/* un vrai fichier .env, fabriqué à partir de la salle captée */
env=Buffer.from(await p.evaluate(async()=>{const x=await BABYLON.EnvironmentTextureTools.CreateEnvTextureAsync(RZ.probe.cubeTexture);let s='';const u=new Uint8Array(x);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)}),'base64');
mode='bon';await aller();const c=await image();ok('en ligne : fichier posé avant l’ouverture, téléchargé une seule fois',c.env==='fichier'&&c.force===.35&&n===1,{...c,telechargements:n,octets:env.length});
const g=await p.evaluate(async()=>{const x=eng._gl.getExtension('WEBGL_lose_context'),t=()=>(document.getElementById('g3dnote')||{}).textContent||'',w=ms=>new Promise(z=>setTimeout(z,ms));x.loseContext();await w(600);const pendant=t();x.restoreContext();await w(3500);return {pendant,apres:t(),compte:signale.nb['carte graphique interrompue'],video:signale.nb['lecture de la vidéo']}});
ok('carte graphique interrompue : dit à l’écran, compté à part de la vidéo',/interrompu/.test(g.pendant)&&/revenu/.test(g.apres)&&g.compte===1&&!g.video,g);
const d=await image();ok('au retour : reflets et image identiques',d.env==='fichier'&&d.ecart<.001,d);
mode='retard';await aller();const e=await image();lacher&&lacher();await p.waitForTimeout(2500);const f=await image();ok('fichier en retard : rien ne change en cours de visite',!!lacher&&e.env==='salle'&&f.env==='salle'&&f.force===e.force&&f.ecart<.001,{e,f});
const q=errs.filter(x=>!/carte graphique interrompue|webglcontextlost|context (lost|restored)/i.test(x));ok('aucune autre erreur',!q.length,q);await b.close()})();

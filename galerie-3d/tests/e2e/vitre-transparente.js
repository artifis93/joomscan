// Usage : node e2e/vitre-transparente.js ../index.html [image.png]
// Fenêtres : le réglage « Transparence » éclaircit la vitre, garde des reflets, et s'enregistre.
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:900,height:600},pause:2500});
const vitre=()=>p.evaluate(()=>{const m=scene.meshes.find(x=>x.material&&/^wgl/.test(x.material.name)&&x.isEnabled());return m?{nom:m.material.name,alpha:+m.material.alpha.toFixed(3),refl:m.material.environmentIntensity||0}:null});
const regler=v=>p.evaluate(v=>{const e=document.getElementById('fwt');e.value=v;e.dispatchEvent(new Event('change'))},String(v));
await p.evaluate(()=>document.getElementById('fwadd').click());await p.waitForTimeout(1500);
ok('fenêtre neuve : transparente d’office (90 %), pas blanche',(await vitre())?.nom==='wglm'&&await p.evaluate(()=>S.win[0].tr===90&&document.getElementById('fwt').value==='90'));
await regler(0);await p.waitForTimeout(1000);
const av=await vitre();ok('transparence 0 : vitre d’origine',av&&av.nom==='wgl'&&await p.evaluate(()=>S.win[0].tr===0&&document.getElementById('fwt').value==='0'),av);
await regler(90);await p.waitForTimeout(1500);const ap=await vitre();
ok('transparence 90 % : vitre claire à miroir',ap&&ap.nom==='wglm',ap);
const f=await p.evaluate(()=>{const m=scene.meshes.find(x=>x.material&&x.material.name==='wglm').material,o=m.opacityFresnelParameters;return {face:o.rightColor.r,rasant:o.leftColor.r,voile:m.emissiveColor.g,refl:!!m.reflectionTexture}});
ok('pas de voile blanc à 90 % ; reflet bien visible de face, plus fort en biais',f.refl&&f.voile<.02&&f.face>.3&&f.face<.5&&f.rasant>.8,f);
/* on voit vraiment à travers : un panneau noir posé dehors assombrit la vitre */
const clarte=()=>p.evaluate(()=>new Promise(fin=>scene.onAfterRenderObservable.addOnce(()=>{const v=scene.meshes.find(x=>x.material&&x.material.name==='wglm'),w=eng.getRenderWidth(),H=eng.getRenderHeight(),a=BABYLON.Vector3.Project(v.getBoundingInfo().boundingBox.centerWorld,BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(w,H)),px=new Uint8Array(4);
  eng._gl.readPixels(Math.round(a.x),Math.round(H-a.y),1,1,eng._gl.RGBA,eng._gl.UNSIGNED_BYTE,px);fin(px[1])})));
await p.evaluate(()=>{const w=GE.WIN[0],e=GE.E[w.wall],x=e.m[0]+e.d[0]*w.a,z=e.m[1]+e.d[1]*w.a,s=inRoom(x+e.n[0],z+e.n[1])?1:-1;goal=null;goalYaw=null;cam.position.set(x+e.n[0]*s*2+e.d[0]*.4,w.y,z+e.n[1]*s*2+e.d[1]*.4);cam.rotation.set(0,Math.atan2(x-cam.position.x,z-cam.position.z),0);viewY=w.y;viewPitch=0;
  window.PAN=BABYLON.MeshBuilder.CreateBox('dehors',{size:4},scene);PAN.position.set(x-e.n[0]*s*4,w.y,z-e.n[1]*s*4);const m=PAN.material=new BABYLON.StandardMaterial('noir',scene);m.disableLighting=true;m.emissiveColor=m.diffuseColor=BABYLON.Color3.Black();PAN.setEnabled(false)});
await p.waitForTimeout(2500);const vide=await clarte();await p.evaluate(()=>PAN.setEnabled(true));await p.waitForTimeout(1500);const plein=await clarte();await p.evaluate(()=>{PAN.material.dispose();PAN.dispose()});
ok('on voit à travers la vitre : un panneau noir placé dehors assombrit nettement la vitre',vide>120&&plein<vide-60,{vide,plein});
let info;ok('reflet net : image du miroir à la résolution de l’écran, contours lissés',await p.evaluate(()=>{const t=scene.textures.find(t=>t.name==='wmir');return {miroir:t.getSize().width,ecran:eng.getRenderWidth(),lissage:t.samples,q:DEVQ()}}).then(r=>{info=r;return Math.abs(r.miroir-r.ecran)<=1&&r.lissage===4}),info);
ok('reflet encore lissé après un changement de taille de la fenêtre',await p.evaluate(()=>{const t=scene.textures.find(t=>t.name==='wmir');t.resize({width:400,height:300});eng.resize(true);eng.onResizeObservable.notifyObservers(eng);return {l:t.samples,w:t.getSize().width,e:eng.getRenderWidth()}}).then(r=>{info=r;return r.l===4&&Math.abs(r.w-r.e)<=1}),info);
const miroirs=()=>p.evaluate(()=>scene.textures.filter(t=>t.name==='wmir').length);
ok('transparence : un miroir en direct pour cette vitre',await miroirs()===1,await miroirs());
await p.evaluate(()=>{for(let i=0;i<4;i++)buildRoom()});await p.waitForTimeout(800);ok('salle reconstruite quatre fois : toujours un seul miroir',await miroirs()===1,await miroirs());
await regler(250);await p.waitForTimeout(800);ok('valeur limitée à 100',await p.evaluate(()=>S.win[0].tr===100));
ok('enregistrée dans le projet',await p.evaluate(()=>/"tr":100/.test(projectText())));
await regler(0);await p.waitForTimeout(1000);const re=await vitre();ok('retour à 0 : vitre d’origine',re&&re.nom==='wgl'&&re.alpha===av.alpha,re);
ok('retour à 0 : miroir libéré',await miroirs()===0,await miroirs());
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

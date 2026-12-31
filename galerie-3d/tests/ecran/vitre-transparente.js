// Usage : node ecran/vitre-transparente.js ../index.html [image.png]
// Fenêtres : le réglage « Transparence » éclaircit la vitre, garde des reflets, et s'enregistre.
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:900,height:600},pause:2500});
const vitre=()=>p.evaluate(()=>{const m=scene.meshes.find(x=>x.material&&/^wgl/.test(x.material.name)&&x.isEnabled());return m?{nom:m.material.name,alpha:+m.material.alpha.toFixed(3),refl:m.material.environmentIntensity||0}:null});
const regler=v=>p.evaluate(v=>{const e=document.getElementById('fwt');e.value=v;e.dispatchEvent(new Event('change'))},String(v));
await p.evaluate(()=>document.getElementById('fwadd').click());await p.waitForTimeout(1500);
const av=await vitre();ok('fenêtre neuve : vitre d’origine (transparence 0)',av&&av.nom==='wgl'&&await p.evaluate(()=>S.win[0].tr===0&&document.getElementById('fwt').value==='0'),av);
await regler(90);await p.waitForTimeout(1500);const ap=await vitre();
ok('transparence 90 % : vitre claire à miroir',ap&&ap.nom==='wglm',ap);
const f=await p.evaluate(()=>{const m=scene.meshes.find(x=>x.material&&x.material.name==='wglm').material,o=m.opacityFresnelParameters;return {face:o.rightColor.r,rasant:o.leftColor.r,refl:!!m.reflectionTexture}});
ok('reflet : faible de face (voile et reflet sous 30 %), fort en biais',f.refl&&f.face<.3&&f.rasant>.8,f);
let info;ok('reflet net : image du miroir à la résolution de l’écran, contours lissés',await p.evaluate(()=>{const t=scene.textures.find(t=>t.name==='wmir');return {miroir:t.getSize().width,ecran:eng.getRenderWidth(),lissage:t.samples,q:DEVQ()}}).then(r=>{info=r;return Math.abs(r.miroir-r.ecran)<=1&&r.lissage===4}),info);
const miroirs=()=>p.evaluate(()=>scene.textures.filter(t=>t.name==='wmir').length);
ok('transparence : un miroir en direct pour cette vitre',await miroirs()===1,await miroirs());
await p.evaluate(()=>{for(let i=0;i<4;i++)buildRoom()});await p.waitForTimeout(800);ok('salle reconstruite quatre fois : toujours un seul miroir',await miroirs()===1,await miroirs());
await regler(250);await p.waitForTimeout(800);ok('valeur limitée à 100',await p.evaluate(()=>S.win[0].tr===100));
ok('enregistrée dans le projet',await p.evaluate(()=>/"tr":100/.test(projectText())));
await regler(0);await p.waitForTimeout(1000);const re=await vitre();ok('retour à 0 : vitre d’origine',re&&re.nom==='wgl'&&re.alpha===av.alpha,re);
ok('retour à 0 : miroir libéré',await miroirs()===0,await miroirs());
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

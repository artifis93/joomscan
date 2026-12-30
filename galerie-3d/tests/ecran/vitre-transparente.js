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
const miroirs=()=>p.evaluate(()=>scene.textures.filter(t=>t.name==='wmir').length);
ok('transparence : un miroir en direct pour cette vitre',await miroirs()===1,await miroirs());
await p.evaluate(()=>{for(let i=0;i<4;i++)buildRoom()});await p.waitForTimeout(800);ok('salle reconstruite quatre fois : toujours un seul miroir',await miroirs()===1,await miroirs());
/* on voit vraiment à travers : masquer le décor du dehors doit changer l'image au milieu d'un vantail */
const pixel=async visible=>{await p.evaluate(v=>{const d=scene.meshes.find(x=>x.material&&x.material.name==='wext');d.setEnabled(v);const w=GE.WIN[0],e=GE.E[w.wall];let nx=e.n[0],nz=e.n[1];const x=e.m[0]+e.d[0]*w.a,z=e.m[1]+e.d[1]*w.a;if(!inRoom(x+nx,z+nz)){nx=-nx;nz=-nz}
    const cx=x+e.d[0]*.35+nx*1.6,cz=z+e.d[1]*.35+nz*1.6;cam.position.set(cx,w.y,cz);cam.rotation.set(0,Math.atan2(-nx,-nz),0);goal=null;goalYaw=null;viewY=w.y;viewPitch=0},visible);await p.waitForTimeout(4000);
  const png=(await p.screenshot({clip:{x:440,y:300,width:20,height:20}})).toString('base64');return p.evaluate(async d=>{const i=new Image();i.src='data:image/png;base64,'+d;await i.decode();const c=document.createElement('canvas');c.width=c.height=20;const g=c.getContext('2d');g.drawImage(i,0,0);const q=g.getImageData(0,0,20,20).data;let s=[0,0,0];for(let k=0;k<q.length;k+=4)for(let j=0;j<3;j++)s[j]+=q[k+j]/400;return s.map(Math.round)},png)};
const avec=await pixel(true),sans=await pixel(false),ecart=avec.reduce((t,v,i)=>t+Math.abs(v-sans[i]),0);ok('on voit dehors à travers la vitre claire',ecart>25,{avec,sans});await p.evaluate(()=>buildRoom());await p.waitForTimeout(800);
await regler(250);await p.waitForTimeout(800);ok('valeur limitée à 100',await p.evaluate(()=>S.win[0].tr===100));
ok('enregistrée dans le projet',await p.evaluate(()=>/"tr":100/.test(projectText())));
await regler(0);await p.waitForTimeout(1000);const re=await vitre();ok('retour à 0 : vitre d’origine',re&&re.nom==='wgl'&&re.alpha===av.alpha,re);
ok('retour à 0 : miroir libéré',await miroirs()===0,await miroirs());
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

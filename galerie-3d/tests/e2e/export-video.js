// Usage : node e2e/export-video.js ../index.html
// Fichier › Exporter en vidéo : la fenêtre, la durée prévue, les réglages gardés, puis une vraie vidéo (toute petite : rendu logiciel lent)
const {ok,ouvrir,nonVerifie}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1280,height:820},pause:300,console:'avert'});
const imgs=await p.evaluate(()=>['#b33','#36c'].map(c=>{const k=document.createElement('canvas');k.width=400;k.height=300;const x=k.getContext('2d');x.fillStyle=c;x.fillRect(0,0,400,300);return k.toDataURL().split(',')[1]}));
await p.setInputFiles('#f',imgs.map((d,i)=>({name:'t'+(i+1)+'.png',mimeType:'image/png',buffer:Buffer.from(d,'base64')})));await p.waitForFunction(()=>works.length===2&&works.every(k=>k.wall>=0),null,{timeout:120000});
/* depuis le mode édition : on doit y revenir */
await p.evaluate(()=>{if(mode!=='edit')$('mode').click()});await p.waitForTimeout(500);
const avant=await p.evaluate(()=>({mode,w:eng.getRenderWidth(),h:eng.getRenderHeight(),menu:!!$('vid')}));
await p.evaluate(()=>$('vid').click());await p.waitForSelector('#vdm');
const d1=await p.evaluate(()=>videoPreparer().M.duree);
await p.click('#vdm nav [data-o="visite"]');await p.fill('#vd_p table input[type=number]','20');await p.press('#vd_p table input[type=number]','Tab');await p.waitForTimeout(500);
const d2=await p.evaluate(()=>videoPreparer().M.duree);
ok('menu Fichier › Exporter en vidéo : la fenêtre donne la durée prévue',avant.menu&&d1>10&&/Durée prévue : \d+ min \d\d s/.test(await p.textContent('#vd_total')),d1);
ok('temps d’un tableau réglé dans le tableau : la durée suit, et il est enregistré et relu',Math.abs(d2-d1-14)<.01&&await p.evaluate(()=>works[0].tps===20&&MODULES.lireFormat(JSON.parse(projectText()),{S,SF,chairs}).works[0].tps===20&&!!MODULES.lireFormat(JSON.parse(projectText()),{S,SF,chairs}).S.video),d2-d1);
await p.click('#vdm nav [data-o="format"]');await p.selectOption('#vd_p select','vertical');await p.waitForTimeout(500);
const v=await p.evaluate(()=>({w:$('vd_c').width,h:$('vd_c').height,texte:$('vd_p').textContent}));
ok('format vertical choisi : l’aperçu passe en hauteur, avec une explication',v.h>v.w&&/en hauteur/.test(v.texte),[v.w,v.h]);
await p.click('#vdm nav [data-o="debut"]');await p.click('#vd_p .vplus');await p.fill('#vd_p fieldset:nth-of-type(2) input[type=text]','Vernissage');await p.press('#vd_p fieldset:nth-of-type(2) input[type=text]','Tab');await p.waitForTimeout(300);
ok('un carton ajouté au générique est gardé avec l’exposition',await p.evaluate(()=>S.video.gen.length===2&&S.video.gen[1].titre==='Vernissage'));
await p.click('#vdm nav [data-o="aide"]');
ok('publication : description avec chapitres et aide YouTube',await p.evaluate(()=>/0:00 Générique/.test($('vd_desc').value)&&/YouTube/.test($('vd_p').textContent)));
/* une vraie vidéo, réduite au minimum */
await p.evaluate(()=>{Object.assign(MODULES.DESTINATIONS.leger,{w:160,h:90,debit:4e5});S.video.dest='leger';S.video.duree=1;S.video.vitesse='rapide';S.video.exclus=[works[1].id];delete works[0].tps;S.video.gen=[{titre:'A',duree:1,fond:'noir'}];S.video.fin=[{titre:'Fin',duree:1,fond:'noir'}]});
if(!await p.evaluate(async()=>(await MODULES.codecsPossibles(MODULES.DESTINATIONS.leger,signale)).length>0))nonVerifie('création du fichier vidéo','ce navigateur ne sait pas encoder de vidéo');
else{/* tailles des cartes d'ombre avant le calcul, et la plus grande atteinte pendant */await p.evaluate(()=>{const c=()=>[sunSG,...gens].map(g=>g.mapSize);window._cartes={avant:c(),max:c()};window._cartes.t=setInterval(()=>c().forEach((v,i)=>{_cartes.max[i]=Math.max(_cartes.max[i]||0,v)}),20)});
  await p.click('#vdm nav [data-o="creer"]');await p.click('#vd_go');await p.waitForFunction(()=>VID.resultat||/pas pu/.test($('vd_etat').textContent),null,{timeout:600000,polling:1000});
  const r=await p.evaluate(async()=>{if(!VID.resultat)return {etat:$('vd_etat').textContent};const v=document.createElement('video');v.muted=true;v.src=URL.createObjectURL(VID.resultat.blob);await new Promise((a,z)=>{v.onloadedmetadata=a;v.onerror=z});
    return {d:v.duration,w:v.videoWidth,h:v.videoHeight,prevu:videoPreparer().M.duree,bouton:!$('vd_sv').hidden,gens:[sunSG,...gens].map(g=>g.mapSize),cartes:(clearInterval(_cartes.t),_cartes)}});
  ok('fichier .mp4 lisible, à la bonne taille et de la durée prévue, avec le bouton pour l’enregistrer',r.w===160&&r.h===90&&Math.abs(r.d-r.prevu)<.2&&r.bouton,r);
  ok('pendant le calcul : cartes d’ombre deux fois plus fines',r.cartes.max.every((v,i)=>v===r.cartes.avant[i]*2),r.cartes);
  ok('après le calcul : ombres remises comme avant',r.gens.length>1&&JSON.stringify(r.gens)===JSON.stringify(r.cartes.avant),r.gens)}
await p.click('#vd_x');await p.waitForTimeout(500);
const apres=await p.evaluate(()=>({mode,w:eng.getRenderWidth(),h:eng.getRenderHeight(),fen:!!$('vdm')}));
ok('fenêtre fermée : la galerie retrouve son mode et sa taille d’image',!apres.fen&&apres.mode===avant.mode&&Math.abs(apres.w-avant.w)<3&&Math.abs(apres.h-avant.h)<3,{avant,apres});
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,400));process.exit(1)});

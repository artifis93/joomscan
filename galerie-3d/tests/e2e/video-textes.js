// Usage : node e2e/video-textes.js ../index.html
// Exporter en vidéo : les polices écrites dans la page, les logos (SVG, PNG, AI), le style des textes, les tableaux dans le fil
const {ok,ouvrir}=require('../outils');
/* un petit fichier .ai « compatible PDF » : un carré rouge au milieu d’une page plus grande */
const fichierAI=()=>{const flux='1 0 0 rg 60 60 80 80 re f',objs=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]/Contents 4 0 R>>','<</Length '+flux.length+'>>stream\n'+flux+'\nendstream'];
  let s='%PDF-1.5\n';const pos=objs.map((o,i)=>{const p=s.length;s+=(i+1)+' 0 obj'+o+'endobj\n';return p});const x=s.length;
  s+='xref\n0 5\n0000000000 65535 f \n'+pos.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')+'trailer<</Size 5/Root 1 0 R>>\nstartxref\n'+x+'\n%%EOF';return Buffer.from(s)};
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1400,height:860},pause:300,console:'avert'});
const vus=[];p.on('request',r=>{if(/^https?:/.test(r.url()))vus.push(r.url())});
const imgs=await p.evaluate(()=>['#b33','#36c'].map(c=>{const k=document.createElement('canvas');k.width=400;k.height=300;const x=k.getContext('2d');x.fillStyle=c;x.fillRect(0,0,400,300);return k.toDataURL().split(',')[1]}));
await p.setInputFiles('#f',imgs.map((d,i)=>({name:'t'+(i+1)+'.png',mimeType:'image/png',buffer:Buffer.from(d,'base64')})));await p.waitForFunction(()=>works.length===2&&works.every(k=>k.wall>=0),null,{timeout:120000});
await p.evaluate(()=>videoOuvrir());await p.waitForSelector('#vdm');await p.waitForTimeout(800);
/* « Voir sur un tableau » puis les réglages de la légende, faits à la souris et au clavier */
await p.click('#vdm nav [data-o="textes"]');await p.click('#vd_voir');await p.waitForTimeout(600);
const ou=()=>p.evaluate(()=>{const P=videoPreparer(),I=MODULES.instantVideo(P.M,VID.vu);return {type:I.plan.type,id:I.plan.id,image:$('vd_c').toDataURL()}});
const v1=await ou();await p.click('#vd_voir');await p.waitForTimeout(600);const v2=await ou();
ok('« Voir sur un tableau » montre un tableau, puis le suivant à chaque clic',v1.type==='arret'&&v2.type==='arret'&&v1.id!==v2.id&&v1.image!==v2.image,[v1.type,v1.id,v2.id]);
const champ=nom=>p.locator('#vd_p label.vch:has(> span:text-is("'+nom+'")) > :is(input,select)').first();
await champ('Opacité (%)').fill('100');await p.waitForTimeout(600);const o100=await ou();
await champ('Opacité (%)').fill('10');await p.waitForTimeout(600);const o10=await ou();
ok('opacité du fond : prise en compte dès la saisie, l’aperçu change',await p.evaluate(()=>S.video.leg.opacite===10)&&o100.image!==o10.image);
await champ('Taille (%)').fill('180');await champ('Contour (0 à 10)').fill('5');await champ('Police').selectOption('anton');await p.waitForTimeout(800);
ok('taille, contour et police de la légende pris en compte',await p.evaluate(()=>{const l=S.video.leg;return l.taille===180&&l.contour===5&&l.police==='anton'}),await p.evaluate(()=>S.video.leg));
await p.evaluate(()=>{S.video.leg={police:'',gras:false,taille:100,couleur:'#ffffff',contour:0,contourCouleur:'#000000',cadre:'boite',cadreCouleur:'#0a0b0d',opacite:62,place:'bas-gauche'};videoPage()});
/* polices */
const pol=await p.evaluate(async()=>{const ids=MODULES.POLICES.flatMap(([,L])=>L.map(([id])=>id)).filter(i=>i!=='georgia');await Promise.all(ids.map(videoChargerPolice));
  const c=document.createElement('canvas').getContext('2d'),large=f=>{c.font=f;return c.measureText('Exposition été 2026 — œuvres').width},defaut=large('400 40px monospace')/* pas system-ui : sur certaines machines c’est Inter */;
  return {n:ids.length,absentes:ids.filter(i=>!document.fonts.check(videoFonte(i,false,40))||![...document.fonts].some(f=>f.family.replace(/"/g,'')==='g3dv-'+i&&f.status==='loaded')),pareilles:ids.filter(i=>large(videoFonte(i,false,40))===defaut)}});
ok('21 familles de polices écrites dans la page, toutes chargées et différentes de la police de secours',pol.n===21&&!pol.absentes.length&&!pol.pareilles.length,pol);
await p.click('#vdm nav [data-o="textes"]');await p.selectOption('#vd_p select >> nth=0','montserrat');await p.waitForTimeout(500);
ok('police de la vidéo choisie et gardée avec l’exposition',await p.evaluate(()=>S.video.police==='montserrat'));
/* contour : des points de la couleur demandée apparaissent autour du texte */
const contour=await p.evaluate(()=>{const t=document.createElement('canvas');t.width=640;t.height=360;const c=t.getContext('2d'),verts=e=>{videoCarton(c,640,360,{titre:'Contour',fond:'noir',effet:'aucun',contour:e,contourCouleur:'#00ff00'},.5,4,{},'anton');const d=c.getImageData(0,0,640,360).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+1]>200&&d[i]<80&&d[i+2]<80)n++;return n};return [verts(0),verts(6)]});
ok('contour de texte réglable en épaisseur et en couleur',contour[0]===0&&contour[1]>100,contour);
/* logo au-dessus ou au-dessous du titre */
const rangs=await p.evaluate(()=>{const g=document.createElement('canvas');g.width=g.height=10;const x=g.getContext('2d');x.fillStyle='#00f';x.fillRect(0,0,10,10);
  return ['dessus','dessous'].map(place=>{const t=cnv(640,360),c=t.getContext('2d');videoCarton(c,640,360,{titre:'Titre',fond:'noir',effet:'aucun',logoPlace:place,logoTaille:20},.5,4,{logo:g},'anton');
    const d=c.getImageData(0,0,640,360).data,moy=f=>{let s=0,n=0;for(let i=0;i<d.length;i+=4)if(f(d[i],d[i+1],d[i+2])){s+=Math.floor(i/4/640);n++}return n?s/n:-1};return {logo:moy((r,v,b)=>b>200&&r<60&&v<60),titre:moy((r,v,b)=>r>200&&v>200&&b>200)}})});
ok('logo placé au-dessus ou au-dessous du titre, au choix',rangs[0].logo<rangs[0].titre&&rangs[1].logo>rangs[1].titre&&rangs[1].titre>0,rangs);
/* logos */
await p.click('#vdm nav [data-o="debut"]');
const poser=async(nom,mime,buffer)=>{await p.evaluate(()=>{delete S.video.gen[0].logo;videoPage()});await p.setInputFiles('#vd_p fieldset input[type=file]',{name:nom,mimeType:mime,buffer});
  await p.waitForFunction(()=>S.video.gen[0].logo,null,{timeout:60000});return p.evaluate(async()=>{const i=videoImageDe(S.video.gen[0].logo);await i.pret;const c=cnv(i.width,i.height).getContext('2d');c.drawImage(i,0,0);return {w:i.width,h:i.height,px:[...c.getImageData(i.width>>1,i.height>>1,1,1).data]}})};
const svg=await poser('logo.svg','image/svg+xml',Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><rect width="200" height="100" fill="#ff0000"/></svg>'));
ok('logo SVG ajouté',svg.w===1000&&svg.h===500&&svg.px[0]>240&&svg.px[1]<20,svg);
const png=await poser('logo.png','image/png',Buffer.from(imgs[1],'base64'));
ok('logo PNG ajouté',png.w===400&&png.h===300&&png.px[2]>150,png);
const ai=await poser('logo.ai','application/postscript',fichierAI());
ok('logo AI (compatible PDF) ajouté, marges transparentes retirées',Math.abs(ai.w-ai.h)<=2&&ai.w>350&&ai.w<460&&ai.px[0]>200&&ai.px[1]<40&&ai.px[3]>240,ai);
ok('le logo est gardé dans le projet enregistré',await p.evaluate(()=>/data:image\/png/.test(MODULES.lireFormat(JSON.parse(projectText()),{S,SF,chairs}).S.video.gen[0].logo)));
/* aperçu et fil */
const vue=await p.evaluate(()=>{const r=$('vd_c').getBoundingClientRect();return {w:r.width,fil:document.querySelectorAll('#vd_frise .v_arret img').length,cartons:[...document.querySelectorAll('#vd_frise .v_carton')].map(e=>e.textContent)}});
ok('aperçu large, tableaux en vignettes et titres des cartons dans le fil',vue.w>800&&vue.fil===2&&vue.cartons.length===3,vue);
await p.click('#vd_frise .v_arret >> nth=1');await p.waitForTimeout(500);
if(process.argv[3]){await p.click('#vdm nav [data-o="textes"]');await p.click('#vd_voir');await p.waitForTimeout(1500);await p.screenshot({path:process.argv[3]+'/video-textes.png'});await p.click('#vdm nav [data-o="debut"]');await p.click('#vd_frise .v_carton >> nth=0');await p.waitForTimeout(1500);await p.screenshot({path:process.argv[3]+'/video-carton.png'})}
/* la galerie publiée ne transporte pas les outils de la vidéo */
const pub=await p.evaluate(()=>({n:PRISTINE.length,v:['mp4mux','polices3d','pdf3d','pdfw3d'].map(id=>(PRISTINE.match(new RegExp('<script id="'+id+'"[^>]*>([\\s\\S]*?)</script>'))||[0,'absent'])[1].length)}));
ok('page publiée : ni polices, ni lecteur .ai, ni écriture vidéo',pub.v.every(n=>n===0)&&pub.n<2.5e6,pub);
ok('aucune demande à un autre site',!vus.filter(u=>!/babylon|assets/.test(u)).length,vus);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,400));process.exit(1)});

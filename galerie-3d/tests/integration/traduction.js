// Publier traduit en anglais tout ce que l'auteur a écrit, sauf les titres des œuvres. Traducteur simulé : la qualité de la traduction n'est pas testée ici.
// node integration/traduction.js ../index.html
const {ok,ouvrir}=require('../outils');
const lireZip=z=>{const F={};let i=0;while(z.readUInt32LE(i)===0x04034b50){const n=z.readUInt16LE(i+26),t=z.readUInt32LE(i+18),d=i+30+n+z.readUInt16LE(i+28);F[z.toString('utf8',i+30,i+30+n)]=z.subarray(d,d+t);i=d+t}return F};
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{console:'avert',telechargements:true,dialogues:true,init:()=>{window.showSaveFilePicker=undefined}});
await p.evaluate(()=>{const c=document.createElement('canvas');c.width=60;c.height=80;works=[{id:'a1',img:c.toDataURL(),w:60,h:80,f:1,m:1,wall:0,a:0,y:1.5,title:'Envol',medium:'Encre sur papier, 80 x 60 cm, Paris',desc:'Un **élan** vif.',price:'Offre en cours'}];
  S.title='Du portrait';S.about='La présentation.';S.aboutH='<p>La <b>présentation</b>.</p>';texts=[{id:'t1',kind:'text',text:'Bienvenue\nEntrez',font:'Georgia',size:8,color:'#222222',w:120,h:40,wall:1,a:0,y:1.6}];buildWorks();buildTexts();
  window.__demandes=[];window.claude={use:async n=>n==='sample'?{json:async prompt=>{const L=JSON.parse(prompt.slice(prompt.indexOf('\n\n')+2));__demandes.push(...L);return L.map(t=>'EN '+t)}}:null}});
const publier=()=>p.evaluate(async()=>{const bouton=document.createElement('button');bouton.textContent='x';await traduireAvantPublication(t=>{bouton.textContent=t||'x';bouton.disabled=!!t});return {libelle:bouton.textContent,libre:!bouton.disabled,
  k:Object.fromEntries(Object.entries(works[0]).filter(([c])=>c!=="_r")),S:{t:S.titleEn,a:S.aboutEnH,i:S.introEn},m:texts[0].linesEn,demandes:__demandes.splice(0)}});
const r=await publier();
ok('traduits : titre de l’exposition, présentation, description, technique, prix écrit, texte mural',r.S.t==='EN Du portrait'&&/EN <p>La/.test(r.S.a)&&r.k.descEn==='EN Un **élan** vif.'&&r.k.mediumEn==='EN Encre sur papier'&&r.k.priceEn==='EN Offre en cours'&&(r.m||[]).join('|')==='EN Bienvenue|EN Entrez'&&r.libre&&r.libelle==='x',r);
ok('le titre de l’œuvre n’est ni envoyé ni traduit',r.k.titleEn===undefined&&!r.demandes.includes('Envol'),r.demandes);
const r2=await publier();ok('deuxième publication : rien à refaire',r2.demandes.length===0,r2.demandes);
/* anglais retouché par l'auteur : gardé ; français changé : retraduit */
await p.evaluate(()=>{works[0].descEn='My own words.';works[0].medium='Lavis sur papier, 80 x 60 cm, Paris'});
const r3=await publier();ok('retouche gardée, français modifié retraduit',r3.k.descEn==='My own words.'&&r3.k.mediumEn==='EN Lavis sur papier'&&r3.demandes.join()==='Lavis sur papier',r3);
/* bouton EN : titre de l'exposition et fiche en anglais, titre de l'œuvre inchangé */
const v=await p.evaluate(async()=>{if(mode==='edit')$('mode').click();document.querySelector('#vm .lg a[data-l=en]').click();showCard(works[0]);const en={titre:$('ttl').querySelector('b').textContent,oeuvre:$('ct').textContent,texte:$('cm').textContent};
  $('card').hidden=true;document.querySelector('#vm .lg a[data-l=fr]').click();return {en,fr:$('ttl').querySelector('b').textContent}});
ok('en anglais : exposition et fiche traduites, titre de l’œuvre gardé ; retour au français',v.en.titre.startsWith('EN Du portrait')&&/^Envol/.test(v.en.oeuvre)&&/EN Lavis sur papier/.test(v.en.texte)&&/EN Offre en cours/.test(v.en.texte)&&v.fr.startsWith('Du portrait'),v);
/* hors artefact : le traducteur du navigateur (simulé) ; les balises de la présentation restent. L'anglais est dans le dossier publié */
await p.evaluate(()=>{delete window.claude;self.Translator={availability:async()=>'available',create:async()=>({translate:async t=>'NAV '+t})};if(mode!=='edit')$('mode').click();works[0].desc='Nouveau texte.';S.aboutH='<p>Une <b>autre</b> page.</p>';$('pub').click()});
const [d]=await Promise.all([p.waitForEvent('download',{timeout:60000}),p.evaluate(()=>document.querySelector('#pb_zip').click())]);
const Z=lireZip(require('fs').readFileSync(await d.path())),j=JSON.parse(Z['expo3d/expo.json'].toString());
ok('dossier à publier : traduction faite avant, et écrite dans expo.json',j.works[0].descEn==='NAV Nouveau texte.'&&j.S.titleEn==='EN Du portrait'&&j.S.aboutEnH==='<p>NAV Une <b>NAV autre</b> NAV page.</p>',[j.works[0].descEn,j.S.titleEn,j.S.aboutEnH]);
/* sans Claude ni traducteur du navigateur : on publie quand même, en français, et la galerie le dit */
const s=await p.evaluate(async()=>{delete window.claude;Object.defineProperty(self,'Translator',{value:undefined,configurable:true});works[0].desc='Encore un autre.';const bouton=document.createElement('button');await traduireAvantPublication(t=>{bouton.textContent=t||'x';bouton.disabled=!!t});return {note:$('g3dnote').textContent,en:works[0].descEn}});
ok('sans traducteur : message clair, rien de cassé',/sans traduction/.test(s.note)&&s.en==='NAV Nouveau texte.',s);
/* traducteur annoncé mais muet : la publication n'attend pas sans fin */
const mu=await p.evaluate(async()=>{self.Translator={availability:()=>new Promise(()=>{}),create:()=>new Promise(()=>{})};const bouton=document.createElement('button');$('g3dnote').textContent='';await traduireAvantPublication(t=>{bouton.textContent=t||'x';bouton.disabled=!!t});return {note:$('g3dnote').textContent,libre:!bouton.disabled}});
ok('traducteur muet : abandon au bout de quelques secondes, message clair',/sans traduction/.test(mu.note)&&mu.libre,mu);
ok('aucune erreur (hors la trace voulue du traducteur muet)',errs.every(e=>e.includes('ne répond pas')),errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,500));process.exit(1)});

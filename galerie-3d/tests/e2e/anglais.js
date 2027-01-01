// Version anglaise : introduction (FR · EN dès le chargement), fiche d'œuvre, liste, Excel et « À propos ».
// node e2e/anglais.js ../index.html
const {ok,ouvrir,pret,servirVisiteur}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{console:'avert',intro:true,charger:false});
const url='file://'+require('path').resolve(process.argv[2]||'../index.html');
/* l'introduction s'affiche chez le visiteur. Exposition d'origine, enregistrée sans texte : elle retrouve le sien, dans les deux langues */
const v=await b.newPage();await servirVisiteur(v,require('path').resolve(process.argv[2]||'../index.html'),()=>({S:{title:'Du portrait à la métamorphose'},works:[],chairs:[],blocks:[],texts:[]}));
await require('../outils').servirBabylon(v);await v.goto('http://galerie.test/index.html');await v.waitForSelector('#ldr button',{timeout:90000});
const lit=()=>v.evaluate(()=>({titre:document.querySelector('#ldrin h3')?.textContent,liens:[...document.querySelectorAll('#ldrlg a')].map(a=>a.textContent+(a.className?'*':'')).join(' '),bouton:document.querySelector('#ldr button')?.textContent,langue:LANG}));
const fr=await lit();ok('chargement : choix FR · EN, français au départ',fr.liens==='FR* EN'&&fr.titre==='Du portrait à la Métamorphose'&&fr.langue==='fr',fr);
await v.click('#ldrlg a[data-lg=en]');const en=await lit();
ok('clic sur EN : texte d’introduction et bouton en anglais',en.titre==='From Portrait to Metamorphosis'&&en.liens==='FR EN*'&&en.bouton==='Enter the gallery'&&en.langue==='en',en);
await v.close();await p.goto(url);await pret(p);await p.waitForTimeout(1500);await p.evaluate(()=>choisirLangue('en'));
/* une œuvre avec ses textes anglais, saisis dans les champs de la fiche */
const f=await p.evaluate(async()=>{const z=t=>new Promise(r=>setTimeout(r,t));
  if(!works.filter(k=>k.wall>=0).length){const c=document.createElement('canvas');c.width=300;c.height=400;works.push({id:'a1',img:c.toDataURL(),w:60,h:80,f:1,m:1,wall:0,a:0,y:1.5,title:'Envol'});buildWorks()}
  const k=works.find(k=>k.wall>=0);Object.assign(k,{title:'Envol',year:'2026',medium:'Encre sur papier, 80 x 60 cm, Paris',desc:'Un élan.',price:'Sur demande'});
  if(mode!=='edit')$('mode').click();select(k);syncPanel();
  for(const [id,v] of [['e_ten','Taking Flight'],['e_men','Ink on paper'],['e_sen','A surge.']]){$(id).value=v;$(id).dispatchEvent(new Event('input'))}
  $('mode').click();await z(200);showCard(k);const en={t:$('ct').textContent,m:$('cm').textContent};
  document.querySelector('#vm .lg a[data-l=fr]').click();const fr={t:$('ct').textContent,m:$('cm').textContent};$('card').hidden=true;
  const j=JSON.parse(projectText()).works.find(w=>w.id===k.id);return {en,fr,fichier:[j.titleEn,j.mediumEn,j.descEn]}});
ok('fiche en anglais : titre, technique (taille et lieu gardés), description, prix',/Taking Flight, 2026/.test(f.en.t)&&/Ink on paper/.test(f.en.m)&&/80 x 60 cm, Paris/.test(f.en.m)&&/A surge\./.test(f.en.m)&&/On request/.test(f.en.m),f.en);
ok('fiche en français : textes français inchangés',/Envol, 2026/.test(f.fr.t)&&/Encre sur papier/.test(f.fr.m)&&/Un élan\./.test(f.fr.m)&&!/surge|Ink/.test(f.fr.m),f.fr);
ok('textes anglais enregistrés dans le fichier',f.fichier.join('|')==='Taking Flight|Ink on paper|A surge.',f.fichier);
/* liste enregistrée en Excel puis relue : les colonnes anglaises font l'aller-retour, les françaises n'y sont pas mélangées */
const x=await p.evaluate(async()=>{const k=works.find(k=>k.titleEn),blob=listeXlsx([{o:{...k,titleEn:'Second Title'},rang:ON(k)}]);const T=xlsxTableau(await xlsxFichiers(await blob.arrayBuffer()));fichesAppliquer(T);
  return {tete:T.tete.slice(-3),t:k.title,en:[k.titleEn,k.mediumEn,k.descEn]}});
ok('Excel : « Titre EN », « Technique EN », « Description EN » relues',x.tete.join('|')==='Titre EN|Technique EN|Description EN'&&x.t==='Envol'&&x.en.join('|')==='Second Title|Ink on paper|A surge.',x);
/* présentation : les deux langues dans la même fenêtre */
const a=await p.evaluate(async()=>{const z=t=>new Promise(r=>setTimeout(r,t));if(mode!=='edit')$('mode').click();$('pae').click();await z(100);const ed=document.querySelector('#rte .ed');
  ed.innerHTML='<p>Présentation française.</p>';document.querySelector('#rte [data-lgt=en]').click();ed.innerHTML='<p>English presentation.</p>';document.querySelector('#rte [data-lgt=fr]').click();const retour=ed.textContent;document.querySelector('#rte [data-c=save]').click();await z(200);
  $('mode').click();await z(200);const voir=l=>{document.querySelector('#vm .lg a[data-l='+l+']').click();menuAct.about();const t=$('ab2p').querySelector('.txt').textContent;$('ab2').hidden=true;return t};
  return {retour,en:voir('en'),fr:voir('fr')}});
ok('« À propos » : une version par langue',a.retour==='Présentation française.'&&a.en==='English presentation.'&&a.fr==='Présentation française.',a);
ok('aucune erreur',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,500));process.exit(1)});

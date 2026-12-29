// Usage : node ecran/liste-oeuvres.js ../index.html [dossier pour les images]
// Liste des tableaux (petit tableur) : lignes en attente d'image, saisie prise en compte tout de suite, mise en page demandée
// (Arial 14, colonnes centrées, description justifiée qui s'agrandit), Collection particulière, Excel aller et retour, fiche du visiteur.
const {ok,ouvrir,attendre}=require('../outils');const path=require('path'),fs=require('fs');const img=process.argv[3];
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1280,height:800},telechargements:true,console:'avert'});
const jpg=fs.readFileSync(path.join(__dirname,'../oeuvre1.jpg')),F=name=>({name,mimeType:'image/jpeg',buffer:jpg}),photo=n=>img?p.screenshot({path:path.join(img,n)}):0;
await p.evaluate(()=>{const c=document.createElement('canvas');c.width=130;c.height=100;const x=c.getContext('2d');x.fillStyle='#a42';x.fillRect(0,0,130,100);const im=c.toDataURL('image/jpeg');if(mode!=='edit')$('mode').click();
  loadProject({S:{title:'Essai',contact:'galerie@exemple.test'},works:[['a','Un'],['b','Deux'],['c','Rangé']].map(([id,title],i)=>({id,title,w:100,h:77,f:2,m:0,wall:i<2?0:-1,a:1-i*2,y:1.55,img:im})),texts:[],blocks:[],chairs:[]});eng.stopRenderLoop()});
await p.click('[aria-controls=mh_a]');await p.click('#mh [data-clic=cliste]');
const T=()=>p.evaluate(()=>[...document.querySelectorAll('#lst tbody tr')].map(r=>[r.querySelector('.lo input').value,...[...r.querySelectorAll('.ce')].map(c=>c.innerText)]));
let r=await T();ok('menu Ajouter › Liste des tableaux : une ligne par tableau, le catalogue à la fin',r.map(l=>l[0]+l[1]).join()==='1Un,2Deux,Rangé',r);
const cel=(n,k)=>p.locator('#lst tbody tr').nth(n).locator('[data-k='+k+']');
await cel(0,'nom').click();await p.keyboard.press('Control+A');await p.keyboard.type('EFFLORESCENCE, 2026');
r=await p.evaluate(()=>[works[0].title,works[0].year]);ok('nom et date : l’œuvre change pendant la saisie',r+''==='EFFLORESCENCE,2026',r);
await cel(0,'tech').click();await p.keyboard.type('– Technique mixte sur papier');await p.keyboard.press('Enter');await p.keyboard.type('– 77 x 100 cm, Paris');
const h0=await cel(0,'desc').evaluate(e=>e.closest('tr').offsetHeight);await cel(0,'desc').click();await p.keyboard.type('Plongez dans EFFLORESCENCE, une œuvre qui grandit avec son texte. '.repeat(9));await p.keyboard.press('Enter');await p.keyboard.press('Enter');await p.keyboard.press('Control+B');await p.keyboard.type('Pourquoi un collectionneur la choisit');await p.keyboard.press('Control+B');await p.keyboard.type(' : sa lumière.');
r=await cel(0,'desc').evaluate(e=>({h:e.closest('tr').offsetHeight,coupe:e.scrollHeight>e.clientHeight+1}));ok('la ligne grandit avec la description, rien n’est coupé',r.h>h0+60&&!r.coupe,{h0,...r});
r=await p.evaluate(()=>[works[0].medium,works[0].desc.slice(-70)]);ok('technique et taille écrites ensemble, gras gardé, paragraphes séparés',r[0]==='Technique mixte sur papier, 77 x 100 cm, Paris'&&/\n\n\*\*Pourquoi un collectionneur la choisit\*\* : sa lumière\.$/.test(r[1]),r);
await cel(0,'prix').click();await p.keyboard.type('550');await cel(0,'lien').click();await p.keyboard.type('www.exemple.test/oeuvre');await cel(1,'nom').click();
r=await T();ok('prix mis en forme en quittant la cellule, lien complété',/^550,00\s€$/.test(r[0][5])&&r[0][6]==='https://www.exemple.test/oeuvre',r[0].slice(5));
await p.locator('#lst tbody tr').nth(1).locator('.cpart').click();r=await p.evaluate(()=>works[1].price);ok('bouton « Collection particulière »',r==='Collection particulière',r);
r=await p.evaluate(()=>{const o={};for(const k of ['nom','tech','desc','prix']){const c=document.querySelector('#lst tbody .ce[data-k='+k+']'),t=c.closest('td'),s=getComputedStyle(c),b=c.getBoundingClientRect(),q=t.getBoundingClientRect(),z=t.lastElementChild.getBoundingClientRect();o[k]=[s.fontFamily.split(',')[0],s.fontSize,s.textAlign,getComputedStyle(t).verticalAlign,Math.abs((b.top-q.top)-(q.bottom-z.bottom))<12]}const s=getComputedStyle(document.querySelector('#lst .lo input'));o.ordre=[s.fontFamily.split(',')[0],s.fontSize,s.textAlign];return o});
ok('Arial 14, centré en largeur et en hauteur, description justifiée',['nom','tech','prix'].every(k=>r[k].join()==='Arial,14px,center,middle,true')&&r.desc.slice(0,3).join()==='Arial,14px,justify'&&r.ordre.join()==='Arial,14px,center',r);
await p.click('#lsp2');await p.keyboard.type('Nouveau, 2025');r=await p.evaluate(()=>[S.lignes.length,S.lignes[0].title,S.lignes[0].rang,works.length,document.querySelector('#lst .att .lo input').value]);ok('icône + : ligne en attente d’image, rien n’est encore accroché',r.join()==='1,Nouveau,3,3,3',r);
await photo('liste.png');
{const [c]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#lst .att .lv button').click()]);await c.setFiles([F('photo.jpg')])}await attendre(p,()=>works.length===4);await p.waitForTimeout(300);
r=await p.evaluate(()=>{const k=works.filter(w=>w.wall>=0)[2];return [S.lignes.length,k&&k.title,k&&k.year]});ok('image choisie dans la ligne : le tableau est accroché avec ses informations',r.join()==='0,Nouveau,2025',r);
{const q=p.locator('#lst tbody tr').nth(2).locator('.lo input');await q.fill('1');await q.press('Enter')}r=(await T()).map(l=>l[1]);ok('changer le numéro change l’ordre de la visite',r.slice(0,3).join('|')==='Nouveau, 2025|EFFLORESCENCE, 2026|Deux',r);
/* colonnes « Technique » et « Taille et lieu » */
r=await p.evaluate(()=>[...document.querySelectorAll('#lst th')].map(c=>c.textContent).join('|'));ok('colonnes : Technique, puis Taille et lieu',r==='Image|Ordre|Nom et date|Technique|Taille et lieu|Description|Prix|Lien|Titre EN|Technique EN|Description EN|',r);
r=(await T())[1].slice(2,4);ok('collées ensemble dans « Technique », technique et taille se rangent chacune dans sa colonne',r.join('|')==='– Technique mixte sur papier|– 77 x 100 cm, Paris',r);
r=await cel(2,'taille').evaluate(e=>[e.textContent,getComputedStyle(e,'::before').content]);ok('aucune taille écrite : celle du tableau est montrée en gris, sans être inscrite',r[0]===''&&r[1]==='"77 x 100 cm"',r);
const ecrire=async(n,k,t)=>{await cel(n,k).click();await p.keyboard.press('Control+A');if(t)await p.keyboard.type(t);else await p.keyboard.press('Delete');await cel(n,'nom').click();await p.waitForTimeout(80)},med=()=>p.evaluate(()=>{const k=works.find(w=>w.id==='b');return [k.medium,k.h,k.w]});
await ecrire(2,'taille','154x200, Lyon');r=await med();ok('« 154x200, Lyon » : cm ajouté, le tableau prend cette taille',r.join('|')==='154 x 200 cm, Lyon|154|200',r);
await ecrire(2,'tech','Huile');r=await med();ok('écrire la technique ne touche pas à la taille',r[0]==='Huile, 154 x 200 cm, Lyon',r);
await ecrire(2,'taille','Nice');r=await med();ok('lieu seul : la taille du tableau est ajoutée',r[0]==='Huile, 154 x 200 cm, Nice',r);
await ecrire(2,'taille','50 x 200 cm');r=[...await med(),await p.evaluate(()=>[...document.querySelectorAll('div')].some(d=>!d.children.length&&/n’a pas les proportions/.test(d.textContent)))];ok('taille qui déformerait l’image : le tableau garde la sienne et un message le dit',r.join('|')==='Huile, 50 x 200 cm|154|200|true',r);
await ecrire(2,'taille','');r=await med();ok('taille effacée : la technique reste',r[0]==='Huile',r);
/* modification venue d'ailleurs */
await cel(0,'nom').click();await p.evaluate(()=>{const k=works.find(w=>w.id==='b');k.title='Deux bis';etatModifie()});await p.waitForTimeout(100);r=(await T())[2][1];ok('la liste suit une modification faite dans le panneau',r==='Deux bis',r);
/* feuille Excel : enregistrée puis relue */
await p.evaluate(()=>{window.showSaveFilePicker=window.showOpenFilePicker=undefined;nouvelleLigne(9,{title:'Attendue',medium:'Encre',lieu:'Paris',desc:'a **b** & <c>'});etatModifie()});await p.click('#lse');const [d]=await Promise.all([p.waitForEvent('download'),p.click('#lsl')]);const xl=path.join(require('os').tmpdir(),'liste-'+process.pid+'.xlsx');await d.saveAs(xl);
ok('« Enregistrer la liste » donne un .xlsx',/^Liste des tableaux.*\.xlsx$/.test(d.suggestedFilename()),d.suggestedFilename());if(img)fs.copyFileSync(xl,path.join(img,'liste.xlsx'));
const etat=()=>p.evaluate(()=>JSON.stringify([works.filter(w=>w.wall>=0),S.lignes].map(L=>L.map(o=>[o.title,o.year||'',o.medium||'',o.lieu||'',o.desc||'',o.price??'',o.url||'']))));
const av=await etat();await p.evaluate(()=>{works.forEach(w=>{w.title='x';w.year=w.medium=w.desc=w.url='';delete w.price});S.lignes=[]});
{const [c]=await Promise.all([p.waitForEvent('filechooser'),p.click('#lsi')]);await c.setFiles(xl)}await attendre(p,()=>works[1].title!=='x');const ap=await etat();ok('la feuille relue redonne exactement la même liste, ligne en attente comprise',ap===av,ap===av?undefined:[av,ap]);
/* la suite numérotée remplit la ligne en attente */
await p.evaluate(()=>{S.lignes[0].rang=4});await p.setInputFiles('#f',[F('04-fichier.jpg')]);await attendre(p,()=>works.length===5);await p.waitForTimeout(300);r=await p.evaluate(()=>[S.lignes.length,works.filter(w=>w.wall>=0)[3]?.title]);ok('image numérotée 04 : elle prend la ligne n° 4',r.join()==='0,Attendue',r);
/* projet rouvert, export visiteur */
r=await p.evaluate(()=>{nouvelleLigne(7,{title:'Secrète'});const t=projectText(),j=JSON.parse(t);loadProject(j);return [S.lignes.length,S.lignes[0].title,works.length]});ok('lignes gardées dans le projet enregistré',r.join()==='1,Secrète,5',r);
/* fiche du visiteur */
await p.keyboard.press('Escape');r=await p.evaluate(()=>$('lst').hidden);ok('Échap ferme la liste',r);
r=await p.evaluate(()=>{const k=works.find(w=>w.title==='EFFLORESCENCE');showCard(k);const c=$('cm');return {t:$('ct').innerText,m:c.innerText,j:getComputedStyle(c.querySelector('.cj')).textAlign,f:getComputedStyle(c).fontFamily.split(',')[0]+getComputedStyle(c).fontSize,g:[...c.querySelectorAll('b')].map(b=>b.textContent),u:$('cu').href,q:$('cq').href,a:$('card').innerText,n:$('cq').textContent}});await photo('fiche.png');
ok('fiche comme l’exemple : titre, technique, dimensions, texte justifié, prix',r.t==='EFFLORESCENCE, 2026'&&/^– Technique mixte sur papier\n– 77 x 100 cm, Paris/.test(r.m)&&/Prix : 550,00\s€$/.test(r.m)&&r.j==='justify'&&r.f==='Arial14px'&&r.g[0]==='77 x 100 cm',r);
{const q=decodeURIComponent(r.q);ok('demande d’information : bouton « Informations », adresse réglée dans Expo mais pas affichée, nom du tableau dans l’objet',/^mailto:galerie@exemple\.test\?subject=Demande d’information : EFFLORESCENCE, 2026&body=/.test(q)&&q.split('EFFLORESCENCE').length===3&&!r.a.includes('galerie@exemple.test')&&r.n==='Informations',q)}
r=await p.evaluate(()=>{showCard(works.find(w=>w.id==='b'));const a=[$('cm').innerText.split('\n').pop(),$('cu').hidden];LANG='en';showCard(curW);a.push($('cm').innerText.split('\n').pop());LANG='fr';S.contact='';showCard(curW);a.push($('cq').hidden);$('card').hidden=true;return a});ok('collection particulière traduite ; sans lien ni adresse, pas de bouton',r.join()==='Collection particulière,true,Private collection,true',r);
r=await p.evaluate(()=>{S.contact='pas une adresse"><b>';return contact()});ok('adresse mal écrite : ignorée',r==='',r);
ok('aucune erreur',!errs.length,errs);await b.close();
/* téléphone */
{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:390,height:780},tactile:true,console:'avert'});
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();loadProject({S:{contact:'galerie@exemple.test'},works:[{id:'a',title:'EFFLORESCENCE',year:'2026',medium:'Technique mixte sur papier, 65 x 50 cm, Paris',desc:'Une œuvre poétique. '.repeat(20),price:550,url:'https://exemple.test/a',w:50,h:65,f:2,m:0,wall:0,a:0,y:1.5,img:cnv(50,65).toDataURL()}],texts:[],blocks:[],chairs:[]});eng.stopRenderLoop();LISTE.ouvrir()});await p.waitForTimeout(400);
const larg=await p.evaluate(()=>{const c=document.querySelector('#lst .lsc');return [c.scrollWidth-c.clientWidth,[...document.querySelectorAll('#lst button,#lst .ce')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<0||r.right>innerWidth)}).length]});if(img)await p.screenshot({path:path.join(img,'liste-tel.png')});
ok('téléphone : une fiche par tableau, rien ne dépasse',larg.join()==='0,0',larg);
await p.evaluate(()=>{LISTE.fermer();showCard(works[0])});await p.waitForTimeout(300);if(img)await p.screenshot({path:path.join(img,'fiche-tel.png')});
const v=await p.evaluate(()=>{$('cq').scrollIntoView();const r=$('cq').getBoundingClientRect();return r.height>=38&&r.right<=innerWidth&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===$('cq')});ok('téléphone : bouton de demande visible et touchable',v);ok('téléphone : aucune erreur',!errs.length,errs);await b.close()}
})();

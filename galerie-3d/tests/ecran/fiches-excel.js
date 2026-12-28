// Usage : node ecran/fiches-excel.js ../index.html
// Fiches des œuvres depuis une feuille Excel : bouton sous « Ajouter des images », lignes par N° d'ordre, feuille liée, « Recharger »,
// prix sur la fiche du visiteur, enregistrement, fichier illisible. La feuille est fabriquée ici (zip écrit à la main, comme Excel).
const {ok,ouvrir}=require('../outils');const zlib=require('zlib');
/* --- petit classeur .xlsx : textes partagés, texte en ligne, nombre, résultat de formule, 2e feuille sans « Ordre » --- */
const crcT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})(),crc=b=>{let c=0xffffffff;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0};
function zip(fichiers){const loc=[],cen=[];let off=0;for(const [nom,txt] of Object.entries(fichiers)){const d=Buffer.from(txt),z=zlib.deflateRawSync(d),n=Buffer.from(nom),h=Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(8,8);h.writeUInt32LE(crc(d),14);h.writeUInt32LE(z.length,18);h.writeUInt32LE(d.length,22);h.writeUInt16LE(n.length,26);loc.push(h,n,z);
    const c=Buffer.alloc(46);c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(8,10);c.writeUInt32LE(crc(d),16);c.writeUInt32LE(z.length,20);c.writeUInt32LE(d.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(off,42);cen.push(c,n);off+=30+n.length+z.length}
  const C=Buffer.concat(cen),e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50,0);e.writeUInt16LE(cen.length/2,8);e.writeUInt16LE(cen.length/2,10);e.writeUInt32LE(C.length,12);e.writeUInt32LE(off,16);return Buffer.concat([...loc,C,e])}
const x=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function classeur(lignes){const SS=[],HL=[];const cel=(v,r,c)=>{const ref=String.fromCharCode(65+c)+r;if(v==null)return '';if(v.lien){HL.push([ref,v.lien]);v=v.texte}if(typeof v==='number')return `<c r="${ref}"><v>${v}</v></c>`;
    if(v.f)return `<c r="${ref}" t="str"><f>${x(v.f)}</f><v>${x(v.v)}</v></c>`;if(v.inline)return `<c r="${ref}" t="inlineStr"><is><t>${x(v.inline)}</t></is></c>`;SS.push(v);return `<c r="${ref}" t="s"><v>${SS.length-1}</v></c>`};
  const rows=lignes.map((l,i)=>`<row r="${i+1}">${l.map((v,c)=>cel(v,i+1,c)).join('')}</row>`).join('');
  const ns='xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  return zip({'[Content_Types].xml':'<?xml version="1.0"?><Types/>',
    'xl/workbook.xml':`<?xml version="1.0"?><workbook ${ns}><sheets><sheet name="Fiches" sheetId="1" r:id="rId1"/><sheet name="Aperçu" sheetId="2" r:id="rId2"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="worksheets/sheet2.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml':`<?xml version="1.0"?><worksheet ${ns}><sheetData>${rows}</sheetData>${HL.length?'<hyperlinks>'+HL.map(([r],i)=>`<hyperlink ref="${r}" r:id="rIdL${i}"/>`).join('')+'</hyperlinks>':''}</worksheet>`,
    'xl/worksheets/_rels/sheet1.xml.rels':`<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${HL.map(([,u],i)=>`<Relationship Id="rIdL${i}" Type="hyperlink" Target="${x(u)}" TargetMode="External"/>`).join('')}</Relationships>`,
    'xl/worksheets/sheet2.xml':`<?xml version="1.0"?><worksheet ${ns}><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Aperçu</t></is></c></row></sheetData></worksheet>`,
    'xl/sharedStrings.xml':`<?xml version="1.0"?><sst ${ns}>${SS.map(s=>`<si><t xml:space="preserve">${x(s)}</t></si>`).join('')}</sst>`})}
const TETE=['Ordre','Nom et date','Technique et Lieu','Description','Prix','Lien'];
const V1=classeur([TETE,[1,'EFFLORESCENCE, 2026','– Technique mixte sur papier\n– 65 x 50 cm, Paris','Une forme verticale…\n\nDeuxième paragraphe.',550,{texte:'Voir le site',lien:'https://exemple.org/efflorescence'}],
  [2,{inline:'Loup'},{f:'B3',v:'Encre sur papier'},null,{inline:'Vendu'},'https://exemple.org/loup'],[3,null,null,null,null,null],[9,'Sans tableau, 2020',null,null,null,null]]);
const V2=classeur([TETE,[1,'EFFLORESCENCE II, 2027','– Technique mixte sur toile','Texte changé.',1250,null]]);
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1300,height:850},pause:300,console:'avert'});
await p.evaluate(()=>eng.stopRenderLoop());/* aucun contrôle ne regarde l'image 3D : sans elle, le test finit bien plus vite */
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();window.showOpenFilePicker=undefined;/* sélecteur classique (galerie dans un cadre, Safari, Firefox) */
  window.__al=[];window.alert=m=>__al.push(String(m));
  const c=document.createElement('canvas');c.width=c.height=8;c.getContext('2d').fillRect(0,0,8,8);const img=c.toDataURL();
  works=[0,1,2].map(i=>({id:'w'+i,title:'image-'+i,img,w:65,h:50,wall:0,a:-1.5+1.5*i,y:1.5,f:0,m:0,desc:'ancienne description '+i}));S.ordAuto=false;buildWorks()});
await p.waitForTimeout(800);
const lire=()=>p.evaluate(()=>({w:works.filter(k=>k.wall>=0).map(k=>({t:k.title,y:k.year,m:k.medium,d:k.desc,p:k.price,u:k.url})),f:S.fiches,txt:$('cfn').textContent,lie:!$('cfl').hidden}));
const choisir=async(buf,nom,bouton)=>{await p.evaluate(l=>l?LISTE.ouvrir():LISTE.fermer(),bouton==='#lsi');const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click(bouton)]);await fc.setFiles({name:nom,mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:buf})};
/* attend que la ligne d'état change et contienne t */
const attendre=async(t,avant)=>p.waitForFunction(([t,a])=>$('cfn').textContent.includes(t)&&$('cfn').textContent!==a,[t,avant??null],{timeout:30000});const etat=()=>p.evaluate(()=>$('cfn').textContent);
await p.click('#mh [aria-controls=mh_a]');await p.click('#mh [data-clic=cliste]');let r=await p.evaluate(()=>{const b=$('lsi').getBoundingClientRect();return {panneau:$('cadd').parentNode.textContent.includes('Importer les fiches'),liste:document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.closest('button')===$('lsi'),texte:$('lsi').textContent,lie:!$('cfl').hidden}});
ok('import Excel dans la liste des tableaux, plus de bouton dans l’onglet Œuvres, pas encore de feuille liée',!r.panneau&&r.liste&&/Excel/.test(r.texte)&&!r.lie,r);
await choisir(V1,'fiches_tableaux.xlsx','#lsi');await attendre('lue');r=await lire();
ok('ligne 1 : titre et année séparés, technique sur une ligne, description, prix en nombre',r.w[0].t==='EFFLORESCENCE'&&r.w[0].y==='2026'&&r.w[0].m==='Technique mixte sur papier, 65 x 50 cm, Paris'&&/Deuxième paragraphe/.test(r.w[0].d)&&r.w[0].p===550,r.w[0]);
ok('lien inséré dans Excel (texte « Voir le site ») : l’adresse du lien est gardée',r.w[0].u==='https://exemple.org/efflorescence',r.w[0].u);
ok('ligne 2 : texte en ligne, résultat de formule, prix en texte, lien',r.w[1].t==='Loup'&&r.w[1].m==='Encre sur papier'&&r.w[1].p==='Vendu'&&r.w[1].u==='https://exemple.org/loup'&&r.w[1].d==='',r.w[1]);
ok('ligne 3 vide : l’œuvre garde ses informations',r.w[2].t==='image-2'&&r.w[2].d==='ancienne description 2',r.w[2]);
ok('feuille liée, nom et bilan affichés (n° 9 en attente d’image)',r.lie&&r.f&&r.f.nom==='fiches_tableaux.xlsx'&&/2 œuvres/.test(r.txt)&&/n° 9/.test(r.txt),r.txt);
const carte=await p.evaluate(()=>{showCard(works[0]);const a=$('cm').innerText;showCard(works[1]);const b=$('cm').innerText;$('card').hidden=true;return [a,b]});
ok('fiche du visiteur : prix affiché (« 550,00 € », « Vendu »)',/Prix : 550,00\s€/.test(carte[0])&&/Prix : Vendu/.test(carte[1]),carte);
{const en=await p.evaluate(()=>{LANG='en';showCard(works[0]);const t=$('cm').innerText;LANG='fr';$('card').hidden=true;return t});ok('fiche du visiteur en anglais : « Price: €550.00 »',/Price: €550\.00/.test(en),en.split('\n').pop())}
r=await p.evaluate(()=>{select(works[0]);return {px:$('e_px').value,t:$('e_t').value}});ok('éditeur : champ Prix rempli',r.px==='550'&&r.t==='EFFLORESCENCE',r);
{const av=await etat();await p.evaluate(()=>new Promise(z=>setTimeout(z,1100)));await choisir(V2,'fiches_tableaux.xlsx','#cfr');await attendre('lue',av)}r=await lire();
ok('« Recharger » (sans accès gardé au fichier : le fichier est redemandé) : les changements de la feuille passent dans la galerie',r.w[0].t==='EFFLORESCENCE II'&&r.w[0].y==='2027'&&r.w[0].p===1250&&r.w[0].m==='Technique mixte sur toile'&&r.w[1].t==='Loup',r.w.slice(0,2));
r=await p.evaluate(async()=>{const txt=projectText();loadProject(JSON.parse(txt));await new Promise(z=>setTimeout(z,1500));return {f:S.fiches,p:works[0].price,t:works[0].title,lie:!$('cfl').hidden,txt:$('cfn').textContent}});
ok('enregistré puis rouvert : prix gardé, feuille toujours liée',r.p===1250&&r.t==='EFFLORESCENCE II'&&r.f&&r.f.nom==='fiches_tableaux.xlsx'&&r.lie,r);
/* accès gardé au fichier (Chrome, Edge) : relu tout seul quand il change ; window.__f = le fichier tel qu'il est « sur le disque » */
r=await p.evaluate(async([a,b])=>{const u=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));window.__f=new File([u(a)],'fiches_tableaux.xlsx',{lastModified:1000});
  window.showOpenFilePicker=async()=>[{getFile:async()=>window.__f}];$('lsi').click();for(let i=0;i<150&&!/relue toute seule/.test($('cfn').textContent);i++)await new Promise(z=>setTimeout(z,100));const t1=works[0].title;
  window.__f=new File([u(b)],'fiches_tableaux.xlsx',{lastModified:2000});for(let i=0;i<150&&works[0].title===t1;i++)await new Promise(z=>setTimeout(z,100));return {t1,t2:works[0].title,txt:$('cfn').textContent}},[V1.toString('base64'),V2.toString('base64')]);
ok('Chrome, Edge : feuille relue toute seule quand elle est enregistrée',r.t1==='EFFLORESCENCE'&&r.t2==='EFFLORESCENCE II'&&/mise à jour/.test(r.txt),r);
/* feuille enregistrée illisible (Excel en train de l'écrire) : signalée, lue une seule fois (pas en boucle), relue dès qu'elle change de nouveau */
r=await p.evaluate(async a=>{const u=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));window.__nl=0;const e0=signale.journal.length;
  const g=new File([new Uint8Array([1,2,3])],'fiches_tableaux.xlsx',{lastModified:3000});g.arrayBuffer=async()=>{__nl++;return new Uint8Array([1,2,3]).buffer};window.__f=g;
  for(let i=0;i<80&&!/illisible/.test($('cfn').textContent);i++)await new Promise(z=>setTimeout(z,100));const t1=$('cfn').textContent;
  await new Promise(z=>setTimeout(z,7500));const lectures=__nl;window.__f=new File([u(a)],'fiches_tableaux.xlsx',{lastModified:4000});
  for(let i=0;i<80&&!/mise à jour/.test($('cfn').textContent);i++)await new Promise(z=>setTimeout(z,100));return {t1,lectures,t3:$('cfn').textContent,titre:works[0].title,journal:signale.journal.length-e0}},V2.toString('base64'));
ok('feuille enregistrée illisible : signalée, lue une seule fois, relue au changement suivant',/illisible/.test(r.t1)&&r.lectures===1&&/mise à jour/.test(r.t3)&&r.titre==='EFFLORESCENCE II'&&!r.journal,r);
/* colonnes séparées « Technique » et « Taille et lieu » (nouvelle feuille) ; les anciennes, en une colonne, sont lues par V1 et V2 */
{const V3=classeur([['Ordre','Nom et date','Technique','Taille et lieu','Description','Prix','Lien'],[1,'A, 2020','– Huile','– 50 x 65 cm, Paris',null,null,null],[2,'B','Encre','Lyon',null,null,null],[9,'C','Bois','Nice',null,null,null]]),V4=classeur([['Ordre','Technique'],[1,'Acrylique']]);
r=await p.evaluate(async L=>{const u=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),R=[];for(const s of L){fichesAppliquer(xlsxTableau(await xlsxFichiers(u(s).buffer)));const l=S.lignes.find(l=>l.rang===9);R.push([works[0].medium,works[1].medium,l.medium,l.lieu])}return R},[V3,V4].map(v=>v.toString('base64')));
ok('« Technique » et « Taille et lieu » séparées : réunies dans l’œuvre ; lieu seul complété, gardé à part sans image',r[0].join('|')==='Huile, 50 x 65 cm, Paris|Encre, 50 x 65 cm, Lyon|Bois|Nice',r[0]);ok('feuille sans colonne « Taille » : la taille de l’œuvre n’est pas touchée',r[1][0]==='Acrylique, 50 x 65 cm, Paris',r[1])}
r=await p.evaluate(async()=>{window.showOpenFilePicker=undefined;$('cfd').click();await new Promise(z=>setTimeout(z,300));return {f:S.fiches,lie:!$('cfl').hidden,t:works[0].title}});
ok('« × » délie la feuille, les informations restent',!r.f&&!r.lie&&r.t==='A',r);
await choisir(Buffer.from('ceci n’est pas un classeur'),'faux.xlsx','#lsi');await p.waitForFunction(()=>__al.length>0,null,{timeout:30000});r=await p.evaluate(()=>({al:__al,t:works[0].title,f:S.fiches}));
ok('fichier illisible : message clair, rien n’est changé',/illisible/.test(r.al[0])&&r.t==='A'&&!r.f,r);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();

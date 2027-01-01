/* ===== Fiches des œuvres depuis une feuille Excel (.xlsx), liée à la galerie =====
   Colonnes reconnues par leur titre, sur la ligne qui contient « Ordre » : Ordre, Nom et date, Technique, Taille et lieu, Description, Prix, Lien.
   Les anciennes feuilles, avec « Technique et Lieu » en une seule colonne, sont toujours lues.
   Chaque ligne remplit l'œuvre accrochée qui porte ce N° d'ordre (celui de la fiche de l'œuvre) ; s'il n'y en a pas, elle attend son image dans la liste des
   tableaux (liste-oeuvres.js). Une ligne sans rien d'autre que son numéro
   ne change rien. Une colonne absente ne touche pas au champ correspondant.
   Liaison : S.fiches = {nom, lu, mod} est enregistré avec l'exposition ; « Recharger » relit la feuille. Dans Chrome et Edge, quand le
   navigateur permet de garder l'accès au fichier (showOpenFilePicker), la feuille est relue toute seule dès qu'elle est enregistrée.
   Ailleurs, ou si la galerie est ouverte dans un cadre qui l'interdit, « Recharger » redemande le fichier : une page web ne peut pas
   relire seule un fichier de l'ordinateur.
   Lecture sans bibliothèque ni autre site : un .xlsx est un zip de fichiers XML, décompressés par le navigateur (DecompressionStream). */
/* erreur attendue (fichier qui n'est pas un classeur, sans colonne « Ordre »…) : expliquée à l'utilisateur, pas inscrite au journal comme une panne */
const ficheErr=m=>Object.assign(new Error(m),{attendue:true});
const XLSX_MIME='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const normeTxt=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
/* 1. zip → textes des fichiers utiles du classeur */
async function xlsxFichiers(buf){const v=new DataView(buf),u8=new Uint8Array(buf),td=new TextDecoder();let e=-1;
  for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-65557);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}
  if(e<0)throw ficheErr('ce n’est pas un fichier Excel (.xlsx)');
  const n=v.getUint16(e+10,true),out={};let p=v.getUint32(e+16,true);
  for(let k=0;k<n&&p+46<=buf.byteLength;k++){if(v.getUint32(p,true)!==0x02014b50)break;
    const meth=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true),nom=td.decode(u8.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
    if(!/^xl\/(workbook\.xml|sharedStrings\.xml|worksheets\/[^/]+\.xml|worksheets\/_rels\/[^/]+\.xml\.rels|_rels\/workbook\.xml\.rels)$/.test(nom))continue;
    const d=off+30+v.getUint16(off+26,true)+v.getUint16(off+28,true),brut=u8.subarray(d,d+cs);
    if(meth===0)out[nom]=td.decode(brut);
    else if(meth===8){if(typeof DecompressionStream==='undefined')throw ficheErr('ce navigateur ne sait pas lire les fichiers Excel (mettez-le à jour)');
      out[nom]=await new Response(new Blob([brut]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}}
  return out}
/* 2. classeur → la première feuille qui a une colonne « Ordre » : sa ligne de titres et les lignes suivantes (valeurs calculées des formules) */
function xlsxTableau(F){const X=s=>new DOMParser().parseFromString(s,'application/xml'),tags=(n,t)=>[...n.getElementsByTagNameNS('*',t)],txt=n=>tags(n,'t').map(t=>t.textContent).join(''),
    /* même texte, passages en gras entre ** (comme les descriptions de la galerie) */
    gras=n=>{const R=tags(n,'r');return R.length?R.map(r=>{const b=tags(r,'b')[0],s=txt(r);return b&&!/^(0|false)$/.test(b.getAttribute('val')||'')?s.split('\n').map(l=>l.trim()?'**'+l+'**':l).join('\n'):s}).join('').replace(/\*\*\*\*/g,''):txt(n)};
  const SS=F['xl/sharedStrings.xml']?tags(X(F['xl/sharedStrings.xml']),'si').map(n=>[txt(n),gras(n)]):[];
  let noms=Object.keys(F).filter(k=>/worksheets\//.test(k)).sort();
  try{const cible={};tags(X(F['xl/_rels/workbook.xml.rels']),'Relationship').forEach(r=>{cible[r.getAttribute('Id')]='xl/'+r.getAttribute('Target').replace(/^\/?xl\//,'')});
    const o=tags(X(F['xl/workbook.xml']),'sheet').map(s=>cible[s.getAttribute('r:id')]).filter(k=>F[k]);if(o.length)noms=o}catch(e){/* ordre des feuilles illisible : ordre des noms de fichier */}
  const col=r=>{let c=0;for(const ch of String(r).replace(/\d+$/,''))c=c*26+ch.charCodeAt(0)-64;return c-1};
  /* liens insérés dans Excel (« Insérer un lien ») : le texte affiché peut être « Voir le site », l'adresse est dans les relations de la feuille */
  const liensDe=(doc,nm)=>{const R={},rel=F[nm.replace(/([^/]+)$/,'_rels/$1.rels')];if(rel)tags(X(rel),'Relationship').forEach(r=>{R[r.getAttribute('Id')]=r.getAttribute('Target')});
    const o={};tags(doc,'hyperlink').forEach(h=>{const u=R[h.getAttribute('r:id')];if(u&&/^https?:\/\//i.test(u))o[h.getAttribute('ref')]=u});return o};
  for(const nm of noms){const L=[],doc=X(F[nm]),HL=liensDe(doc,nm);tags(doc,'row').forEach((row,ir)=>{const ligne=[];tags(row,'c').forEach((c,ic)=>{const t=c.getAttribute('t'),vv=tags(c,'v')[0],brut=vv?vv.textContent:'';
      const val=t==='s'?(SS[+brut]?.[0]??''):t==='inlineStr'?txt(c):t==='str'||t==='e'||t==='b'?brut:brut===''?'':isFinite(+brut)?+brut:brut;const ci=c.getAttribute('r')?col(c.getAttribute('r')):ic;ligne[ci]=val;(ligne.gras||(ligne.gras={}))[ci]=t==='s'?SS[+brut]?.[1]:t==='inlineStr'?gras(c):null;if(HL[c.getAttribute('r')])(ligne.liens||(ligne.liens={}))[ci]=HL[c.getAttribute('r')]});
    L[(+row.getAttribute('r')||ir+1)-1]=ligne});
    const tete=L.findIndex(l=>l&&l.some(v=>normeTxt(v)==='ordre'||/^n.? ?d.?ordre$/.test(normeTxt(v))));if(tete>=0)return {tete:L[tete],lignes:L.slice(tete+1).filter(Boolean)}}
  throw ficheErr('aucune feuille n’a de colonne « Ordre »')}
/* 3. lignes → œuvres accrochées, par N° d'ordre */
const FCOL={ordre:/^(n.? ?d.?)?ordre$|^n°$|^numero$/,nom:/^nom|^titre/,tech:/^techni/,taille:/^taille|^dimension|^format|^lieu/,desc:/^descr/,prix:/^prix/,lien:/^lien|^url|^site/};
/* cellules → champs d'une œuvre, et retour : mêmes règles pour la feuille Excel et pour la liste de la galerie (liste-oeuvres.js) */
const lireNom=o=>[o.title,o.year].filter(Boolean).join(', ');
/* « EFFLORESCENCE, 2026 » → titre et année (« 2019-2020 » compris) ; une année seule (« 1984 ») est un titre */
function ecrireNom(o,t){t=t.replace(/\s+/g,' ').trim();const m=t.match(/^(.*?)[\s,;–—-]*\b(\d{4}(?:\s?[-–/]\s?\d{4})?)$/);if(m&&m[1].trim()){o.title=m[1].trim();o.year=m[2]}else{o.title=t;o.year=''}}
const ecrireTechnique=t=>t.split(/\n+/).map(x=>x.replace(/^[\s–—•·*-]+/,'').replace(/[\s,]+$/,'')).filter(Boolean).join(', ');
/* dimensions écrites dans la technique : « 65 x 50 cm » (hauteur x largeur, comme partout dans la galerie) */
/* dimensions et noms de fichiers (noms-fichiers.ts) */
const {DIMENSIONS,nomNumerote,listeNumerotee}=MODULES;
/* « Technique mixte sur papier, 65 x 50 cm, Paris » → une ligne pour la technique, une pour les dimensions et le lieu */
const partsTechnique=t=>{t=String(t||'');const m=DIMENSIONS.exec(t),i=m?m.index:t.length;return [t.slice(0,i),t.slice(i)].map(x=>x.replace(/^[\s,–—-]+|[\s,–—-]+$/g,''))},
  lignesTechnique=t=>partsTechnique(t).filter(Boolean);
/* Les deux colonnes « Technique » et « Taille et lieu » sont les deux parties du même champ (medium) : la fiche de l'œuvre, celle du visiteur et les anciennes expositions ne changent pas.
   Un lieu écrit sans taille prend celle du tableau accroché, sinon rien ne le distinguerait de la technique ; une ligne sans image le garde à part (lieu) en attendant */
const lireTech=o=>partsTechnique(o.medium)[0],lireTaille=o=>partsTechnique(o.medium)[1]||o.lieu||'';
function ecrireTech(o,t){t=ecrireTechnique(t);o.medium=DIMENSIONS.test(t)?t:[t,partsTechnique(o.medium)[1]].filter(Boolean).join(', ')}
function ecrireTaille(o,t){/* « 65x50 » → « 65 x 50 cm » */t=ecrireTechnique(t).replace(/(\d+(?:[.,]\d+)?)\s*[x×*]\s*(\d+(?:[.,]\d+)?)(\s*[x×*]\s*\d+(?:[.,]\d+)?)?(?!\s*(?:[cm]?m\b|[x×*]|[.,]?\d))/i,(_,H,L,e)=>H+' x '+L+(e||'')+' cm');
  const m=DIMENSIONS.exec(t);if(m&&m.index)t=[m[0],(t.slice(0,m.index)+t.slice(m.index+m[0].length)).replace(/^[\s,–—-]+|[\s,–—-]+$/g,'')].filter(Boolean).join(', ');
  delete o.lieu;if(t&&!m){if(o.h)t=tailleCm(o)+', '+t;else{o.lieu=t;t=''}}o.medium=[lireTech(o),t].filter(Boolean).join(', ')}
const tailleCm=o=>(o.h+' x '+o.w).replace(/\./g,',')+' cm';
const PARTICULIERE='Collection particulière',estParticuliere=p=>normeTxt(p)==='collection particuliere';
/* « 1 250 », « 550,00 € » → nombre ; « Vendu », « Sur demande » → texte */
function ecrirePrix(t){if(typeof t==='number')return t;t=String(t).trim();const n=t.replace(/[\s\u00a0\u202f]|€|euros?$/gi,'').replace(',','.');return /^\d+(\.\d+)?$/.test(n)?+n:t}
const adresseSite=t=>{t=t.trim();return !t||/^[a-z]+:/i.test(t)||!/^[^\s@]+\.[^\s@]{2,}/.test(t)?t:'https://'+t};
/* colonnes anglaises (« Titre EN », « Technique EN », « Description EN ») : reconnues avant les françaises, qui commencent par les mêmes mots */
const FCOL_EN={titleEn:/^(nom|titre).*\b(en|anglais|english)\)?$|^(english )?title$/,mediumEn:/^techni.*\b(en|anglais|english)\)?$|^medium$/,descEn:/^descr.*\b(en|anglais|english)\)?$/};

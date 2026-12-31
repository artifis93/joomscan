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
const DIMENSIONS=/(\d+(?:[.,]\d+)?)\s*[x×]\s*(\d+(?:[.,]\d+)?)(?:\s*[x×]\s*\d+(?:[.,]\d+)?)?\s*cm\b/i;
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
/* le tableau prend les dimensions écrites, si elles vont avec son image (proportions à 8 % près) : sinon l'image serait déformée. Rend vrai s'il a changé */
function tailleSelonTechnique(k){const m=DIMENSIONS.exec(k.medium||'');if(!m||k.video)return false;const [H,L]=[m[1],m[2]].map(v=>+v.replace(',','.'));
  if(!(H>=1&&L>=1)||(H===k.h&&L===k.w)||Math.abs(H/L/(k.h/k.w)-1)>.08)return false;retailler(k,k=>{k.h=H;k.w=L});return true}
const PARTICULIERE='Collection particulière',estParticuliere=p=>normeTxt(p)==='collection particuliere';
/* « 1 250 », « 550,00 € » → nombre ; « Vendu », « Sur demande » → texte */
function ecrirePrix(t){if(typeof t==='number')return t;t=String(t).trim();const n=t.replace(/[\s\u00a0\u202f]|€|euros?$/gi,'').replace(',','.');return /^\d+(\.\d+)?$/.test(n)?+n:t}
const adresseSite=t=>{t=t.trim();return !t||/^[a-z]+:/i.test(t)||!/^[^\s@]+\.[^\s@]{2,}/.test(t)?t:'https://'+t};
/* colonnes anglaises (« Titre EN », « Technique EN », « Description EN ») : reconnues avant les françaises, qui commencent par les mêmes mots */
const FCOL_EN={titleEn:/^(nom|titre).*\b(en|anglais|english)\)?$|^(english )?title$/,mediumEn:/^techni.*\b(en|anglais|english)\)?$|^medium$/,descEn:/^descr.*\b(en|anglais|english)\)?$/};
function fichesAppliquer(T){const ix={};T.tete.forEach((h,i)=>{const n=normeTxt(h),en=Object.keys(FCOL_EN).find(k=>FCOL_EN[k].test(n));if(en){if(ix[en]==null)ix[en]=i;return}for(const k in FCOL)if(ix[k]==null&&FCOL[k].test(n))ix[k]=i});
  const H=EXPO.tableaux.filter(k=>k.wall>=0),faits=[],attente=[],a=(l,k)=>ix[k]==null?null:String(l[ix[k]]??'').trim();
  T.lignes.forEach(l=>{const o=+l[ix.ordre];if(!Number.isInteger(o)||o<1)return;if(!['nom','tech','taille','desc','prix','lien',...Object.keys(FCOL_EN)].some(k=>a(l,k))&&!(l.liens&&l.liens[ix.lien]))return;/* ligne vide : l'œuvre garde ses informations */
    /* pas de tableau à ce numéro : la ligne attend son image dans la liste */
    const w=H[o-1]||lignesEnAttente().find(x=>x.rang===o)||nouvelleLigne(o),avant=w.medium;
    const nom=a(l,'nom');if(nom){const an=w.year;ecrireNom(w,nom);if(!w.year)w.year=an}
    const tech=a(l,'tech'),taille=a(l,'taille');
    /* ancienne feuille, une seule colonne « Technique et Lieu » : elle remplace tout */
    if(tech!==null){if(taille===null&&/lieu|taille|dim/.test(normeTxt(T.tete[ix.tech]))){w.medium=ecrireTechnique(tech);delete w.lieu}else ecrireTech(w,tech)}
    if(taille||taille===''&&!DIMENSIONS.test(tech||''))ecrireTaille(w,taille);
    if(ix.desc!=null)w.desc=String((l.gras&&l.gras[ix.desc])??l[ix.desc]??'').trim();if(ix.lien!=null)w.url=(l.liens&&l.liens[ix.lien])||a(l,'lien');
    if(ix.prix!=null){const p=ecrirePrix(l[ix.prix]??'');if(p==='')delete w.price;else w.price=p}
    Object.keys(FCOL_EN).forEach(k=>{if(ix[k]==null)return;const v=String((k==='descEn'?l.gras&&l.gras[ix[k]]:null)??l[ix[k]]??'').trim();if(v)w[k]=v;else delete w[k]});
    if(H[o-1]){if(w.medium!==avant)tailleSelonTechnique(w);faits.push(o)}else attente.push(o)});
  return {faits,attente}}
/* prix affiché : un nombre devient « 1 250,00 € », un texte (« Vendu », « Sur demande ») reste tel quel */
const PRIX_EN={vendu:'Sold',reserve:'Reserved','sur demande':'On request','prix sur demande':'Price on request'};
function prixTexte(p){if(p==null||p==='')return '';if(typeof LANG==='string'&&LANG==='en'&&PRIX_EN[normeTxt(p)])return PRIX_EN[normeTxt(p)];if(estParticuliere(p))return tr('part');const n=ecrirePrix(p);
  /* écrit à la façon de la langue du visiteur : « 1 250,00 € », « €1,250.00 », « 1.250,00 € » */
  const L=typeof LANG==='string'&&LANG==='en'?'en-GB':'fr-FR';
  return typeof n==='number'?n.toLocaleString(L,{style:'currency',currency:'EUR'}):n}
/* 4. choix du fichier, liaison, rechargement */
{const cadd=$('cadd');let FH=null,veille=0,lecture=false,dernier='',tente=0;/* tente : date du dernier fichier essayé par la veille (un fichier illisible n'est pas relu en boucle) */
  const lien=document.createElement('div');lien.id='cfl';lien.hidden=true;
  lien.innerHTML='<span id="cfn"></span><button type="button" id="cfr" title="Relire la feuille Excel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5"/></svg>Recharger</button><button type="button" id="cfd" title="Ne plus lier cette feuille à la galerie (les informations restent)" aria-label="Délier la feuille">×</button>';
  const inp=document.createElement('input');inp.type='file';inp.accept='.xlsx,'+XLSX_MIME;inp.hidden=true;
  cadd.after(lien,inp);/* feuille liée : sous « Ajouter des images ». L'import lui-même est dans la liste des tableaux */
  const heure=t=>new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
  const etat=()=>{const f=S.fiches;lien.hidden=!f;if(!f)return;$('cfn').textContent='Feuille liée : '+f.nom+(dernier?' — '+dernier:'')+(FH?' (relue toute seule)':'')};
  async function lire(file,seul){if(lecture)return;lecture=true;try{const T=xlsxTableau(await xlsxFichiers(await file.arrayBuffer())),r=fichesAppliquer(T);
      S.fiches={nom:file.name,lu:Date.now(),mod:file.lastModified||0};
      dernier=(seul?'mise à jour ':'lue ')+'à '+heure(Date.now())+' : '+r.faits.length+' œuvre'+(r.faits.length>1?'s':'')+(r.attente.length?' ; en attente d’image : n° '+r.attente.join(', '):'');
      buildWorks();syncPanel();etapes('oeuvres');if(typeof VISITE.tableau!=='undefined'&&VISITE.tableau&&!$('card').hidden)showCard(VISITE.tableau)}
    catch(e){if(!(e&&e.attendue))signale('fiches Excel',e);dernier='illisible : '+(e&&e.message||e);if(!seul)alert('Feuille Excel illisible : '+(e&&e.message||e))}
    finally{lecture=false;etat()}}
  /* Chrome, Edge : accès gardé au fichier ; il est relu dès qu'il change (toutes les 3 s, onglet visible, en édition) */
  const surveiller=()=>{clearInterval(veille);veille=0;if(!FH)return;veille=setInterval(async()=>{if(!FH||document.hidden||lecture||!S.fiches)return;
      try{const f=await FH.getFile();if(f.lastModified!==S.fiches.mod&&f.lastModified!==tente){tente=f.lastModified;lire(f,true)}}catch(e){FH=null;surveiller();etat()}},3000)};
  async function choisir(){if(window.showOpenFilePicker){try{const [h]=await showOpenFilePicker({types:[{description:'Feuille Excel',accept:{[XLSX_MIME]:['.xlsx']}}]});
        FH=h;await lire(await h.getFile());surveiller();return}catch(e){if(e&&e.name==='AbortError')return;/* sélecteur refusé (page dans un cadre) : champ de fichier classique */}}
    inp.value='';inp.click()}
  inp.onchange=()=>{const f=inp.files&&inp.files[0];if(f){FH=null;surveiller();lire(f)}};
  $('cfr').onclick=async()=>{if(FH){try{await lire(await FH.getFile());return}catch(e){FH=null;surveiller()}}choisir()};
  $('cfd').onclick=()=>{delete S.fiches;FH=null;dernier='';surveiller();etat();etapes('oeuvres')};
  OUVRIR.apres.push(()=>{FH=null;dernier='';surveiller();etat()});etat();
  window.FICHES={lire,etat,choisir}}

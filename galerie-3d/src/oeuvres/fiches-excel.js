/* ===== Fiches des œuvres depuis une feuille Excel (.xlsx), liée à la galerie =====
   Colonnes reconnues par leur titre, sur la ligne qui contient « Ordre » : Ordre, Nom et date, Technique et Lieu, Description, Prix, Lien.
   Chaque ligne remplit l'œuvre accrochée qui porte ce N° d'ordre (celui de la fiche de l'œuvre). Une ligne sans rien d'autre que son numéro
   ne change rien. Une colonne absente ne touche pas au champ correspondant.
   Liaison : S.fiches = {nom, lu, mod} est enregistré avec l'exposition ; « Recharger » relit la feuille. Dans Chrome et Edge, quand le
   navigateur permet de garder l'accès au fichier (showOpenFilePicker), la feuille est relue toute seule dès qu'elle est enregistrée.
   Ailleurs, ou si la galerie est ouverte dans un cadre qui l'interdit, « Recharger » redemande le fichier : une page web ne peut pas
   relire seule un fichier de l'ordinateur.
   Lecture sans bibliothèque ni autre site : un .xlsx est un zip de fichiers XML, décompressés par le navigateur (DecompressionStream). */
/* erreur attendue (fichier qui n'est pas un classeur, sans colonne « Ordre »…) : expliquée à l'utilisateur, pas inscrite au journal comme une panne */
const ficheErr=m=>Object.assign(new Error(m),{attendue:true});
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
function xlsxTableau(F){const X=s=>new DOMParser().parseFromString(s,'application/xml'),tags=(n,t)=>[...n.getElementsByTagNameNS('*',t)],txt=n=>tags(n,'t').map(t=>t.textContent).join('');
  const SS=F['xl/sharedStrings.xml']?tags(X(F['xl/sharedStrings.xml']),'si').map(txt):[];
  let noms=Object.keys(F).filter(k=>/worksheets\//.test(k)).sort();
  try{const cible={};tags(X(F['xl/_rels/workbook.xml.rels']),'Relationship').forEach(r=>{cible[r.getAttribute('Id')]='xl/'+r.getAttribute('Target').replace(/^\/?xl\//,'')});
    const o=tags(X(F['xl/workbook.xml']),'sheet').map(s=>cible[s.getAttribute('r:id')]).filter(k=>F[k]);if(o.length)noms=o}catch(e){/* ordre des feuilles illisible : ordre des noms de fichier */}
  const col=r=>{let c=0;for(const ch of String(r).replace(/\d+$/,''))c=c*26+ch.charCodeAt(0)-64;return c-1};
  /* liens insérés dans Excel (« Insérer un lien ») : le texte affiché peut être « Voir le site », l'adresse est dans les relations de la feuille */
  const liensDe=(doc,nm)=>{const R={},rel=F[nm.replace(/([^/]+)$/,'_rels/$1.rels')];if(rel)tags(X(rel),'Relationship').forEach(r=>{R[r.getAttribute('Id')]=r.getAttribute('Target')});
    const o={};tags(doc,'hyperlink').forEach(h=>{const u=R[h.getAttribute('r:id')];if(u&&/^https?:\/\//i.test(u))o[h.getAttribute('ref')]=u});return o};
  for(const nm of noms){const L=[],doc=X(F[nm]),HL=liensDe(doc,nm);tags(doc,'row').forEach((row,ir)=>{const ligne=[];tags(row,'c').forEach((c,ic)=>{const t=c.getAttribute('t'),vv=tags(c,'v')[0],brut=vv?vv.textContent:'';
      const val=t==='s'?(SS[+brut]??''):t==='inlineStr'?txt(c):t==='str'||t==='e'||t==='b'?brut:brut===''?'':isFinite(+brut)?+brut:brut;const ci=c.getAttribute('r')?col(c.getAttribute('r')):ic;ligne[ci]=val;if(HL[c.getAttribute('r')])(ligne.liens||(ligne.liens={}))[ci]=HL[c.getAttribute('r')]});
    L[(+row.getAttribute('r')||ir+1)-1]=ligne});
    const tete=L.findIndex(l=>l&&l.some(v=>normeTxt(v)==='ordre'||/^n.? ?d.?ordre$/.test(normeTxt(v))));if(tete>=0)return {tete:L[tete],lignes:L.slice(tete+1).filter(Boolean)}}
  throw ficheErr('aucune feuille n’a de colonne « Ordre »')}
/* 3. lignes → œuvres accrochées, par N° d'ordre */
const FCOL={ordre:/^(n.? ?d.?)?ordre$|^n°$|^numero$/,nom:/^nom|^titre/,tech:/^techni/,desc:/^descr/,prix:/^prix/,lien:/^lien|^url|^site/};
function fichesAppliquer(T){const ix={};T.tete.forEach((h,i)=>{const n=normeTxt(h);for(const k in FCOL)if(ix[k]==null&&FCOL[k].test(n))ix[k]=i});
  const H=works.filter(k=>k.wall>=0),faits=[],manquent=[],a=(l,k)=>ix[k]==null?null:String(l[ix[k]]??'').trim();
  T.lignes.forEach(l=>{const o=+l[ix.ordre];if(!Number.isInteger(o)||o<1)return;if(!['nom','tech','desc','prix','lien'].some(k=>a(l,k))&&!(l.liens&&l.liens[ix.lien]))return;/* ligne vide : l'œuvre garde ses informations */
    const w=H[o-1];if(!w){manquent.push(o);return}
    const nom=a(l,'nom');if(nom){const m=nom.match(/^(.*?)[\s,;–—-]*\b(\d{4})$/);w.title=m&&m[1].trim()?m[1].trim():nom;if(m&&m[1].trim())w.year=m[2]}
    const tech=a(l,'tech');if(tech!==null)w.medium=tech.split(/\n+/).map(x=>x.replace(/^[\s–—•·*-]+/,'').trim()).filter(Boolean).join(', ');
    if(ix.desc!=null)w.desc=a(l,'desc');if(ix.lien!=null)w.url=(l.liens&&l.liens[ix.lien])||a(l,'lien');
    if(ix.prix!=null){const p=l[ix.prix];if(typeof p==='number')w.price=p;else if(a(l,'prix'))w.price=a(l,'prix');else delete w.price}
    faits.push(o)});
  return {faits,manquent}}
/* prix affiché : un nombre devient « 1 250 € », un texte (« Vendu », « Sur demande ») reste tel quel */
function prixTexte(p){if(p==null||p==='')return '';const n=typeof p==='number'?p:/^\d+([.,]\d+)?$/.test(String(p).trim())?+String(p).replace(',','.'):NaN;
  /* écrit à la façon de la langue du visiteur : « 1 250 € », « €1,250 », « 1.250 € », « 1250 € » */
  const L={en:'en-GB',de:'de-DE',es:'es-ES'}[typeof LANG==='string'?LANG:'']||'fr-FR';
  return isFinite(n)?n.toLocaleString(L,{style:'currency',currency:'EUR',maximumFractionDigits:n%1?2:0}):String(p)}
/* 4. bouton, liaison, rechargement */
{const cadd=$('cadd');let FH=null,veille=0,lecture=false,dernier='',tente=0;/* tente : date du dernier fichier essayé par la veille (un fichier illisible n'est pas relu en boucle) */
  const bt=document.createElement('button');bt.id='cfiche';bt.type='button';bt.className='wide';bt.textContent='Importer les fiches (Excel)…';bt.title='Feuille Excel : Ordre, Nom et date, Technique et Lieu, Description, Prix, Lien';
  const lien=document.createElement('div');lien.id='cfl';lien.hidden=true;
  lien.innerHTML='<span id="cfn"></span><button type="button" id="cfr" title="Relire la feuille Excel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5"/></svg>Recharger</button><button type="button" id="cfd" title="Ne plus lier cette feuille à la galerie (les informations restent)" aria-label="Délier la feuille">×</button>';
  const inp=document.createElement('input');inp.type='file';inp.accept='.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';inp.hidden=true;
  cadd.after(bt,lien,inp);/* juste sous « Ajouter des images » */
  const heure=t=>new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
  const etat=()=>{const f=S.fiches;lien.hidden=!f;if(!f)return;$('cfn').textContent='Feuille liée : '+f.nom+(dernier?' — '+dernier:'')+(FH?' (relue toute seule)':'')};
  async function lire(file,seul){if(lecture)return;lecture=true;try{const T=xlsxTableau(await xlsxFichiers(await file.arrayBuffer())),r=fichesAppliquer(T);
      S.fiches={nom:file.name,lu:Date.now(),mod:file.lastModified||0};
      dernier=(seul?'mise à jour ':'lue ')+'à '+heure(Date.now())+' : '+r.faits.length+' œuvre'+(r.faits.length>1?'s':'')+(r.manquent.length?' ; sans œuvre accrochée : n° '+r.manquent.join(', '):'');
      buildWorks();syncPanel();etapes('oeuvres');if(typeof curW!=='undefined'&&curW&&!$('card').hidden)showCard(curW)}
    catch(e){if(!(e&&e.attendue))signale('fiches Excel',e);dernier='illisible : '+(e&&e.message||e);if(!seul)alert('Feuille Excel illisible : '+(e&&e.message||e))}
    finally{lecture=false;etat()}}
  /* Chrome, Edge : accès gardé au fichier ; il est relu dès qu'il change (toutes les 3 s, onglet visible, en édition) */
  const surveiller=()=>{clearInterval(veille);veille=0;if(!FH)return;veille=setInterval(async()=>{if(!FH||document.hidden||lecture||!S.fiches)return;
      try{const f=await FH.getFile();if(f.lastModified!==S.fiches.mod&&f.lastModified!==tente){tente=f.lastModified;lire(f,true)}}catch(e){FH=null;surveiller();etat()}},3000)};
  async function choisir(){if(window.showOpenFilePicker){try{const [h]=await showOpenFilePicker({types:[{description:'Feuille Excel',accept:{'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':['.xlsx']}}]});
        FH=h;await lire(await h.getFile());surveiller();return}catch(e){if(e&&e.name==='AbortError')return;/* sélecteur refusé (page dans un cadre) : champ de fichier classique */}}
    inp.value='';inp.click()}
  inp.onchange=()=>{const f=inp.files&&inp.files[0];if(f){FH=null;surveiller();lire(f)}};
  bt.onclick=choisir;
  $('cfr').onclick=async()=>{if(FH){try{await lire(await FH.getFile());return}catch(e){FH=null;surveiller()}}choisir()};
  $('cfd').onclick=()=>{delete S.fiches;FH=null;dernier='';surveiller();etat();etapes('oeuvres')};
  OUVRIR.apres.push(()=>{FH=null;dernier='';surveiller();etat()});etat();
  window.FICHES={lire,etat}}

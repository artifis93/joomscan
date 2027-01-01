/* Feuille Excel liée à la galerie : ses lignes vont aux œuvres accrochées (lecture du classeur : assets/processors/fiches-excel.js) */
/* le tableau prend les dimensions écrites, si elles vont avec son image (proportions à 8 % près) : sinon l'image serait déformée. Rend vrai s'il a changé */
function tailleSelonTechnique(k){const m=DIMENSIONS.exec(k.medium||'');if(!m||k.video)return false;const [H,L]=[m[1],m[2]].map(v=>+v.replace(',','.'));
  if(!(H>=1&&L>=1)||(H===k.h&&L===k.w)||Math.abs(H/L/(k.h/k.w)-1)>.08)return false;retailler(k,k=>{k.h=H;k.w=L});return true}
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

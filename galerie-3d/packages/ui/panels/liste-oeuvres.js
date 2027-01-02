/* ===== Liste des tableaux : un petit tableur dans la galerie =====
   Une ligne par tableau : Ordre, Nom et date, Technique, Taille et lieu, Description, Prix, Lien. La liste n'a pas de données à elle : chaque cellule lit et écrit
   directement l'œuvre (works), donc la galerie suit à chaque lettre tapée, et le panneau de droite ou une feuille Excel relue mettent la liste à jour.
   Ligne en attente d'image : S.lignes = [{id, rang, title, year, medium, lieu, desc, price, url}] (mêmes noms de champs qu'une œuvre). Elle devient un tableau
   dès qu'elle reçoit son image ; jusque-là, rien n'est accroché et rien n'est publié.
   La lecture et l'écriture des cellules (nom, technique, prix…) sont dans fiches-excel.js : mêmes règles pour la liste et pour Excel. */
const lignesEnAttente=()=>S.lignes||(S.lignes=[]);
/* rang affiché d'une ligne en attente : celui demandé, ou le premier libre après les tableaux accrochés */
function rangsLignes(){let der=EXPO.tableaux.filter(k=>k.wall>=0).length;return [...(S.lignes||[])].sort((p,q)=>p.rang-q.rang).map(l=>[l,der=Math.max(der+1,l.rang||0)])}
const nouvelleLigne=(rang,champs)=>{const l={id:'l'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),rang,title:'',...champs};lignesEnAttente().push(l);return l};
/* une ligne en attente donne ses informations au tableau k et disparaît */
function donnerLigne(l,k){if(l.medium)ecrireTech(k,l.medium);/* la taille lue dans le nom du fichier reste, si la ligne n'en donne pas */['title','year','desc','price','url','titleEn','mediumEn','descEn'].forEach(c=>{if(l[c]!=null&&l[c]!=='')k[c]=l[c]});if(l.lieu)ecrireTaille(k,l.lieu);S.lignes=S.lignes.filter(x=>x!==l);tailleSelonTechnique(k)}
/* tableaux qui viennent d'être ajoutés : [[k, numéro du nom de fichier ou Infinity]…]. Chacun reçoit la ligne visée (image choisie dans la ligne), sinon celle
   du numéro de son fichier, sinon celle de son N° d'ordre. Rend vrai si une ligne a été remplie */
let ligneVisee=null;
function remplirLignes(neufs){const visee=ligneVisee;ligneVisee=null;if(!S.lignes||!S.lignes.length)return false;const zero=neufs.some(([,n])=>n===0)?1:0;let fait=false;
  for(const [k,n] of neufs){const parNumero=S.lignes.find(l=>l.rang===n+zero),l=visee&&S.lignes.includes(visee)?visee:parNumero||(k.wall>=0&&n===Infinity&&S.lignes.find(l=>l.rang===ON(k)));if(!l)continue;
    const rang=l.rang;donnerLigne(l,k);fait=true;const N=EXPO.tableaux.filter(x=>x.wall>=0).length;if(k.wall>=0&&(l===visee||l===parNumero)&&ON(k)!==Math.min(rang,N))changerOrdre(k,rang)}
  return fait}
/* premier emplacement libre après le dernier tableau accroché, dans le sens de la visite */
function emplacementSuivant(){const sl=SL(),pris=z=>EXPO.tableaux.some(w=>slotMatch(z,w)),der=sl.reduce((m,z,i)=>pris(z)?i:m,-1);return sl.slice(der+1).find(z=>!pris(z))||sl.find(z=>!pris(z))||null}

/* --- écriture de la feuille Excel : Arial 14, colonnes centrées, description justifiée, gras gardé --- */
const tiret=t=>t&&'– '+t;
function listeXlsx(rangees){const X=t=>esc(String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')),col=c=>String.fromCharCode(65+c),liens=[];
  const police=g=>'<rPr>'+(g?'<b/>':'')+'<sz val="14"/><color rgb="FF1D2123"/><rFont val="Arial"/><family val="2"/></rPr>';
  const riche=t=>t.split(/(\*\*.+?\*\*)/).filter(Boolean).map(s=>{const g=/^\*\*(.+)\*\*$/.exec(s);return '<r>'+police(g)+'<t xml:space="preserve">'+X(g?g[1]:s)+'</t></r>'}).join('');
  const cel=(v,r,c,st)=>{const ref=col(c)+r;if(v==null||v==='')return `<c r="${ref}" s="${st}"/>`;if(typeof v==='number')return `<c r="${ref}" s="${st}"><v>${v}</v></c>`;
    return `<c r="${ref}" s="${st}" t="inlineStr"><is>${/\*\*.+?\*\*/.test(v)&&(c===4||c===9)?riche(v):'<t xml:space="preserve">'+X(v)+'</t>'}</is></c>`};
  const T=['Ordre','Nom et date','Technique','Taille et lieu','Description','Prix','Lien','Titre EN','Technique EN','Description EN'],L=['<row r="1">'+T.map((t,c)=>cel(t,1,c,1)).join('')+'</row>'];
  rangees.forEach(({o,rang},i)=>{const r=i+2,p=ecrirePrix(o.price??'');if(/^https?:\/\//i.test(o.url||''))liens.push(['G'+r,o.url]);
    L.push(`<row r="${r}">`+[rang,lireNom(o),tiret(lireTech(o)),tiret(lireTaille(o)),o.desc||'',p,o.url||'',o.titleEn||'',o.mediumEn||'',o.descEn||''].map((v,c)=>cel(v,r,c,[2,2,2,2,3,4,5,2,2,3][c])).join('')+'</row>')});
  const x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns='http://schemas.openxmlformats.org/',m='xmlns="'+ns+'spreadsheetml/2006/main"',R=ns+'officeDocument/2006/relationships',P=ns+'package/2006/',ct='application/vnd.openxmlformats-officedocument.spreadsheetml.',bord='<border><left style="thin"><color rgb="FFC9CED8"/></left><right style="thin"><color rgb="FFC9CED8"/></right><top style="thin"><color rgb="FFC9CED8"/></top><bottom style="thin"><color rgb="FFC9CED8"/></bottom><diagonal/></border>',
   xf=(num,font,fill,h)=>`<xf numFmtId="${num}" fontId="${font}" fillId="${fill}" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${h}" vertical="center" wrapText="1"/></xf>`,
   fonte=(b,c,u)=>'<font>'+(b?'<b/>':'')+(u?'<u/>':'')+'<sz val="14"/><color rgb="FF'+c+'"/><name val="Arial"/><family val="2"/></font>';
  const F={'[Content_Types].xml':`<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${ct}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${ct}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${ct}styles+xml"/></Types>`,
   '_rels/.rels':`<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
   'xl/workbook.xml':`<workbook ${m} xmlns:r="${R}"><sheets><sheet name="Fiches" sheetId="1" r:id="rId1"/></sheets></workbook>`,
   'xl/_rels/workbook.xml.rels':`<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
   'xl/styles.xml':`<styleSheet ${m}><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00\\ &quot;€&quot;"/></numFmts><fonts count="3">${fonte(0,'1D2123')}${fonte(1,'1D2123')}${fonte(0,'1A5FD6',1)}</fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EEF9"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${bord}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xf(0,1,2,'center')}${xf(0,0,0,'center')}${xf(0,0,0,'justify')}${xf(164,0,0,'center')}${xf(0,2,0,'center')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
   'xl/worksheets/sheet1.xml':`<worksheet ${m} xmlns:r="${R}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${[10,30,34,30,80,26,42,30,34,80].map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${L.join('')}</sheetData>${liens.length?'<hyperlinks>'+liens.map(([r],i)=>`<hyperlink ref="${r}" r:id="rId${i+1}"/>`).join('')+'</hyperlinks>':''}</worksheet>`};
  if(liens.length)F['xl/worksheets/_rels/sheet1.xml.rels']=`<Relationships xmlns="${P}relationships">${liens.map(([,u],i)=>`<Relationship Id="rId${i+1}" Type="${R}/hyperlink" Target="${X(u)}" TargetMode="External"/>`).join('')}</Relationships>`;
  const en=new TextEncoder();return new Blob([MODULES.ecrireZip(Object.entries(F).map(([name,t])=>({name,data:en.encode(x+t)})))],{type:XLSX_MIME})}

/* contenu d'une cellule mise en forme → texte de la galerie : gras entre **, une ligne par <br> ou paragraphe */
function marques(n,source){let t='';n.childNodes.forEach(c=>{if(c.nodeType===3){t+=source?c.nodeValue.replace(/\s+/g,' '):c.nodeValue;return}if(c.nodeType!==1||/^(STYLE|SCRIPT|TITLE)$/.test(c.tagName))return;if(c.tagName==='BR'){t+='\n';return}
    let s=marques(c,source);if(/^(B|STRONG)$/.test(c.tagName)&&!/^(normal|[1-5]00)$/.test(c.style.fontWeight)||/^(bold|bolder|[6-9]00)$/.test(c.style.fontWeight))s=s.replace(/\*\*/g,'').split('\n').map(l=>l.trim()?'**'+l+'**':l).join('\n');
    if(/^(DIV|P|LI|TR|H\d)$/.test(c.tagName)){if(t&&!t.endsWith('\n'))t+='\n';if(!s.endsWith('\n'))s+='\n'}t+=s});return t.replace(/\*\*\*\*/g,'')}

/* --- fenêtre --- */
const LISTE=(()=>{const I=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>',PLUS='M12 5v14M5 12h14',COLS=['Image','Ordre','Nom et date','Technique','Taille et lieu','Description','Prix','Lien','Titre EN','Technique EN','Description EN'];
  const m=document.createElement('div');m.id='lst';m.hidden=true;m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Liste des tableaux');
  m.innerHTML='<header><b>Liste des tableaux</b><small id="lsn"></small><button type="button" class="rb x" id="lsx" aria-label="Fermer">✕</button></header>'
   +'<div class="lsb"><button type="button" class="pri" id="lsp">'+I(PLUS)+'Ligne</button><button type="button" id="lsa">'+I('M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01')+'Images…</button><button type="button" id="lsi">'+I('M12 4v11M8 11l4 4 4-4M5 14v5h14v-5')+'Importer (Excel)…</button>'
   +'<div class="lsm"><button type="button" id="lse" aria-haspopup="menu" aria-expanded="false">'+I('M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6')+'Enregistrer'+I('M7 10l5 5 5-5')+'</button><div role="menu" id="lsd" hidden><button type="button" role="menuitem" id="lsl">La liste, en Excel (.xlsx)…</button><button type="button" role="menuitem" id="lst0">Toute l’exposition…</button></div></div>'
   +'<button type="button" id="lsg" title="Mettre en gras le texte choisi dans la description (Ctrl+B)"><b>G</b></button></div>'
   +'<div class="lsc"><table><thead><tr>'+COLS.map(c=>'<th scope="col">'+c+'</th>').join('')+'<th></th></tr></thead><tbody></tbody></table><button type="button" id="lsp2" aria-label="Ajouter une ligne" title="Ajouter une ligne">'+I(PLUS)+'</button>'+document.querySelector('.aidn').outerHTML+'</div><input type="file" id="lsf" accept="image/*" hidden>';
  document.body.append(m);const corps=m.querySelector('tbody'),R=new Map();let cible=null;
  const de=id=>EXPO.tableaux.find(k=>k.id===id)||(S.lignes||[]).find(l=>l.id===id),estLigne=o=>!!S.lignes&&S.lignes.includes(o);
  /* accrochés dans l'ordre de la visite, puis lignes en attente d'image, puis tableaux rangés dans le catalogue */
  const rangees=()=>[...EXPO.tableaux.filter(k=>k.wall>=0).map((o,i)=>({o,rang:i+1})),...rangsLignes().map(([o,rang])=>({o,rang})),...EXPO.tableaux.filter(k=>k.wall<0).map(o=>({o,rang:null}))];
  /* cellules : lire(o) → texte montré ; ecrire(o,texte) */
  const C={nom:[lireNom,ecrireNom],tech:[o=>tiret(lireTech(o)),ecrireTech],taille:[o=>tiret(lireTaille(o)),ecrireTaille],desc:[o=>o.desc||'',(o,t)=>{o.desc=t}],prix:[o=>prixTexte(ecrirePrix(o.price??'')),(o,t)=>{const p=ecrirePrix(t);if(p==='')delete o.price;else o.price=p}],lien:[o=>o.url||'',(o,t)=>{o.url=adresseSite(t)}],
    titleEn:[o=>o.titleEn||'',(o,t)=>{o.titleEn=t}],mediumEn:[o=>o.mediumEn||'',(o,t)=>{o.mediumEn=t}],descEn:[o=>o.descEn||'',(o,t)=>{o.descEn=t}]};
  const montrer=(cel,k,o)=>{const t=C[k][0](o);if(cel._t===t)return;cel._t=t;if(k==='desc'||k==='descEn')cel.innerHTML=rich(t);else cel.textContent=t};
  function ligne(id){const tr=document.createElement('tr');tr.dataset.id=id;
    tr.innerHTML='<td class="lv"><button type="button"></button></td><td class="lo" data-l="Ordre"><button type="button" class="lp" aria-label="Déplacer la ligne (flèches haut et bas)" title="Glissez pour déplacer la ligne : l’ordre de l’exposition suit">'+I('M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01')+'</button><input inputmode="numeric" aria-label="Ordre"></td>'
     +['nom','tech','taille','desc','prix','lien','titleEn','mediumEn','descEn'].map((k,i)=>'<td class="l-'+k+'" data-l="'+COLS[i+2]+'"><div class="ce" data-k="'+k+'" contenteditable="true" role="textbox" aria-multiline="'+['tech','taille','desc','descEn'].includes(k)+'" aria-label="'+COLS[i+2]+'" spellcheck="'+(k==='desc'||k==='descEn')+'"'+(k.endsWith('En')?' lang="en"':'')+'></div>'+(k==='prix'?'<button type="button" class="cpart" aria-pressed="false">Collection particulière</button>':k==='lien'?'<a class="lvoir" target="_blank" rel="noopener noreferrer" hidden>Ouvrir ↗</a>':'')+'</td>').join('')
     +'<td class="lx"><button type="button" aria-label="Supprimer la ligne" title="Supprimer la ligne">✕</button></td>';return tr}
  function maj(tr,{o,rang}){const l=estLigne(o),v=tr.querySelector('.lv button'),im=l?'':o.img,q=tr.querySelector('.lo input'),act=document.activeElement;
    if(v._i!==im||!v.firstChild){v._i=im;v.innerHTML=im?'<img alt="" loading="lazy" decoding="async">':I(PLUS)+'<span>Image</span>';if(im)v.firstChild.src=im}
    v.title=l?'Choisir l’image : le tableau s’accroche tout de suite':o.video?'Vidéo':'Changer l’image';v.setAttribute('aria-label',v.title);v.disabled=!!o.video;tr.classList.toggle('att',l);
    if(q!==act)q.value=rang??'';q.disabled=rang===null;tr.querySelector('.lp').hidden=rang===null;q.placeholder=rang===null?'–':'';q.title=rang===null?'Rangé dans le catalogue : accrochez-le pour lui donner un numéro':'Numéro dans la visite';
    tr.querySelectorAll('.ce').forEach(c=>{if(c!==act)montrer(c,c.dataset.k,o)});/* aucune taille écrite : celle du tableau dans la galerie, en gris */tr.querySelector('.l-taille .ce').dataset.vide=o.h?tailleCm(o):'';const cp=estParticuliere(o.price);tr.querySelector('.cpart').setAttribute('aria-pressed',cp);
    const a=tr.querySelector('.lvoir'),ok=/^https?:\/\//i.test(o.url||'');a.hidden=!ok;if(ok)a.href=o.url}
  function afficher(){if(m.hidden)return;const L=rangees(),vus=new Set(L.map(x=>x.o.id));for(const [id,tr] of R)if(!vus.has(id)){tr.remove();R.delete(id)}
    /* une ligne n'est déplacée que si elle change de place : la cellule où l'on écrit garde le curseur */
    let suiv=corps.firstElementChild;for(const x of L){let tr=R.get(x.o.id);if(!tr)R.set(x.o.id,tr=ligne(x.o.id));if(tr===suiv)suiv=suiv.nextElementSibling;else corps.insertBefore(tr,suiv);maj(tr,x)}
    const n=EXPO.tableaux.length,a=(S.lignes||[]).length,f=$('cfl').hidden?'':' · '+$('cfn').textContent;$('lsn').textContent=n+' tableau'+(n>1?'x':'')+(a?' · '+a+' en attente d’image':'')+f}
  const ouvrir=()=>{if(EDITION.mode!=='edit')$('mode').click();m.hidden=false;afficher();$('lsx').focus()},menuEnr=v=>{$('lsd').hidden=!v;$('lse').setAttribute('aria-expanded',v)},
   finir=()=>{const a=document.activeElement;if(m.contains(a))a.blur()},fermer=()=>{finir();menuEnr(false);m.hidden=true;fillCat();syncPanel()};
  const ajouter=()=>{const L=rangsLignes(),l=nouvelleLigne((L.length?L.at(-1)[1]:EXPO.tableaux.filter(k=>k.wall>=0).length)+1);etatModifie();afficher();const tr=R.get(l.id);tr.scrollIntoView({block:'nearest'});tr.querySelector('[data-k=nom]').focus()};
  $('lsp').onclick=$('lsp2').onclick=ajouter;$('lsx').onclick=fermer;$('lsa').onclick=()=>{finir();EDITION.changer({emplacement:null});$('f').click()};$('lsi').onclick=()=>{finir();FICHES.choisir()};
  $('lse').onclick=()=>menuEnr($('lsd').hidden);m.addEventListener('click',e=>{if(!e.target.closest('.lsm'))menuEnr(false)});
  $('lst0').onclick=()=>{menuEnr(false);finir();$('sv').click()};
  $('lsl').onclick=()=>{menuEnr(false);finir();return enregistrerFichier('Liste des tableaux'+(S.title?' - '+S.title:''),'.xlsx',listeXlsx(rangees()),'Feuille Excel',XLSX_MIME)};
  /* saisie : l'œuvre change à chaque lettre */
  corps.addEventListener('input',e=>{const c=e.target.closest('.ce');if(!c)return;const o=de(c.closest('tr').dataset.id);if(!o)return;const k=c.dataset.k,t=(/^desc/.test(k)?marques(c):c.innerText).replace(/\u00a0/g,' ').trimEnd();if((k==='tech'||k==='taille')&&c._av===undefined)c._av=o.medium||'';C[k][1](o,t);c._t=null;etatModifie()});
  corps.addEventListener('focusout',e=>{const c=e.target.closest('.ce');if(!c)return;const o=de(c.closest('tr').dataset.id);if(!o)return;const av=c._av;delete c._av;montrer(c,c.dataset.k,o);if(!estLigne(o)){if(av!==undefined&&av!==o.medium){if(tailleSelonTechnique(o))buildWorks();else{const d=DIMENSIONS.exec(o.medium);if(d&&!o.video&&[o.h,o.w].some((v,i)=>Math.abs(v-+d[i+1].replace(',','.'))>.05))notify('La taille écrite n’a pas les proportions de l’image (hauteur x largeur) : dans la galerie, le tableau garde '+tailleCm(o)+'.')}}fillCat();syncPanel()}});
  corps.addEventListener('keydown',e=>{const c=e.target.closest('.ce');if(e.target.closest('.lo')&&e.key==='Enter'){e.target.blur();return}if(!c||e.key!=='Enter'||e.isComposing)return;e.preventDefault();if(c.getAttribute('aria-multiline')==='true')document.execCommand('insertLineBreak');else c.blur()});
  corps.addEventListener('paste',e=>{const c=e.target.closest('.ce');if(!c)return;e.preventDefault();const d=e.clipboardData,h=d.getData('text/html');let t=d.getData('text/plain').replace(/\r/g,'');
    if(/^desc/.test(c.dataset.k)){if(h)t=marques(new DOMParser().parseFromString(h,'text/html').body,true)||t;document.execCommand('insertHTML',false,rich(t.trim()))}else document.execCommand('insertText',false,/^(tech|taille)$/.test(c.dataset.k)?t.trim():t.replace(/\s+/g,' ').trim())});
  corps.addEventListener('change',e=>{if(!e.target.closest('.lo'))return;const o=de(e.target.closest('tr').dataset.id),n=Math.round(+e.target.value);if(o&&n>=1){if(estLigne(o)){o.rang=n;etatModifie()}else ranger(o,n)}e.target.blur();afficher()});
  /* déplacer une ligne : par sa poignée (souris ou doigt) ou avec les flèches. Un tableau se range parmi les tableaux accrochés, une ligne en attente parmi les lignes en attente */
  const ranger=(o,n)=>{const m=deplacerOeuvre(o,n)||(S.fiches?'Ordre changé. La feuille Excel liée garde l’ancien : enregistrez la liste en Excel pour la remplacer.':'');if(m)notify(m)},
   groupe=o=>rangees().filter(x=>x.rang!==null&&estLigne(x.o)===estLigne(o)),
   deplacer=(o,i)=>{const G=groupe(o),de=G.findIndex(x=>x.o===o);i=Math.max(0,Math.min(G.length-1,i));if(i===de)return;
     if(estLigne(o)){const N=G.map(x=>x.rang),L=G.map(x=>x.o);L.splice(i,0,L.splice(de,1)[0]);L.forEach((l,j)=>l.rang=N[j]);etatModifie()}else ranger(o,i+1);
     afficher();const tr=R.get(o.id);tr.scrollIntoView({block:'nearest'});tr.querySelector('.lp').focus({preventScroll:true})};
  corps.addEventListener('keydown',e=>{const s={ArrowUp:-1,ArrowDown:1}[e.key];if(!s||!e.target.closest('.lp'))return;e.preventDefault();const o=de(e.target.closest('tr').dataset.id);deplacer(o,groupe(o).findIndex(x=>x.o===o)+s)});
  corps.addEventListener('pointerdown',e=>{const g=e.target.closest('.lp');if(!g||e.button)return;e.preventDefault();finir();const tr=g.closest('tr'),o=de(tr.dataset.id),z=m.querySelector('.lsc'),y0=tr.getBoundingClientRect().top;
    /* lignes repliées pendant le déplacement, celle que l'on tient reste sous le doigt */m.classList.add('tri');tr.classList.add('tenue');z.scrollTop+=tr.getBoundingClientRect().top-y0;
    const G=groupe(o).map(x=>R.get(x.o.id)),de0=G.indexOf(tr),A=G.filter(x=>x!==tr),lieu=x=>{const q=x.getBoundingClientRect(),t=q.top+z.scrollTop;return {t,h:q.height,m:t+q.height/2}},L=A.map(lieu),moi=lieu(tr),
     /* elle ne sort pas de son groupe de lignes : sinon la liste s'allongerait et défilerait sans fin */haut=Math.min(moi.t,...L.map(q=>q.t)),bas=Math.max(moi.t+moi.h,...L.map(q=>q.t+q.h))-moi.h,prise=e.clientY-tr.getBoundingClientRect().top;
    let y=e.clientY,i=de0,anim=0,t0=performance.now();
    const suivre=()=>{const r=z.getBoundingClientRect(),v=y<r.top+70?-1:y>r.bottom-60?1:0,t=performance.now();if(v)z.scrollTop+=v*Math.min(120,(t-t0)*.6);t0=t;/* 600 pixels par seconde, quel que soit l'appareil */
      tr.style.transform='translateY('+(Math.max(haut,Math.min(bas,y-prise+z.scrollTop))-moi.t)+'px)';
      /* les autres lignes s'écartent : la place libre est celle où elle se posera */
      i=L.filter(q=>q.m<y+z.scrollTop).length;A.forEach((x,j)=>{const d=j<de0&&j>=i?moi.h:j>=de0&&j<i?-moi.h:0;x.style.transform=d?'translateY('+d+'px)':''});anim=requestAnimationFrame(suivre)},
     bouge=e=>{y=e.clientY},fin=e=>{cancelAnimationFrame(anim);if(e.type==='pointerup'){y=e.clientY;suivre();cancelAnimationFrame(anim)}['pointermove','pointerup','pointercancel'].forEach((t,j)=>g.removeEventListener(t,j?fin:bouge));removeEventListener('keydown',echap,true);
       tr.style.transform='';tr.classList.remove('tenue');A.forEach(x=>x.style.transform='');m.classList.remove('tri');if(e.type==='pointerup')deplacer(o,i);tr.scrollIntoView({block:'nearest'})},
     echap=e=>{if(e.key==='Escape'){e.stopPropagation();fin(e)}};
    g.setPointerCapture(e.pointerId);g.addEventListener('pointermove',bouge);g.addEventListener('pointerup',fin);g.addEventListener('pointercancel',fin);addEventListener('keydown',echap,true);suivre()});
  corps.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.classList.contains('lp'))return;const o=de(b.closest('tr').dataset.id);if(!o)return;
    if(b.classList.contains('cpart')){if(estParticuliere(o.price))delete o.price;else o.price=PARTICULIERE;etatModifie();syncPanel();afficher()}
    else if(b.closest('.lv')){cible=o;$('lsf').value='';$('lsf').click()}
    else if(b.closest('.lx')){const vide=estLigne(o)&&!['title','medium','lieu','desc','price','url'].some(k=>o[k]);
      if(!vide&&!await demander('Supprimer « '+(o.title||'Sans titre')+' » ?',estLigne(o)?'La ligne et ses informations seront effacées de la liste.':'Le tableau sera retiré de la galerie, avec ses informations.','Supprimer'))return;
      if(estLigne(o)){S.lignes=S.lignes.filter(l=>l!==o);etatModifie()}else if(EXPO.tableaux.includes(o))oterOeuvre(o);afficher()}});
  /* image d'une ligne : ligne en attente → nouveau tableau accroché à la suite ; tableau → son image est remplacée, sa largeur est gardée */
  $('lsf').onchange=async e=>{const f=e.target.files[0],o=cible;cible=null;if(!f||!o)return;
    if(estLigne(o)){ligneVisee=o;EDITION.changer({emplacement:emplacementSuivant()});await $('f').onchange({target:{files:[f]}});ligneVisee=null;return}
    const l=await lireImg(f);if(!l||!EXPO.tableaux.includes(o))return;delete o.cont;Object.assign(o,imageOeuvre(l.im));if(TX[o.id]){TX[o.id].dispose();delete TX[o.id]}
    retailler(o,k=>{k.h=Math.max(1,Math.round(k.w*l.im.height/l.im.width*10)/10)});buildWorks();syncPanel()};
  $('lsg').onpointerdown=e=>e.preventDefault();$('lsg').onclick=()=>{const a=document.activeElement;if(a&&a.dataset&&a.dataset.k==='desc')document.execCommand('bold');else notify('Choisissez d’abord du texte dans une description.')};
  m.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('.nmd')){e.stopPropagation();$('lsd').hidden?fermer():menuEnr(false)}});
/* images ajoutées : elles remplissent les lignes de la liste qui les attendent */APRES.ajout.push(neufs=>{if(remplirLignes(neufs)){buildWorks();syncPanel()}});
  APRES.etat.push(afficher);
  const bt=document.createElement('button');bt.id='cliste';bt.type='button';bt.className='wide';bt.textContent='Liste des tableaux…';bt.title='Noms, techniques, descriptions, prix et liens de tous les tableaux, dans un tableau modifiable';bt.onclick=ouvrir;$('csup').before(bt);
  return {ouvrir,fermer,afficher,rangees}})();

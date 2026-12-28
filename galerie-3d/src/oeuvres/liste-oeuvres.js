/* ===== Liste des tableaux : un petit tableur dans la galerie =====
   Une ligne par tableau : Ordre, Nom et date, Technique, Taille et lieu, Description, Prix, Lien. La liste n'a pas de données à elle : chaque cellule lit et écrit
   directement l'œuvre (works), donc la galerie suit à chaque lettre tapée, et le panneau de droite ou une feuille Excel relue mettent la liste à jour.
   Ligne en attente d'image : S.lignes = [{id, rang, title, year, medium, lieu, desc, price, url}] (mêmes noms de champs qu'une œuvre). Elle devient un tableau
   dès qu'elle reçoit son image ; jusque-là, rien n'est accroché et rien n'est publié.
   La lecture et l'écriture des cellules (nom, technique, prix…) sont dans fiches-excel.js : mêmes règles pour la liste et pour Excel. */
const lignesEnAttente=()=>S.lignes||(S.lignes=[]);
/* rang affiché d'une ligne en attente : celui demandé, ou le premier libre après les tableaux accrochés */
function rangsLignes(){let der=works.filter(k=>k.wall>=0).length;return [...(S.lignes||[])].sort((p,q)=>p.rang-q.rang).map(l=>[l,der=Math.max(der+1,l.rang||0)])}
const nouvelleLigne=(rang,champs)=>{const l={id:'l'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),rang,title:'',...champs};lignesEnAttente().push(l);return l};
/* une ligne en attente donne ses informations au tableau k et disparaît */
function donnerLigne(l,k){['title','year','medium','desc','price','url'].forEach(c=>{if(l[c]!=null&&l[c]!=='')k[c]=l[c]});if(l.lieu)ecrireTaille(k,l.lieu);S.lignes=S.lignes.filter(x=>x!==l);tailleSelonTechnique(k)}
/* tableaux qui viennent d'être ajoutés : [[k, numéro du nom de fichier ou Infinity]…]. Chacun reçoit la ligne visée (image choisie dans la ligne), sinon celle
   du numéro de son fichier, sinon celle de son N° d'ordre. Rend vrai si une ligne a été remplie */
let ligneVisee=null;
function remplirLignes(neufs){const visee=ligneVisee;ligneVisee=null;if(!S.lignes||!S.lignes.length)return false;const zero=neufs.some(([,n])=>n===0)?1:0;let fait=false;
  for(const [k,n] of neufs){const parNumero=S.lignes.find(l=>l.rang===n+zero),l=visee&&S.lignes.includes(visee)?visee:parNumero||(k.wall>=0&&n===Infinity&&S.lignes.find(l=>l.rang===ON(k)));if(!l)continue;
    const rang=l.rang;donnerLigne(l,k);fait=true;const N=works.filter(x=>x.wall>=0).length;if(k.wall>=0&&(l===visee||l===parNumero)&&ON(k)!==Math.min(rang,N))changerOrdre(k,rang)}
  return fait}
/* premier emplacement libre après le dernier tableau accroché, dans le sens de la visite */
function emplacementSuivant(){const sl=SL(),pris=z=>works.some(w=>slotMatch(z,w)),der=sl.reduce((m,z,i)=>pris(z)?i:m,-1);return sl.slice(der+1).find(z=>!pris(z))||sl.find(z=>!pris(z))||null}

/* --- écriture de la feuille Excel : Arial 14, colonnes centrées, description justifiée, gras gardé --- */
const tiret=t=>t&&'– '+t;
function listeXlsx(rangees){const X=t=>esc(String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')),col=c=>String.fromCharCode(65+c),liens=[];
  const police=g=>'<rPr>'+(g?'<b/>':'')+'<sz val="14"/><color rgb="FF1D2123"/><rFont val="Arial"/><family val="2"/></rPr>';
  const riche=t=>t.split(/(\*\*.+?\*\*)/).filter(Boolean).map(s=>{const g=/^\*\*(.+)\*\*$/.exec(s);return '<r>'+police(g)+'<t xml:space="preserve">'+X(g?g[1]:s)+'</t></r>'}).join('');
  const cel=(v,r,c,st)=>{const ref=col(c)+r;if(v==null||v==='')return `<c r="${ref}" s="${st}"/>`;if(typeof v==='number')return `<c r="${ref}" s="${st}"><v>${v}</v></c>`;
    return `<c r="${ref}" s="${st}" t="inlineStr"><is>${/\*\*.+?\*\*/.test(v)&&c===4?riche(v):'<t xml:space="preserve">'+X(v)+'</t>'}</is></c>`};
  const T=['Ordre','Nom et date','Technique','Taille et lieu','Description','Prix','Lien'],L=['<row r="1">'+T.map((t,c)=>cel(t,1,c,1)).join('')+'</row>'];
  rangees.forEach(({o,rang},i)=>{const r=i+2,p=ecrirePrix(o.price??'');if(/^https?:\/\//i.test(o.url||''))liens.push(['G'+r,o.url]);
    L.push(`<row r="${r}">`+[rang,lireNom(o),tiret(lireTech(o)),tiret(lireTaille(o)),o.desc||'',p,o.url||''].map((v,c)=>cel(v,r,c,[2,2,2,2,3,4,5][c])).join('')+'</row>')});
  const x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns='http://schemas.openxmlformats.org/',m='xmlns="'+ns+'spreadsheetml/2006/main"',R=ns+'officeDocument/2006/relationships',P=ns+'package/2006/',ct='application/vnd.openxmlformats-officedocument.spreadsheetml.',bord='<border><left style="thin"><color rgb="FFC9CED8"/></left><right style="thin"><color rgb="FFC9CED8"/></right><top style="thin"><color rgb="FFC9CED8"/></top><bottom style="thin"><color rgb="FFC9CED8"/></bottom><diagonal/></border>',
   xf=(num,font,fill,h)=>`<xf numFmtId="${num}" fontId="${font}" fillId="${fill}" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${h}" vertical="center" wrapText="1"/></xf>`,
   fonte=(b,c,u)=>'<font>'+(b?'<b/>':'')+(u?'<u/>':'')+'<sz val="14"/><color rgb="FF'+c+'"/><name val="Arial"/><family val="2"/></font>';
  const F={'[Content_Types].xml':`<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${ct}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${ct}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${ct}styles+xml"/></Types>`,
   '_rels/.rels':`<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
   'xl/workbook.xml':`<workbook ${m} xmlns:r="${R}"><sheets><sheet name="Fiches" sheetId="1" r:id="rId1"/></sheets></workbook>`,
   'xl/_rels/workbook.xml.rels':`<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
   'xl/styles.xml':`<styleSheet ${m}><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00\\ &quot;€&quot;"/></numFmts><fonts count="3">${fonte(0,'1D2123')}${fonte(1,'1D2123')}${fonte(0,'1A5FD6',1)}</fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EEF9"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${bord}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xf(0,1,2,'center')}${xf(0,0,0,'center')}${xf(0,0,0,'justify')}${xf(164,0,0,'center')}${xf(0,2,0,'center')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
   'xl/worksheets/sheet1.xml':`<worksheet ${m} xmlns:r="${R}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${[10,30,34,30,80,26,42].map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${L.join('')}</sheetData>${liens.length?'<hyperlinks>'+liens.map(([r],i)=>`<hyperlink ref="${r}" r:id="rId${i+1}"/>`).join('')+'</hyperlinks>':''}</worksheet>`};
  if(liens.length)F['xl/worksheets/_rels/sheet1.xml.rels']=`<Relationships xmlns="${P}relationships">${liens.map(([,u],i)=>`<Relationship Id="rId${i+1}" Type="${R}/hyperlink" Target="${X(u)}" TargetMode="External"/>`).join('')}</Relationships>`;
  const en=new TextEncoder();return new Blob([makeZip(Object.entries(F).map(([name,t])=>({name,data:en.encode(x+t)})))],{type:XLSX_MIME})}

/* contenu d'une cellule mise en forme → texte de la galerie : gras entre **, une ligne par <br> ou paragraphe */
function marques(n,source){let t='';n.childNodes.forEach(c=>{if(c.nodeType===3){t+=source?c.nodeValue.replace(/\s+/g,' '):c.nodeValue;return}if(c.nodeType!==1||/^(STYLE|SCRIPT|TITLE)$/.test(c.tagName))return;if(c.tagName==='BR'){t+='\n';return}
    let s=marques(c,source);if(/^(B|STRONG)$/.test(c.tagName)&&!/^(normal|[1-5]00)$/.test(c.style.fontWeight)||/^(bold|bolder|[6-9]00)$/.test(c.style.fontWeight))s=s.replace(/\*\*/g,'').split('\n').map(l=>l.trim()?'**'+l+'**':l).join('\n');
    if(/^(DIV|P|LI|TR|H\d)$/.test(c.tagName)){if(t&&!t.endsWith('\n'))t+='\n';if(!s.endsWith('\n'))s+='\n'}t+=s});return t.replace(/\*\*\*\*/g,'')}

/* --- fenêtre --- */
const LISTE=(()=>{const I=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>',PLUS='M12 5v14M5 12h14',COLS=['Image','Ordre','Nom et date','Technique','Taille et lieu','Description','Prix','Lien'];
  const m=document.createElement('div');m.id='lst';m.hidden=true;m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Liste des tableaux');
  m.innerHTML='<header><b>Liste des tableaux</b><small id="lsn"></small><button type="button" class="rb x" id="lsx" aria-label="Fermer">✕</button></header>'
   +'<div class="lsb"><button type="button" class="pri" id="lsp">'+I(PLUS)+'Ligne</button><button type="button" id="lsa">'+I('M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01')+'Images…</button><button type="button" id="lsi">'+I('M12 4v11M8 11l4 4 4-4M5 14v5h14v-5')+'Importer (Excel)…</button>'
   +'<div class="lsm"><button type="button" id="lse" aria-haspopup="menu" aria-expanded="false">'+I('M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6')+'Enregistrer'+I('M7 10l5 5 5-5')+'</button><div role="menu" id="lsd" hidden><button type="button" role="menuitem" id="lsl">La liste, en Excel (.xlsx)…</button><button type="button" role="menuitem" id="lst0">Toute l’exposition…</button></div></div>'
   +'<button type="button" id="lsg" title="Mettre en gras le texte choisi dans la description (Ctrl+B)"><b>G</b></button></div>'
   +'<div class="lsc"><table><thead><tr>'+COLS.map(c=>'<th scope="col">'+c+'</th>').join('')+'<th></th></tr></thead><tbody></tbody></table><button type="button" id="lsp2" aria-label="Ajouter une ligne" title="Ajouter une ligne">'+I(PLUS)+'</button></div><input type="file" id="lsf" accept="image/*" hidden>';
  document.body.append(m);const corps=m.querySelector('tbody'),R=new Map();let cible=null;
  const de=id=>works.find(k=>k.id===id)||(S.lignes||[]).find(l=>l.id===id),estLigne=o=>!!S.lignes&&S.lignes.includes(o);
  /* accrochés dans l'ordre de la visite, puis lignes en attente d'image, puis tableaux rangés dans le catalogue */
  const rangees=()=>[...works.filter(k=>k.wall>=0).map((o,i)=>({o,rang:i+1})),...rangsLignes().map(([o,rang])=>({o,rang})),...works.filter(k=>k.wall<0).map(o=>({o,rang:null}))];
  /* cellules : lire(o) → texte montré ; ecrire(o,texte) */
  const C={nom:[lireNom,ecrireNom],tech:[o=>tiret(lireTech(o)),ecrireTech],taille:[o=>tiret(lireTaille(o)),ecrireTaille],desc:[o=>o.desc||'',(o,t)=>{o.desc=t}],prix:[o=>prixTexte(ecrirePrix(o.price??'')),(o,t)=>{const p=ecrirePrix(t);if(p==='')delete o.price;else o.price=p}],lien:[o=>o.url||'',(o,t)=>{o.url=adresseSite(t)}]};
  const montrer=(cel,k,o)=>{const t=C[k][0](o);if(cel._t===t)return;cel._t=t;if(k==='desc')cel.innerHTML=rich(t);else cel.textContent=t};
  function ligne(id){const tr=document.createElement('tr');tr.dataset.id=id;
    tr.innerHTML='<td class="lv"><button type="button"></button></td><td class="lo" data-l="Ordre"><input inputmode="numeric" aria-label="Ordre"></td>'
     +['nom','tech','taille','desc','prix','lien'].map((k,i)=>'<td class="l-'+k+'" data-l="'+COLS[i+2]+'"><div class="ce" data-k="'+k+'" contenteditable="true" role="textbox" aria-multiline="'+['tech','taille','desc'].includes(k)+'" aria-label="'+COLS[i+2]+'" spellcheck="'+(k==='desc')+'"></div>'+(k==='prix'?'<button type="button" class="cpart" aria-pressed="false">Collection particulière</button>':k==='lien'?'<a class="lvoir" target="_blank" rel="noopener noreferrer" hidden>Ouvrir ↗</a>':'')+'</td>').join('')
     +'<td class="lx"><button type="button" aria-label="Supprimer la ligne" title="Supprimer la ligne">✕</button></td>';return tr}
  function maj(tr,{o,rang}){const l=estLigne(o),v=tr.querySelector('.lv button'),im=l?'':o.img,q=tr.querySelector('.lo input'),act=document.activeElement;
    if(v._i!==im||!v.firstChild){v._i=im;v.innerHTML=im?'<img alt="" loading="lazy" decoding="async">':I(PLUS)+'<span>Image</span>';if(im)v.firstChild.src=im}
    v.title=l?'Choisir l’image : le tableau s’accroche tout de suite':o.video?'Vidéo':'Changer l’image';v.setAttribute('aria-label',v.title);v.disabled=!!o.video;tr.classList.toggle('att',l);
    if(q!==act)q.value=rang??'';q.disabled=rang===null;q.placeholder=rang===null?'–':'';q.title=rang===null?'Rangé dans le catalogue : accrochez-le pour lui donner un numéro':'Numéro dans la visite';
    tr.querySelectorAll('.ce').forEach(c=>{if(c!==act)montrer(c,c.dataset.k,o)});/* aucune taille écrite : celle du tableau dans la galerie, en gris */tr.querySelector('.l-taille .ce').dataset.vide=o.h?tailleCm(o):'';const cp=estParticuliere(o.price);tr.querySelector('.cpart').setAttribute('aria-pressed',cp);
    const a=tr.querySelector('.lvoir'),ok=/^https?:\/\//i.test(o.url||'');a.hidden=!ok;if(ok)a.href=o.url}
  function afficher(){if(m.hidden)return;const L=rangees(),vus=new Set(L.map(x=>x.o.id));for(const [id,tr] of R)if(!vus.has(id)){tr.remove();R.delete(id)}
    /* une ligne n'est déplacée que si elle change de place : la cellule où l'on écrit garde le curseur */
    let suiv=corps.firstElementChild;for(const x of L){let tr=R.get(x.o.id);if(!tr)R.set(x.o.id,tr=ligne(x.o.id));if(tr===suiv)suiv=suiv.nextElementSibling;else corps.insertBefore(tr,suiv);maj(tr,x)}
    const n=works.length,a=(S.lignes||[]).length,f=$('cfl').hidden?'':' · '+$('cfn').textContent;$('lsn').textContent=n+' tableau'+(n>1?'x':'')+(a?' · '+a+' en attente d’image':'')+f}
  const ouvrir=()=>{if(mode!=='edit')$('mode').click();m.hidden=false;afficher();$('lsx').focus()},menuEnr=v=>{$('lsd').hidden=!v;$('lse').setAttribute('aria-expanded',v)},
   finir=()=>{const a=document.activeElement;if(m.contains(a))a.blur()},fermer=()=>{finir();menuEnr(false);m.hidden=true;fillCat();syncPanel()};
  const ajouter=()=>{const L=rangsLignes(),l=nouvelleLigne((L.length?L.at(-1)[1]:works.filter(k=>k.wall>=0).length)+1);etatModifie();afficher();const tr=R.get(l.id);tr.scrollIntoView({block:'nearest'});tr.querySelector('[data-k=nom]').focus()};
  $('lsp').onclick=$('lsp2').onclick=ajouter;$('lsx').onclick=fermer;$('lsa').onclick=()=>{finir();pend=null;$('f').click()};$('lsi').onclick=()=>{finir();$('cfiche').click()};
  $('lse').onclick=()=>menuEnr($('lsd').hidden);m.addEventListener('click',e=>{if(!e.target.closest('.lsm'))menuEnr(false)});
  $('lst0').onclick=()=>{menuEnr(false);finir();$('sv').click()};
  $('lsl').onclick=()=>{menuEnr(false);finir();return enregistrerFichier('Liste des tableaux'+(S.title?' - '+S.title:''),'.xlsx',listeXlsx(rangees()),'Feuille Excel',XLSX_MIME)};
  /* saisie : l'œuvre change à chaque lettre */
  corps.addEventListener('input',e=>{const c=e.target.closest('.ce');if(!c)return;const o=de(c.closest('tr').dataset.id);if(!o)return;const k=c.dataset.k,t=(k==='desc'?marques(c):c.innerText).replace(/\u00a0/g,' ').trimEnd();if((k==='tech'||k==='taille')&&c._av===undefined)c._av=o.medium||'';C[k][1](o,t);c._t=null;etatModifie()});
  corps.addEventListener('focusout',e=>{const c=e.target.closest('.ce');if(!c)return;const o=de(c.closest('tr').dataset.id);if(!o)return;const av=c._av;delete c._av;montrer(c,c.dataset.k,o);if(!estLigne(o)){if(av!==undefined&&av!==o.medium){if(tailleSelonTechnique(o))buildWorks();else{const d=DIMENSIONS.exec(o.medium);if(d&&!o.video&&[o.h,o.w].some((v,i)=>Math.abs(v-+d[i+1].replace(',','.'))>.05))notify('La taille écrite n’a pas les proportions de l’image (hauteur x largeur) : dans la galerie, le tableau garde '+tailleCm(o)+'.')}}fillCat();syncPanel()}});
  corps.addEventListener('keydown',e=>{const c=e.target.closest('.ce');if(e.target.closest('.lo')&&e.key==='Enter'){e.target.blur();return}if(!c||e.key!=='Enter'||e.isComposing)return;e.preventDefault();if(c.getAttribute('aria-multiline')==='true')document.execCommand('insertLineBreak');else c.blur()});
  corps.addEventListener('paste',e=>{const c=e.target.closest('.ce');if(!c)return;e.preventDefault();const d=e.clipboardData,h=d.getData('text/html');let t=d.getData('text/plain').replace(/\r/g,'');
    if(c.dataset.k==='desc'){if(h)t=marques(new DOMParser().parseFromString(h,'text/html').body,true)||t;document.execCommand('insertHTML',false,rich(t.trim()))}else document.execCommand('insertText',false,/^(tech|taille)$/.test(c.dataset.k)?t.trim():t.replace(/\s+/g,' ').trim())});
  corps.addEventListener('change',e=>{if(!e.target.closest('.lo'))return;const o=de(e.target.closest('tr').dataset.id),n=Math.round(+e.target.value);if(o&&n>=1){if(estLigne(o)){o.rang=n;etatModifie()}else changerOrdre(o,n)}e.target.blur();afficher()});
  corps.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const o=de(b.closest('tr').dataset.id);if(!o)return;
    if(b.classList.contains('cpart')){if(estParticuliere(o.price))delete o.price;else o.price=PARTICULIERE;etatModifie();syncPanel();afficher()}
    else if(b.closest('.lv')){cible=o;$('lsf').value='';$('lsf').click()}
    else if(b.closest('.lx')){const vide=estLigne(o)&&!['title','medium','lieu','desc','price','url'].some(k=>o[k]);
      if(!vide&&!await demander('Supprimer « '+(o.title||'Sans titre')+' » ?',estLigne(o)?'La ligne et ses informations seront effacées de la liste.':'Le tableau sera retiré de la galerie, avec ses informations.','Supprimer'))return;
      if(estLigne(o)){S.lignes=S.lignes.filter(l=>l!==o);etatModifie()}else if(works.includes(o))oterOeuvre(o);afficher()}});
  /* image d'une ligne : ligne en attente → nouveau tableau accroché à la suite ; tableau → son image est remplacée, sa largeur est gardée */
  $('lsf').onchange=async e=>{const f=e.target.files[0],o=cible;cible=null;if(!f||!o)return;
    if(estLigne(o)){ligneVisee=o;pend=emplacementSuivant();await $('f').onchange({target:{files:[f]}});ligneVisee=null;return}
    const l=await lireImg(f);if(!l||!works.includes(o))return;delete o.cont;Object.assign(o,imageOeuvre(l.im));if(TX[o.id]){TX[o.id].dispose();delete TX[o.id]}
    retailler(o,k=>{k.h=Math.max(1,Math.round(k.w*l.im.height/l.im.width*10)/10)});buildWorks();syncPanel()};
  $('lsg').onpointerdown=e=>e.preventDefault();$('lsg').onclick=()=>{const a=document.activeElement;if(a&&a.dataset&&a.dataset.k==='desc')document.execCommand('bold');else notify('Choisissez d’abord du texte dans une description.')};
  m.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('.nmd')){e.stopPropagation();$('lsd').hidden?fermer():menuEnr(false)}});
  APRES.etat.push(afficher);
  const bt=document.createElement('button');bt.id='cliste';bt.type='button';bt.className='wide';bt.textContent='Liste des tableaux…';bt.title='Noms, techniques, descriptions, prix et liens de tous les tableaux, dans un tableau modifiable';bt.onclick=ouvrir;$('csup').before(bt);
  return {ouvrir,fermer,afficher,rangees}})();

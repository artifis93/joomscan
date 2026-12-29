/* -- 14. Présentation de l'exposition : icône ⓘ à côté du titre + mini traitement de texte (grande fenêtre) dans l'édition -- */
function rtClean(html){const d=new DOMParser().parseFromString(String(html||''),'text/html'),OK={P:1,BR:1,B:1,STRONG:1,I:1,EM:1,U:1,H3:1,H4:1,UL:1,OL:1,LI:1,BLOCKQUOTE:1,A:1,SPAN:1,DIV:1,FONT:1,HR:1};
  const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3)return;if(c.nodeType!==1){c.remove();return}walk(c);
    if(/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|NOSCRIPT|SVG|MATH)$/i.test(c.tagName)){c.remove();return}if(!OK[c.tagName]){while(c.firstChild)c.parentNode.insertBefore(c.firstChild,c);c.remove();return}
    const ff=((c.style&&c.style.fontFamily)||c.getAttribute('face')||'').trim(),fz=(c.style&&c.style.fontSize)||'',al=(c.style&&c.style.textAlign)||c.getAttribute('align')||'',co=(c.style&&c.style.color)||c.getAttribute('color')||'',maj=c.style&&c.style.textTransform==='uppercase',gras=(c.style&&c.style.fontWeight)||'',pente=(c.style&&c.style.fontStyle)||'',cadre=c.style&&/^(P|DIV|H3|H4|BLOCKQUOTE)$/.test(c.tagName)&&c.style.borderTopStyle==='solid',bc=cadre?c.style.borderTopColor:'',hr=c.tagName==='A'?c.getAttribute('href')||'':'';
    [...c.attributes].forEach(a=>c.removeAttribute(a.name));
    /* gras et italique écrits en style : le navigateur s'en sert aussi pour RETIRER le gras d'un passage placé dans du gras (et le texte collé de
       certains logiciels aussi). Effacés, tout le texte devenait gras à l'enregistrement */
    if(/^(normal|bold|[1-9]00)$/.test(gras))c.style.fontWeight=gras;if(/^(normal|italic)$/.test(pente))c.style.fontStyle=pente;
    /* majuscules et cadre : avec un cadre toujours identique */
    if(maj)c.style.textTransform='uppercase';if(cadre){c.style.border='1px solid';c.style.padding='0.7em 1em';if(/^(#[0-9a-f]{3,8}|rgb\([\d,\s.]+\))$/i.test(bc))c.style.borderColor=bc}
    if(/^(left|right|center|justify)$/.test(al))c.style.textAlign=al;if(co&&/^(#[0-9a-f]{3,8}|rgb\([\d,\s.]+\))$/i.test(co))c.style.color=co;if(ff&&/^[\w\s"',-]{1,80}$/.test(ff))c.style.fontFamily=ff;{const m=/^(\d+(?:\.\d+)?)px$/.exec(fz);if(m)c.style.fontSize=Math.max(8,Math.min(72,+m[1]))+'px'}
    if(c.tagName==='A'){if(/^(https?:|mailto:)/i.test(hr)){c.setAttribute('href',hr);c.setAttribute('target','_blank');c.setAttribute('rel','noopener noreferrer')}else{while(c.firstChild)c.parentNode.insertBefore(c.firstChild,c);c.remove()}}})};
  walk(d.body);return d.body.innerHTML.trim()}
const rtText=h=>{const d=new DOMParser().parseFromString(String(h||''),'text/html').body;d.querySelectorAll('p,div,h3,h4,li,br,blockquote').forEach(e=>e.insertAdjacentText(e.tagName==='BR'?'afterend':'beforeend','\n'));return d.textContent.replace(/\n{3,}/g,'\n\n').trim()};
const aboutHTML=()=>S.aboutH?rtClean(S.aboutH):esc(S.about||'').replace(/\n/g,'<br>');
/* icône ⓘ à côté du titre : ouvre la présentation */
{const IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>';
  APRES.titre.push(()=>{const b=document.querySelector('#ttl b');if(b&&(S.about||S.aboutH)&&!b.querySelector('.tti')){const x=document.createElement('button');x.type='button';x.className='tti';x.title=tr('about');x.setAttribute('aria-label',tr('about'));x.innerHTML=IC;x.onclick=e=>{e.stopPropagation();menuAct.about()};b.appendChild(x)}});
  /* la fenêtre « À propos » est construite par menuAct.about dans interface/a-propos.js (chargé après ce fichier) */
  try{updTitle()}catch(e){signale('titre',e)}}
/* mini traitement de texte */
{const pa=document.getElementById('pa');if(pa&&!document.getElementById('rte')){const w=document.createElement('div');w.id='paw';pa.parentNode.insertBefore(w,pa);w.appendChild(pa);pa.readOnly=true;pa.placeholder='Cliquez pour écrire la présentation…';
  const eb=document.createElement('button');eb.type='button';eb.id='pae';eb.textContent='✎ Éditer';eb.title='Ouvrir l’éditeur de présentation (mise en page)';w.appendChild(eb);
  const m=document.createElement('div');m.id='rte';m.hidden=true;m.innerHTML='<div role="dialog" aria-modal="true" aria-label="Présentation de l’exposition"><header><button type="button" data-c="ret" title="Revenir sans enregistrer (comme la croix)">← Retour</button><b>Présentation de l’exposition</b><span class="lgt" role="group" aria-label="Langue du texte"><button type="button" data-lgt="fr">Français</button><button type="button" data-lgt="en">English</button></span><button type="button" data-c="x" aria-label="Fermer" style="border:0;background:none;font-size:20px;cursor:pointer">✕</button></header>'+
   '<div class="tb"><select data-c="blk" title="Style du paragraphe"><option value="p">Paragraphe</option><option value="h3">Titre</option><option value="h4">Sous-titre</option><option value="blockquote" class="po">Citation</option></select><select data-c="fnt" title="Police" style="max-width:150px"><option value="">Police…</option>'+FONTS.map(f=>'<option style="font-family:\''+f+'\'">'+f+'</option>').join('')+'</select><input type="number" data-c="sz" min="1" max="200" step=".5" title="Taille" style="width:64px;height:32px;border:1px solid #dcdce2;border-radius:7px;padding:0 6px"><span data-c="szu" style="align-self:center;color:#666;font-size:13px">px</span><span class="sep"></span>'+
   '<button data-x="bold" title="Gras (Ctrl+B)"><b>G</b></button><button class="po" data-c="maj" title="Majuscules : sur la sélection, ou sur le paragraphe">AA</button><button class="po" data-c="cadre" title="Encadrer la sélection, ou le paragraphe (de la couleur choisie)">▢ Cadre</button><span class="pi" title="Cadre autour de tout le texte d’introduction">Cadre général <select data-k="t" aria-label="Style du cadre général"><option value="none">Aucun</option><option value="solid">Trait</option><option value="double">Double</option><option value="dashed">Tirets</option><option value="dotted">Points</option></select><input type="number" data-k="e" min="1" max="20" step="1" aria-label="Épaisseur du cadre général en pixels"> px <input type="color" data-k="c" aria-label="Couleur du cadre général"></span><button data-x="italic" title="Italique (Ctrl+I)"><i>I</i></button><button class="po" data-x="underline" title="Souligné (Ctrl+U)"><u>S</u></button><input type="color" data-c="col" value="#1b1f27" title="Couleur du texte"><span class="sep"></span>'+
   '<button class="po" data-x="insertUnorderedList" title="Liste à puces">• ≡</button><button class="po" data-x="insertOrderedList" title="Liste numérotée">1. ≡</button><span class="sep"></span>'+
   '<button data-x="justifyLeft" title="Aligner à gauche">⯇≡</button><button data-x="justifyCenter" title="Centrer">≡</button><button data-x="justifyRight" title="Aligner à droite">≡⯈</button><button data-x="justifyFull" title="Justifier">☰</button><span class="sep"></span>'+
   '<button class="po" data-c="link" title="Insérer un lien">🔗</button><button class="po" data-x="unlink" title="Retirer le lien">⛓̸</button><button class="po" data-x="insertHorizontalRule" title="Ligne de séparation">―</button><button data-x="removeFormat" title="Effacer la mise en forme">⌫ Tx</button><span class="sep"></span><button data-x="undo" title="Annuler (Ctrl+Z)">↶</button><button data-x="redo" title="Rétablir (Ctrl+Y)">↷</button></div>'+
   '<div class="ed" contenteditable="true" spellcheck="true" data-ph="Écrivez ici la présentation de l’exposition : le propos, l’artiste, la démarche…"></div>'+
   '<footer><small data-c="cnt"></small><button type="button" data-c="cancel">Annuler</button><button type="button" class="ok" data-c="save">Enregistrer</button></footer></div>';document.body.appendChild(m);
  const ed=m.querySelector('.ed'),q=s=>m.querySelector(s),cnt=()=>{const t=ed.innerText.trim();q('[data-c=cnt]').textContent=(t?t.split(/\s+/).length:0)+' mots · '+t.length+' caractères'};
  /* alignement : le navigateur ne l'applique pas toujours (bouton allumé, texte resté centré). Il est donc vérifié sur les paragraphes
     choisis, et posé directement quand il manque (limite : « Annuler » ne défait alors pas l'alignement, recliquer un autre le change) */
  const ALIGNE={justifyLeft:'left',justifyCenter:'center',justifyRight:'right',justifyFull:'justify'},BLOC=/^(P|DIV|H3|H4|LI|BLOCKQUOTE)$/,
    blocDe=n=>{for(;n&&n!==ed;n=n.parentNode)if(BLOC.test(n.nodeName))return n;return null},
    /* paragraphes touchés par la sélection ; « nu » : du texte n'est dans aucun paragraphe */
    choisis=()=>{const s=getSelection(),B=new Set();let nu=false;if(s.rangeCount&&ed.contains(s.anchorNode)){const r=s.getRangeAt(0),w=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);
        for(let n;(n=w.nextNode());)if(n.nodeValue.trim()&&r.intersectsNode(n)){const b=blocDe(n);if(b)B.add(b);else nu=true}
        if(!B.size&&!nu){const b=blocDe(s.anchorNode);if(b)B.add(b)}}return {B:[...B],nu}},
    alignement=b=>{const a=getComputedStyle(b).textAlign;return a==='start'?'left':a==='end'?'right':a.replace('-webkit-','')},
    aligner=a=>{if(choisis().nu)document.execCommand('formatBlock',false,'<p>');
      choisis().B.forEach(b=>{const dedans=[...b.querySelectorAll('*')].filter(e=>!BLOC.test(e.nodeName));
        if(alignement(b)===a&&!dedans.some(e=>e.style.textAlign||e.hasAttribute('align')))return;
        [b,...dedans].forEach(e=>{e.removeAttribute('align');e.style.textAlign=''});b.style.textAlign=a})};
  const st=()=>{m.querySelectorAll('[data-x]').forEach(b=>{const x=b.dataset.x;let on=false;try{on=ALIGNE[x]?choisis().B.length>0&&choisis().B.every(p=>alignement(p)===ALIGNE[x]):['bold','italic','underline','insertUnorderedList','insertOrderedList'].includes(x)&&document.queryCommandState(x)}catch(_){/* normal : commande inconnue de ce navigateur */}b.classList.toggle('on',on)});
    let v='p';try{v=(document.queryCommandValue('formatBlock')||'p').toLowerCase().replace(/[<>]/g,'')}catch(_){/* normal : commande inconnue de ce navigateur */}q('[data-c=blk]').value=['h3','h4','blockquote'].includes(v)?v:'p';try{const s=getSelection();let n=s.anchorNode;if(n&&ed.contains(n)){if(n.nodeType===3)n=n.parentElement;const cs=getComputedStyle(n),f=cs.fontFamily.split(',')[0].replace(/["']/g,'').trim(),F=q('[data-c=fnt]');F.value=[...F.options].some(o=>o.value===f)?f:'';const px=parseFloat(cs.fontSize);q('[data-c=sz]').value=m.classList.contains('tmode')?Math.round(px/RT.K*2)/2:Math.round(px)}}catch(e){signale('barre de texte',e)}};
  /* v163 : un seul éditeur pour la présentation ET les textes / affiches des murs */
  const RT={K:3,mode:'pres',t:null,bk:null,lt:0},hdr=m.querySelector('header b'),dlg=m.querySelector('[role=dialog]');
  const hx=c=>{const v=(c||'').match(/\d+(\.\d+)?/g);return v&&v.length>=3?'#'+v.slice(0,3).map(n=>(+n|0).toString(16).padStart(2,'0')).join(''):(c||'')};
  const fam=f=>(f||'').split(',')[0].replace(/["']/g,'').trim();
  const lineHTML=(t,l)=>{const s=[];if(l.font)s.push("font-family:'"+l.font+"'");if(l.size)s.push('font-size:'+l.size*RT.K+'px');if(l.color)s.push('color:'+l.color);if(l.al)s.push('text-align:'+l.al);if(l.bo!==undefined)s.push('font-weight:'+(l.bo?700:400));if(l.it!==undefined)s.push('font-style:'+(l.it?'italic':'normal'));return '<p'+(s.length?' style="'+esc(s.join(';'))+'"':'')+'>'+(l.s?esc(l.s):'<br>')+'</p>'};
  const parseLines=t=>{const out=[],A0=t.al||'center';
    const blk=b=>{const segs=[{s:'',n:null}];const w=n=>{n.childNodes.forEach(c=>{if(c.nodeType===3){const g=segs[segs.length-1];g.s+=c.nodeValue;if(!g.n&&c.nodeValue.trim())g.n=c.parentElement}else if(c.nodeType===1){if(c.tagName==='BR')segs.push({s:'',n:null});else if(/^(P|DIV|H3|H4|LI|BLOCKQUOTE|UL|OL)$/.test(c.tagName)){blk(c)}else w(c)}})};
      if(/^(UL|OL)$/.test(b.tagName)){[...b.children].forEach(blk);return}w(b);if(segs.length>1&&!segs[segs.length-1].s.trim()&&!segs[segs.length-1].n)segs.pop();
      const ba=getComputedStyle(b).textAlign;segs.forEach(g=>{const e=g.n||b,cs=getComputedStyle(e),l={s:g.s.replace(/\s+/g,' ').trim()};
        const f=fam(cs.fontFamily);if(f&&f.toLowerCase()!==(t.font||'').toLowerCase())l.font=f;
        const z=Math.round(parseFloat(cs.fontSize)/RT.K*2)/2;if(Math.abs(z-t.size)>.01)l.size=z;
        const bo=(+cs.fontWeight||400)>=600;if(bo!==!!t.bo)l.bo=bo;const it=cs.fontStyle==='italic';if(it!==!!t.it)l.it=it;
        const c=hx(cs.color);if(c&&c.toLowerCase()!==(t.color||'').toLowerCase())l.color=c;
        const a=(ba==='start'?'left':ba==='end'?'right':ba);if(/^(left|right|center|justify)$/.test(a)&&a!==A0)l.al=a;out.push(l)})};
    ed.childNodes.forEach(c=>{if(c.nodeType===3){if(c.nodeValue.trim())out.push({s:c.nodeValue.trim()})}else if(c.nodeType===1){if(c.tagName==='BR')out.push({s:''});else blk(c)}});
    while(out.length>1&&!out[out.length-1].s)out.pop();return out.length?out:[{s:''}]};
  const live=()=>{if(RT.mode!=='text'||!RT.t)return;clearTimeout(RT.lt);RT.lt=setTimeout(()=>{const t=RT.t;t.lines=parseLines(t);t.text=t.lines.map(l=>l.s).join('\n');try{buildTexts()}catch(e){signale('textes',e)}},200)};
  /* présentation et introduction : une version par langue. La version non affichée attend dans RT.buf ; « Enregistrer » garde les deux */
  const marquerLangue=g=>{RT.lg=g;ed.lang=g;m.querySelectorAll('[data-lgt]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lgt===g))},
    deuxLangues=(fr,en)=>{RT.buf={fr,en};marquerLangue('fr');ed.innerHTML=fr},
    versions=()=>{RT.buf[RT.lg]=ed.innerHTML;return ['fr','en'].map(g=>{const h=rtClean(RT.buf[g]),t=rtText(h);return {h:t?h:'',t}})};
  m.querySelectorAll('[data-lgt]').forEach(b=>b.onclick=()=>{const g=b.dataset.lgt;if(g===RT.lg)return;RT.buf[RT.lg]=ed.innerHTML;marquerLangue(g);ed.innerHTML=RT.buf[g];cnt();ed.focus()});
  const open=()=>{RT.mode='pres';RT.t=null;m.classList.remove('imode');m.classList.remove('tmode');hdr.textContent='Présentation de l’exposition';dlg.setAttribute('aria-label',hdr.textContent);ed.removeAttribute('style');q('[data-c=szu]').textContent='px';ed.dataset.ph='Écrivez ici la présentation de l’exposition : le propos, l’artiste, la démarche…';
    deuxLangues(aboutHTML(),rtClean(S.aboutEnH||''));m.hidden=false;cnt();setTimeout(()=>{ed.focus();try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(_){/* normal : commande inconnue de ce navigateur */}st()},30)};
  /* texte d'introduction : même fenêtre ; vide, il commence par le titre de l'exposition et un paragraphe justifié */
  /* cadre général : montré pendant l'écriture, gardé à l'enregistrement */
  const reglage=k=>q('.pi [data-k='+k+']'),saisi=()=>reglage('t').value+'|'+(parseInt(reglage('e').value,10)||1)+'|'+reglage('c').value,
    montrer=()=>{ed.style.border=window.introCadreCss(saisi())};
  ['t','e','c'].forEach(k=>reglage(k).oninput=montrer);
  window.rtOpenIntro=()=>{RT.mode='intro';RT.t=null;m.classList.remove('tmode');m.classList.add('imode');hdr.textContent='Texte d’introduction';dlg.setAttribute('aria-label',hdr.textContent);ed.removeAttribute('style');q('[data-c=szu]').textContent='px';ed.dataset.ph='Écrivez le texte affiché pendant le chargement…';
    deuxLangues(window.introTexte()||'<h3 style="text-align:center">'+esc(S.title||'Titre de l’exposition')+'</h3><p style="text-align:justify"><br></p>',window.introTexteEn());const d=window.introCadreLire(S.introCadre);['t','e','c'].forEach(k=>reglage(k).value=d[k]);montrer();m.hidden=false;cnt();setTimeout(()=>{ed.focus();try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(_){/* normal : commande inconnue de ce navigateur */}st()},30)};
  window.rtOpenText=t=>{if(!t)return;m.classList.remove('imode');RT.mode='text';RT.t=t;RT.bk={lines:JSON.parse(JSON.stringify(t.lines||(t.text||'').split('\n').map(s=>({s})))),text:t.text};
    m.classList.add('tmode');hdr.textContent=t.kind==='poster'||t.img?'Texte de l’affiche':'Texte mural';dlg.setAttribute('aria-label',hdr.textContent);q('[data-c=szu]').textContent='cm';ed.dataset.ph='Écrivez le texte à afficher sur le mur…';
    const bg=(t.kind==='poster'||t.img)&&!t.nb?t.bg:'#e9e7e2';ed.style.cssText="font-family:'"+t.font+"',sans-serif;font-size:"+t.size*RT.K+'px;color:'+t.color+';text-align:'+(t.al||'center')+';font-weight:'+(t.bo?700:400)+';font-style:'+(t.it?'italic':'normal')+';background:'+bg+';line-height:1.25';
    ed.innerHTML=RT.bk.lines.map(l=>lineHTML(t,l)).join('');m.hidden=false;cnt();setTimeout(()=>{ed.focus();try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(_){/* normal : commande inconnue de ce navigateur */}st()},30)};
  const close=(ok)=>{if(RT.mode==='text'&&RT.t&&!ok){clearTimeout(RT.lt);RT.t.lines=RT.bk.lines;RT.t.text=RT.bk.text;try{buildTexts();fillText()}catch(e){signale('textes',e)}}m.hidden=true;RT.t=null};
  pa.onclick=open;eb.onclick=open;pa.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};
  m.querySelectorAll('[data-x]').forEach(b=>{b.type='button';b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const x=b.dataset.x;document.execCommand(x,false,null);if(ALIGNE[x])aligner(ALIGNE[x]);ed.focus();st();cnt();live()}});
  q('[data-c=blk]').onchange=e=>{ed.focus();document.execCommand('formatBlock',false,'<'+e.target.value+'>');st();live()};
  q('[data-c=col]').oninput=e=>{ed.focus();document.execCommand('foreColor',false,e.target.value);live()};
  /* police et taille : sur la sélection, ou sur toute la ligne si rien n'est sélectionné */
  const selLine=()=>{const s=getSelection();if(!s.rangeCount||!s.isCollapsed)return;let n=s.anchorNode;while(n&&n.parentNode!==ed)n=n.parentNode;if(n&&n!==ed){const r=document.createRange();r.selectNodeContents(n);s.removeAllRanges();s.addRange(r)}};
  const keepSel=()=>{const s=getSelection();RT.rg=s.rangeCount&&ed.contains(s.anchorNode)?s.getRangeAt(0).cloneRange():null};const putSel=()=>{ed.focus();if(RT.rg){const s=getSelection();s.removeAllRanges();s.addRange(RT.rg)}};
  ['fnt','sz'].forEach(k=>q('[data-c='+k+']').addEventListener('mousedown',keepSel));q('[data-c=sz]').addEventListener('focus',keepSel);
  q('[data-c=fnt]').onchange=e=>{const f=e.target.value;if(!f)return;putSel();selLine();try{document.execCommand('styleWithCSS',false,true)}catch(_){/* normal : commande inconnue de ce navigateur */}document.execCommand('fontName',false,f);try{document.execCommand('styleWithCSS',false,false)}catch(_){/* normal : commande inconnue de ce navigateur */}st();live()};
  q('[data-c=sz]').onchange=e=>{const v=Math.min(200,+String(e.target.value).replace(',','.'));if(!(v>0))return;const px=RT.mode==='text'?v*RT.K:Math.max(8,Math.min(72,v));putSel();selLine();try{document.execCommand('styleWithCSS',false,false)}catch(_){/* normal : commande inconnue de ce navigateur */}document.execCommand('fontSize',false,'7');
    ed.querySelectorAll('font[size="7"]').forEach(f=>{const sp=document.createElement('span');sp.style.fontSize=px+'px';if(f.getAttribute('face'))sp.style.fontFamily=f.getAttribute('face');if(f.getAttribute('color'))sp.style.color=f.getAttribute('color');while(f.firstChild)sp.appendChild(f.firstChild);f.replaceWith(sp)});
    ed.querySelectorAll('[style*="xxx-large"]').forEach(x=>x.style.fontSize=px+'px');st();live()};
  /* majuscules et encadré (le navigateur n'a pas de commande pour eux ; limite : « Annuler » ne les défait pas, recliquer les retire) */
  const paragraphes=()=>{const s=getSelection();if(!s.rangeCount||!ed.contains(s.anchorNode))return[];const r=s.getRangeAt(0),B=[...ed.querySelectorAll('p,h3,h4,blockquote,li,div')].filter(b=>r.intersectsNode(b)&&!b.querySelector('p,h3,h4,blockquote,li,div'));
    if(!B.length&&ed.textContent){document.execCommand('formatBlock',false,'<p>');return[...ed.querySelectorAll('p')].filter(b=>getSelection().getRangeAt(0).intersectsNode(b))}return B};
  const majuscules=()=>{const s=getSelection(),B=paragraphes();if(!B.length)return;const r=s.getRangeAt(0),deja=n=>{for(let x=n.nodeType===3?n.parentNode:n;x&&x!==ed;x=x.parentNode)if(x.style&&x.style.textTransform==='uppercase')return x;return null},porteur=deja(r.startContainer);
    if(porteur){porteur.style.textTransform='';return}
    if(!r.collapsed&&B.length===1){const x=document.createElement('span');x.style.textTransform='uppercase';x.append(r.extractContents());r.insertNode(x);s.removeAllRanges();const n=document.createRange();n.selectNodeContents(x);s.addRange(n)}else B.forEach(b=>b.style.textTransform='uppercase')};
  /* un seul cadre autour de toute la sélection ; recliquer dedans le retire */
  const encadrer=()=>{const sel=getSelection(),B=paragraphes();if(!B.length)return;
    for(let x=B[0];x&&x!==ed;x=x.parentNode)if(x.style.borderTopStyle==='solid'){x.style.border='';x.style.padding='';if(x.tagName==='DIV'&&x.querySelector('p,h3,h4,div,blockquote,ul,ol'))x.replaceWith(...x.childNodes);return}
    const haut=b=>{while(b.parentNode!==ed)b=b.parentNode;return b},a=haut(B[0]),z=haut(B[B.length-1]);let cadre=B[0];
    if(a!==z){cadre=document.createElement('div');a.before(cadre);let n=a;while(n){const suite=n.nextSibling;cadre.append(n);if(n===z)break;n=suite}}
    cadre.style.border='1px solid';cadre.style.borderColor=q('[data-c=col]').value;cadre.style.padding='0.7em 1em';
    const r=document.createRange();r.selectNodeContents(cadre);sel.removeAllRanges();sel.addRange(r)};
  [['maj',majuscules],['cadre',encadrer]].forEach(([k,f])=>{const b=q('[data-c='+k+']');b.type='button';b.onmousedown=e=>e.preventDefault();b.onclick=()=>{f();ed.focus();cnt()}});
  q('[data-c=link]').onmousedown=e=>e.preventDefault();q('[data-c=link]').onclick=()=>{let u=prompt('Adresse du lien (https://…)','https://');if(!u)return;if(!/^(https?:|mailto:)/i.test(u))u='https://'+u;ed.focus();document.execCommand('createLink',false,u)};
  ed.addEventListener('input',()=>{cnt();live()});ed.addEventListener('keyup',st);ed.addEventListener('mouseup',st);
  ed.addEventListener('paste',e=>{const h=e.clipboardData&&e.clipboardData.getData('text/html'),t=e.clipboardData&&e.clipboardData.getData('text/plain');e.preventDefault();if(h)document.execCommand('insertHTML',false,rtClean(h));else if(t)document.execCommand('insertText',false,t);live()});
  q('[data-c=x]').onclick=()=>close();q('[data-c=ret]').onclick=()=>close();q('[data-c=cancel]').onclick=()=>close();m.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  q('[data-c=save]').onclick=()=>{if(RT.mode==='text'&&RT.t){clearTimeout(RT.lt);const t=RT.t;t.lines=parseLines(t);t.text=t.lines.map(l=>l.s).join('\n');try{buildTexts();if(ajusterTexte(t))buildTexts();tenirLettres(t);fillText()}catch(e){signale('textes',e)}close(1);return}
    const [{h,t},en]=versions();if(RT.mode==='intro'){S.intro=h;S.introEn=en.h;S.introCadre=saisi();window.introEnregistree();close(1);etatModifie();return}S.aboutEnH=en.h;S.aboutH=h;S.about=t;pa.value=t.replace(/\s+/g,' ');close(1);try{updTitle()}catch(e){signale('titre',e)}};
  window._RT=RT;
  const sync=()=>{if(document.activeElement!==pa)pa.value=(S.about||'').replace(/\s+/g,' ')};APRES.etat.push(sync);sync()}}

/* ===== 15. v163 : le panneau « Texte / affiche » utilise le même éditeur que la présentation ===== */
{const PEN='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg>';
  const ab=$('etl_add');if(ab){ab.innerHTML=PEN+'Éditer le texte (mise en page)';ab.title='Ouvrir l’éditeur de texte : police, taille, gras, couleur, alignement… par ligne';ab.onclick=()=>{if(selT)rtOpenText(selT)}}
  renderLines=function(){const t=selT,box=$('etl');if(!box)return;box.innerHTML='';if(!t)return;t.lines=t.lines||(t.text||'').split('\n').map(s=>({s}));
    const pv=document.createElement('div');pv.className='pv';pv.title='Cliquer pour éditer le texte';pv.style.background=(t.kind==='poster'||t.img)&&!t.nb?t.bg:'#fafafa';
    const mx=Math.max(...t.lines.map(l=>l.size||t.size)),k=Math.min(2.2,22/mx);
    pv.innerHTML=t.lines.map(l=>{const s=["font-family:'"+(l.font||t.font)+"',sans-serif",'font-size:'+Math.max(9,(l.size||t.size)*k)+'px','color:'+(l.color||t.color),'text-align:'+(l.al||t.al||'center'),'font-weight:'+((l.bo!==undefined?l.bo:t.bo)?700:400),'font-style:'+((l.it!==undefined?l.it:t.it)?'italic':'normal')];return '<p style="'+esc(s.join(';'))+'">'+(l.s?esc(l.s):'&nbsp;')+'</p>'}).join('')||'<i class="e">(vide)</i>';
    pv.onclick=()=>rtOpenText(t);box.append(pv)};
  /* double-clic sur un texte du mur en mode édition : ouvre l'éditeur */
  try{$('c').addEventListener('dblclick',()=>{if(mode!=='edit')return;const p=scene.pick(scene.pointerX,scene.pointerY,m=>m.metadata&&m.metadata.text);if(p&&p.hit){const t=p.pickedMesh.metadata.text;if(selT!==t)selText(t);rtOpenText(t)}})}catch(e){signale('textes',e)}
  try{if(selT)fillText()}catch(e){signale('textes',e)}}

/* ===== 16. v163 : galerie intégrée dans une page du site (iframe) en mode présentation : pas de bandeau du haut ===== */
{let inF=false;try{inF=window.self!==window.top}catch(_){inF=true}
  if(inF)document.body.classList.add('embed')}

/* ===== 17. v164 : taille de l'affiche dans l'éditeur — saisie en cm ou poignées à la souris ===== */
{const m=document.getElementById('rte'),ed=m&&m.querySelector('.ed'),RT=window._RT;if(m&&ed&&RT&&!m.querySelector('.stage')){
  const sg=document.createElement('div');sg.className='stage';const pw=document.createElement('div');pw.className='pgw';ed.parentNode.insertBefore(sg,ed);sg.appendChild(pw);pw.appendChild(ed);
  pw.insertAdjacentHTML('beforeend','<i class="pgh r" title="Largeur de l’affiche (glisser)"></i><i class="pgh b" title="Hauteur de l’affiche (glisser)"></i><i class="pgh c" title="Taille de l’affiche (glisser : garde les proportions ; Maj : libre)"></i><span class="pgl"></span>');
  const tb=m.querySelector('.tb');tb.insertAdjacentHTML('afterbegin','<span class="tmo" title="Taille de l’affiche sur le mur">Taille <input data-c="pw" type="number" min="10" max="2000" step="1" title="Largeur (cm)"><span class="hh">×</span><input class="hh" data-c="ph" type="number" min="10" max="2000" step="1" title="Hauteur (cm)"> cm</span><span class="sep tmo"></span>');
  const iw=tb.querySelector('[data-c=pw]'),ih=tb.querySelector('[data-c=ph]'),lb=pw.querySelector('.pgl'),isP=t=>t.kind==='poster'||!!t.img;let bk=null,rb=0;
  const lay=()=>{const t=RT.t;if(!t)return;const K=RT.K,P=isP(t);ed.classList.toggle('pst',P);ed.classList.toggle('pim',!!t.img);pw.classList.toggle('txt',!P);tb.querySelector('.tmo').classList.toggle('txt',!P);
    ed.style.width=t.w*K+'px';ed.style.padding=(12/5.12*K).toFixed(1)+'px '+(24/5.12*K).toFixed(1)+'px';ed.style.height=P?t.h*K+'px':'';ed.style.minHeight=P?'':Math.max(40,2*t.size*K)+'px';
    if(document.activeElement!==iw)iw.value=Math.round(t.w);if(document.activeElement!==ih)ih.value=Math.round(t.h);lb.textContent=P?Math.round(t.w)+' × '+Math.round(t.h)+' cm':'Largeur '+Math.round(t.w)+' cm'};
  const reb=()=>{clearTimeout(rb);rb=setTimeout(()=>{try{buildTexts()}catch(e){signale('textes',e)}},60)};
  const _o=window.rtOpenText;window.rtOpenText=function(t){if(!t)return;const P=isP(t);m.classList.add('tmode');m.hidden=false;const aw=Math.max(300,sg.clientWidth-90),ah=Math.max(220,sg.clientHeight-80);RT.K=Math.max(1.5,Math.min(10,Math.min(aw/t.w,P?ah/t.h:12)));_o.apply(this,arguments);bk={w:t.w,h:t.h,ar:t._ar};lay()};
  const restore=()=>{if(RT.mode==='text'&&RT.t&&bk){RT.t.w=bk.w;RT.t.h=bk.h;if(bk.ar)RT.t._ar=bk.ar;else delete RT.t._ar}};
  m.addEventListener('click',e=>{if(e.target.closest('[data-c=cancel],[data-c=x],[data-c=ret]'))restore()},true);m.addEventListener('keydown',e=>{if(e.key==='Escape')restore()},true);
  m.addEventListener('click',e=>{if(e.target.closest('[data-c=save]'))setTimeout(()=>{try{fillText()}catch(e){signale('textes',e)}},0)},false);
  const setW=(w,keep)=>{const t=RT.t;if(!t)return;w=Math.max(10,Math.min(2000,w));if(keep&&isP(t)&&t.w>0)t.h=Math.max(10,t.h*w/t.w);t.w=w;t._ar=1;lay();reb()};
  const setH=h=>{const t=RT.t;if(!t||!isP(t))return;t.h=Math.max(10,Math.min(2000,h));t._ar=1;lay();reb()};
  iw.oninput=()=>{const v=+String(iw.value).replace(',','.');if(v>=10)setW(v,false)};ih.oninput=()=>{const v=+String(ih.value).replace(',','.');if(v>=10)setH(v)};
  pw.querySelectorAll('.pgh').forEach(h=>h.addEventListener('pointerdown',e=>{const t=RT.t;if(!t)return;e.preventDefault();h.setPointerCapture(e.pointerId);const x0=e.clientX,y0=e.clientY,w0=t.w,h0=t.h,K=RT.K,k=h.classList[1];
    const mv=ev=>{const dw=(ev.clientX-x0)/K,dh=(ev.clientY-y0)/K;if(k==='r')setW(Math.round(w0+dw),false);else if(k==='b')setH(Math.round(h0+dh));else if(ev.shiftKey){setW(Math.round(w0+dw),false);setH(Math.round(h0+dh))}else{const f=Math.max((w0+dw)/w0,(h0+dh)/h0);t.w=Math.max(10,Math.round(w0*f));t.h=Math.max(10,Math.round(h0*f));t._ar=1;lay();reb()}};
    const up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);try{buildTexts()}catch(e){signale('textes',e)}};h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)}))}}


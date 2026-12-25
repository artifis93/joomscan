/* ===== 19. v164 : onglet Mobilier rangé par familles (repliables) + recherche ===== */
setTimeout(()=>{try{const tl=document.querySelector('section.tp[data-t="mobilier"] .tiles');if(!tl||document.getElementById('fams'))return;const card=tl.closest('.cd2')||tl.parentNode;
  const P=s=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+s+'</svg>';
  const FAM=[['assises','Chaises, fauteuils & bancs','<path d="M7 11V6a2 2 0 012-2h6a2 2 0 012 2v5M5 11h14v5H5zM7 16v4M17 16v4"/>',['Chaise','Fauteuil','Banc capitonné','Banc design','Banc cuir']],
    ['canapes','Canapés','<path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 11h3v4h12v-4h3v6H3zM5 17v2M19 17v2"/>',[]],
    ['tables','Tables, accueil & vitrines','<ellipse cx="12" cy="8" rx="9" ry="3.5"/><path d="M12 11.5V19M7 20h10"/>',['Table','Banque d\'accueil','Vitrine','Cube']],
    ['expo','Sculptures & balisage','<path d="M8 21V11h8v10M7 21h10"/><circle cx="12" cy="7" r="3"/>',['Socle + sculpture','Potelets à cordon']],
    ['textes','Textes & affiches','<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/>',['Texte','Affiche']],
    ['plantes','Plantes','<path d="M8 21h8l1-6H7zM12 15V5M12 9q-4-1-5-5M12 7q4-1 5-4"/>',['Plante en pot']],
    ['autres','Autres','<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>',[]]];
  const lbl=b=>((b.querySelector('span')||b).textContent||'').trim(),pg=document.getElementById('pgtl'),all=[...tl.querySelectorAll('.tile')];
  const box=document.createElement('div');box.id='fams';box.innerHTML='<label id="fsrch" title="Rechercher un objet"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="fsq" type="search" placeholder="Rechercher : chaise, canapé, plante…" aria-label="Rechercher un objet"></label>';
  let open={};try{open=JSON.parse(localStorage.getItem('g3dFam')||'{}')}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}if(!Object.keys(open).length)open={assises:1,canapes:1};
  const save=()=>{try{localStorage.setItem('g3dFam',JSON.stringify(open))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};const fe={};
  FAM.forEach(([k,n,ic])=>{const f=document.createElement('div');f.className='fam'+(open[k]?' open':'');f.dataset.f=k;f.innerHTML='<button type="button" class="fh" aria-expanded="'+!!open[k]+'">'+P(ic)+'<span>'+n+'</span><small></small><svg class="chv" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div class="tiles"></div>';
    f.querySelector('.fh').onclick=()=>{const o=!f.classList.contains('open');f.classList.toggle('open',o);f.querySelector('.fh').setAttribute('aria-expanded',o);open[k]=o?1:0;save()};fe[k]=f;box.appendChild(f)});
  const put=(k,b)=>fe[k].querySelector('.tiles').appendChild(b);
  const sfab=document.getElementById('sfab');(window.SF_TILES||[]).forEach(([st,v,f,ic])=>{const b=document.createElement('button');b.type='button';b.className='tile';const nm=(window.SFS||{})[st]||st;b.title='Ajouter : canapé '+nm+' (couleur, revêtement, pieds et longueur réglables)';b.dataset.kw='canapé sofa '+nm;
    b.innerHTML=P(ic)+'<span>'+nm.replace(' — accoudoirs carrés','')+'</span>';b.onclick=()=>addSofa(st,v,f);if(st==='box')b.id='sfab2';put('canapes',b)});
  const after=el=>pg&&(pg.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING);
  all.forEach(b=>{if(b===sfab){b.remove();return}const l=lbl(b);let k=FAM.find(F=>F[3].includes(l));k=k?k[0]:after(b)?'plantes':/plante|ficus|olivier|palm/i.test(l)?'plantes':/canap/i.test(l)?'canapes':'autres';put(k,b)});if(pg)pg.remove();
  const nm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const cnt=()=>{let any=0;const q=nm(document.getElementById('fsq').value.trim());FAM.forEach(([k])=>{const f=fe[k],ts=[...f.querySelectorAll('.tile')];let v=0;ts.forEach(t=>{const ok=!q||nm(lbl(t)+' '+(t.title||'')+' '+(t.dataset.kw||'')+' '+f.querySelector('.fh span').textContent).includes(q);t.hidden=!ok;if(ok)v++});
      f.hidden=!ts.length||(q&&!v);f.querySelector('small').textContent=q?v:ts.length;if(q&&v){f.classList.add('open')}else if(q){}else f.classList.toggle('open',!!open[k]);any+=v});document.getElementById('fnone').hidden=!q||!!any};
  box.insertAdjacentHTML('beforeend','<div id="fnone" hidden>Aucun objet ne correspond.</div>');tl.replaceWith(box);document.getElementById('fsq').oninput=cnt;cnt();
  const h4=card.querySelector('h4');if(h4)h4.lastChild&&h4.lastChild.nodeType===3&&(h4.lastChild.nodeValue='Ajouter un objet')}catch(e){signale('familles mobilier',e)}},0);


/* ===== Téléphone : feuille de réglages en bas de l'écran (styles/telephone.css) et nom de l'œuvre dans la barre de visite =====
   La feuille a trois positions : repliée, à mi-hauteur, haute. On la tire par sa poignée, on la replie avec le bouton ou en touchant l'onglet déjà ouvert.
   La salle est redessinée dans la place qui reste : l'objet choisi n'est jamais caché derrière ses réglages. */
{const page=document.body,poi=$('poi'),titre=poi.querySelector('b'),onglets=$('rtabs'),POS=['','feuille-mi','feuille-haute'];
  const FICHES={ed:'Tableau',et:'Texte',eb:'Cube',etb:'Table',ef:'Fauteuil',erz:'Objet'},ouverte=()=>Object.keys(FICHES).find(id=>!$(id).hidden);
  const tel=()=>DEV==='phone'&&innerWidth<=700;
  let pos=1,prise=null,fiche;
  /* place prise sur la salle ; feuille haute : la salle garde sa taille de mi-hauteur, elle est surtout cachée */
  const salleVisible=()=>{const p=pos&&EDITION.mode==='edit'?poi.offsetHeight+$(ouverte()||($('cat').hidden?'sf':'cat')).offsetHeight:0;page.style.setProperty('--pris',p+'px');vueRedimensionnee()};
  const placer=n=>{pos=n;page.classList.remove('feuille-tiree',...POS.filter(Boolean));page.style.removeProperty('--feuille');if(n)page.classList.add(POS[n]);poi.hidden=!n;if(tel())salleVisible()};
  const nommer=()=>{const f=ouverte();titre.textContent=f==='ed'&&cur()?.title||(f?$(f).querySelector('.ph')?.textContent||FICHES[f]:onglets.querySelector('.on span')?.textContent||'')};
  /* objet choisi : sa fiche s'ouvre ; une autre fiche ou un onglet changent seulement le titre */
  const suivre=()=>{const f=ouverte();if(f&&f!==fiche&&!pos&&tel())placer(1);fiche=f;nommer()};
  const surFiches=new MutationObserver(suivre);Object.keys(FICHES).forEach(id=>surFiches.observe($(id),{attributes:true,attributeFilter:['hidden']}));APRES.panneau.push(nommer);$('ed').addEventListener('input',()=>setTimeout(nommer,0));
  /* avant le changement d'onglet : le même onglet, sans fiche par-dessus, replie ou rouvre la feuille */
  onglets.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!tel())return;const f=ouverte(),meme=b.classList.contains('on')&&!f;if(f){unSeulChoisi(null);syncPanel()}placer(meme&&pos?0:pos||1);setTimeout(nommer,0)},true);
  poi.querySelector('button').onclick=()=>{if(ouverte()){unSeulChoisi(null);syncPanel()}placer(0)};
  poi.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;prise={y:e.clientY,h:$(ouverte()||($('cat').hidden?'sf':'cat')).offsetHeight,v:0,t:e.timeStamp,d:e.clientY};poi.setPointerCapture(e.pointerId)});
  poi.addEventListener('pointermove',e=>{if(!prise)return;const h=Math.max(0,prise.h+prise.y-e.clientY);page.classList.add('feuille-tiree');page.style.setProperty('--feuille',`min(${h}px,100dvh - 210px - var(--ong))`);
    const dt=e.timeStamp-prise.t;if(dt>0)prise.v=(prise.d-e.clientY)/dt;prise.t=e.timeStamp;prise.d=e.clientY});
  /* lâchée : position la plus proche, ou la suivante dans le sens d'un geste vif */
  const lacher=e=>{if(!prise)return;const p=prise;prise=null;if(!page.classList.contains('feuille-tiree')){placer(pos===2?1:2);return}
    const part=(p.h+p.y-e.clientY)/innerHeight;placer(Math.abs(p.v)>.5?Math.max(0,Math.min(2,pos+Math.sign(p.v))):part<.2?0:part<.5?1:2)};
  poi.addEventListener('pointerup',lacher);poi.addEventListener('pointercancel',()=>{prise=null;placer(pos)});
  APRES.etat.push(()=>{if(tel()){if(EDITION.mode!=='edit')page.style.setProperty('--pris','0px');placer(pos)}});
  addEventListener('resize',()=>{if(tel())salleVisible();else page.style.removeProperty('--pris')});placer(pos);

  /* barre de visite : l'œuvre regardée et sa place dans la visite ; la toucher ouvre sa fiche */
  const nom=$('pnom'),dire=()=>{const L=EXPO.tableaux.filter(k=>k.wall>=0),w=VISITE.tableau,i=L.indexOf(w),en=LANG==='en';nom.replaceChildren();if(!L.length)return;
    const b=document.createElement('b'),s=document.createElement('small');b.textContent=i<0?S.title||(en?'Exhibition':'Exposition'):selonLangue(w,'title')||(en?'Untitled':'Sans titre');s.textContent=i<0?L.length+(en?' work':' œuvre')+(L.length>1?'s':''):(i+1)+' / '+L.length;nom.append(b,s)};
  nom.onclick=()=>{if(VISITE.tableau)showCard(VISITE.tableau);else stepW(1)};
  APRES.regard.push(dire);APRES.oeuvres.push(dire);APRES.langue.push(dire);APRES.titre.push(dire);dire();
}

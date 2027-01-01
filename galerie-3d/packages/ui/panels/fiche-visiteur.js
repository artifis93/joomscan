/* ===== Fiche d’une œuvre, pour le visiteur ===== */
/* technique anglaise : elle remplace la technique, les dimensions et le lieu restent */
const techniqueVue=w=>LANG!=='en'||!w.mediumEn?w.medium||'':DIMENSIONS.test(w.mediumEn)?w.mediumEn:[w.mediumEn,partsTechnique(w.medium)[1]].filter(Boolean).join(', ');
/* fiche ouverte : la visite guidée s'arrête, sinon elle passait au tableau suivant derrière la fiche */
function showCard(w){if(tourT)tour(0);cacherEtiquette();VISITE.changer({tableau:w});updNav();$('ci').src=w.img;$('ca').textContent=w.artist||'';$('ca').hidden=!w.artist;const titre=selonLangue(w,'title');$('ct').innerHTML='<b>'+esc(titre)+(titre&&w.year?',':'')+'</b>'+(w.year?' '+esc(w.year):'');
  /* technique, puis dimensions et lieu ; dimensions du tableau accroché si la technique n'en donne pas */
  const technique=techniqueVue(w),T=lignesTechnique(technique).map(t=>esc(t).replace(DIMENSIONS,'<b>$&</b>'));if(!DIMENSIONS.test(technique))T.push('<b>'+esc(w.h)+' x '+esc(w.w)+' cm</b> ('+tr('dim')+')');
  const bloc=(c,h)=>'<span class="'+c+'">'+h+'</span>',P=prixTexte(LANG==='en'&&w.priceEn||w.price);
  $('cm').innerHTML=bloc('cl',T.map(t=>'– '+t).join('<br>'))+selonLangue(w,'desc').split(/\n{2,}/).filter(t=>t.trim()).map(t=>bloc('cl cj',rich(t.trim()))).join('')+(P?bloc('cl',estParticuliere(w.price)?'<b>'+esc(P)+'</b>':'<b>'+esc(tr('prix')+(LANG==='fr'?' :':':'))+'</b> '+esc(P)):'');
  const u=$('cu'),q=$('cq'),A=contact(),ok=/^https?:\/\//i.test(w.url||'');u.hidden=!ok;if(ok){u.href=w.url;u.textContent=tr('site')}
  /* le message s'ouvre dans la messagerie du visiteur, nom du tableau écrit dans l'objet. L'adresse n'est pas affichée sur la fiche. Limite : sans messagerie réglée sur l'appareil, rien ne s'ouvre */
  q.hidden=!A;if(A){const nom=lireNom({title:titre,year:w.year})||tr('works');q.textContent=tr('info');q.href='mailto:'+encodeURIComponent(A).replace(/%40/g,'@')+'?subject='+encodeURIComponent(tr('sujet')+' : '+nom)+'&body='+encodeURIComponent([tr('msg'),'',nom,...lignesTechnique(technique),ok?w.url:''].join('\n').trim()+'\n\n')}$('card').hidden=false}
$('card').onclick=e=>{if(e.target.id==='card')$('card').hidden=true};
$('cx').onclick=()=>$('card').hidden=true;
/* prix affiché : un nombre devient « 1 250,00 € », un texte (« Vendu », « Sur demande ») reste tel quel */
const PRIX_EN={vendu:'Sold',reserve:'Reserved','sur demande':'On request','prix sur demande':'Price on request'};
function prixTexte(p){if(p==null||p==='')return '';if(typeof LANG==='string'&&LANG==='en'&&PRIX_EN[normeTxt(p)])return PRIX_EN[normeTxt(p)];if(estParticuliere(p))return tr('part');const n=ecrirePrix(p);
  /* écrit à la façon de la langue du visiteur : « 1 250,00 € », « €1,250.00 », « 1.250,00 € » */
  const L=typeof LANG==='string'&&LANG==='en'?'en-GB':'fr-FR';
  return typeof n==='number'?n.toLocaleString(L,{style:'currency',currency:'EUR'}):n}
/* un clic sur l’œuvre ouvre sa fiche ; une autre œuvre regardée la ferme */
APRES.fiche.push(showCard);APRES.regard.push(()=>{$('card').hidden=true});

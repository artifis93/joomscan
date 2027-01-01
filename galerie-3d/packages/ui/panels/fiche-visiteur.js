/* ===== Fiche d’une œuvre, pour le visiteur ===== */
/* technique anglaise : elle remplace la technique, les dimensions et le lieu restent */
const techniqueVue=w=>LANG!=='en'||!w.mediumEn?w.medium||'':DIMENSIONS.test(w.mediumEn)?w.mediumEn:[w.mediumEn,partsTechnique(w.medium)[1]].filter(Boolean).join(', ');
/* fiche ouverte : la visite guidée s'arrête, sinon elle passait au tableau suivant derrière la fiche */
const vueFiche=MODULES.monter($('card'),MODULES.PanneauFicheOeuvre),fermerFiche=()=>{$('card').hidden=true};
function showCard(w){if(tourT)tour(0);cacherEtiquette();VISITE.changer({tableau:w});updNav();remplirFiche(w);$('card').hidden=false}
function remplirFiche(w){const titre=selonLangue(w,'title'),technique=techniqueVue(w),lignes=lignesTechnique(technique),P=prixTexte(LANG==='en'&&w.priceEn||w.price),site=/^https?:\/\//i.test(w.url||''),A=contact(),nom=lireNom({title:titre,year:w.year})||tr('works'),
    /* technique, puis dimensions et lieu ; dimensions du tableau accroché si la technique n'en donne pas */
    couper=t=>{const m=DIMENSIONS.exec(t);return m?{avant:t.slice(0,m.index),dimensions:m[0],apres:t.slice(m.index+m[0].length)}:{avant:t,dimensions:'',apres:''}};
  vueFiche.afficher({image:w.img,artiste:String(w.artist||''),titre,annee:String(w.year||''),
    lignes:[...lignes.map(couper),...(DIMENSIONS.test(technique)?[]:[{avant:'',dimensions:w.h+' x '+w.w+' cm',apres:' ('+tr('dim')+')'}])],
    texte:selonLangue(w,'desc').split(/\n{2,}/).filter(t=>t.trim()).map(t=>rich(t.trim())),
    prix:P?{nom:estParticuliere(w.price)?'':tr('prix')+(LANG==='fr'?' :':':'),valeur:String(P)}:null,lien:site?{adresse:w.url,nom:tr('site')}:null,
    /* le message s'ouvre dans la messagerie du visiteur, nom du tableau écrit dans l'objet. L'adresse n'est pas affichée sur la fiche. Limite : sans messagerie réglée sur l'appareil, rien ne s'ouvre */
    courriel:A?{nom:tr('info'),adresse:'mailto:'+encodeURIComponent(A).replace(/%40/g,'@')+'?subject='+encodeURIComponent(tr('sujet')+' : '+nom)+'&body='+encodeURIComponent([tr('msg'),'',nom,...lignes,site?w.url:''].join('\n').trim()+'\n\n')}:null,
    son:w.audio?{nom:motSon(),joue:sonJoue(w)}:null,fermer:motFermer(),onSon:()=>ecouter(w),onFermer:fermerFiche})}
$('card').onclick=e=>{if(e.target.id==='card')fermerFiche()};
/* lecture lancée ou arrêtée, langue changée : la fiche ouverte suit */
{const suivre=()=>{if(VISITE.tableau&&!$('card').hidden)remplirFiche(VISITE.tableau)};APRES.son.push(suivre);APRES.langue.push(suivre)}
/* prix affiché : un nombre devient « 1 250,00 € », un texte (« Vendu », « Sur demande ») reste tel quel */
const PRIX_EN={vendu:'Sold',reserve:'Reserved','sur demande':'On request','prix sur demande':'Price on request'};
function prixTexte(p){if(p==null||p==='')return '';if(typeof LANG==='string'&&LANG==='en'&&PRIX_EN[normeTxt(p)])return PRIX_EN[normeTxt(p)];if(estParticuliere(p))return tr('part');const n=ecrirePrix(p);
  /* écrit à la façon de la langue du visiteur : « 1 250,00 € », « €1,250.00 », « 1.250,00 € » */
  const L=typeof LANG==='string'&&LANG==='en'?'en-GB':'fr-FR';
  return typeof n==='number'?n.toLocaleString(L,{style:'currency',currency:'EUR'}):n}
/* un clic sur l’œuvre ouvre sa fiche ; une autre œuvre regardée la ferme */
APRES.fiche.push(showCard);APRES.regard.push(fermerFiche);

/* Onglet « Structure » : rempli à chaque salle refaite et à chaque projet ouvert (APRES.surfaces, APRES.reglages). EDITION.fenetre : fenêtre choisie */
{const vue=MODULES.monter(document.querySelector('#sf [data-t=structure]'),MODULES.VoletReglages);let droits=true,pleins=true,forme='rect',numero=1;
 const plan=async fichier=>{let dessin=null;try{dessin=svgPlan(await fichier.text())}catch(e){signale('plan SVG',e)}
   if(!dessin){notify('Aucune forme fermée trouvée dans ce SVG.');return}
   Object.assign(S,MODULES.planDepuisSvg(dessin,{droits,pleins,largeur:S.planW||12}),{rm:false});EXPO.tableaux.forEach(w=>w.wall=-1);CHOIX.oublier('texte');planChanged()},
  /* salle de départ (aucun plan enregistré) : son rectangle devient le plan, sinon la largeur tapée resterait sans effet ; les formes du plan 2D suivent */
  largeur=v=>{if(!S.plan)S.plan=PL();const k=v/(S.planW||12);S.planW=v;if(S.rects&&S.rects.length)echelleFormes(k);planChanged()},
  porte=v=>{const avant=aretes().E;Object.assign(S.door,MODULES.reglerOuverture(S.door,v,PL()));suivreMurs(avant,aretes().E);rebuildAll()},
  premier=()=>{const k=EXPO.tableaux.filter(x=>x.wall>=0)[numero-1];if(!k){notify('Aucun tableau ne porte ce numéro.');return}
   const q=SL().find(z=>slotMatch(z,k));if(!q){notify('Ce tableau n’est pas sur une croix : placez-le sur une croix puis réessayez.');return}numeroter((S.off||SL.ao)+q.n-1)},
  numeroter=v=>{S.off=v;S.ordAuto=true;buildWorks();syncPanel()},
  depart=lieu=>{S.start=lieu;buildStartMarker()},
  remplir=()=>vue.afficher(MODULES.voletStructure({droits,pleins,forme,numero,largeur:S.planW||12,hauteur:S.wh||3,porte:{e:S.door.e,a:S.door.a,w:S.door.w||3.5},fenetres:S.win||[],fenetre:EDITION.fenetre,
   onDroits:v=>{droits=v},onPleins:v=>{pleins=v},onPlan:plan,onForme:f=>{forme=f;poserPlan(MODULES.formeSalle(f))},onLargeur:largeur,onHauteur:reglerHauteurMurs,onRectangle:()=>{forme='rect';poserPlan(null)},onPorte:porte,
   onChoisirFenetre:FENETRES.choisir,onAjouterFenetre:FENETRES.ajouter,onRetirerFenetre:FENETRES.retirer,onFenetre:FENETRES.regler,
   onDepart:()=>{const c=CAMERA.lieu();depart({x:c.x,z:c.z,ry:c.cap})},onSansDepart:()=>depart(null),onNumero:n=>{numero=n},onPremier:premier,onNumeroter:()=>numeroter(0)}));
 APRES.surfaces.push(remplir);APRES.reglages.push(remplir);remplir()}

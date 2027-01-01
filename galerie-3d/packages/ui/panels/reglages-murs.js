/* Onglet « Murs » : rempli à chaque salle refaite et à chaque projet ouvert (APRES.surfaces, APRES.reglages). EDITION.surface : sol ou mur choisi */
{const vue=MODULES.monter(document.querySelector('#sf [data-t=murs]'),MODULES.VoletReglages),E=()=>SALLE.geo?.E||[];let tous=false,minuteur=0,familles;
 const choisie=()=>{const k=EDITION.surface;if(k==='f'||E()[k])return k;EDITION.changer({surface:'f'});return 'f'},
  cles=()=>{const k=choisie();return k!=='f'&&tous?E().map((_,i)=>i):[k]},
  poser=(valeurs,K=cles())=>{K.forEach(k=>{Object.assign(sf(k),valeurs);applySurf(k)});remplir()},
  choisir=k=>{EDITION.changer({surface:k});remplir();buildWallLabels()},
  plinthes=valeurs=>{S.pb={...(S.pb||{c:'#d2d2d2',t:'none'}),...valeurs};applyPlinth();remplir()},
  /* l'image va sur ce qui était choisi quand on l'a demandée */
  image=async f=>{const K=cles(),l=await lireImg(f);if(l)poser({...MODULES.poserImage(l.u)},K)},
  /* couleur de la tranche (dessus des murs, chants de l'ouverture), par mur ; « Sol » choisi : couleur de départ de tous les murs. La salle est refaite quand la couleur ne bouge plus */
  tranche=c=>{const k=choisie();
   if(k==='f'){if(c)S.we=c;else delete S.we}
   else{S.weW=S.weW||{};cles().flatMap(i=>MODULES.tranchesLiees(E(),i)).forEach(j=>{if(c)S.weW[j]=c;else delete S.weW[j]})}
   clearTimeout(minuteur);minuteur=setTimeout(()=>{buildRoom();buildWorks()},120)},
  remplir=()=>{const k=choisie(),C=S.cove||{},P=S.pb;
   familles??=[...new Set(Object.values(RZA).map(a=>a.g))].map(nom=>({nom,options:Object.entries(RZA).filter(([,a])=>a.g===nom).map(([cle,a])=>[cle,a.n])}));
   vue.afficher(MODULES.voletMurs({ambiances:familles,ambiance:rzAmbCourante(),
    rendu:{actif:RZ.on,renforce:!!S.rr,qualite:S.q||'auto',reflets:Math.round((S.rf??1)*100),exposition:Math.round((S.ex??1.35)*100),gorges:{on:!!C.on,c:C.c||'#ffd6a0',i:Math.round((C.i??.9)*100)}},
    murs:E().map((_,i)=>wallName(i)),choisie:k,tous,surface:sf(k),tranche:(k==='f'?S.we:edgeCol(k))||'#e2e2e2',
    plinthes:{h:Math.round(SKH()*100),c:P?.c||'#d2d2d2',t:P?P.img?'':P.t||'none':'none'},
    onAmbiance:rzAmb,onReinitialiser:rzReset,onRefus:remplir,onImage:image,onTranche:tranche,
    onRendu:v=>{Object.assign(S,v);if('q'in v)MIROIR.liberer();rzSet()},
    onReflets:v=>{S.rf=v;rzFloor()},
    onExposition:v=>{S.ex=v;if(window._PP&&RZ.on)window._PP.imageProcessing.exposure=v},
    onGorges:(v,enDirect)=>{S.cove={on:C.on?1:0,c:C.c||'#ffd6a0',i:C.i??.9,...S.cove,...v};if(!enDirect)rzCove()},
    onChoisir:q=>{choisir(q);faceSurface(String(q))},
    onTous:v=>{tous=v;remplir()},
    onNom:v=>{if(k==='f')return;S.wn=S.wn||{};S.wn[k]=v;buildWallLabels();remplir()},
    onSurface:v=>poser(v),onMatiere:t=>poser(MODULES.poserMatiere(t,RZZ[t])),
    onPlinthes:v=>plinthes(v.t===undefined?v:{t:v.t,img:null,...(v.t!=='none'&&{c:'#ffffff'})}),
    onImagePlinthes:async f=>{const l=await lireImg(f);if(l)plinthes({img:l.u,t:'',c:'#ffffff'})},
    onPlinthesOrigine:()=>{S.pb=null;applyPlinth();const refaire=SKH()!==.1;delete S.pbh;if(refaire)rebuildAll();else remplir()},
    onHauteurPlinthes:v=>{if(!(v>=0&&v<=30)){remplir();notify('Hauteur des plinthes : entre 0 (sans plinthe) et 30 cm.');return}S.pbh=Math.round(v)/100;rebuildAll()}}))};
 APRES.surfaces.push(remplir);APRES.reglages.push(remplir);
 /* mur touché dans la 3D en édition : il devient la surface choisie */
 APRES.mur.push(i=>{if(E()[i]){tous=false;choisir(i)}});
 remplir()}

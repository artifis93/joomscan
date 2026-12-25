/* ===== v190 : ouvrir un projet repart des réglages par défaut pour tout ce que le fichier ne précise pas
   (sinon titre, présentation, hauteur des murs, toit, mobilier… du projet précédent restaient) ===== */
{const S_DEF=JSON.stringify(S),SF_DEF=JSON.stringify(SF);
  OUVRIR.verifier=j=>{verifierFormat(j);
   /* tout ou rien : si le chargement échoue en cours de route, l'exposition ouverte est remise comme avant */
   const bk={S:JSON.stringify(S),SF:JSON.stringify(SF),works,chairs,blocks,texts};
   return ()=>{try{Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,JSON.parse(bk.S));Object.keys(SF).forEach(k=>delete SF[k]);Object.assign(SF,JSON.parse(bk.SF));
     works=bk.works;chairs=bk.chairs;blocks=bk.blocks;texts=bk.texts;sel=null;rebuildAll();buildWorks();syncPanel()}catch(e){signale('retour à l’exposition précédente',e)}}};
  OUVRIR.completer=j=>{if(!j||Array.isArray(j)||!Array.isArray(j.works))return j;const d=JSON.parse(S_DEF);
    if(j.S)Object.keys(S).forEach(k=>{if(!(k in j.S)){if(k in d)S[k]=d[k];else delete S[k]}});
    if(!j.SF){Object.keys(SF).forEach(k=>delete SF[k]);Object.assign(SF,JSON.parse(SF_DEF))}
    return Array.isArray(j.chairs)?j:Object.assign({},j,{chairs:[]})}}

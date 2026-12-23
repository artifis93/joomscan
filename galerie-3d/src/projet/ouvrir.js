/* ===== v190 : ouvrir un projet repart des réglages par défaut pour tout ce que le fichier ne précise pas
   (sinon titre, présentation, hauteur des murs, toit, mobilier… du projet précédent restaient) ===== */
{const S_DEF=JSON.stringify(S),SF_DEF=JSON.stringify(SF);
  /* fichier qui n'est pas une exposition (liste de nombres, de textes…) : refusé avant de toucher à l'exposition ouverte */
  const objs=a=>Array.isArray(a)&&a.every(x=>x&&typeof x==='object'&&!Array.isArray(x));
  OUVRIR.verifier=j=>{const nw=Array.isArray(j)?j:j&&j.works;if(!Array.isArray(nw))return null;
   if(!objs(nw)||(!Array.isArray(j)&&['chairs','blocks','texts'].some(k=>j[k]!=null&&!objs(j[k]))))throw 0;
   /* plan dont une coordonnée est illisible (fichier abîmé) : refusé, sinon la salle s'ouvrait avec un mur sans position */
   const nbs=P=>Array.isArray(P)&&P.every(q=>Array.isArray(q)&&Number.isFinite(q[0])&&Number.isFinite(q[1])),jS=(!Array.isArray(j)&&j.S)||{};
   if((jS.plan&&!nbs(jS.plan))||(jS.holes&&!(Array.isArray(jS.holes)&&jS.holes.every(nbs))))throw 0;
   /* tout ou rien : si le chargement échoue en cours de route, l'exposition ouverte est remise comme avant */
   const bk={S:JSON.stringify(S),SF:JSON.stringify(SF),works,chairs,blocks,texts};
   return ()=>{try{Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,JSON.parse(bk.S));Object.keys(SF).forEach(k=>delete SF[k]);Object.assign(SF,JSON.parse(bk.SF));
     works=bk.works;chairs=bk.chairs;blocks=bk.blocks;texts=bk.texts;sel=null;rebuildAll();buildWorks();syncPanel()}catch(e){console.warn('[Galerie3D] retour à l’exposition précédente',e)}}};
  OUVRIR.completer=j=>{if(!j||Array.isArray(j)||!Array.isArray(j.works))return j;const d=JSON.parse(S_DEF);
    if(j.S)Object.keys(S).forEach(k=>{if(!(k in j.S)){if(k in d)S[k]=d[k];else delete S[k]}});
    if(!j.SF){Object.keys(SF).forEach(k=>delete SF[k]);Object.assign(SF,JSON.parse(SF_DEF))}
    return Array.isArray(j.chairs)?j:Object.assign({},j,{chairs:[]})}}

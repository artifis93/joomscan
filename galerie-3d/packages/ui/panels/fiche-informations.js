/* ===== Fiche d'un tableau, onglet « Informations » : textes, dimensions, ordre de visite ===== */
{const vue=MODULES.monter($('p1'),MODULES.InformationsTableau),
  ecrire=(cle,v)=>{const k=cur();if(k)k[cle]=v},regler=f=>v=>{const k=cur();if(k){f(k,+v||0);buildWorks()}},
  texte=(k,id,nom,cle,plus)=>({id,nom,type:'texte',valeur:String(k[cle]??''),onFrappe:v=>ecrire(cle,v),...plus}),long=(k,id,nom,cle,plus)=>({...texte(k,id,nom,cle,plus),type:'texteLong'}),
  taille=(id,nom,valeur,min,f,plus)=>({id,nom,type:'nombre',valeur:uv(valeur),min,pas:'any',onFrappe:regler((k,v)=>f(k,v/EDITION.unite.parCm)),...plus});
 const remplir=k=>vue.afficher({champs:[
   {...texte(k,'e_t','Titre','title'),onFrappe:v=>{ecrire('title',v);buildWorks()}},{id:'e_yr',nom:'Année',type:'nombre',pas:1,valeur:k.year||'',onFrappe:v=>ecrire('year',v)},texte(k,'e_a','Artiste','artist'),
   {id:'e_un',nom:'Unité',type:'choix',valeur:String(EDITION.unite.parCm),options:MODULES.UNITES.map(u=>[String(u.parCm),u.nom]),onValide:v=>{EDITION.changer({unite:MODULES.UNITES.find(u=>u.parCm===+v)});syncPanel()}},
   taille('e_h','Hauteur',k.h,1,(k,v)=>{k.h=Math.max(5,v)}),taille('e_w','Largeur',k.w,1,(k,v)=>{k.w=Math.max(5,v)}),
   /* 1 m au plus, quelle que soit l'unité affichée */taille('e_k','Profondeur',k.t||((k.f>0||k.m>0)?2.5:2),.1,(k,v)=>{k.t=Math.max(0,Math.min(100,v))},{max:100,onValide:()=>syncPanel()}),
   {id:'e_y',nom:'Hauteur du centre (cm)',type:'nombre',valeur:Math.round(k.y*100),inactif:!!k.pile,onFrappe:regler((k,v)=>{k.y=v/100})},
   {id:'e_ord',nom:'N° d’ordre (visite)',type:'nombre',min:1,pas:1,valeur:k.wall>=0?ON(k):'',inactif:k.wall<0,onValide:v=>{const k=cur();if(k&&k.wall>=0)changerOrdre(k,v)}},
   {id:'e_oa',nom:'Ordre automatique gauche → droite',type:'case',valeur:S.ordAuto!==false,onValide:v=>{S.ordAuto=v;buildWorks();syncPanel();try{ordAfter()}catch(_){signale('œuvres',_)}}},
   texte(k,'e_md','Technique','medium'),texte(k,'e_g','Genre','genre',{invite:'Peinture, photo…',propositions:['Peinture','Dessin','Photographie','Gravure','Sculpture','Vidéo','Affiche']}),
   long(k,'e_s','Description','desc',{gras:true}),texte(k,'e_l','Lien web (https://…)','url',{large:true,invite:'https://'}),
   texte(k,'e_px','Prix','price',{large:true,invite:'1250 ou « Vendu »',propositions:['Collection particulière','Vendu']})],
  anglais:[texte(k,'e_ten','Titre','titleEn',{large:true,langue:'en'}),texte(k,'e_men','Technique','mediumEn',{large:true,langue:'en'}),long(k,'e_sen','Description','descEn',{langue:'en'})]});
 /* dans la page dès le départ, même sans tableau choisi */remplir({title:'',w:0,h:0,f:0,m:0,y:0,wall:-1});surFiche(remplir)}

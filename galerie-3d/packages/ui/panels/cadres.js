/* ===== Fiche d'un tableau, onglet « Affichage 3D » : modèle de cadre et ses réglages (gallery/artworks/cadres.ts), épaisseur, passe-partout, valeurs 3D ===== */
{const vue=MODULES.monter($('p2'),MODULES.AffichageTableau);let familles=null;
 /* vignette : un angle du cadre, dans sa finition conseillée */
 const vignette=m=>{const n=72,v=MODULES.vignetteCadre(m,n),c=parseInt(FINITIONS[m.fin][1].slice(1),16),T=[c>>16,c>>8&255,c&255],cl=FINITIONS[m.fin][2]?90:30;
   return MODULES.peindre(n,i=>v[i]<0?[244,242,237]:T.map(x=>Math.min(255,x*(.15+v[i]*.95)+cl*v[i]**6))).toDataURL()};
 const lesFamilles=()=>familles||(familles=['Modernes','Anciens'].map(nom=>({nom,modeles:MODULES.MODELES_CADRES.filter(m=>m.famille===nom).map(m=>({cle:m.cle,nom:m.nom,image:vignette(m)}))})));
 const changer=f=>{const k=cur();if(!k||!k.cd)return;k.cd=f({...k.cd});buildWorks()};
 /* un nouveau modèle prend ses dimensions et sa finition conseillées ; les voisins s'écartent si besoin */
 const poser=(k,cle)=>{const m=MODULES.modeleCadre(cle);if(m)return retailler(k,k=>{k.cd={t:cle};k.f=m.f;k.t=m.t});const avant=MODULES.modeleCadre(k.cd?.t);delete k.cd;if(avant&&k.t===avant.t)delete k.t;return false};
 const manque=n=>{if(n)notify(n>1?'Pas assez de place sur les murs : '+n+' tableaux gardent leurs dimensions.':'Pas assez de place sur le mur : le tableau garde ses dimensions.')};
 const curseur=(id,nom,valeur,cle,max)=>({id,nom,type:'curseur',valeur,min:0,max,pas:1,onFrappe:v=>changer(c=>({...c,[cle]:+v}))});
 const nombre=(id,nom,valeur,cle,bornes)=>({id,nom,type:'nombre',valeur,...bornes,onFrappe:v=>regler(k=>{k[cle]=+v||0})}),teinte=(id,nom,valeur,cle)=>({id,nom,type:'couleur',valeur,onFrappe:v=>regler(k=>{k[cle]=v})}),
  regler=f=>{const k=cur();if(!k)return;f(k);buildWorks()},epaisseur=(nom,f)=>({nom,valeur:f,onClic:()=>{const k=cur();if(!k)return;retailler(k,k=>{k.f=f});buildWorks();syncPanel()}});
 const groupes=k=>[{titre:'Épaisseur du cadre',raccourcis:[epaisseur('N/A',0),epaisseur('1 cm',1),epaisseur('2 cm',2),epaisseur('3,5 cm',3.5)],
    champs:[nombre('e_f','Cadre (cm)',k.f,'f',{min:0,pas:.5}),teinte('e_c','Couleur du cadre',k.fc||S.fc,'fc')]},
   {titre:'Passe-partout',champs:[nombre('e_m','Marge (cm)',k.m,'m',{min:0,pas:.5}),teinte('e_mc','Couleur',k.mc||'#f5f0e1','mc')]},
   {titre:'Remplacer les valeurs 3D',champs:[nombre('e_tr','Transparence (%)',k.tr||0,'tr',{min:0,max:90,pas:5}),nombre('e_sc','Facteur d’échelle',k.sc||1,'sc',{min:.1,max:5,pas:.1}),
     {id:'e_np',nom:'Non sélectionnable',type:'case',valeur:!!k.np,onValide:v=>regler(k=>{k.np=v})}]}];
 /* après superposer.js, qui montre l'onglet */APRES.panneau.push(remplir);$('tab2').addEventListener('click',remplir);
 function remplir(){const k=cur();if(!k||EDITION.mode!=='edit')return;const C=cadreDe(k);
   vue.afficher({sansModele:!!k.cont,groupes:groupes(k),choisi:C?C.m.cle:'',/* vignettes dessinées à la première ouverture de l'onglet */familles:familles||!$('p2').hidden?lesFamilles():[],
     onChoisir:cle=>{const k=cur();if(!k)return;manque(+!!poser(k,cle));buildWorks();syncPanel()},
     champs:C?[{id:'cd_fi',nom:'Finition',type:'choix',valeur:C.fi,options:Object.entries(FINITIONS).map(([v,f])=>[v,f[0]]),
         /* la brillance et la patine de départ sont celles de la finition */onValide:v=>{changer(({t,re,rf})=>({t,fi:v,...(re===undefined?{}:{re}),...(rf===undefined?{}:{rf})}));syncPanel()}},
       curseur('cd_rf','Reflets (%)',C.rf,'rf',200),curseur('cd_br','Brillance (%)',C.br,'br',100),curseur('cd_pa','Patine des creux (%)',C.pa,'pa',100),
       ...(C.m.bandes||C.m.coins?[curseur('cd_re','Relief des ornements (%)',C.re,'re',200)]:[]),
       {id:'cd_tous',nom:'Mettre ce cadre à tous les tableaux',type:'bouton',onClic:()=>{const k=cur();if(!k)return;const {cd,f,t,fc}=k;manque(EXPO.tableaux.filter(w=>w!==k&&!w.cont&&retailler(w,w=>{w.cd={...cd};w.f=f;w.t=t;if(fc)w.fc=fc;else delete w.fc})).length);buildWorks();syncPanel()}}]:[]})}}

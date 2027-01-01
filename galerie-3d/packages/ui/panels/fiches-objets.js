/* ===== Fiches des objets posés dans la salle : cube, fauteuil, table, autres meubles. Même fenêtre pour tous (ui/edition/fiche-objet.tsx) ; ici, ce que chaque réglage lit et change ===== */
const MATIERES_COMMUNES=[['fabric','Tissu'],['leather','Cuir'],['wood','Bois'],['metal','Métal brossé'],['marble','Marbre'],['concrete','Béton']],UNIE_SEULE='Unie (couleur seule)',IMAGE_PERSO=['img','Image importée…'];
const choisirImage=(image,suite)=>fileImg(image,768,.88,suite),entre=(v,mini,maxi,defaut)=>Math.max(mini,Math.min(maxi,+String(v).replace(',','.')||defaut));
const actionsFiche=(p,copier,oter,nomOter='Supprimer')=>({nom:'Actions',dessin:'copy',champs:[{type:'bouton',id:p+'dup',nom:'Dupliquer',dessin:'copy',onClic:copier},{type:'bouton',id:p+'del',nom:nomOter,dessin:'trash',danger:true,onClic:oter}]});

/* -- cube -- */
const remplirCube=(()=>{const vue=MODULES.monter($('eb'),MODULES.PanneauFicheObjet);let avant=null;
 return b=>{const noter=()=>{avant=CHOIX.cube&&{b:CHOIX.cube,x:CHOIX.cube.x,z:CHOIX.cube.z}},
  changer=f=>{if(CHOIX.cube){f(CHOIX.cube);buildBlocks()}},puis=f=>{if(CHOIX.cube){changer(f);fillBlock()}},
  cote=(id,nom,k,max)=>({type:'nombre',id,nom,min:5,max,valeur:b[k],onFrappe:v=>changer(c=>{c[k]=Math.max(5,+v||0)})}),
  /* position tapée hors de la salle : le cube revient où il était (avant : « 500 » l'envoyait à 500 m, introuvable). Déjà dehors, il reste libre */
  place=(id,nom,k)=>({type:'nombre',id,nom,pas:.1,valeur:b[k],onEntree:noter,onFrappe:v=>changer(c=>{c[k]=+v||0}),onValide:()=>{const c=CHOIX.cube,dans=q=>ptIn(q.x,q.z,SALLE.geo.pts);
    if(c&&avant&&avant.b===c&&dans(avant)&&!dans(c)){c.x=avant.x;c.z=avant.z;buildBlocks();fillBlock();notify('Cette position est hors de la salle : le cube reste où il était.')}noter()}});
 vue.afficher({titre:'Cube',dessin:'cube',onglets:[
  {nom:'Dimensions',dessin:'dim',champs:[cote('eb_w','Largeur (cm)','w',2000),cote('eb_h','Hauteur (cm)','h',1200),cote('eb_d','Profondeur (cm)','d',2000)]},
  {nom:'Position',dessin:'plan',champs:[place('eb_x','Position X (m)','x'),place('eb_z','Position Z (m)','z'),{type:'nombre',id:'eb_r',nom:'Rotation (°)',pas:5,valeur:Math.round((b.ry||0)*180/Math.PI),onFrappe:v=>changer(c=>{c.ry=(+v||0)*Math.PI/180})},
   {type:'bouton',id:'eb_rl',nom:'↺ 15°',onClic:()=>rot(-Math.PI/12)},{type:'bouton',id:'eb_rr',nom:'↻ 15°',onClic:()=>rot(Math.PI/12)}]},
  {nom:'Style',dessin:'style',champs:[{type:'couleur',id:'eb_c',nom:'Couleur',valeur:b.c,onFrappe:v=>changer(c=>{c.c=v})},
   {type:'choix',id:'eb_t',nom:'Matière',options:[['',UNIE_SEULE],...MATIERES_COMMUNES,IMAGE_PERSO],valeur:b.t==='none'?'':b.t||'',onValide:v=>{puis(c=>{c.t=v||undefined});if(v==='img'&&CHOIX.cube&&!CHOIX.cube.im)$('eb_if').click()}},
   {type:'nombre',id:'eb_s',nom:'Répétition par mètre',min:.2,max:40,pas:.2,valeur:b.s||1,cache:!b.t||b.t==='none',onValide:v=>puis(c=>{c.s=entre(v,.2,40,1)})},
   {type:'image',id:'eb_i',fichier:'eb_if',nom:'Importer une texture…',onImage:f=>{const c=CHOIX.cube;if(c)choisirImage(f,src=>{c.im=src;c.t='img';c.c='#ffffff';buildBlocks();fillBlock()})}}]},
  actionsFiche('eb_',()=>{if(CHOIX.cube)dupliquerCube(CHOIX.cube,.6)},()=>{EXPO.retirer(CHOIX.cube);CHOIX.oublier('cube');buildBlocks();syncPanel()},'Supprimer ce cube')]})}})();
function fillBlock(){if(CHOIX.cube)remplirCube(CHOIX.cube)}
remplirCube(MODULES.CUBE_NEUF);APRES.panneau.push(fillBlock);

/* -- fauteuil et table : une partie = une couleur, une matière, la répétition de son motif, son image -- */
const meubleChoisi=k=>CHOIX.meuble&&CHOIX.meuble.k===k?CHOIX.meuble:null;
function changerMeuble(k,f){const c=meubleChoisi(k);if(!c)return null;f(c);buildChairs();selChair(c);return c}
{const vue=MODULES.monter($('ef'),MODULES.PanneauFicheObjet);
 /* chaque sélecteur ne modifie que sa partie : assise (u) ou cadre (w) */
 const partie=(c,F,p,nom,dessin,noms,defaut)=>({nom,dessin,champs:[{type:'couleur',id:'ef_'+p+'c',nom:noms[0],valeur:F[p+'c'],onFrappe:v=>changerMeuble('f',c=>{c[p+'c']=v})},
  {type:'choix',id:'ef_'+p+'t',nom:noms[1],options:[...MATIERES_COMMUNES,['none','Unie'],['img','Image perso…']],valeur:F[p+'t'],onValide:v=>{const c=changerMeuble('f',c=>{c[p+'t']=v});if(c&&v==='img'&&!c[p+'i'])$('ef_'+p+'if').click()}},
  {type:'nombre',id:'ef_'+p+'s',nom:noms[2],min:.5,max:40,pas:.5,valeur:F[p+'s'],onValide:v=>changerMeuble('f',c=>{c[p+'s']=entre(v,.5,40,defaut)})},
  {type:'image',id:'ef_'+p+'i',fichier:'ef_'+p+'if',nom:noms[3],onImage:f=>choisirImage(f,src=>changerMeuble('f',c=>{c[p+'i']=src;c[p+'t']='img'}))}]});
 const remplir=c=>{const F=FD(c);vue.afficher({titre:'Fauteuil',dessin:'fauteuil',onglets:[
  partie(c,F,'u','Assise','style',['Couleur assise / dossier','Matière assise / dossier','Répétition du motif','Charger une image (assise)…'],6),
  partie(c,F,'w','Cadre bois','mob',['Couleur du cadre','Matière du cadre','Répétition du motif (cadre)','Charger une image (cadre)…'],2),
  actionsFiche('ef_',()=>{const c=meubleChoisi('f');if(c)dupliquerMeuble(c,.7)},retirerMeuble)]})};
 remplir({});APRES.choix.push(()=>{const c=meubleChoisi('f');if(c)remplir(c)})}
{const vue=MODULES.monter($('etb'),MODULES.PanneauFicheObjet),changer=f=>changerMeuble('t',f);
 const partie=(c,p,nom,dessin,de,entreParentheses,r)=>({nom,dessin,champs:[{type:'couleur',id:'tb_'+p+'c',nom:'Couleur du '+de,valeur:c[p+'c'],onFrappe:v=>changer(c=>{c[p+'c']=v})},
  {type:'choix',id:'tb_'+p+'t',nom:'Texture du '+de,options:[['none','Unie'],...MATIERES_COMMUNES,['plaster','Plâtre'],IMAGE_PERSO],valeur:c[p+'t'],onValide:v=>{const c=changer(c=>{c[p+'t']=v;delete c[r]});if(c&&v==='img'&&!c[p+'im'])$('tb_'+p+'if').click()}},
  {type:'nombre',id:'tb_'+p+'s',nom:'Répétition du motif',min:.5,max:40,pas:.5,valeur:c[r]||REPET(c[p+'t']),cache:c[p+'t']==='none',onValide:v=>changer(c=>{c[r]=entre(v,.5,40,2)})},
  {type:'image',id:'tb_'+p+'i',fichier:'tb_'+p+'if',nom:'Importer une texture ('+entreParentheses+')…',onImage:f=>choisirImage(f,src=>changer(c=>{c[p+'im']=src;c[p+'t']='img';c[p+'c']='#ffffff'}))}]});
 const cote=(c,id,nom,k,min,max,pas,cache)=>({type:'nombre',id,nom,min,max,pas,cache,valeur:Math.round(c[k]*100),onValide:v=>changer(c=>{c[k]=entre(v,min,max,min)/100})});
 const remplir=c=>{const ronde=c.sh==='round';vue.afficher({titre:'Table',dessin:'table',onglets:[
  {nom:'Forme',dessin:'dim',champs:[{type:'choix',id:'tb_s',nom:'Forme',options:[['round','Ronde'],['rect','Rectangulaire']],valeur:c.sh,onValide:v=>changer(c=>{c.sh=v;if(v==='rect'&&Math.abs(c.td-c.tw)<.01)c.td=Math.max(.5,c.tw*.6)})},
   cote(c,'tb_w',ronde?'Diamètre (cm)':'Largeur (cm)','tw',30,400,5),cote(c,'tb_d','Profondeur (cm)','td',30,400,5,ronde),cote(c,'tb_h','Hauteur (cm)','th',20,120,1),
   {type:'choix',id:'tb_b',nom:'Pied',options:[['ped','Central'],['leg','4 pieds']],valeur:c.bs,onValide:v=>changer(c=>{c.bs=v})}]},
  partie(c,'t','Plateau','style','plateau','plateau','trs'),partie(c,'b','Pied','mob','pied','pied','brs'),
  actionsFiche('tb_',()=>{const c=meubleChoisi('t');if(c)dupliquerMeuble(c,.6)},retirerMeuble)]})};
 remplir(MODULES.TABLE_NEUVE);APRES.choix.push(()=>{const c=meubleChoisi('t');if(c)remplir(c)})}
$('atb').onclick=()=>{const VT=viewTarget(),e=VT.e,a=VT.a,w=MODULES.TABLE_NEUVE.tw;poserMeuble({...MODULES.TABLE_NEUVE,id:'c'+Date.now(),k:'t',x:e.m[0]+e.d[0]*a+e.n[0]*(w/2+.6),z:e.m[1]+e.d[1]*a+e.n[1]*(w/2+.6),ry:Math.atan2(-e.n[0],-e.n[1])})};

/* Objet choisi dans la salle : un seul à la fois. L'étape « choix » (sorte, objet ou rien) prévient : chaque fichier redessine ce qui est à lui ; les panneaux
   suivent par l'étape « panneau » */
/* tableau choisi, s'il y en a un */
function cur(){return EXPO.tableaux.find(k=>k.id===CHOIX.tableau)}
/* un seul objet choisi à la fois (œuvre, texte, cube ou meuble) : sinon deux fiches s'ouvraient l'une sur l'autre, et celle du cube cachait celle du tableau.
   garde : 'tableau', 'texte', 'cube' ou 'meuble', le choix à ne pas toucher */
function unSeulChoisi(garde){['tableau','texte','cube','meuble'].forEach(n=>{if(n!==garde&&CHOIX[n]!=null){CHOIX.oublier(n);etapes('choix',n)}})}
function choisirObjet(n,objet,valeur=objet){unSeulChoisi(n);if(n!=='tableau'||CHOIX[n]!==valeur){CHOIX.choisir(n,valeur);etapes('choix',n,objet)}syncPanel()}
const selChair=c=>choisirObjet('meuble',c),selBlock=b=>choisirObjet('cube',b),select=k=>choisirObjet('tableau',k,k.id);

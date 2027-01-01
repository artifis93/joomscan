/* ===== Où sont les meubles : ajouter, dupliquer, ramener dans la salle (calculs : places.ts) ===== */
/* Meubles posés par le logiciel (chaises de départ, banc d'un espace) : identifiant → état. Tant qu'aucun n'a été touché, ils sont refaits pour la nouvelle salle ;
   tout le reste est le mobilier de l'utilisateur : gardé quand la salle change (avant : effacé et remplacé par trois chaises) */
let POSES=null;const oublierPoses=()=>{POSES=null},etatMeuble=({_n,...c})=>JSON.stringify(c),noterPoses=L=>L.forEach(c=>(POSES||(POSES=new Map())).set(c.id,etatMeuble(c)));
function meublesNouvelleSalle(){if(!POSES||![...POSES].every(([id,t])=>EXPO.meubles.some(c=>c.id===id&&etatMeuble(c)===t)))return;
  const siens=EXPO.meubles.filter(c=>!POSES.has(c.id));defChairs();ramenerDansLaSalle(EXPO.meubles);/* une chaise de départ peut tomber dans une cloison */EXPO.remplacer({meubles:[...siens,...EXPO.meubles.filter(c=>siens.every(o=>Math.hypot(o.x-c.x,o.z-c.z)>rayonAuSol(o)+.4))]});POSES=new Map;noterPoses(EXPO.meubles.filter(c=>!siens.includes(c)))}
/* un meuble ou un cube qui était dans la salle et ne l'est plus revient à la place libre la plus proche ; renvoie leur nombre */
const rayonAuSol=o=>{if(EXPO.cubes.includes(o))return Math.hypot(o.w,o.d)/200;const [w,d]=o.k==='t'?[o.tw,o.sh==='round'?o.tw:o.td]:RZD(o);return o.sh==='round'?w/2:Math.hypot(w,d)/2};
function ramenerDansLaSalle(etaientDedans){const perdus=etaientDedans.filter(o=>(EXPO.meubles.includes(o)||EXPO.cubes.includes(o))&&!inRoom(o.x,o.z));if(!perdus.length)return 0;
  const pose=o=>({x:o.x,z:o.z,r:rayonAuSol(o)}),places=MODULES.rangerDansLaSalle(perdus.map(pose),[...EXPO.meubles,...EXPO.cubes].filter(o=>!perdus.includes(o)).map(pose),SALLE.geo.pts,inRoom);
  perdus.forEach((o,i)=>{if(places[i])[o.x,o.z]=places[i]});return perdus.length}
/* Forme de la salle changée dans le plan 2D. À appeler avant ; rend la fonction à appeler une fois la salle refaite :
   salle entière déplacée : son mobilier la suit (sauf celui que la souris a déjà déplacé avec elle) ; mur, avancée ou pilier posé sur un objet : il revient à la place libre la plus proche. Un objet déjà dehors n'est pas touché */
function meublesEtSalle(){const P0=SALLE.geo.pts.map(p=>[...p]),L=[...EXPO.meubles,...EXPO.cubes],etat=()=>{const T=HL();return L.map(o=>inRoom(o.x,o.z)?2:auSol(o.x,o.z,T)?1:0)},av=etat(),solide=!!S.solid;
  return ()=>{const F=window._PXF,suivis=F&&F.suivis||new Set;if(F)F.suivis=null;
    const d=solide||S.solid?null:MODULES.glissement(P0,SALLE.geo.pts);if(d)L.forEach((o,i)=>{if(av[i]&&!suivis.has(o)){o.x=rd2(o.x+d[0]);o.z=rd2(o.z+d[1])}});
    const ap=etat(),n=ramenerDansLaSalle(L.filter((o,i)=>ap[i]<av[i]));
    if(n)notify(n>1?n+' meubles se trouvaient dans un mur ou hors de la salle : ils ont été déplacés à côté.':'Un meuble se trouvait dans un mur ou hors de la salle : il a été déplacé à côté.')}}
/* Ajouter ou dupliquer un objet : toujours par ici. Près d'un mur, dans une salle étroite ou devant une colonne, il tombait dehors, invisible : il se pose alors à la place libre la plus proche */
function poserMeuble(c){EXPO.meubles.push(c);ramenerDansLaSalle([c]);buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}}
/* place d'un meuble neuf : à d mètres du mur regardé, tourné vers lui */
function placeDevantMur(d){const {e,a}=viewTarget();return {x:e.m[0]+e.d[0]*a+e.n[0]*d,z:e.m[1]+e.d[1]*a+e.n[1]*d,ry:Math.atan2(-e.n[0],-e.n[1])}}
function poserCube(b){EXPO.cubes.push(b);ramenerDansLaSalle([b]);selBlock(b)}
function dupliquerCube(b,d){const {_n,_s,...o}=b;poserCube({...structuredClone(o),id:'b'+Date.now(),x:+b.x+d,z:+b.z+d})}
function dupliquerMeuble(c,d){const {_n,...o}=c,n=structuredClone(o);n.id='c'+Date.now();n.x=+c.x+d;n.z=+c.z+d;poserMeuble(n)}
function defChairs(){if(S.solid){EXPO.remplacer({meubles:[]});return}const E=SALLE.geo.E,e=E.reduce((a,b)=>b.len>=a.len?b:a),f=(e,a)=>({id:'c'+Math.random(),x:e.m[0]+e.d[0]*a+e.n[0]*.4,z:e.m[1]+e.d[1]*a+e.n[1]*.4,ry:Math.atan2(-e.n[0],-e.n[1])});
  EXPO.remplacer({meubles:[f(e,-2.2),f(e,2.2)]});const e2=E.filter(x=>x!==e&&x.len>3).sort((a,b)=>b.len-a.len)[0];if(e2)EXPO.meubles.push(f(e2,0))}
/* première salle, au démarrage */
buildRoom();defChairs();noterPoses(EXPO.meubles);buildChairs();spawn();fillUI();

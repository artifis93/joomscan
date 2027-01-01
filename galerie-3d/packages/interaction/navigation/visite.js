/* doigts posés sur la vue : pincement, double toucher (controls/doigts.ts) */
const DOIGTS=MODULES.doigts;
var TWs=0;/* v141 : compteur de déplacements vers un tableau */
let tourT=null,tourI=0,focusW=null;
/* où se placer devant le tableau k, sur un écran de rapport asp (navigation/cadrage.ts) */
const cadrage=(k,asp,mg,large)=>{const [px,,pz]=pos(k.wall,k.a,1.5);return MODULES.cadrer(k,SALLE.geo.E[k.wall%SALLE.geo.E.length],px,pz,asp,mg,large,inRoom)};
/* un autre tableau : l'étiquette et la fiche du précédent ne restent pas à l'écran, et une fiche sur le point de s'ouvrir (toucher) est annulée */
function toWork(k,cl){DOIGTS.annuler();TWs++;focusW=k;VISITE.changer({tableau:k,recentrage:1});etapes('regard',k);
  const c=cadrage(k,eng.getAspectRatio(cam)||1.6,cl?.985:(DEV==='phone'?.72:.94),DEV!=='desktop');
  VISITE.changer({but:{x:c.x,z:c.z},cadre:{x:c.x,z:c.z},cap:c.ry,champ:c.fovb});if(!DOIGTS.pince)VISITE.changer({champVoulu:VISITE.champ});VISITE.changer({hauteur:c.vy,inclinaison:c.pitch})}
/* v70 : la visite guidée attend que la caméra soit arrivée devant l'œuvre, puis laisse 4 s pour la regarder */
function tour(on){visite(on);etapes('visite')}
/* autre exposition ouverte : la visite guidée s'arrête et plus rien ne reste du tableau regardé dans l'ancienne */
function oublierTableau(){if(tourT)tour(0);focusW=null;VISITE.arreter();VISITE.changer({tableau:null});etapes('regard',null)}
/* la liste est relue à chaque étape : un tableau décroché ou supprimé entre-temps n'est plus visité */
function visite(on){clearTimeout(tourT);clearInterval(tourT);tourT=null;const accroches=()=>EXPO.tableaux.filter(k=>k.wall>=0);
  if(on&&accroches().length){tourI=0;const step=()=>{const L=accroches();if(!L.length){tour(0);return}toWork(L[tourI%L.length]);const t0=performance.now(),wait=()=>{if((VISITE.but||VISITE.cap!==null)&&performance.now()-t0<8000){tourT=setTimeout(wait,200);return}tourT=setTimeout(()=>{tourI++;step()},4000)};tourT=setTimeout(wait,300)};step()}}
/* tableau le plus en face, à moins de 9 m : Espace le choisit, Entrée ouvre sa fiche */
const viserVisible=()=>focusW=pickVisible();
function pickVisible(){const f=cam.getDirection(V(0,0,1));let best=null,bd=.75;EXPO.tableaux.forEach(k=>{if(k.wall<0)return;const [px,py,pz]=pos(k.wall,k.a,k.y),d=V(px-cam.position.x,py-cam.position.y,pz-cam.position.z),L=d.length();
  if(L>9)return;const c=BABYLON.Vector3.Dot(d.scale(1/L),f);if(c>bd){bd=c;best=k}});return best}
/* Retour au centre, plan de situation, caméra vers une surface */
const centerPoint=()=>MODULES.centreSalle(SALLE.geo.pts,inRoom)||{x:cam.position.x,z:cam.position.z},freeNear=(x,z)=>MODULES.libreAutour(x,z,inRoom);
const jumpTo=(x,z)=>{const p=freeNear(x,z);if(!p)return;cam.position.x=p.x;cam.position.z=p.z;MODULES.arreterVisiteur(cam);VISITE.changer({place:{x:p.x,z:p.z},but:null,cap:null,hauteur:1.7})};
const stepW=d=>{const L=EXPO.tableaux.filter(k=>k.wall>=0);if(!L.length)return;tour(0);toWork(L[MODULES.rangSuivant(L.indexOf(VISITE.tableau),d,L.length)])};
scene.onBeforeRenderObservable.add(()=>{const p=MODULES.approche(.12,duree());cam.rotation.x+=(VISITE.inclinaison-cam.rotation.x)*p;cam.position.y+=(VISITE.hauteur-cam.position.y)*p;yeux=cam.position.y;/* le volume reste entre le sol et 1,70 m, même quand les yeux montent ou descendent vers une œuvre */cam.ellipsoidOffset.y=1.7-yeux});
/* heurter un mur arrête ou fait longer le mur, sans jamais changer la hauteur des yeux */
let yeux=cam.position.y;cam.onCollide=()=>{cam.position.y=yeux};
const selRing=BABYLON.MeshBuilder.CreateDisc('ring',{radius:.5,tessellation:48},scene);selRing.rotation.x=Math.PI/2;selRing.isPickable=false;selRing.setEnabled(false);
{const m=new BABYLON.StandardMaterial('rg',scene);m.disableLighting=true;m.emissiveColor=new BABYLON.Color3(.16,.24,.61);m.diffuseColor=BABYLON.Color3.Black();m.alpha=.35;m.backFaceCulling=false;m.zOffset=-6;selRing.material=m}
scene.onBeforeRenderObservable.add(()=>{const on=EDITION.mode==='edit'&&CHOIX.meuble;selRing.setEnabled(!!on);if(on)selRing.position.set(CHOIX.meuble.x,.012,CHOIX.meuble.z)});
function faceSurface(k){if(k==='f'){VISITE.changer({but:centerPoint()});return}const E=SALLE.geo.E;let e,a=0;if(k==='d'){e=E[Math.min(S.door.e,E.length-1)];a=Math.max(-(e.len/2-1.2),Math.min(e.len/2-1.2,S.door.a))}else e=E[+k];if(!e)return;
  VISITE.changer(MODULES.devantMur(e,a,inRoom))}
/* autre exposition ouverte : la visite en cours s'arrête */
APRES.exposition.push(oublierTableau);

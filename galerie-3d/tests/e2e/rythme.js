// Déplacements : même allure à 20, 30, 60 et 120 images par seconde
// node e2e/rythme.js ../index.html
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:500,height:400}});
const R=await p.evaluate(()=>{loadProject({S:{title:'E',plan:[[-20,-20],[20,-20],[20,20],[-20,20]],planW:40,roof:{t:'flat'}},works:[],texts:[],blocks:[],chairs:[]});scene.render();eng.stopRenderLoop();
  return [60,20,30,120].map(hz=>{const ms=1000/hz;eng.getDeltaTime=()=>ms;const pas=s=>{for(let i=0;i<s*hz;i++){cam.update();scene.onBeforeRenderObservable.notifyObservers(scene)}},
      raz=()=>{MODULES.arreterVisiteur(cam);cam.position.set(0,1.7,0);cam.rotation.set(0,0,0);VISITE.changer({but:null,cap:null,hauteur:1.7,inclinaison:0,champVoulu:1});cam.fov=1},o={};
    raz();PD.f=1;pas(1);PD.f=0;o.avancer=cam.position.z;raz();PD.b=1;pas(1);PD.b=0;o.reculer=cam.position.z;raz();PD.l=1;pas(1);PD.l=0;o.tourner=cam.rotation.y;raz();KR.e=1;pas(1);KR.e=0;o.toucheE=cam.rotation.y;
    raz();VISITE.changer({cap:1});pas(.3);o.cap=cam.rotation.y;raz();VISITE.changer({hauteur:1,inclinaison:.5});pas(.2);o.yeux=cam.position.y;o.regard=cam.rotation.x;raz();VISITE.changer({champVoulu:.5});pas(.1);o.zoom=cam.fov;return o})});
const [ref,...autres]=R;for(const n of Object.keys(ref)){const v=R.map(o=>+o[n].toFixed(3));ok(n+' : même chemin à 60, 20, 30 et 120 images par seconde',autres.every(o=>Math.abs(o[n]-ref[n])<=.04*Math.abs(ref[n])),v)}
ok('sens des commandes : avancer, reculer, tourner à gauche, à droite',ref.avancer>.5&&ref.reculer<-.5&&ref.tourner<-.3&&ref.toucheE>1,ref);
const E=await p.evaluate(()=>{eng.getDeltaTime=()=>16;const suite=f=>{MODULES.figerVisiteur(cam);cam.cameraRotation.y=.05;cam.update();f();const y=cam.rotation.y;for(let i=0;i<60;i++)cam.update();return Math.abs(cam.rotation.y-y)};
  return {depart:suite(()=>spawn()),video:suite(()=>videoVue({x:0,y:1.7,z:0,ry:1,pitch:0,fov:1})),mur:suite(()=>MODULES.arreterVisiteur(cam))}});
ok('regard lancé, puis retour au départ ou image de la vidéo : il ne tourne plus',E.depart<1e-6&&E.video<1e-6,E);ok('arrêté par un mur : le regard garde son élan',E.mur>.1,E.mur);
ok('aucune erreur dans la page',!errs.length,errs);await b.close()})();

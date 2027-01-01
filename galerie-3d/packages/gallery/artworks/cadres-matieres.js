/* ===== Cadres des tableaux : matières et pose (formes et modèles : cadres.ts) =====
   L'œuvre garde son choix dans cd : {t: modèle, fi: finition, re: relief, pa: patine, rf: reflets, br: brillance}, en % ; absent : cadre simple, comme avant. */
/* finition : nom, couleur, métal (0 à 1), brillance et patine de départ (%), grain */
const FINITIONS={or:['Or poli','#ffdf95',.8,78,25,'feuille'],oranc:['Or ancien','#eec885',.85,58,75,'feuille'],orblanc:['Or blanc','#e4d3a8',1,72,25,'feuille'],argent:['Argent','#d6e6ec',.75,80,20,'feuille'],argentanc:['Argent patiné','#bccbce',.78,60,80,'feuille'],
  bronze:['Bronze','#c79a68',1,62,55,'feuille'],bronzevert:['Bronze vieilli vert','#8f9a78',1,45,85,'feuille'],cuivre:['Cuivre','#f0a583',1,76,25,'feuille'],laiton:['Laiton brossé','#efd493',.8,66,10,'brosse'],acier:['Acier brossé','#b0bfc7',.75,64,10,'brosse'],
  noir:['Noir laqué','#0c0c0e',0,82,0,''],ebene:['Ébène ciré','#2b2019',0,66,20,'bois'],blanc:['Blanc mat','#ece9e2',0,30,20,''],chene:['Chêne','#d9b27c',0,42,25,'bois'],noyer:['Noyer','#80563a',0,48,30,'bois'],teinte:['Couleur du cadre','',0,45,20,'']};
/* pas tout à fait métal, et l’argent un peu froid : un métal parfait n’a que les reflets de la salle, et sur un cadre plat tout virait au brun */
/* réglages complets d'un cadre : ce qui manque vient du modèle, puis de la finition ; null : cadre simple, ou tableau découpé (pas de cadre) */
function cadreDe(k){const m=!k.cont&&k.cd&&MODULES.modeleCadre(k.cd.t);if(!m)return null;const c=k.cd,fi=FINITIONS[c.fi]?c.fi:m.fin,F=FINITIONS[fi];return {m,fi,re:c.re??100,pa:c.pa??F[4],rf:c.rf??100,br:c.br??F[3]}}
/* grains, partagés par tous les cadres ; l'image fait 20 cm */
const GRAINS={};function grainCadre(g){if(GRAINS[g])return GRAINS[g];let c,f;
  {/* fil du bois et brossage suivent la longueur du cadre */const N=256,long=g!=='feuille',n=rzN(N,4,g==='bois'?3:g==='brosse'?2:5,...(long?[.3,g==='bois'?9:24]:[])),h=rzRand(7);c=gry(N,n,g==='bois'?70:g==='brosse'?190:196,g==='bois'?330:255);f=g==='feuille'?.25:.4;
    /* feuilles de métal : carrés de 8 cm, avec le joint à peine plus sombre */if(g==='feuille'){const x=c.getContext('2d');for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle='rgba(90,60,30,'+(.03+h()*.07)+')';x.fillRect(i*128,j*128,128,128);x.fillStyle='rgba(70,35,20,.2)';x.fillRect(i*128,j*128,128,1);x.fillRect(i*128,j*128,1,128)}}}
  /* le relief s’écrit sur l’image reçue : une copie */const b=TT(nrm(cp(c),1));b.level=f;return GRAINS[g]={a:TT(c),b}}
function matiereCadre(k,C){const [,hex,metal,,,grain]=FINITIONS[C.fi],br=C.br/100,x=new BABYLON.PBRMaterial('cadre',scene);x.albedoColor=col(C.fi==='teinte'?k.fc||S.fc:hex);x.metallic=Math.min(.96,metal);x.roughness=Math.max(.06,Math.min(1,metal?.78-.66*br:1-.86*br));
  /* le métal ne vit que de ses reflets : la salle entière, pas seulement les spots */x.environmentIntensity=C.rf/100*(metal?2.1:.9);x.specularIntensity=Math.min(1,C.rf/100);x.directIntensity=metal?1.5:1;
  if(grain){const g=grainCadre(grain);x.albedoTexture=g.a;x.bumpTexture=g.b}return x}
/* formes déjà calculées : tourner autour d'un tableau ou en choisir un ne les refait pas */
const FORMES_CADRES=new Map();
function meshCadre(k,C,nom){const o=k.w/100+k.m/50,h=k.h/100+k.m/50,f=Math.max(.3,k.f)/100,t=(k.t||C.m.t)/100,
    /* détail selon l'appareil, puis selon le nombre de cadres sculptés */n=EXPO.tableaux.filter(w=>w.wall>=0&&w.cd).length,niveau=({low:5000,mid:14000}[DEVQ()]||36000)/(n>24?4:n>10?2:1),cle=[C.m.cle,o,h,f,t,C.re,C.pa,niveau].join();
  let d=FORMES_CADRES.get(cle);if(d)FORMES_CADRES.delete(cle);else{const q=MODULES.formeCadre(C.m,o,h,f,t,C.re/100,C.pa/100,niveau);d=new BABYLON.VertexData();d.positions=q.positions;d.normals=q.normales;d.uvs=q.uvs.map(v=>v*5);d.colors=q.couleurs;d.indices=q.indices}
  FORMES_CADRES.set(cle,d);if(FORMES_CADRES.size>60)FORMES_CADRES.delete(FORMES_CADRES.keys().next().value);
  const m=new BABYLON.Mesh(nom,scene);d.applyToMesh(m);return m}

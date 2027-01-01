/* ===== Aperçu 3D du plan : la galerie vue d'au-dessus, en orbite, ou par les yeux du visiteur. Sa fenêtre est dans ui/plan2d/barre-menus.js ===== */
const APERCU=(()=>{let orbite=null,actif=false,visiteur=false,coupe=true,brouillard,masques=null;
  const camera=()=>{if(!orbite){const c=orbite=new BABYLON.ArcRotateCamera('pxpvCam',-Math.PI/2,.9,20,new BABYLON.Vector3(0,1.4,0),scene);c.minZ=.05;c.maxZ=2000;c.fov=.8;rzPipe()}return orbite},
    coupee=()=>actif&&!visiteur&&coupe,
    remettreBrouillard=()=>{if(brouillard!==undefined){scene.fogEnabled=brouillard;brouillard=undefined}},
    taille=()=>{try{eng.resize()}catch(e){signale('taille de l’image',e)}};
  /* « Coupe » : on voit le dessus des murs (leur épaisseur de 20 cm), comme sur une maquette. Le plan de coupe passe 4 mm au-dessus
     des murs (il tranche pignons et rives), et le toit (roofN : plafond, poutres, verrières, rails) est masqué pendant le dessin de
     l'aperçu seulement, puis remis à chaque image : un toit reconstruit pendant que l'aperçu est ouvert est masqué lui aussi.
     Les fenêtres (vitre, cadre, halo : GE.VIT) le sont toujours dans l'aperçu : on y voit des ouvertures vides, sans reflet. */
  function recouper(){if(actif&&!visiteur){if(brouillard===undefined){brouillard=scene.fogEnabled;scene.fogEnabled=false}}else remettreBrouillard();scene.clipPlane=coupee()?new BABYLON.Plane(0,1,0,-(SALLE.hauteur+.004)):null}
  avantImage(()=>{if(!actif)return;masques=[...(coupee()?roofN:[]),...(SALLE.geo&&SALLE.geo.VIT||[])].filter(m=>m&&!m.isDisposed()&&m.isVisible);masques.forEach(m=>{m.isVisible=false})});
  apresImage(()=>{if(!masques)return;masques.forEach(m=>{if(!m.isDisposed())m.isVisible=true});masques=null});
  /* le toit et la hauteur des murs peuvent changer : la coupe suit */
  APRES.etat.push(()=>{if(actif)recouper()});
  return {taille,
    montrer(v){visiteur=v;actif=true;scene.activeCamera=v?cam:camera();recouper()},
    cacher(){actif=false;scene.activeCamera=cam;scene.clipPlane=null;remettreBrouillard();taille()},
    couper(v){coupe=v;recouper()},
    /* cadrage : le sol et les murs de la salle (pas le décor extérieur) */
    cadrer(){const c=camera();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y1=0;const box=re=>scene.meshes.forEach(m=>{try{if(!re.test(m.name)||!m.isEnabled()||!m.getTotalVertices())return;const b=m.getBoundingInfo().boundingBox,a=b.minimumWorld,e=b.maximumWorld;
        x0=Math.min(x0,a.x);x1=Math.max(x1,e.x);z0=Math.min(z0,a.z);z1=Math.max(z1,e.z);y1=Math.max(y1,e.y)}catch(e){signale('cadrage de l’aperçu',e)}});box(/^floor$/);if(!(x1>x0))box(/^wp$/);
      if(!(x1>x0))[x0,x1,z0,z1]=[-6,6,-4,4];c.target=new BABYLON.Vector3((x0+x1)/2,Math.min(1.2,y1/3),(z0+z1)/2);c.alpha=-Math.PI/2;c.beta=.85;
      const ext=Math.max(x1-x0,z1-z0,4);c.radius=ext/(2*Math.tan(c.fov/2))*.95+2;c.lowerRadiusLimit=.5;c.upperRadiusLimit=ext*6+20},
    tourner(dx,dy){const c=camera();c.alpha-=dx*.008;c.beta=Math.max(.05,Math.min(1.55,c.beta-dy*.008))},
    glisser(dx,dy){const c=camera(),k=c.radius*.0016,ca=Math.cos(c.alpha),sa=Math.sin(c.alpha);c.target.x+=(-sa*dx+ca*dy)*k;c.target.z+=(ca*dx+sa*dy)*k},
    zoomer(k){const c=camera();c.radius=Math.max(c.lowerRadiusLimit||.5,Math.min(c.upperRadiusLimit||500,c.radius*k))}}})();

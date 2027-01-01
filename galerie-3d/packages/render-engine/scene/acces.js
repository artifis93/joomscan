/* ===== Ce que l'interface demande à la 3D : où est le visiteur, le déplacer, savoir ce qui est sous la souris. Elle n'appelle jamais Babylon.js elle-même ===== */
const CAMERA={
  lieu:()=>({x:cam.position.x,z:cam.position.z,cap:cam.rotation.y}),
  /* au même endroit, sans élan */
  poser(x,z){cam.position.x=x;cam.position.z=z;cam.cameraDirection.scaleInPlace(0)},
  orienter(cap){cam.rotation.y=cap},
  /* point à d mètres devant le visiteur */
  devant(d){const f=cam.getForwardRay(1).direction;return {x:cam.position.x+f.x*d,z:cam.position.z+f.z*d}}};
const avantImage=fn=>scene.onBeforeRenderObservable.add(fn),apresImage=fn=>scene.onAfterRenderObservable.add(fn);
/* étiquette (« text », « slot »…) de l'objet sous ce point de l'image ; sans point : sous la souris. filtrer : les autres objets ne cachent pas */
function etiquetteSous(nom,x=scene.pointerX,y=scene.pointerY,filtrer=false){const p=scene.pick(x,y,filtrer?m=>m.metadata&&m.metadata[nom]:undefined);return p&&p.hit&&p.pickedMesh.metadata?p.pickedMesh.metadata[nom]:undefined}
/* pour le diagnostic */
function etatMoteur(){const g=eng.getGlInfo();return {version:BABYLON.Engine.Version,carte:g.renderer+' ; '+g.version,image:eng.getRenderWidth()+' × '+eng.getRenderHeight(),
  scene:scene.meshes.length+' objets, '+scene.materials.length+' matières, '+scene.textures.length+' textures, '+scene.lights.length+' lumières'}}

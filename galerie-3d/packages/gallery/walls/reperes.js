/* Nom et couleur de tranche d'un mur ; repères 3D du mode édition : lignes d'accrochage, guides du tableau choisi, départ de la visite, noms des murs */
function wallName(i){return (S.wn&&S.wn[i])||('Mur '+(i+1))}
var EDMS={};function edgeM(c){c=c||S.we||'#e2e2e2';let m=EDMS[c];if(!m){m=EDMS[c]=pbr(c,.85);m.metadata={keep:1}}return m}
function edgeCol(i){return (S.weW&&S.weW[i])||S.we||null}
var gdN=[],gdS=[],stM=[];
function buildGuides(){(gdN||[]).forEach(m=>m.dispose());gdN=[];if(EDITION.mode!=='edit'||T.hide||!SALLE.geo)return;
  SALLE.geo.E.forEach((e,i)=>{if(e.circ||e.len<.9)return;[1.5+.345,1.5-.345].forEach(y=>{const a=pos(i,-e.len/2+.1,y),b=pos(i,e.len/2-.1,y),o=.012,m=BABYLON.MeshBuilder.CreateDashedLines('gd',{points:[V(a[0]+e.n[0]*o,y,a[2]+e.n[1]*o),V(b[0]+e.n[0]*o,y,b[2]+e.n[1]*o)],dashSize:.18,gapSize:.14,dashNb:Math.max(2,Math.floor((e.len-.2)/.32))},scene);m.color=new BABYLON.Color3(.4,.4,.4);m.isPickable=false;gdN.push(m)})})}
function buildSelGuides(){(gdS||[]).forEach(m=>m.dispose());gdS=[];if(EDITION.mode!=='edit'||T.hide||!SALLE.geo)return;const k=cur();if(!k||k.wall<0)return;const e=SALLE.geo.E[k.wall%SALLE.geo.E.length],o=.016,P=(a,y)=>{const q=pos(k.wall,a,y);return V(q[0]+e.n[0]*o,y,q[2]+e.n[1]*o)};
  [[P(-e.len/2,k.y),P(e.len/2,k.y)],[P(k.a,.05),P(k.a,SALLE.hauteur-.05)]].forEach(pt=>{const m=BABYLON.MeshBuilder.CreateLines('gl',{points:pt},scene);m.color=new BABYLON.Color3(0,.85,.25);m.isPickable=false;gdS.push(m)})}
/* Repère de départ de la visite (rond orange + flèche), visible en édition */
function buildStartMarker(){(stM||[]).forEach(m=>m.dispose());stM=[];if(EDITION.mode!=='edit'||!S.start)return;const r=BABYLON.MeshBuilder.CreateTorus('st',{diameter:.7,thickness:.06,tessellation:48},scene),mm=new BABYLON.StandardMaterial('stm',scene);mm.disableLighting=true;mm.backFaceCulling=false;mm.emissiveColor=new BABYLON.Color3(1,.45,0);
  r.material=mm;r.position.set(S.start.x,.02,S.start.z);r.isPickable=false;const nd=new BABYLON.TransformNode('sta',scene);nd.position.set(S.start.x,.02,S.start.z);nd.rotation.y=S.start.ry-Math.PI/2;
  const tri=BABYLON.MeshBuilder.CreateDisc('stt',{radius:.2,tessellation:3},scene);tri.rotation.x=Math.PI/2;tri.parent=nd;tri.position.x=.45;tri.material=mm;tri.isPickable=false;stM.push(r,nd)}
/* Étiquettes des murs (mode édition) : le mur actif est surligné */
var wlab=[];
function buildWallLabels(){(wlab||[]).forEach(n=>n.dispose(false,true));wlab=[];if(EDITION.mode!=='edit'||T.hide||!SALLE.geo)return;
  SALLE.geo.E.forEach((e,i)=>{if(e.circ||e.len<.9)return;const nm=wallName(i),c=cnv(256,64),x=c.getContext('2d');x.fillStyle=String(i)===$('sfs').value?'#ffe9a8':'rgba(255,255,255,.88)';x.fillRect(0,8,256,48);x.strokeStyle='#999';x.strokeRect(.5,8.5,255,47);
    x.fillStyle='#222';x.font='600 26px system-ui';x.textAlign='center';x.fillText(nm.length>14?nm.slice(0,13)+'…':nm,128,43);
    const t=new BABYLON.Texture(c.toDataURL(),scene),m=new BABYLON.StandardMaterial('wl',scene);t.hasAlpha=true;m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=new BABYLON.Color3(1,1,1);m.disableLighting=true;m.backFaceCulling=false;
    const pl=BABYLON.MeshBuilder.CreatePlane('wlb',{width:.9,height:.225},scene),q=pos(i,0,2.6);pl.position.set(q[0]+e.n[0]*.03,2.6,q[2]+e.n[1]*.03);pl.rotation.y=Math.atan2(-e.n[0],-e.n[1]);pl.material=m;pl.isPickable=false;wlab.push(pl)})}

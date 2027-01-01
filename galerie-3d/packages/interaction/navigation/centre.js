/* ===== La cible du petit plan place la caméra au centre de la pièce ; si un meuble, un socle ou un mur gêne,
   on prend la place libre la plus proche du centre (spirale autour du centre) ===== */
{const DOWN=new BABYLON.Vector3(0,-1,0);
  const pred=m=>m&&m.isEnabled()&&m.isVisible&&m.getTotalVertices&&m.getTotalVertices()>0&&m!==selRing&&!(m.material&&m.material.alpha===0);
  const segD=(x,z,e)=>{const a=[e.m[0]-e.d[0]*e.len/2,e.m[1]-e.d[1]*e.len/2],t=Math.max(0,Math.min(e.len,(x-a[0])*e.d[0]+(z-a[1])*e.d[1]));return Math.hypot(x-(a[0]+e.d[0]*t),z-(a[1]+e.d[1]*t))};
  const solid=(x,z)=>{const r=scene.pickWithRay(new BABYLON.Ray(new BABYLON.Vector3(x,2.05,z),DOWN,1.9),pred);return !!(r&&r.hit)};
  const free=window.g3dFree=(x,z,cl)=>{cl=cl||.5;if(!inRoom(x,z))return false;if(SALLE.geo.E.some(e=>segD(x,z,e)<cl))return false;
    for(const c of EXPO.meubles){if(Math.hypot((+c.x)-x,(+c.z)-z)<.45)return false}
    if(solid(x,z))return false;for(let i=0;i<8;i++){const a=i/8*Math.PI*2;if(solid(x+Math.cos(a)*cl*.8,z+Math.sin(a)*cl*.8))return false}return true};
  window.g3dCenter=()=>{try{tour(0)}catch(e){signale('arrêt de la visite',e)}const c0=centerPoint();let p=null;
    for(let r=0;r<=6&&!p;r+=.25)for(let k=0,n=r?Math.max(8,Math.round(r*16)):1;k<n;k++){const a=k/n*Math.PI*2,x=c0.x+r*Math.cos(a),z=c0.z+r*Math.sin(a);if(free(x,z)){p={x,z};break}}
    if(!p)p=freeNear(c0.x,c0.z)||c0;
    VISITE.arreter();CAMERA.poser(p.x,p.z);VISITE.changer({place:{x:p.x,z:p.z},hauteur:1.7,inclinaison:0});
    VISITE.changer({recentrage:0,champ:MODULES.CHAMP_NORMAL,champVoulu:MODULES.CHAMP_NORMAL});
    let ry=null;const k0=EXPO.tableaux.find(x=>x.wall>=0);if(k0){const q=pos(k0.wall,k0.a,k0.y);ry=Math.atan2(q[0]-p.x,q[2]-p.z);VISITE.changer({tableau:k0})}else if(S.start&&isFinite(S.start.ry))ry=S.start.ry;else{const e=[...SALLE.geo.E].sort((a,b)=>b.len-a.len)[0];if(e)ry=Math.atan2(-e.n[0],-e.n[1])}
    if(ry!==null&&isFinite(ry))CAMERA.orienter(ry);etapes('place');return p};
}

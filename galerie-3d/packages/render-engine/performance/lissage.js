/* ===== 37. v187 : lignes fines nettes en 3D (pieds de chaises, cadres, plinthes) — lissage MSAA ×4 + FXAA, sans le filtre
   « netteté » qui accentuait les marches d'escalier ; pleine résolution dès que la caméra s'arrête (la baisse automatique de
   résolution ne joue plus qu'en mouvement) ===== */
{const FULL=()=>{try{return BASE}catch(_){return 1}};
  let lastMv=performance.now(),px=null;
  scene.onBeforeRenderObservable.add(()=>{const c=cam.position,r=cam.rotation,k=[c.x,c.y,c.z,r.x,r.y].map(v=>Math.round(v*1000)).join();if(k!==px){px=k;lastMv=performance.now()}});
  const moving=()=>performance.now()-lastMv<700;window._g3dMoving=moving;
  const set=eng.setHardwareScalingLevel.bind(eng);
  eng.setHardwareScalingLevel=function(v){if(!moving()&&v>FULL()+1e-3)return;return set(v)};
  setInterval(()=>{try{if(!moving()){try{hs=1}catch(e){signale('résolution',e)}if(eng.getHardwareScalingLevel()>FULL()+1e-3)set(FULL())}}catch(e){signale('résolution',e)}},300);
}


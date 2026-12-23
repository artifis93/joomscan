/* ===== v146 : écran de chargement — préparation des textures haute définition pendant l'animation ===== */
{const L=window.__ldr||(()=>{}),D=window.__ldrDone||(()=>{});L(35,'Construction de la salle…');
  const jobs=[['Matériaux : béton ciré poli…',()=>PC.polished||(PC.polished=PRE.polished())],['Matériaux : parquet de chêne…',()=>PC.oak||(PC.oak=PRE.oak())],['Matériaux : terrazzo…',()=>PC.terrazzo||(PC.terrazzo=PRE.terrazzo())],
    ['Matériaux : grand carrelage…',()=>PC.tiles||(PC.tiles=PRE.tiles&&PRE.tiles())],['Matériaux : enduits des murs…',()=>PC.whitewall||(PC.whitewall=PRE.whitewall())],['Végétal : feuillages…',()=>['lyrata','strelitzia','kentia'].forEach(k=>pgLeafTex(k))],
    ['Lumière : reflets et occlusion…',()=>{try{rzEnv()}catch(e){signale('reflets',e)}}]];
  let i=0;const step=()=>{if(i>=jobs.length){L(96,'Calcul de la lumière…');try{scene.executeWhenReady(()=>setTimeout(D,500))}catch(_){D()}setTimeout(D,8000);return}const j=jobs[i++];L(40+i/jobs.length*52,j[0]);setTimeout(()=>{try{j[1]()}catch(e){console.warn('[Galerie3D] préchargement',e)}step()},30)};
  setTimeout(step,60)}

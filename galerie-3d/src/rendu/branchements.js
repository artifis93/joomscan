/* -- 10. Branchements : chaque reconstruction de la salle, des surfaces, des œuvres ou du projet réapplique le rendu -- */
APRES.salle.push(()=>{rzCove();rzFloor();setTimeout(rzEnv,80)});
APRES.surface.push(k=>{if(k==='f')rzFloor()});
APRES.oeuvres.push(rzCanvases);
APRES.panneau.push(rzSel);
OUVRIR.apres.push(()=>rzSet());
try{rzSet();rzCove();buildChairs();setTimeout(rzEnv,400)}catch(e){console.warn('[Galerie3D] rendu photo',e)}
{const st=document.createElement('style');st.textContent='#rzop{display:inline-flex;flex-wrap:wrap;gap:4px 12px;align-items:center;max-width:360px;margin:0 6px}#rzop label{display:flex;gap:6px;align-items:center;font-size:12px}#rzop label[hidden]{display:none}.rzamb .tile{min-height:0!important;padding:9px 4px!important;font-size:12px;line-height:1.2}';document.head.appendChild(st)}

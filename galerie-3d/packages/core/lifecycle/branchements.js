/* -- 10. Branchements : chaque reconstruction de la salle, des surfaces, des œuvres ou du projet réapplique le rendu -- */
APRES.salle.push(()=>{rzCove();rzFloor();setTimeout(rzEnv,80)});
APRES.surface.push(k=>{if(k==='f')rzFloor()});
APRES.oeuvres.push(rzCanvases);
APRES.panneau.push(rzSel);
OUVRIR.apres.push(()=>rzSet());
OUVRIR.poser=poserProjet;OUVRIR.refaire=()=>{rebuildAll();syncPanel()};
APRES.annule.push(fillUI,()=>rzSet(),updTitle,()=>window.introEnregistree());
APRES.reprise.push(fillUI,()=>spawn());
try{rzSet();rzCove();buildChairs();setTimeout(rzEnv,400)}catch(e){signale('rendu photo',e)}

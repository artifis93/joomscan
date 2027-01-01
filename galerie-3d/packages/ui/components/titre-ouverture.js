/* Animation d'ouverture : titre de l'exposition à la place de « Galerie 3D », s'il y en a un */
APRES.titre.push(()=>{const l=$('ldr');if(l&&!l.classList.contains('out')&&window.__ldrTitle)window.__ldrTitle(S.title||'')});if(S.title&&window.__ldrTitle)window.__ldrTitle(S.title)

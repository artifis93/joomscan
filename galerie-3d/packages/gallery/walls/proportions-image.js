/* Mur habillé d'une image importée */
/* proportions de l'image : sans échelle donnée, l'image couvre la hauteur du mur et se répète en largeur sans être déformée */
APRES.surface.push(key=>{const s=sf(key);if(!s||!s.img||s.z||key==='f'||key==='d')return;const e=SALLE.geo.E[key];if(!e)return;const m=wmat(key),t=m&&m.albedoTexture;if(!t)return;
      const L=e.wl||e.len+.2,H=SALLE.hauteur,fit=()=>{const z=t.getSize&&t.getSize();if(!z||!z.width||!z.height)return;const ar=z.width/z.height;t.uScale=Math.max(.05,(L/H)/ar);t.vScale=1;t.wrapU=BABYLON.Texture.WRAP_ADDRESSMODE};
      if(t.isReady())fit();else t.onLoadObservable.addOnce(fit)});

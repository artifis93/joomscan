/* Champs chiffrés sans contrôle propre : la limite annoncée (min, max) est appliquée avant les réglages (avant : « 1200 » tapé en cm dans la largeur du plan donnait une salle de 1,2 km).
   Les autres champs ont déjà leur règle (valeur refusée, arrondie, angle qui reboucle…) : ne pas les ajouter ici.
   En cours de frappe seul le maximum compte : « 0 » doit pouvoir précéder « ,5 ».
   Un champ quitté vide reprend la valeur qu'il avait (avant : 1 cm, 5 cm ou 0 selon le champ). */
const BORNES=['pw','rfr','rfb','rby','rbw','rrg','rep','e_tr','e_sc','e_f','e_m','e_k','pxx','pxz','pxw','pxd','et_s','et_w','et_hh','et_y','eb_w','eb_h','eb_d','eb_x','eb_z','eb_r',
  'tb_w','tb_d','tb_h','rzl','rzh','bkd','bkh','bke','m3h','dw','dwa','sfz','hlbs','hlnp','hlcl','hlhr','sup_g'],AVANT={};
const borner=e=>{const i=e.target;if(!i||!BORNES.includes(i.id))return;if(e.type==='beforeinput'){/* juste avant la première frappe */AVANT[i.id]=AVANT[i.id]||i.value;return}
  const av=AVANT[i.id];if(e.type==='change')delete AVANT[i.id];
  const refaire=v=>{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))};
  if(i.value===''){if(e.type==='change'&&av)refaire(av);return}
  if(i.max!==''&&+i.value>+i.max)i.value=i.max;else if(e.type==='change'&&i.min!==''&&+i.value<+i.min)refaire(i.min)};
['beforeinput','input','change'].forEach(t=>addEventListener(t,borner,true));

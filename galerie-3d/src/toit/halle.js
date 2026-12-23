/* -- 8. Grande halle : structure métallique paramétrable (profilés, portiques, pannes, goussets, bandeau vitré, couleur) -- */
{const sel=document.getElementById('rft'),lb=sel&&sel.closest('label');if(lb&&!document.getElementById('hlop')){const d=document.createElement('div');d.id='hlop';d.hidden=true;d.style.cssText='display:flex;flex-wrap:wrap;gap:6px 12px;margin:6px 0;padding:8px;border:1px solid rgba(0,0,0,.1);border-radius:8px';
  d.innerHTML='<b style="width:100%;font-size:12px">Structure de la halle</b>'+
   '<label title="Section des poteaux, poutres et pannes">Profilés<select id="hlw"><option value="tf">Très fins</option><option value="f">Fins</option><option value="m">Moyens</option><option value="l">Lourds</option></select></label>'+
   '<label title="Distance entre deux portiques">Espacement des portiques (m)<input id="hlbs" type="number" min="2" max="12" step="0.5" style="width:4.5em"></label>'+
   '<label title="Nombre de pannes par versant (0 = aucune)">Pannes par versant<input id="hlnp" type="number" min="0" max="8" step="1" style="width:3.5em"></label>'+
   '<label title="Hauteur de la bande vitrée au-dessus des murs (0 = aucune)">Bandeau vitré (m)<input id="hlcl" type="number" min="0" max="3" step="0.1" style="width:4em"></label>'+
   '<label title="Pente du toit en % de la portée">Pente du toit (%)<input id="hlhr" type="number" min="0" max="40" step="1" style="width:3.5em"></label>'+
   '<label>Couleur<input id="hlc" type="color"></label>'+
   '<label title="Petites jambes de force entre poteaux et arbalétriers"><input id="hlhj" type="checkbox"> Jambes de force</label>'+
   '<label title="Tirant fin qui relie les pieds de la ferme"><input id="hlti" type="checkbox"> Tirants</label>';
  lb.parentNode.insertBefore(d,lb.nextSibling);const g=$,num=(v,a,b,df)=>{const n=+String(v).replace(',','.');return isFinite(n)&&String(v).trim()!==''?Math.max(a,Math.min(b,n)):df};
  const sync=()=>{const R=S.roof||{},on=R.t==='cathall';d.hidden=!on;if(!on)return;g('hlw').value=R.hw||'f';g('hlbs').value=R.bs||4.5;g('hlnp').value=R.np==null?2:R.np;g('hlcl').value=R.cl==null?1.2:R.cl;g('hlhr').value=Math.round((R.hr==null?.12:R.hr)*100);g('hlc').value=R.hc||'#2a2d31';g('hlhj').checked=!!R.hj;g('hlti').checked=!!R.tir};
  const set=(k,v)=>{S.roof=Object.assign({},S.roof,{[k]:v});buildRoof();};
  g('hlw').onchange=e=>set('hw',e.target.value);g('hlbs').onchange=e=>set('bs',num(e.target.value,2,12,4.5));g('hlnp').onchange=e=>set('np',Math.round(num(e.target.value,0,8,2)));g('hlcl').onchange=e=>set('cl',num(e.target.value,0,3,1.2));
  g('hlhr').onchange=e=>set('hr',num(e.target.value,0,40,12)/100);g('hlc').onchange=e=>set('hc',e.target.value);g('hlhj').onchange=e=>set('hj',e.target.checked);g('hlti').onchange=e=>set('tir',e.target.checked);
  TOIT.reglagesHalle=sync;sync()}}

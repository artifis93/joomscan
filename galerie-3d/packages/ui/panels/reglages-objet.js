/* Panneau Mobilier : réglages communs du meuble sélectionné et tuiles d'ajout */
/* réglages de l'objet sélectionné : variante, structure, longueur */
{const ec=document.getElementById('ec');if(ec&&!document.getElementById('rzv')){const s=document.createElement('span');s.id='rzop';s.hidden=true;s.innerHTML='<label>Modèle<select id="rzv"></select></label><label id="rzfl">Structure<select id="rzf"></select></label><label id="rzll">Longueur (m)<input id="rzl" type="number" min="0.8" max="4" step="0.1" style="width:4.5em"></label><label id="rzhl">Hauteur du socle (m)<input id="rzh" type="number" min="0.3" max="1.4" step="0.05" style="width:4.5em"></label>';
  ec.insertBefore(s,document.getElementById('cd'));const g=$,rb=buildChairs;
  g('rzv').onchange=e=>{if(CHOIX.meuble){CHOIX.meuble.v=e.target.value;rb()}};g('rzf').onchange=e=>{if(CHOIX.meuble){CHOIX.meuble.f=e.target.value;rb()}};
  g('rzl').onchange=e=>{if(CHOIX.meuble){CHOIX.meuble.L=Math.max(.8,Math.min(4,+String(e.target.value).replace(',','.')||1.6));rb()}};g('rzh').onchange=e=>{if(CHOIX.meuble){CHOIX.meuble.ph=Math.max(.3,Math.min(1.4,+String(e.target.value).replace(',','.')||1));rb()}}}}
function rzChamps(){const s=document.getElementById('rzop');if(!s)return;const c=CHOIX.meuble,K=c&&RZC[c.k];s.hidden=!K;if(!K)return;const g=$;
  g('rzv').innerHTML=Object.entries(K.vs).map(([k,v])=>`<option value="${k}">${v[1]}</option>`).join('');g('rzv').value=c.v||K.v;
  g('rzfl').hidden=!K.fr;if(K.fr){g('rzf').innerHTML=Object.entries(K.fr).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');g('rzf').value=c.f||(c.k==='po'?'laiton':'chrome')}
  g('rzll').hidden=!['bn','bm','po','dk','tv','tb'].includes(c.k);g('rzl').value=c.L||K.L;g('rzhl').hidden=!['pl','vt'].includes(c.k);g('rzh').value=c.ph||1}
RZF.push(rzChamps);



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
/* tuiles d'ajout dans l'onglet Mobilier */
{const tl=document.querySelector('section.tp[data-t="mobilier"] .tiles');if(tl&&!document.getElementById('rzab')){const ico={bn:'<rect x="3" y="9" width="18" height="5" rx="2"/><path d="M5 14v5M19 14v5M8 11.5h.01M12 11.5h.01M16 11.5h.01"/>',bm:'<path d="M3 9h18v4H3zM5 13v6M19 13v6"/>',pl:'<path d="M8 21V11h8v10M7 21h10"/><circle cx="12" cy="7" r="3"/>',tr:'<path d="M8 21h8l1-6H7zM12 15V9"/><circle cx="12" cy="6" r="4"/>',po:'<path d="M5 21V7M19 21V7M3 21h4M17 21h4M5 8q7 6 14 0"/>',dk:'<path d="M3 9h18v11H3zM3 12h18M15 4h4v5"/>',vt:'<path d="M6 11h12v10H6zM7 3h10v8H7z"/>'},
  nm={bn:'Banc capitonné',bm:'Banc design',pl:'Socle + sculpture',tr:'Plante en pot',po:'Potelets à cordon',dk:'Banque d\'accueil',vt:'Vitrine'};
  Object.keys(nm).forEach((k,i)=>{const b=document.createElement('button');b.className='tile';if(!i)b.id='rzab';b.title='Ajouter : '+nm[k];b.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ico[k]}</svg><span>${nm[k]}</span>`;
    b.onclick=()=>{const VT=viewTarget(),e=VT.e,a=VT.a,dd=k==='bn'||k==='bm'?2.2:k==='po'?1.2:k==='tr'?.8:1.4;const c={id:'c'+Date.now(),k,x:e.m[0]+e.d[0]*a+e.n[0]*dd,z:e.m[1]+e.d[1]*a+e.n[1]*dd,ry:Math.atan2(-e.n[0],-e.n[1]),v:RZC[k].v};if(RZC[k].fr)c.f=k==='po'?'laiton':'chrome';poserMeuble(c)};tl.appendChild(b)})}}


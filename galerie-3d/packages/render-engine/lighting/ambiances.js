/* -- 8. Ambiances prêtes à l'emploi (sol, murs, plafond, éclairage, mobilier assorti) -- */
const RZA={
  cube:{n:'White cube',f:['polished','#ffffff'],w:['whitewall','#e9e9e7'],roof:'flat',lt:'rail',cove:0,rf:.8},
  beton:{n:'Béton ciré',f:['polished','#d6d6d6'],w:['whitewall','#e6e6e4'],roof:'light',lt:'rail',cove:0,rf:1.2,deco:['bm']},
  luxe:{n:'Marbre & lumière dorée',f:['marblep','#ffffff'],w:['chaux','#f6f0e6'],roof:'flat',lt:'spot',cove:'#ffbf6e',rf:1.1,ci:1.2,deco:['bn','pl']},
  musee:{n:'Parquet de musée',f:['chevron','#ffffff'],w:['whitewall','#eeebe5'],roof:'glass',ro:{st:'white',sc:'#f2f2f0',sx:'none'},lt:'rail',cove:0,rf:.7,deco:['bn']},
  loft:{n:'Loft industriel',f:['polished','#c8c8c8'],w:['whitewall','#e4e4e2'],roof:'truss',lt:'rail',cove:0,rf:1,deco:['bm','tr']},
  terra:{n:'Terrazzo & verrière',f:['terrazzo','#ffffff'],w:['chaux','#f2efe9'],roof:'lantern',lt:'rail',cove:0,rf:.9,deco:['bm','tr']},
  chaud:{n:'Galerie chaleureuse',f:['travertin','#ffffff'],w:['chaux','#f1e9dc'],roof:'coffer',lt:'rail',cove:'#ffd19a',rf:.6,deco:['bn','tr']}};
function rzCenter(){const {x0,x1,z0,z1}=bboxOf(SALLE.geo.pts);let cx=(x0+x1)/2,cz=(z0+z1)/2;const e=SALLE.geo.E.reduce((a,b)=>b.len>=a.len?b:a);return {cx,cz,ry:Math.atan2(-e.n[0],-e.n[1]),e}}
function rzFree(x,z,r){try{if(!inRoom(x,z))return false}catch(e){signale('place libre',e)}return !EXPO.meubles.some(c=>Math.hypot(c.x-x,c.z-z)<r)&&!EXPO.tableaux.some(k=>{try{const p=pos(k.wall,k.a,0);return k.wall>=0&&Math.hypot(p[0]-x,p[2]-z)<r*.8}catch(_){return false}})}
function rzAmb(key){const A=RZA[key];if(!A||!SALLE.geo)return;if(window._autoSave)rzAmbDepuis=window._autoSave.version();const ff=sf('f');ff.t=A.f[0];ff.c=A.f[1];ff.img=null;ff.z=RZZ[A.f[0]]||ff.z;
  SALLE.geo.E.forEach((_,i)=>{const q=sf(i);if(q.img)return;q.t=A.w[0];q.c=A.w[1];q.z=RZZ[A.w[0]]||2});
  const o=S.roof||{};S.roof=Object.assign({lc:'#fff0d6',rc:o.rc,fc:o.fc,ep:o.ep,tx:'plaster',sx:'none',by:2.6,bw:11,pm:'solid',rg:0},{t:A.roof},ROOFPRE[A.roof]||{},A.ro||{},{lt:A.lt});
  S.cove=A.cove?{on:1,c:A.cove,i:A.ci||1}:{on:0,c:(S.cove&&S.cove.c)||'#ffd6a0',i:.9};S.rf=A.rf;
  if(A.deco){const C=rzCenter(),L=C.e.len;A.deco.forEach(k=>{if(EXPO.meubles.some(c=>c.k===k))return;let x=C.cx,z=C.cz,ok=false;
    if(k==='tr'){for(const p of SALLE.geo.pts){const dx=C.cx-p[0],dz=C.cz-p[1],d=Math.hypot(dx,dz)||1;x=p[0]+dx/d*.95;z=p[1]+dz/d*.95;if(rzFree(x,z,1)){ok=true;break}}}
    else if(k==='pl'){for(const s of [1,-1]){x=C.cx+Math.cos(C.ry)*s*Math.min(3,L*.25);z=C.cz-Math.sin(C.ry)*s*Math.min(3,L*.25);if(rzFree(x,z,.8)){ok=true;break}}}
    else ok=rzFree(x,z,1);if(!ok)return;EXPO.meubles.push({id:'c'+Date.now()+k,k,x,z,ry:C.ry,v:RZC[k].v,L:k==='bn'?1.6:k==='bm'?1.8:undefined,f:k==='bn'?(A.cove?'laiton':'chrome'):undefined})});buildChairs()}
  applyAll();buildRoof();rzCove();rzFloor();setTimeout(rzEnvRefresh,120);rzUI();try{fillSurf()}catch(e){signale('surfaces',e)}notify('Ambiance « '+A.n+' » appliquée. Sols, murs, plafond et éclairage restent modifiables un par un.')}
function rzEnvRefresh(){try{if(RZ.probe){rzEnv()}}catch(e){signale('reflets',e)}}

/* -- 9. Interface : carte « Ambiance & rendu photo » (onglet Murs) et réglages des nouveaux objets -- */
function rzUI(){const g=$;if(!g('rzon'))return;const ae=document.activeElement;
  g('rzon').checked=RZ.on;g('rzrr').checked=!!S.rr;g('rzrr').disabled=!RZ.on;if(ae!==g('rzrf'))g('rzrf').value=Math.round((S.rf??1)*100);if(ae!==g('rzex'))g('rzex').value=Math.round((S.ex??1.35)*100);
  const C=S.cove||{};g('rzcv').checked=!!C.on;g('rzcc').value=C.c||'#ffd6a0';if(ae!==g('rzci'))g('rzci').value=Math.round((C.i??.9)*100);g('rzq').value=S.q||'auto'}
/* Réinitialiser : retour à la version enregistrée (dernier fichier enregistré ou ouvert ; sinon l'exposition de départ).
   Les réglages de cette carte toujours ; sol, murs, toit et mobilier ajouté seulement si une ambiance les a changés depuis, pour ne rien effacer d'autre */
let rzAmbDepuis=null;/* version enregistrée au moment où une ambiance a été appliquée */
function rzReset(){const A=window._autoSave,v=(A&&A.enregistre())||(n=>({...n,S:{...n.S,...OUVRIR.neuve}}))(JSON.parse(OUVRIR.depart)),VS=v.S||{},decor=rzAmbDepuis!==null&&A&&rzAmbDepuis===A.version(),rendre=k=>{if(VS[k]===undefined)delete S[k];else S[k]=VS[k]};
  ['rz','rr','q','rf','ex','cove'].forEach(rendre);
  if(decor){rzAmbDepuis=null;rendre('roof');const plan=JSON.stringify(VS.plan??null)===JSON.stringify(S.plan??null);
    /* murs : seulement si le plan est le même, sinon leurs numéros ne correspondent plus */
    new Set([...Object.keys(SF),...Object.keys(v.SF||{})]).forEach(k=>{if(k!=='f'&&!plan)return;if(v.SF&&v.SF[k])SF[k]=v.SF[k];else delete SF[k]});
    const avant=new Set((v.chairs||[]).map(c=>c.id));for(let i=EXPO.meubles.length;i--;)if(/^c\d+(bn|bm|pl|tr)$/.test(EXPO.meubles[i].id)&&!avant.has(EXPO.meubles[i].id)){CHOIX.oublierSi('meuble',EXPO.meubles[i]);EXPO.meubles.splice(i,1)}
    buildChairs();syncPanel();applyAll();buildRoof();setTimeout(rzEnvRefresh,120);try{fillSurf()}catch(e){signale('surfaces',e)}}
  if(RZ.mir){fm.reflectionTexture=null;RZ.mir.dispose();RZ.mir=null}rzSet();rzCove();if(window._PP&&RZ.on)window._PP.imageProcessing.exposure=S.ex??1.35;
  notify(decor?'Retour à la version enregistrée : rendu, sol, murs, toit et mobilier de l’ambiance.':'Rendu remis comme dans la version enregistrée.')}
function rzSet(){RZ.on=S.rz!==0;rzShadows();rzPipe();rzFloor();rzProfils();rzCanvases();rzUI()}
{const sec=document.querySelector('section.tp[data-t="murs"]');if(sec&&!document.getElementById('rzon')){const d=document.createElement('div');d.className='cd2';d.id='rzcard';
  d.innerHTML='<h4><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><circle cx="12" cy="12" r="4"/></svg>Ambiance &amp; rendu photo</h4>'+
   '<div class="tiles rzamb">'+Object.entries(RZA).map(([k,a])=>`<button class="tile" data-rza="${k}" title="Appliquer l'ambiance ${a.n}"><span>${a.n}</span></button>`).join('')+'</div>'+
   '<label title="Reflets du sol, ombres de contact dans les angles, tonalité filmique, halo des lumières, grain d\'objectif">Rendu photo<input type="checkbox" id="rzon"></label>'+
   '<label title="Lumière plus contrastée, ombres dans les angles et reflets du sol plus marqués. Demande « Rendu photo »">Réalisme renforcé<input type="checkbox" id="rzrr"></label>'+
   '<label title="Ombres, reflets et effets : automatique selon l\'appareil et sa carte graphique. En mode Économique, la visite est plus fluide">Qualité<select id="rzq"><option value="auto">Automatique</option><option value="high">Ultra</option><option value="mid">Élevée</option><option value="low">Économique</option></select></label>'+
   '<label title="Intensité des reflets dans un sol poli (béton ciré, marbre, terrazzo…)">Reflets du sol<input type="range" id="rzrf" min="0" max="200" step="5"></label>'+
   '<label title="Luminosité générale de l\'image">Exposition<input type="range" id="rzex" min="70" max="200" step="2"></label>'+
   '<label title="Bandeau LED caché au plafond qui éclaire le haut des murs">Gorges lumineuses<input type="checkbox" id="rzcv"></label>'+
   '<label>Teinte des gorges<input type="color" id="rzcc"></label><label>Intensité des gorges<input type="range" id="rzci" min="20" max="150" step="5"></label>'+
   '<button type="button" id="rzreset" title="Revenir à la version enregistrée : rendu, reflets, exposition, gorges, et ce qu\'une ambiance a changé">Réinitialiser</button>';
  const p=sec.querySelector('p.ds');p?p.after(d):sec.prepend(d);
  d.querySelectorAll('[data-rza]').forEach(b=>b.onclick=()=>rzAmb(b.dataset.rza));
  const g=$;g('rzreset').onclick=rzReset;
  g('rzon').onchange=e=>{S.rz=e.target.checked?1:0;rzSet()};
  g('rzrr').onchange=e=>{S.rr=e.target.checked?1:0;rzSet()};
  g('rzq').onchange=e=>{S.q=e.target.value==='auto'?undefined:e.target.value;if(RZ.mir){fm.reflectionTexture=null;RZ.mir.dispose();RZ.mir=null}rzSet()};
  g('rzrf').oninput=e=>{S.rf=+e.target.value/100;rzFloor()};
  g('rzex').oninput=e=>{S.ex=+e.target.value/100;try{if(window._PP&&RZ.on)window._PP.imageProcessing.exposure=S.ex}catch(e){signale('effets d’image',e)}};
  const cv=()=>{S.cove={on:g('rzcv').checked?1:0,c:g('rzcc').value,i:+g('rzci').value/100};rzCove()};g('rzcv').onchange=cv;g('rzcc').oninput=cv;g('rzci').onchange=cv}}
/* réglages de l'objet sélectionné : variante, structure, longueur */
{const ec=document.getElementById('ec');if(ec&&!document.getElementById('rzv')){const s=document.createElement('span');s.id='rzop';s.hidden=true;s.innerHTML='<label>Modèle<select id="rzv"></select></label><label id="rzfl">Structure<select id="rzf"></select></label><label id="rzll">Longueur (m)<input id="rzl" type="number" min="0.8" max="4" step="0.1" style="width:4.5em"></label><label id="rzhl">Hauteur du socle (m)<input id="rzh" type="number" min="0.3" max="1.4" step="0.05" style="width:4.5em"></label>';
  ec.insertBefore(s,document.getElementById('cd'));const g=$,rb=buildChairs;
  g('rzv').onchange=e=>{if(CHOIX.meuble){CHOIX.meuble.v=e.target.value;rb()}};g('rzf').onchange=e=>{if(CHOIX.meuble){CHOIX.meuble.f=e.target.value;rb()}};
  g('rzl').onchange=e=>{if(CHOIX.meuble){CHOIX.meuble.L=Math.max(.8,Math.min(4,+String(e.target.value).replace(',','.')||1.6));rb()}};g('rzh').onchange=e=>{if(CHOIX.meuble){CHOIX.meuble.ph=Math.max(.3,Math.min(1.4,+String(e.target.value).replace(',','.')||1));rb()}}}}
/* Réglages du meuble sélectionné : champs communs, puis ceux de chaque type (RZF.push(c => …)) */
const RZF=[];
function rzSel(){rzChamps();RZF.forEach(f=>{try{f(CHOIX.meuble)}catch(e){signale('réglages du meuble',e)}})}
function rzChamps(){const s=document.getElementById('rzop');if(!s)return;const c=CHOIX.meuble,K=c&&RZC[c.k];s.hidden=!K;if(!K)return;const g=$;
  g('rzv').innerHTML=Object.entries(K.vs).map(([k,v])=>`<option value="${k}">${v[1]}</option>`).join('');g('rzv').value=c.v||K.v;
  g('rzfl').hidden=!K.fr;if(K.fr){g('rzf').innerHTML=Object.entries(K.fr).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');g('rzf').value=c.f||(c.k==='po'?'laiton':'chrome')}
  g('rzll').hidden=!['bn','bm','po','dk','tv','tb'].includes(c.k);g('rzl').value=c.L||K.L;g('rzhl').hidden=!['pl','vt'].includes(c.k);g('rzh').value=c.ph||1}
/* tuiles d'ajout dans l'onglet Mobilier */
{const tl=document.querySelector('section.tp[data-t="mobilier"] .tiles');if(tl&&!document.getElementById('rzab')){const ico={bn:'<rect x="3" y="9" width="18" height="5" rx="2"/><path d="M5 14v5M19 14v5M8 11.5h.01M12 11.5h.01M16 11.5h.01"/>',bm:'<path d="M3 9h18v4H3zM5 13v6M19 13v6"/>',pl:'<path d="M8 21V11h8v10M7 21h10"/><circle cx="12" cy="7" r="3"/>',tr:'<path d="M8 21h8l1-6H7zM12 15V9"/><circle cx="12" cy="6" r="4"/>',po:'<path d="M5 21V7M19 21V7M3 21h4M17 21h4M5 8q7 6 14 0"/>',dk:'<path d="M3 9h18v11H3zM3 12h18M15 4h4v5"/>',vt:'<path d="M6 11h12v10H6zM7 3h10v8H7z"/>'},
  nm={bn:'Banc capitonné',bm:'Banc design',pl:'Socle + sculpture',tr:'Plante en pot',po:'Potelets à cordon',dk:'Banque d\'accueil',vt:'Vitrine'};
  Object.keys(nm).forEach((k,i)=>{const b=document.createElement('button');b.className='tile';if(!i)b.id='rzab';b.title='Ajouter : '+nm[k];b.innerHTML=`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ico[k]}</svg><span>${nm[k]}</span>`;
    b.onclick=()=>{const VT=viewTarget(),e=VT.e,a=VT.a,dd=k==='bn'||k==='bm'?2.2:k==='po'?1.2:k==='tr'?.8:1.4;const c={id:'c'+Date.now(),k,x:e.m[0]+e.d[0]*a+e.n[0]*dd,z:e.m[1]+e.d[1]*a+e.n[1]*dd,ry:Math.atan2(-e.n[0],-e.n[1]),v:RZC[k].v};if(RZC[k].fr)c.f=k==='po'?'laiton':'chrome';poserMeuble(c)};tl.appendChild(b)})}}


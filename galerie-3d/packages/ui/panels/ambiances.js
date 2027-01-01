/* -- 8. Ambiances prêtes à l'emploi, rangées par famille : sol, murs, plafond, éclairage, plinthes, exposition, mobilier assorti --
   g : famille ; f, w : matière et couleur du sol, des murs ; roof, ro : toit et ses réglages ; lt, lc : éclairage et sa couleur ;
   cove, ci : teinte et force des gorges ; rf : reflets du sol ; ex : exposition (1,35 si absente) ; pb : couleur des plinthes (grise si absente) ; deco : meubles */
const RZA={
  cube:{g:'Claires',n:'White cube',f:['polished','#ffffff'],w:['whitewall','#e9e9e7'],roof:'flat',lt:'rail',cove:0,rf:.8},
  beton:{g:'Claires',n:'Béton ciré',f:['polished','#d6d6d6'],w:['whitewall','#e6e6e4'],roof:'light',lt:'rail',cove:0,rf:1.2,deco:['bm']},
  luxe:{g:'Chaleureuses',n:'Marbre & lumière dorée',f:['marblep','#ffffff'],w:['chaux','#f6f0e6'],roof:'flat',lt:'spot',cove:'#ffbf6e',rf:1.1,ci:1.2,deco:['bn','pl']},
  musee:{g:'Claires',n:'Parquet de musée',f:['chevron','#ffffff'],w:['whitewall','#eeebe5'],roof:'glass',ro:{st:'white',sc:'#f2f2f0',sx:'none'},lt:'rail',cove:0,rf:.7,deco:['bn']},
  loft:{g:'Industrielles',n:'Loft industriel',f:['polished','#c8c8c8'],w:['whitewall','#e4e4e2'],roof:'truss',lt:'rail',cove:0,rf:1,deco:['bm','tr']},
  terra:{g:'Claires',n:'Terrazzo & verrière',f:['terrazzo','#ffffff'],w:['chaux','#f2efe9'],roof:'lantern',lt:'rail',cove:0,rf:.9,deco:['bm','tr']},
  chaud:{g:'Chaleureuses',n:'Galerie chaleureuse',f:['travertin','#ffffff'],w:['chaux','#f1e9dc'],roof:'coffer',lt:'rail',cove:'#ffd19a',rf:.6,deco:['bn','tr']},
  nord:{g:'Claires',n:'Lumière du nord',f:['polished','#eef0f2'],w:['whitewall','#e8ebee'],roof:'light',lt:'rail',lc:'#eef4ff',cove:0,rf:.9,ex:1.3,pb:'#dfe3e6',deco:['bm']},
  chene:{g:'Claires',n:'Chêne clair',f:['oak','#fff4e2'],w:['plaster','#eeebe4'],roof:'flat',ro:{c:'#f6f4ef'},lt:'rail',lc:'#fff3e2',cove:0,rf:.5,ex:1.38,pb:'#efece5',deco:['bn','tr']},
  japon:{g:'Chaleureuses',n:'Maison japonaise',f:['oak','#f2dcb8'],w:['chaux','#f3ebdb'],roof:'flat',ro:{tx:'wood',c:'#e2c59c'},lt:'rail',lc:'#ffe9c8',cove:'#ffe0b4',ci:.7,rf:.4,ex:1.3,pb:'#8d6b47',deco:['bn','pl']},
  paris:{g:'Chaleureuses',n:'Salon parisien',f:['chevron','#f6e2c4'],w:['plaster','#efe9dc'],roof:'flat',ro:{c:'#f7f4ec'},lt:'rail',lc:'#ffedcf',cove:'#ffdca8',ci:.9,rf:.8,ex:1.35,pb:'#f4f0e6',deco:['bn','pl']},
  brut:{g:'Industrielles',n:'Béton brut',f:['polished','#c6c5c2'],w:['banche','#e6e4e0'],roof:'coffer',lt:'rail',lc:'#fff2e0',cove:0,rf:1,ex:1.4,pb:'#8f8d89',deco:['bm']},
  brique:{g:'Industrielles',n:'Atelier en brique',f:['oak','#d8c8ae'],w:['brick','#b4eceb'],roof:'truss',lt:'rail',lc:'#ffe9cc',cove:0,rf:.5,ex:1.4,pb:'#2a2826',deco:['bm','tr']},
  noir:{g:'Sombres',n:'Boîte noire',f:['polished','#5a5a5e'],w:['plaster','#515156'],roof:'flat',ro:{c:'#232326'},lt:'rail',lc:'#cfc0a8',cove:0,rf:1.3,ex:1.5,pb:'#19191b',deco:['bm']},
  nuit:{g:'Sombres',n:'Bleu nuit',f:['oak','#e0c6a2'],w:['chaux','#5c6d85'],roof:'flat',ro:{c:'#e6e4de'},lt:'rail',lc:'#cdb891',cove:'#ffd8a0',ci:.6,rf:.7,ex:1.45,pb:'#1f2a3b',deco:['bn']},
  vert:{g:'Sombres',n:'Vert de musée',f:['chevron','#f0dab6'],w:['plaster','#82978a'],roof:'glass',ro:{st:'white',sc:'#f2f2f0',sx:'none'},lt:'rail',lc:'#d6c7a4',cove:0,rf:.6,ex:1.4,pb:'#4c6355',deco:['bn']},
  rouge:{g:'Sombres',n:'Rouge des maîtres anciens',f:['chevron','#e6c9a2'],w:['plaster','#98584f'],roof:'lantern',lt:'rail',lc:'#d3bc98',cove:0,rf:.7,ex:1.45,pb:'#4a1d1c',deco:['bn']}};
/* l'ambiance que montre la salle, ou '' si un réglage a été changé depuis */
const rzAmbCourante=()=>{const f=sf('f'),R=S.roof||{};return Object.keys(RZA).find(k=>{const A=RZA[k];return !f.img&&f.t===A.f[0]&&f.c===A.f[1]&&R.t===A.roof&&SALLE.geo?.E.every((_,i)=>{const q=sf(i);return q.img||q.t===A.w[0]&&q.c===A.w[1]})})||''};
function rzAmb(key){const A=RZA[key];if(!A||!SALLE.geo)return;if(window._autoSave)rzAmbDepuis=window._autoSave.version();const ff=sf('f');ff.t=A.f[0];ff.c=A.f[1];ff.img=null;ff.z=RZZ[A.f[0]]||ff.z;
  SALLE.geo.E.forEach((_,i)=>{const q=sf(i);if(q.img)return;q.t=A.w[0];q.c=A.w[1];q.z=RZZ[A.w[0]]||2});
  const o=S.roof||{};S.roof=Object.assign({rc:o.rc,fc:o.fc,ep:o.ep,tx:'plaster',sx:'none',by:2.6,bw:11,pm:'solid',rg:0},{t:A.roof},ROOFPRE[A.roof]||{},A.ro||{},{lt:A.lt,lc:A.lc||'#fff0d6'});
  S.cove=A.cove?{on:1,c:A.cove,i:A.ci||1}:{on:0,c:(S.cove&&S.cove.c)||'#ffd6a0',i:.9};S.rf=A.rf;S.ex=A.ex||1.35;if(!S.pb||!S.pb.img)S.pb={c:A.pb||'#d2d2d2',t:'none'};
  if(A.deco){const C=rzCenter(),L=C.e.len;A.deco.forEach(k=>{if(EXPO.meubles.some(c=>c.k===k))return;let x=C.cx,z=C.cz,ok=false;
    if(k==='tr'){for(const p of SALLE.geo.pts){const dx=C.cx-p[0],dz=C.cz-p[1],d=Math.hypot(dx,dz)||1;x=p[0]+dx/d*.95;z=p[1]+dz/d*.95;if(rzFree(x,z,1)){ok=true;break}}}
    else if(k==='pl'){for(const s of [1,-1]){x=C.cx+Math.cos(C.ry)*s*Math.min(3,L*.25);z=C.cz-Math.sin(C.ry)*s*Math.min(3,L*.25);if(rzFree(x,z,.8)){ok=true;break}}}
    else ok=rzFree(x,z,1);if(!ok)return;EXPO.meubles.push({id:'c'+Date.now()+k,k,x,z,ry:C.ry,v:RZC[k].v,L:k==='bn'?1.6:k==='bm'?1.8:undefined,f:k==='bn'?(A.cove?'laiton':'chrome'):undefined})});buildChairs()}
  applyAll();buildRoof();rzCove();rzFloor();if(window._PP&&RZ.on)window._PP.imageProcessing.exposure=S.ex;setTimeout(rzEnvRefresh,120);etapes('surfaces');notify('Ambiance « '+A.n+' » appliquée. Sols, murs, plafond et éclairage restent modifiables un par un ; « Annuler » revient en arrière.')}

/* Réinitialiser : retour à la version enregistrée (dernier fichier enregistré ou ouvert ; sinon l'exposition de départ).
   Les réglages de cette carte toujours ; sol, murs, toit et mobilier ajouté seulement si une ambiance les a changés depuis, pour ne rien effacer d'autre */
let rzAmbDepuis=null;/* version enregistrée au moment où une ambiance a été appliquée */
function rzReset(){const A=window._autoSave,v=(A&&A.enregistre())||JSON.parse(OUVRIR.depart),VS=v.S||{},decor=rzAmbDepuis!==null&&A&&rzAmbDepuis===A.version(),rendre=k=>{if(VS[k]===undefined)delete S[k];else S[k]=VS[k]};
  ['rz','rr','q','rf','ex','cove'].forEach(rendre);
  if(decor){rzAmbDepuis=null;rendre('roof');rendre('pb');const plan=JSON.stringify(VS.plan??null)===JSON.stringify(S.plan??null);
    /* murs : seulement si le plan est le même, sinon leurs numéros ne correspondent plus */
    new Set([...Object.keys(SF),...Object.keys(v.SF||{})]).forEach(k=>{if(k!=='f'&&!plan)return;if(v.SF&&v.SF[k])SF[k]=v.SF[k];else delete SF[k]});
    const avant=new Set((v.chairs||[]).map(c=>c.id));for(let i=EXPO.meubles.length;i--;)if(/^c\d+(bn|bm|pl|tr)$/.test(EXPO.meubles[i].id)&&!avant.has(EXPO.meubles[i].id)){CHOIX.oublierSi('meuble',EXPO.meubles[i]);EXPO.meubles.splice(i,1)}
    buildChairs();syncPanel();applyAll();buildRoof();setTimeout(rzEnvRefresh,120)}
  MIROIR.liberer();rzSet();rzCove();if(window._PP&&RZ.on)window._PP.imageProcessing.exposure=S.ex??1.35;
  notify(decor?'Retour à la version enregistrée : rendu, sol, murs, toit et mobilier de l’ambiance.':'Rendu remis comme dans la version enregistrée.')}
function rzSet(){RZ.on=S.rz!==0;rzShadows();rzPipe();rzFloor();PROFILS.revoir();rzCanvases();etapes('surfaces')}

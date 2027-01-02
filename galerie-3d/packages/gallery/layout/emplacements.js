/* Emplacements des tableaux (croix de la 3D), toujours numérotés : à qui ils sont, leur espacement, le départ de la visite */
const slotsNow=()=>{try{return SL()}catch(_){return []}},skm=(s,z)=>z.wall===s.wall&&Math.abs(z.a-s.a)<1e-6&&Math.abs(z.y-s.y)<1e-6,
  /* l'œuvre d'un repère est celle dont il est le repère le plus proche (avant : à moins de 90 cm, un petit tableau comptait aussi pour le repère voisin, et glisser l'un emportait l'autre) */
  loinDe=(z,w)=>Math.abs(z.a-w.a)+Math.abs((z.y||1.5)-(w.y||1.5)),
  slotMatches=s=>({w:blocs().filter(w=>w.wall>=0&&slotMatch(s,w)&&!(S.crosses||slotsNow()).some(z=>z.wall===w.wall&&loinDe(z,w)<loinDe(s,w)-1e-6)).sort((p,q)=>loinDe(s,p)-loinDe(s,q)),t:EXPO.textes.filter(t=>t.wall===s.wall&&Math.abs(t.a-s.a)<.9)});
/* Anti-chevauchement des repères (calcul : reperes.ts) : les tableaux et affiches suivent leur repère. Rend true si quelque chose a changé */
const SPR={over:0};
function slotSpread(){SPR.over=SPR.moved=SPR.ote=0;const cs=S.crosses;if(!cs||!cs.length)return false;
  const r=MODULES.ecarterReperes({reperes:cs,objets:[...blocs(),...EXPO.textes].filter(o=>o.wall>=0),longueur:i=>SALLE.geo.E[i]?.len,bord:(i,w)=>bordMur(i,w,0),correspond:slotMatch,
    taille:o=>EXPO.textes.includes(o)?{w:(+o.w||60)/200,h:(+o.h||20)/200}:hx(o)});let ch=r.change;SPR.over=r.serres;SPR.moved=r.deplaces;SPR.ote=r.otes;
  r.repereDe.forEach((c,o)=>{if(o.wall!==c.wall||Math.abs(o.a-c.a)>1e-6||(o.y||1.5)!==c.y){o.wall=c.wall;o.a=c.a;o.y=c.y;if(o instanceof Bloc)c.y=o.y/* une pile garde une hauteur qui tient sur le mur */;ch=true}});
  /* place cherchée une fois tous les autres à leur place finale */r.ailleurs.forEach(o=>o.wall=-1);r.ailleurs.forEach(o=>{if(EXPO.textes.includes(o))reposerTexte(o);else placeFree(o);if(o.wall>=0&&!cs.some(c=>slotMatch(c,o)))cs.push({wall:o.wall,a:o.a,y:o.y||1.5})});return ch}
/* un tableau en touche un autre ou une fenêtre, dépasse du mur ou n'a pas son propre repère ; une pile est toujours revérifiée */
const aRanger=()=>{const {all,orph,ecart}=reperesAFaire();return orph.length||ecart.length||all.some(w=>w instanceof Bloc||hits(w,w.wall,w.a,w.y||1.5)||Math.abs(w.a)>bordMur(w.wall,hx(w).w,0))};
/* le repère donné (issu de slotsNow) devient le n° 1 */
function slotDepart(z){const N=slotsNow().length;if(!z||!N)return;const off=(((S.off||SL.ao)%N)+N)%N,ir=(z.n-1+off)%N;S.off=ir===0?N:ir}
/* fait un changement sans déplacer le départ de la visite : même repère, ou le plus proche du même mur s'il a disparu */
function gardeDepart(f){const z=S.off&&S.crosses?slotsNow().find(s=>s.n===1):null,c0=z&&S.crosses.find(c=>skm(z,c));f();if(!c0||!S.crosses)return;
  const d=S.crosses.includes(c0)?c0:S.crosses.filter(c=>c.wall===c0.wall).sort((p,q)=>Math.abs(p.a-c0.a)-Math.abs(q.a-c0.a))[0];if(d)slotDepart(slotsNow().find(s=>skm(s,d)))}
function slotApplyWall(wl,G){const old=slotsNow(),os=old.filter(s=>s.wall===wl).sort((p,q)=>p.n-q.n),ws=os.map(s=>slotMatches(s).w[0]||null),y0=os.length?os[0].y:1.5;xmat();
  S.crosses=S.crosses.filter(c=>c.wall!==wl);(SALLE.geo.E[wl]?MODULES.rangeeReguliere(SALLE.geo.E[wl].len,G):[]).forEach(a=>S.crosses.push({wall:wl,a,y:y0}));S.crossN=SALLE.geo.E.length;
  const nw=slotsNow().filter(s=>s.wall===wl).sort((p,q)=>p.n-q.n);ws.forEach((w,i)=>{if(w&&nw[i]){w.wall=wl;w.a=nw[i].a;w.y=nw[i].y}})}
/* bout du mur wl déroulé, du côté s ; null : mur rond, sans bout */
const finMur=(i,s)=>{const {pans:L,vif}=suiteMur(i);return vif[s>0?0:1]?s*Math.max(...L.map(p=>p.o*s+SALLE.geo.E[p.j].len/2)):null};

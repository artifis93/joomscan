/* v146 : espace neutre (sans toit) et toit détaillé assorti à chaque espace du catalogue */
{const s={n:'Espace neutre',d:'Salle rectangulaire à ciel ouvert, sans toit ni charpente : des murs blancs seuls, pour composer librement.',p:R4(0,0,12,9),h:[],door:0,hh:3.5,neutral:1};
  s.p=sccw(s.p);s.no=SPC.length+1;s.m2=Math.round(Math.abs(sar(s.p)));const per=s.p.reduce((t,a,j)=>{const b=s.p[(j+1)%s.p.length];return t+Math.hypot(b[0]-a[0],b[1]-a[1])},0);s.ml=Math.round(per-3);s.pos=Math.max(4,Math.floor(s.ml/2.6));s.dim='12 × 9 m';s.hh0=-1;
  SPC.push(s);$('sp3g').append(card(s));
  const _a=sp3Apply;sp3Apply=function(){const s2=cur,ix=SPC.indexOf(s2);_a.apply(this,arguments);try{if(s2&&window.rzSpaceApply)window.rzSpaceApply(s2,ix)}catch(e){console.warn('[Galerie3D] espace',e)}};$('sp3o').onclick=sp3Apply;
  cards.forEach(c=>{c.d.ondblclick=()=>{sp3Pick(c.s);sp3Apply()}})}

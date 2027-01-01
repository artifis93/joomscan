/* Lieux de la salle construite, calculés à partir de son plan (SALLE.geo) : contour et volumes pleins, point d'un mur, intérieur ou extérieur. Aucune 3D ici */
const HL=()=>{if(!(S.plan&&S.holes&&S.holes.length))return [];const xs=S.plan.map(p=>p[0]),k=(S.planW||12)/((Math.max(...xs)-Math.min(...xs))||1);return S.holes.map(q=>q.map(p=>[p[0]*k,p[1]*k]))};
const PL=()=>{if(S.plan&&S.plan.length>2){const xs=S.plan.map(p=>p[0]),k=(S.planW||12)/((Math.max(...xs)-Math.min(...xs))||1);return S.plan.map(p=>[p[0]*k,p[1]*k])}return [[-6,-4],[6,-4],[6,4],[-6,4]]};
const nO=w=>SALLE.geo.E[w%SALLE.geo.E.length].n,pos=(w,a,y)=>{const e=SALLE.geo.E[w%SALLE.geo.E.length];return [e.m[0]+e.d[0]*a,y,e.m[1]+e.d[1]*a]};
/* position, le long du mur e, du point (x, z) */
const surMur=(e,x,z)=>(x-e.m[0])*e.d[0]+(z-e.m[1])*e.d[1];
const solidHit=(x,z)=>SALLE.geo.H.some(p=>ptIn(x,z,p)||p.some((a,i)=>segDist(x,z,a,p[(i+1)%p.length]).d<.3));
const inRoom=(x,z)=>{if(!ptIn(x,z,SALLE.geo.pts))return false;if(S.solid)return !solidHit(x,z);
  /* v142 : à l'intérieur d'une colonne / d'un volume = hors salle ; la marge de 22 cm devant un mur ne vaut que près du mur (et non sur toute la bande derrière lui) */
  const hl=SALLE.geo.__hl||(SALLE.geo.__hl=HL());for(const q of hl)if(ptIn(x,z,q))return false;
  return SALLE.geo.E.every(e=>{if(e.len<1e-4)return true;/* mur sans longueur d'un ancien fichier : il n'a pas de direction, il ne barre rien */const dn=(x-e.m[0])*e.n[0]+(z-e.m[1])*e.n[1],da=(x-e.m[0])*e.d[0]+(z-e.m[1])*e.d[1];if(e.op&&Math.abs(da-e.op.a)<e.op.w/2)return true;return !(Math.abs(da)<=e.len/2+.2&&dn<.22&&dn>-.6)})};
/* dans la salle et pas dans un pilier (sans la marge de passage devant les murs) */
const auSol=(x,z,trous=HL())=>ptIn(x,z,SALLE.geo.pts)&&!trous.some(q=>ptIn(x,z,q));

/* ===== Exporter en vidéo, 1/4 : le montage =====
   Calculs seuls, sans écran ni 3D : la suite des plans (générique, trajets, arrêts devant les tableaux, fin), leur durée,
   le chemin de la caméra qui contourne les murs, et la position de la caméra à chaque instant. */
const VID_VITESSES={lente:.8,normale:1.3,rapide:2};
const videoDoux=k=>k*k*(3-2*k);
const videoAngle=(a,b,k)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return a+d*k};
/* chemin du point a au point b, qui ne passe que là où libre(x,z) : droit si possible, sinon par une grille de 25 cm (A*), puis les détours inutiles retirés.
   Limite : un passage de moins de 25 cm peut être manqué ; sans chemin du tout, la caméra va en ligne droite */
function videoChemin(a,b,libre,pas=.25){
  /* 4 cm d’air autour de la caméra, sauf tout près du départ et de l’arrivée (une place devant un tableau peut toucher un mur) */
  const bout=(x,z)=>Math.hypot(x-a[0],z-a[1])<.15||Math.hypot(x-b[0],z-b[1])<.15,passe=(x,z)=>libre(x,z)&&(bout(x,z)||libre(x+.04,z)&&libre(x-.04,z)&&libre(x,z+.04)&&libre(x,z-.04));
  const vu=(p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.03);for(let i=1;i<n;i++)if(!passe(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n))return false;return true};
  if(vu(a,b))return [a,b];
  const cle=(i,j)=>i+','+j,pt=(i,j)=>[a[0]+i*pas,a[1]+j*pas],but=p=>Math.hypot(b[0]-p[0],b[1]-p[1]),
    ouverts=[{i:0,j:0,g:0,f:but(a),p:null}],meilleur=new Map([[cle(0,0),0]]);
  for(let tours=0;ouverts.length&&tours<20000;tours++){
    let k=0;for(let i=1;i<ouverts.length;i++)if(ouverts[i].f<ouverts[k].f)k=i;
    const n=ouverts.splice(k,1)[0],p=pt(n.i,n.j);
    if(but(p)<=pas*1.5&&vu(p,b)){const L=[b];for(let m=n;m;m=m.p)L.unshift(pt(m.i,m.j));
      const C=[L[0]];for(let i=0;i<L.length-1;){let j=L.length-1;while(j>i+1&&!vu(L[i],L[j]))j--;C.push(L[j]);i=j}return C}
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const i=n.i+di,j=n.j+dj,q=pt(i,j),g=n.g+Math.hypot(di,dj)*pas,c=cle(i,j);
      if(g<(meilleur.get(c)??1e9)&&passe(q[0],q[1])){meilleur.set(c,g);ouverts.push({i,j,g,f:g+but(q),p:n})}}}
  return [a,b]}
const videoLongueur=C=>C.reduce((s,p,i)=>i?s+Math.hypot(p[0]-C[i-1][0],p[1]-C[i-1][1]):0,0);
/* point situé à la distance d le long du chemin */
function videoSurChemin(C,d){for(let i=1;i<C.length;i++){const l=Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]);if(d<=l||i===C.length-1){const k=l?Math.min(1,d/l):1;return [C[i-1][0]+(C[i][0]-C[i-1][0])*k,C[i-1][1]+(C[i][1]-C[i-1][1])*k]}d-=l}return C[0]}
/* o : {gen:[cartons], fin:[cartons], depart:pose, arrets:[{pose, duree, id, nom}], libre(x,z), vitesse}. pose : {x,z,y,ry,pitch,fov}.
   Rend {duree, plans:[{type:'carton'|'attente'|'trajet'|'arret', t0, d, …}]} */
function videoMontage(o){const plans=[];let t=0;const ajoute=p=>{p.t0=t;t+=p.d;plans.push(p)};
  const carton=(c,ou)=>ajoute({type:'carton',ou,carton:c,d:Math.max(1,Math.min(60,+c.duree||4))});
  o.gen.forEach(c=>carton(c,'debut'));
  if(o.arrets.length){const v=VID_VITESSES[o.vitesse]||VID_VITESSES.normale;let p=o.depart;ajoute({type:'attente',d:1,pose:p});
    o.arrets.forEach(a=>{const chemin=videoChemin([p.x,p.z],[a.pose.x,a.pose.z],o.libre),tourne=Math.abs(videoAngle(0,a.pose.ry-p.ry,1)),long=videoLongueur(chemin);
      ajoute({type:'trajet',de:p,a:a.pose,chemin,long,d:Math.max(1.5,Math.min(12,Math.max(long/v,tourne/1.2)))});
      ajoute({type:'arret',pose:a.pose,id:a.id,nom:a.nom,d:Math.max(1,Math.min(600,+a.duree||6))});p=a.pose})}
  o.fin.forEach(c=>carton(c,'fin'));
  return {duree:t,plans}}
/* le plan en cours à l'instant t, son avancement k (0 à 1) et la position de la caméra (null pendant un carton) */
function videoInstant(M,t){let lo=0,hi=M.plans.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(M.plans[m].t0<=t)lo=m;else hi=m-1}
  const plan=M.plans[lo];if(!plan)return null;const k=Math.max(0,Math.min(1,(t-plan.t0)/plan.d));let pose=plan.pose||null;
  if(plan.type==='trajet'){const e=videoDoux(k),[x,z]=videoSurChemin(plan.chemin,plan.long*e),a=plan.de,b=plan.a;
    /* en route, le regard se porte sur le tableau où l’on va (sinon il passait sur un pan de mur vide) */
    const ry=b.vise?videoAngle(videoAngle(a.ry,Math.atan2(b.vise[0]-x,b.vise[1]-z),videoDoux(Math.min(1,k/.35))),b.ry,videoDoux(Math.max(0,(k-.7)/.3))):videoAngle(a.ry,b.ry,e);
    pose={x,z,y:a.y+(b.y-a.y)*e,ry,pitch:a.pitch+(b.pitch-a.pitch)*e,fov:a.fov+(b.fov-a.fov)*e}}
  return {plan,i:lo,k,t,pose}}
const videoDuree=s=>{s=Math.round(s);return Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')+' s'};
/* 3:07 : la forme des chapitres de YouTube */
const videoRepere=s=>{s=Math.floor(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

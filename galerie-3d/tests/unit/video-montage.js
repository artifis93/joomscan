// Usage : node unit/video-montage.js
// Exporter en vidéo, les calculs seuls (packages/export/video/montage.js), sans navigateur : chemin de la caméra, durées, position à chaque instant
const fs=require('fs'),path=require('path'),vm=require('vm');const ok=(n,c,x)=>{if(!c)process.exitCode=1;console.log((c?'OK  ':'ÉCHEC ')+n+(x!==undefined?' → '+JSON.stringify(x):''))};
const M=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../packages/export/video/montage.js'),'utf8')+';({videoChemin,videoLongueur,videoMontage,videoInstant,videoRepere,videoDuree})');
/* salle de 10 × 6 m avec une cloison au milieu, ouverte en haut */
const libre=(x,z)=>x>0&&x<10&&z>0&&z<6&&!(x>4.8&&x<5.2&&z<4.5);
const C=M.videoChemin([2,2],[8,2],libre);
ok('chemin : contourne la cloison sans jamais la traverser',C.length>2&&C.every((p,i)=>!i||Array.from({length:50},(_,k)=>[C[i-1][0]+(p[0]-C[i-1][0])*k/50,C[i-1][1]+(p[1]-C[i-1][1])*k/50]).every(q=>libre(q[0],q[1]))),C.length);
ok('chemin : ligne droite quand rien ne gêne',M.videoChemin([1,5],[9,5],libre).length===2);
const P=(x,z,ry,vise)=>({x,z,y:1.5,ry,pitch:0,fov:1,vise});
const m=M.videoMontage({gen:[{titre:'A',duree:3}],fin:[{titre:'B',duree:2}],depart:P(2,2,0),arrets:[{pose:P(3,1,Math.PI,[3,0]),duree:5,id:'a',nom:{}},{pose:P(8,1,Math.PI,[8,0]),id:'b',nom:{},duree:700}],libre,vitesse:'normale'});
ok('montage : carton, attente au centre, trajet et arrêt par tableau, carton',m.plans.map(p=>p.type).join(' ')==='carton attente trajet arret trajet arret carton',m.plans.map(p=>p.type));
ok('montage : la durée totale est la somme des plans, les plans se suivent',Math.abs(m.plans.reduce((s,p)=>s+p.d,0)-m.duree)<1e-9&&m.plans.every((p,i)=>!i||Math.abs(p.t0-m.plans[i-1].t0-m.plans[i-1].d)<1e-9),m.duree);
ok('montage : temps propre à un tableau, limité à 10 minutes',m.plans[3].d===5&&m.plans[5].d===600,[m.plans[3].d,m.plans[5].d]);
const T=m.plans[4],debut=M.videoInstant(m,T.t0).pose,fin=M.videoInstant(m,T.t0+T.d-1e-6).pose;
ok('trajet : part du premier tableau et arrive face au second',Math.hypot(debut.x-3,debut.z-1)<.01&&Math.hypot(fin.x-8,fin.z-1)<.01&&Math.abs(Math.cos(fin.ry)-Math.cos(Math.PI))<1e-3,[debut.x,fin.x,fin.ry]);
let traverse=0;for(let t=0;t<m.duree;t+=1/30){const q=M.videoInstant(m,t).pose;if(q&&!libre(q.x,q.z))traverse++}
ok('à 30 images par seconde, la caméra n’est jamais dans un mur',traverse===0,traverse);
ok('après la fin : le dernier plan',M.videoInstant(m,m.duree+5).plan.type==='carton');
ok('durées écrites',M.videoRepere(187)==='3:07'&&M.videoDuree(65)==='1 min 05 s');

// Téléphone tenu debout : feuille de réglages, onglets, menu et barre de visite, avec de vrais appuis.
// node e2e/telephone.js ../index.html
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:390,height:750},tactile:true});
await p.evaluate(()=>{setDev('tel');const c=cnv(80,60);c.getContext('2d').fillRect(0,0,80,60);const img=c.toDataURL();
  loadProject({S:{title:'Essai'},works:[0,1,2].map(i=>({id:'q'+i,title:'Œuvre '+(i+1),img,w:90,h:70,f:3,m:4,wall:0,a:(i-1)*1.8,y:1.5})),chairs:[{x:1.5,z:0,ry:0,k:'bk',v:'noir'}],blocks:[],texts:[]})});
await p.waitForTimeout(1500);await p.evaluate(()=>{$('plx').hidden=true});
const etat=()=>p.evaluate(()=>{const h=id=>{const e=$(id),r=e.getBoundingClientRect();return getComputedStyle(e).display==='none'?0:Math.round(r.height)};const c=$('c').getBoundingClientRect();
  return {classe:document.body.className,salle:Math.round(c.height),basSalle:Math.round(c.bottom),poignee:h('poi'),hautFeuille:Math.round($('poi').getBoundingClientRect().top),cat:h('cat'),sf:h('sf'),ed:h('ed'),erz:h('erz'),titre:$('poi').querySelector('b').textContent,outils:h('tb'),image:+(scene.getEngine().getRenderWidth()/scene.getEngine().getRenderHeight()).toFixed(2),ecran:+(c.width/c.height).toFixed(2)}});
const touche=async s=>{await p.tap(s);await p.waitForTimeout(350)},tire=async dy=>{const r=await p.locator('#poi').boundingBox(),x=r.x+120,y=r.y+20;await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=8;i++){await p.mouse.move(x,y+dy*i/8);await p.waitForTimeout(60)}await p.waitForTimeout(150);await p.mouse.up();await p.waitForTimeout(350)};
// visite
let v=await p.evaluate(()=>[$('pnom').textContent,getComputedStyle($('tb')).display,getComputedStyle($('poi')).display]);ok('visite : la barre annonce l’exposition',v[0]==='Essai3 œuvres'&&v[2]==='none',v);
await touche('#pnavN');await p.waitForTimeout(1500);v=await p.evaluate(()=>$('pnom').textContent);ok('visite : œuvre suivante, son nom et son rang',v==='Œuvre 11 / 3'||/^Œuvre \d1 \/ 3$/.test(v),v);
await touche('#pnom');v=await p.evaluate(()=>$('card').hidden);ok('visite : toucher le nom ouvre la fiche',v===false,v);await p.evaluate(()=>{$('card').hidden=true});await p.waitForTimeout(200);
await touche('#vmn');v=await p.evaluate(()=>{const r=$('vm').getBoundingClientRect();return [$('vm').hidden,Math.round(r.top),Math.round(r.bottom),innerHeight]});ok('visite : le menu s’ouvre vers le haut, entier à l’écran',!v[0]&&v[1]>=0&&v[2]<=v[3],v);await p.evaluate(()=>{$('vm').hidden=true});
const seul=await p.evaluate(()=>{const Z=['rcb','pnavP','pnom','pnavN','vmn'].map(i=>$(i).getBoundingClientRect());return Z.every((r,i)=>!i||r.left>=Z[i-1].right-1)&&Z.every(r=>r.width>=44&&r.height>=44)});ok('visite : boutons assez grands, sans se recouvrir',seul,seul);
// édition
await touche('#mode');let e=await etat();ok('édition : la feuille est ouverte, la salle s’arrête au-dessus',e.cat>200&&e.salle>240&&Math.abs(e.basSalle-e.hautFeuille)<=1,e);ok('édition : image de la salle aux bonnes proportions',Math.abs(e.image-e.ecran)<.03,[e.image,e.ecran]);
await touche('[data-rt=murs]');e=await etat();ok('onglet Murs : sa feuille et son nom',e.sf>200&&!e.cat&&e.titre==='Murs',e.titre);
await touche('[data-rt=murs]');e=await etat();ok('le même onglet replie la feuille ; outils et salle en grand',!e.sf&&!e.poignee&&e.salle>600&&e.outils>30,e);
await touche('[data-rt=toit]');e=await etat();ok('un autre onglet la rouvre',e.sf>200&&e.titre==='Toit',e.titre);
await tire(-260);e=await etat();ok('poignée tirée vers le haut : feuille haute',/feuille-haute/.test(e.classe)&&e.sf>380,[e.classe,e.sf]);
await tire(430);e=await etat();ok('tirée vers le bas : repliée',!/feuille/.test(e.classe)&&!e.sf,e.classe);
// objet choisi dans la salle
const ou=await p.evaluate(()=>{const w=works.find(k=>k.id==='q1');stepW(1);return new Promise(z=>setTimeout(()=>{const m=scene.meshes.find(m=>m.metadata&&m.metadata.work===VISITE.tableau),q=BABYLON.Vector3.Project(m.getAbsolutePosition(),BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(scene.getEngine().getRenderWidth(),scene.getEngine().getRenderHeight())),c=$('c').getBoundingClientRect(),k=c.width/scene.getEngine().getRenderWidth();z([c.left+q.x*k,c.top+q.y*k,VISITE.tableau.title])},2500))});
await p.touchscreen.tap(ou[0],ou[1]);await p.waitForTimeout(600);e=await etat();ok('toucher un tableau ouvre sa fiche, à son nom',e.ed>200&&e.titre===ou[2],[e.titre,ou[2],e.ed]);
await p.fill('#e_t','Nouveau nom').catch(()=>{});e=await etat();const tr=await p.evaluate(()=>cur()&&cur().title);ok('le titre tapé est pris, la feuille le suit',tr==='Nouveau nom'&&e.titre===tr,[tr,e.titre]);
await touche('#poi button');e=await etat();v=await p.evaluate(()=>CHOIX.tableau);ok('fermer : l’objet n’est plus choisi, la salle revient',v==null&&!e.ed&&e.salle>600,[v,e.salle]);
await p.evaluate(()=>{selChair(chairs[0])});await p.waitForTimeout(400);e=await etat();ok('meuble choisi : sa fiche s’ouvre, à son nom',e.erz>200&&/Banc/.test(e.titre),e.titre);
await touche('[data-rt=oeuvres]');e=await etat();ok('un onglet remplace la fiche du meuble',!e.erz&&e.cat>200,e.titre);
// menu
await touche('#mhb');v=await p.evaluate(()=>{const r=$('mh').getBoundingClientRect(),n=$('mh');return [Math.round(r.top),Math.round(r.bottom),innerHeight,n.scrollHeight-n.clientHeight,[...n.querySelectorAll('.mi')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent)]});ok('menu : en bas, tout visible sans défiler',v[0]>56&&v[1]===v[2]&&v[3]<=1&&!v[4].length,v);
await p.touchscreen.tap(190,80);await p.waitForTimeout(300);
// débordement
const large=await p.evaluate(()=>{const o=[];for(const t of ['oeuvres','murs','structure','toit','mobilier','expo']){document.querySelector('[data-rt='+t+']').click();const f=t==='oeuvres'?$('cat'):$('sf');if(f.scrollWidth>f.clientWidth+1)o.push(t)}return [o,document.documentElement.scrollWidth]});ok('aucun onglet ne déborde en largeur',!large[0].length&&large[1]<=390,large);
const petits=await p.evaluate(()=>[...document.querySelectorAll('#rc2 input:not([type=checkbox],[type=range],[type=color],[type=file]),#rc2 select')].filter(i=>i.offsetParent&&parseFloat(getComputedStyle(i).fontSize)<16).map(i=>i.id));ok('champs en 16 points : l’iPhone ne zoome pas en les touchant',!petits.length,petits);
// couché, puis ordinateur
await p.setViewportSize({width:750,height:390});await p.waitForTimeout(500);e=await etat();ok('couché : allure habituelle, sans feuille',!e.poignee&&e.salle===390-56&&e.cat+e.sf>60,e);
await p.setViewportSize({width:390,height:750});await p.waitForTimeout(500);e=await etat();ok('redressé : la feuille revient',e.poignee>0&&Math.abs(e.basSalle-e.hautFeuille)<=1,e);
await p.evaluate(()=>setDev('ordi'));await p.setViewportSize({width:1200,height:750});await p.waitForTimeout(500);e=await etat();ok('ordinateur : rien ne change',!e.poignee&&e.salle===694,e);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC',e);process.exit(1)})

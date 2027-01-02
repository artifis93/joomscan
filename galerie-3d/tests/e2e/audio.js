// Parcours audio : on ajoute un MP3 dans la fiche, le visiteur voit l'icône et peut l'écouter ; le son suit le projet et la publication
// node e2e/audio.js ../index.html      (la lecture réelle du son n'est pas vérifiable sans lecteur MP3 : le lecteur est simulé)
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{console:'avert',viewport:{width:1300,height:800}});
await p.evaluate(()=>{if(mode!=='edit')$('mode').click();const c=document.createElement('canvas');c.width=c.height=60;
  works=['a','b'].map((id,i)=>({id,img:c.toDataURL(),w:60,h:60,f:0,m:0,wall:0,a:i*1.2-.6,y:1.5,title:id}));rebuildAll();select(works[0]);
  SON.a.play=function(){this._p=false;this.dispatchEvent(new Event('play'));return Promise.resolve()};SON.a.pause=function(){this._p=true;this.dispatchEvent(new Event('pause'))};Object.defineProperty(SON.a,'paused',{get(){return this._p!==false}})});
await p.setInputFiles('#e_auf',{name:'notes.txt',mimeType:'text/plain',buffer:Buffer.from('x')});await p.waitForTimeout(400);
ok('un autre fichier qu’un MP3 est refusé',await p.evaluate(()=>!works[0].audio&&/MP3/.test($('g3dnote').textContent)));
await p.setInputFiles('#e_auf',{name:'visite 1.mp3',mimeType:'audio/mpeg',buffer:Buffer.alloc(6000,7)});await p.waitForFunction(()=>works[0].audio,null,{timeout:20000});
const f=await p.evaluate(()=>({nom:$('e_aun').textContent,oter:!$('e_aus').hidden,essai:!$('e_au').hidden,data:works[0].audio.slice(0,22)}));
ok('MP3 ajouté dans la fiche : nom, lecteur d’essai et bouton pour le retirer',/visite 1\.mp3/.test(f.nom)&&f.oter&&f.essai&&f.data==='data:audio/mpeg;base64',f);
const v=await p.evaluate(async()=>{$('mode').click();showCard(works[0]);const b=$('ca_son'),r=b.getBoundingClientRect(),av={carte:r.width>0,texte:b.textContent,fleches:$('wa').getClientRects().length>0};
  b.click();const joue={src:SON.a.src.slice(0,5),texte:b.textContent,bleu:b.classList.contains('joue')};b.click();const pause=b.textContent;b.click();
  $('cx').click();const ferme=!SON.a.paused;toWork(works[1]);await new Promise(z=>setTimeout(z,2500));const autre={arret:SON.a.paused,icone:!$('wa').hidden};showCard(works[1]);const sans=$('ca_son').hidden;$('card').hidden=true;fillVL();
  return {av,joue,pause,ferme,autre,sans,liste:$('vll').textContent.split('🎧').length-1}});
ok('visiteur : icône casque sur la fiche et à côté des flèches, « Écouter » puis « Pause »',v.av.carte&&/Écouter/.test(v.av.texte)&&v.av.fleches&&v.joue.src==='blob:'&&/Pause/.test(v.joue.texte)&&v.joue.bleu&&/Écouter/.test(v.pause),v);
ok('fiche fermée : le son continue ; autre tableau : il s’arrête, et pas d’icône sans audio',v.ferme&&v.autre.arret&&!v.autre.icone&&v.sans&&v.liste===1,v);
/* pastille casque sur le mur : une seule (le second tableau n'a pas de son), sous le cadre ; la toucher à la souris joue puis met en pause */
await p.evaluate(()=>{arreterSon();tour(0);oublierTableau();$('card').hidden=true;goal=null;/* caméra posée à 1,8 m face au tableau */const k=works[0],[x,y,z]=pos(k.wall,k.a,k.y),n=nO(k.wall);cam.position.set(x+n[0]*1.8,y,z+n[1]*1.8);cam.setTarget(V(x,y,z))});await p.waitForTimeout(2500);
const q=await p.evaluate(()=>{const L=scene.meshes.filter(m=>m.name==='son'),m=L[0];m.computeWorldMatrix(true);const c=m.getBoundingInfo().boundingBox.centerWorld,v=BABYLON.Vector3.Project(c,BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(eng.getRenderWidth(),eng.getRenderHeight())),r=$('c').getBoundingClientRect();
  return {n:L.length,y:c.y,bas:works[0].y-works[0].h/200,cote:Math.hypot(c.x-pos(works[0].wall,works[0].a,works[0].y)[0],c.z-pos(works[0].wall,works[0].a,works[0].y)[2]),demi:works[0].w/200,x:r.left+v.x*r.width/eng.getRenderWidth(),py:r.top+v.y*r.height/eng.getRenderHeight()}});
await p.mouse.click(q.x,q.py);await p.waitForTimeout(900);const c1=await p.evaluate(()=>({joue:!!SON.de&&!SON.a.paused,bleue:scene.meshes.find(m=>m.name==='son').material.name}));
await p.mouse.click(q.x,q.py);await p.waitForTimeout(900);const c2=await p.evaluate(()=>({pause:SON.a.paused,blanche:scene.meshes.find(m=>m.name==='son').material.name}));
ok('mur : une pastille casque à droite du coin du bas, pour le seul tableau avec son',q.n===1&&q.cote>q.demi&&q.y>q.bas&&q.y<q.bas+.15,q);
ok('pastille touchée : le son joue (pastille bleue), touchée de nouveau : pause',c1.joue&&c1.bleue==='pastilletrue'&&c2.pause&&c2.blanche==='pastillefalse',{c1,c2});
await p.screenshot({path:process.env.CAPTURE||'/dev/null',type:'png'}).catch(()=>{});
/* le tableau sort du champ : fondu puis arrêt ; revenir avant la fin remonte le son */
const son=()=>p.evaluate(()=>({niveau:Math.round(SON.niveau*100)/100,joue:!!SON.de&&!SON.a.paused}));
await p.evaluate(()=>{ecouter(works[0])});await p.waitForTimeout(1500);const f0=await son();
/* pas à pas (machine lente ici) : 0,3 s hors champ, puis 0,3 s de nouveau face au tableau */
const [f1,f2]=await p.evaluate(()=>{const pas=a=>{cam.rotation.y+=a;cam.getViewMatrix(true)/* sans attendre l’image suivante */;SON.t=performance.now()-300;fondreSon();return {niveau:Math.round(SON.niveau*100)/100,joue:!!SON.de&&!SON.a.paused}};return [pas(Math.PI),pas(-Math.PI)]});
/* puis à l'horloge réelle : on se détourne et on attend */
await p.evaluate(()=>{cam.rotation.y+=Math.PI});await p.waitForTimeout(4000);const f3=await son();await p.evaluate(()=>{cam.rotation.y-=Math.PI});
ok('tableau hors champ : le son baisse, remonte si on revient, sinon s’arrête',f0.joue&&f0.niveau===1&&f1.niveau<1&&f2.joue&&f2.niveau===1&&!f3.joue,{f0,f1,f2,f3});
const s=await p.evaluate(async()=>{const t=projectText(),sp=await MODULES.separerImages(t,()=>{}),j=JSON.parse(sp.json),nom=j.works[0].audio;const lu=MODULES.lireFormat(JSON.parse(sp.json),{S,SF,chairs}).works[0].audio,mauvais=MODULES.lireFormat({works:[{...works[0],_r:undefined,audio:'https://ailleurs/x.mp3'}]},{S,SF,chairs}).works[0].audio;
  return {nom,lu,mauvais,octets:(sp.fichiers.find(f=>f.name===nom)||{data:[]}).data.length,projet:JSON.parse(t).works[0].audioNom}});
ok('projet : le son est enregistré ; publication : fichier .mp3 à part, relu ; adresse étrangère refusée',/^img\/\w+\.mp3$/.test(s.nom)&&s.lu===s.nom&&s.octets===6000&&s.mauvais===undefined&&s.projet==='visite 1.mp3',s);
const r=await p.evaluate(()=>{$('mode').click();select(works[0]);$('e_aus').click();return {a:works[0].audio,cache:$('e_au').hidden}});
ok('retiré : plus de son dans la fiche',r.a===undefined&&r.cache,r);
ok('aucune erreur',!errs.length,errs);await b.close()})().catch(e=>{console.log('ÉCHEC arrêt : '+e.message.slice(0,400));process.exit(1)});
